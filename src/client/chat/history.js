    function useSegmentHistory(activeId, segmentIds, sessionSnapshot, items) {
      const [archive,setArchive]=useState(null)
      const archiveLock=useRef(null)
      const currentArchive=archive?.sessionId===activeId && segmentIds.length ? archive : null
      const older=currentArchive?.rows
      const timeline = useMemo(() => [...(older||[]),...groupChatTimeline(items)], [items,older])
      const pageIndex=currentArchive?.index??0
      const hasArchive=pageIndex<segmentIds.length && !sessionSnapshot?.hasMore
      useEffect(()=>{ archiveLock.current=null; setArchive(null) },[activeId])
      const fetchEarlier=async (skip=false)=>{
        if (!hasArchive || archiveLock.current || !sessionSnapshot) return
        const token={}
        archiveLock.current=token
        const page={sessionId:activeId,index:pageIndex,rows:older||[],beforeSeq:currentArchive?.beforeSeq}
        setArchive({...page,busy:true})
        try {
          const result=skip?{entries:[],beforeSeq:null}:(await performAssistantAction('remote-context-history',{
            sessionId:activeId,index:pageIndex,beforeSeq:page.beforeSeq})).outcome
          if (archiveLock.current!==token) return
          const prefix='history-'+segmentIds[pageIndex]+'-'
          const rows=result.entries.map(e=>({...e,kind:e.role,id:prefix+e.seq,segment:segmentIds.length-pageIndex}))
          if (skip || !rows.length && !page.rows.some(row=>row.id.startsWith(prefix)))
            rows.push({kind:'gap',id:prefix+'gap',segment:segmentIds.length-pageIndex})
          const unique=new Map([...rows,...page.rows].map(row=>[row.id,row]))
          setArchive({...page,rows:[...unique.values()],index:pageIndex+(result.beforeSeq==null?1:0),beforeSeq:result.beforeSeq??undefined})
        } catch {
          if (archiveLock.current===token) setArchive({...page,error:true})
        } finally { if (archiveLock.current===token) archiveLock.current=null }
      }
      return { currentArchive, older, timeline, hasArchive, fetchEarlier }
    }
