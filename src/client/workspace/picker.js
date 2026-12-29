    function ProjectPicker({state,applyAction,selected,onChoose,disabled,compact,initialRoot,liveCount}) {
      const spaces = state.spaces || []
      const [root,setRoot] = useState(initialRoot || spaces[0]?.path || '')
      const [result,setResult] = useState(null)
      const [query,search] = useState('')
      const [manual,setManual] = useState(false)
      const [path,setPath] = useState('')
      const [open,expand] = useState(!compact || !selected)
      const [revision,refresh] = useState(0)
      const [busy,setBusy] = useState(false)
      const [error,setError] = useState('')
      const space = spaces.find(r=>r.path===root)
      useEffect(()=>{
        if (!root || !open) return
        let ignore=false
        setResult(null)
        setError('')
        performAssistantAction('discover-projects',{root}).then(({outcome})=>{
          if (!ignore) setResult(outcome)
        }).catch(err=>{ if (!ignore) setError(err.message) })
        return ()=>{ignore=true}
      },[root,revision,open])
      const rows = (result?.items || []).filter(p=>p.label.toLowerCase().includes(query.trim().toLowerCase()))
      const locked = busy || disabled
      async function register(p,pinned) {
        setBusy(true)
        setError('')
        try {
          const response=await applyAction('register-project','register-project',{root,cwd:p.cwd,key:p.key,pinned},null)
          if (!response.ok) {setError(response.error);return}
          if (pinned===undefined) {
            onChoose(response.outcome)
            setManual(false);setPath('')
            if (compact) expand(false)
          }
          refresh(n=>n+1)
        } finally {setBusy(false)}
      }
      if (!space) return h('p',{className:'wa-meta'},'请先在工作空间绑定一个目录。')
      return h('div',{className:'wa-project-picker'},
        h('div',{className:'wa-project-tools'},
          h('select',{className:'wa-select',value:root,'aria-label':'选择工作空间',disabled:locked,
            onChange:e=>{
              setRoot(e.target.value);search('');setResult(null);setManual(false);setPath('')
              onChoose(null);expand(true)
            }},spaces.map(r=>h('option',{key:r.path,value:r.path,title:r.path},r.name))),
          ActionButton({small:true,disabled:locked,onClick:()=>expand(!open),title:selected?.cwd},
            selected ? (selected.cwd.startsWith(root+'/') ? selected.cwd.slice(root.length+1) : selected.cwd.split('/').pop())+' ▾' : open?'收起项目':'选择项目 ▾'),
          compact && ActionButton({small:true,disabled:locked,onClick:()=>{onChoose(null);expand(false)}},selected?'切回日常':'日常对话'),
          open && ActionButton({small:true,disabled:locked,onClick:()=>refresh(n=>n+1)},'刷新项目'),
          open && ActionButton({small:true,disabled:locked,onClick:()=>{setManual(!manual);setError('')}},manual?'取消添加':'＋ 手动添加')),
        open && h(React.Fragment,null,
          h('div',{className:'wa-meta'},root),
          manual && h('form',{className:'wa-project-tools',onSubmit:e=>{e.preventDefault();void register({cwd:path})}},
            h('input',{className:'wa-input',value:path,placeholder:'已有目录，相对路径或绝对路径',onChange:e=>setPath(e.target.value)}),
            ActionButton({type:'submit',small:true,disabled:locked || !path.trim()},'添加并选择')),
          h('input',{type:'search',className:'wa-input',placeholder:'搜索项目名或子目录',value:query,onChange:e=>search(e.target.value)}),
          result && h('div',{className:'wa-project-list'},rows.map(p=>
            h('div',{key:p.key,className:'wa-project-row','data-selected':selected?.key===p.key},
              h('button',{type:'button',disabled:locked,onClick:()=>void register(p),title:p.cwd},
                h('strong',null,p.label),
                h('small',null,[p.recent?'最近 '+new Date(p.recent).toLocaleDateString():p.plain?'普通目录':'项目',
                  selected?.key===p.key && liveCount!=null?liveCount+' 条记忆':p.count==null?'数量未知':p.count+' 条记忆'].join(' · '))),
              ActionButton({small:true,disabled:locked,'aria-label':(p.pinned?'取消置顶 ':'置顶 ')+p.label,
                onClick:()=>void register(p,!p.pinned)},p.pinned?'★ 已置顶':'☆ 置顶')))),
          result && !rows.length && h('p',{className:'wa-meta'},'未找到匹配项目，可手动添加已有目录。'),
          !result && !error && h('p',{className:'wa-meta'},'正在读取目录…'),
          (result?.truncated || result?.skipped>0) && h('p',{className:'wa-meta'},'部分目录未扫描，请使用手动添加。'),
          error && h('p',{role:'alert'},error)))
    }
