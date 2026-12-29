    function MemoryCenter(props) {
      const { state,t } = props
      const [selected, select] = useState(props.initialLibrary || '')
      const [browse, setBrowse] = useState(!!props.initialLibrary)
      const [preferredRoot, setPreferredRoot] = useState('')
      const [data, setData] = useState(null)
      const [filter, setFilter] = useState(props.filter || 'all')
      const [error, setError] = useState('')
      const [saving, setSaving] = useState(Boolean(selected))
      useEffect(() => { if (props.filter) setFilter(props.filter) }, [props.filter])
      useEffect(()=>{ if (selected) void manage(selected,'list') },[])
      async function manage(id, action, input) {
        setSaving(true)
        setError('')
        try {
          const result = await performAssistantAction('project-memory', { id, action, input })
          setData(result.state)
          return true
        } catch (err) { setError(err.message); return false }
        finally { setSaving(false) }
      }
      const catalog = state.catalog || []
      const current = catalog.find(p=>p.key===selected)
      const layer = browse ? '项目' : selected ? '空间' : '通用'
      const anchor = current || catalog.find(p=>p.space)
      const initialRoot = (state.spaces || []).filter(r=>r.name===anchor?.name && (anchor.cwd===r.path || anchor.cwd.startsWith(r.path+'/')))
        .sort((a,b)=>b.path.length-a.path.length)[0]?.path
      const choices = name => catalog.filter(p=>p.space ? name==='空间' : name==='项目')
      function switchTo(id) {
        select(id); setData(null); setFilter('all'); setError('')
        if (id) void manage(id,'list')
      }
      return h('div',{className:'wa-stack'},
        h('div',{className:'wa-card wa-stack'},
          h('div',{className:'wa-section-head'},
            h('h2',null,'记忆库'),
            h('select',{className:'wa-select',style:{width:'auto'},'aria-label':'自动记忆',disabled:!!props.busy,
              value:state.captureMode || 'smart',onChange:e=>props.runAction('capture','capture-mode',{mode:e.target.value},'已更新所有场景的记录方式')},
              h('option',{value:'smart'},'智能记录'), h('option',{value:'explicit'},'仅明确要求'), h('option',{value:'manual'},'手动管理'))),
          h('p',{className:'wa-meta'},state.captureMode==='manual'?'已关闭对话自动记录，可手动添加。':
            state.captureMode==='explicit'?'只处理以「记住」等开头的简短陈述。':'桌面和飞书自动记录明确要求及直接表达的偏好。推测先放入待确认，普通问答不自动保存。'),
          h('div',{className:'wa-library-grid'},['通用','空间','项目'].map((name,i)=>{
            const rows=choices(name)
            return h('button',{key:name,type:'button',className:'wa-chip wa-layer','aria-pressed':layer===name,
              disabled:saving || !!props.busy || (i>0 && !state.spaces?.length),
              onClick:()=>{
                if (layer===name) return
                if (i===2) setPreferredRoot(current?.space ? current.cwd : '')
                setBrowse(i===2)
                switchTo(i===1?rows[0].key:'')
              }},
              h('strong',null,name+'记忆'),h('small',null,i===0?'跨场景偏好 · 可选同步':rows.length?rows.length+' 个库 · 仅本机':i===1 || !state.spaces?.length?'先绑定工作目录':'发现项目 · 仅本机'))
          })),
          browse && h(ProjectPicker,{state,initialRoot:preferredRoot || initialRoot,applyAction:props.applyAction,selected:current,liveCount:data?.memories.length,
            disabled:saving || !!props.busy,onChoose:p=>switchTo(p?.key || '')}),
          browse && current && h('p',{className:'wa-meta'},'正在管理 · '+current.cwd),
          browse && choices('项目').length>0 && h('details',{className:'wa-meta'},
            h('summary',{style:{cursor:'pointer'}},'已保存的项目库（包括目录已移动的项目）'),
            h('select',{className:'wa-select','aria-label':'已保存的项目库',value:selected,disabled:saving || !!props.busy,
              onChange:e=>{setPreferredRoot('');switchTo(e.target.value)}},
              h('option',{value:''},'选择历史项目库'),choices('项目').map(p=>h('option',{key:p.key,value:p.key},p.name+' / '+p.cwd)))),
          selected && !browse && h('select',{className:'wa-select','aria-label':'当前记忆库',value:selected,disabled:saving || !!props.busy,
            onChange:e=>switchTo(e.target.value)},choices(layer).map(p=>h('option',{key:p.key,value:p.key},p.name+' / '+p.cwd))),
          h('p',{className:'wa-meta'},browse && !selected?'选择项目即可管理记忆，无需创建对话。':selected?'本库内容可与通用偏好一起使用，不进入 Gitee。':'正式项目资料请放在空间或项目库。自动提取的原话默认仅本机。')),
        error && h('p',{role:'alert'},error),
        browse && !selected ? null : !selected ? h(MemoryTab,props) : data ? h(MemoryTab,{key:selected,library:selected,t,state:data,privateLibrary:true,
          busy:saving?'project':'',filter,setFilter,runAction:(_,action,input)=>manage(selected,action,input)})
          : saving && h('p',null,'正在读取记忆…'))
    }

    function MemoryTab({ t, state, busy, runAction, filter, setFilter, privateLibrary, library }) {
      const [form, setForm] = useState(null)
      const now = Date.parse(state.serverTime) || Date.now()
      const [query, setQuery] = useState('')
      const [category, changeCategory] = useState('')
      const [ids, choose] = useState([])
      const [draft, preview] = useState(null)
      const memories = state.memories
      const notes = state.notes || {}
      const archive = state.archive || []
      const selected = ids.map(id=>memories.find(m=>m.id===id)).filter(Boolean)
      const [pairs,setPairs] = useState(null)
      const [scanning,setScanning] = useState(false)
      const [scanError,setScanError] = useState('')
      const [original,setOriginal] = useState([])
      const byId = new Map(memories.map(m=>[m.id,m]))
      async function review() {
        setScanning(true); setScanError('')
        try {
          const result = await performAssistantAction('review-pairs',{library})
          setPairs(result.outcome)
        } catch (error) { setScanError(error.message) }
        finally { setScanning(false) }
      }
      const suggestions = pairs?.filter(pair=>pair.ids.every((id,i)=>{
        const row=byId.get(id)
        return row?.status==='active' && !isExpiredMemory(row,now) && row.content===pair.original[i]
      }))
      function beginMerge(rows) {
        choose(rows.map(m=>m.id))
        const content=rows.map(m=>m.content)
        setOriginal(content)
        preview(content.join('；'))
        setPairs(null)
      }
      async function organize(action,input) {
        if (await runAction(action,action,input,'记忆已更新')) { choose([]); preview(null) }
      }
      const expired = memory => isExpiredMemory(memory, now)
      const counts = {
        all: memories.length, archive: archive.length,
        long: memories.filter(memory => memory.status === 'active' && memory.scope === 'long' && !expired(memory)).length,
        short: memories.filter(memory => memory.status === 'active' && memory.scope === 'short' && !expired(memory)).length,
        pending: memories.filter(memory => memory.status === 'pending').length,
        expired: memories.filter(expired).length,
      }
      const filtered = (filter==='archive'?archive:memories).filter(memory => {
        if (category && category!==memory.category) return false
        const note = notes[memory.id]
        if (![memory.content,t(`cat.${memory.category}`),note?.method,note?.session,
          note?.taskId !== undefined && note?.taskId !== null ? '#' + note.taskId : '',
          ...(note?.tags || [])].join(' ').toLowerCase().includes(query.trim().toLowerCase())) return false
        if (filter==='archive') return true
        if (filter === 'all') return true
        if (filter === 'long' || filter === 'short') {
          return memory.status === 'active' && memory.scope === filter && !expired(memory)
        }
        if (filter === 'pending') return memory.status === 'pending'
        return expired(memory)
      }).toSorted((left, right) => {
        const rank = memory => memory.status === 'pending' ? 0 : expired(memory) ? 2 : 1
        return Number(!!notes[right.id]?.pinned)-Number(!!notes[left.id]?.pinned) || rank(left) - rank(right) || Date.parse(right.updatedAt) - Date.parse(left.updatedAt)
      })

      const saveMemory = async (action, payload, successText) => {
        const ok = await runAction('memory-form', action, payload, (next, outcome) => {
          if (action === 'add-memory' && outcome && outcome.duplicate) {
            return outcome.memory && outcome.memory.status === 'pending'
              ? t('memory.duplicatePending')
              : t('memory.duplicateActive')
          }
          return successText
        })
        if (ok) {
          setForm(null)
          changeCategory(payload.category)
          setQuery('')
          setFilter('all')
        }
        return ok
      }
      const confirmMemory = (memory) => {
        void runAction(`memory-${memory.id}`, 'confirm-memory', { id: memory.id }, t('memory.confirmed'))
      }
      const ignoreMemory = (memory) => {
        if (busy !== '') return
        if (!window.confirm(t('confirm.ignoreMemory'))) return
        void runAction(`memory-${memory.id}`, 'delete-memory', { id: memory.id }, t('memory.ignored'))
      }
      const deleteMemory = (memory) => {
        if (busy !== '') return
        if (!window.confirm(t('confirm.deleteMemory'))) return
        void runAction(`memory-${memory.id}`, 'delete-memory', { id: memory.id }, t('memory.deleted'))
      }
      const promoteMemory = (memory) => {
        void runAction(`memory-${memory.id}`, 'promote-memory', { id: memory.id }, t('memory.promoted'))
      }
      const purgeExpired = () => {
        const n = counts.expired
        if (busy !== '') return
        if (!window.confirm(t('confirm.purgeExpired', { n }))) return
        void runAction('purge-expired', 'purge-expired', {}, t('memory.purged', { n }))
      }

      const items = filtered.map(memory => {
        const memoryExpired = expired(memory)
        const pending = memory.status === 'pending'
        const actions = []
        const id = memory.id
        const note = notes[id] || {}
        const button = (label,onClick) => ActionButton({small:true,disabled:!!busy,onClick},label)
        const annotate = patch => organize('annotate-memory',{id,...patch})
        if (memory.archivedAt) {
          actions.push(button('恢复',()=>organize('restore-memory',{id})),
            button('删除归档',()=>window.confirm('删除后无法恢复，相关合并将无法撤销。') && organize('erase-archive',{id})))
        } else if (pending) {
          actions.push(ActionButton({
            small: true, disabled: busy !== '',
            onClick: () => setForm({ mode: 'edit', entry: memory }),
          }, t('memory.edit')))
          actions.push(ActionButton({
            small: true, variant: 'primary', disabled: busy !== '',
            onClick: () => confirmMemory(memory),
          }, t('memory.confirm')))
          actions.push(ActionButton({
            small: true, disabled: busy !== '',
            onClick: () => ignoreMemory(memory),
          }, t('memory.ignore')))
        } else if (!memoryExpired) {
          if (memory.scope === 'short') {
            actions.push(ActionButton({
              small: true, disabled: busy !== '',
              onClick: () => promoteMemory(memory),
            }, t('memory.promote')))
          }
          actions.push(ActionButton({
            small: true, disabled: busy !== '',
            onClick: () => setForm({ mode: 'edit', entry: memory }),
          }, t('memory.edit')))
          actions.push(ActionButton({
            small: true, variant: 'danger', disabled: busy !== '',
            onClick: () => deleteMemory(memory),
          }, t('memory.delete')))
        } else {
          actions.push(ActionButton({
            small: true, variant: 'danger', disabled: busy !== '',
            onClick: () => deleteMemory(memory),
          }, t('memory.delete')))
        }
        if (!pending && !memory.archivedAt) {
          actions.push(button('归档',()=>organize('archive-memory',{id})))
          if (!memoryExpired) {
            actions.push(button(note.pinned?'取消置顶':'置顶',()=>annotate({pinned:!note.pinned})))
            if (note.parents && !note.reverted) actions.push(button('撤销合并',()=>window.confirm('归档当前内容并恢复全部原文？') && organize('undo-merge',{id})))
          }
        }
        if (!privateLibrary && !memory.archivedAt) {
          actions.push(button(note.local?'允许同步':'设为仅本机',()=>annotate({local:!note.local})))
        }
        return h('article', {
          key: memory.id,
          className: cx('wa-item', pending && 'wa-item-pending', memoryExpired && 'wa-item-expired'),
        },
        h('div', { className: 'wa-item-top' },
          h('div', { className: 'wa-tag-row' },
            h('span', { className: cx('wa-badge', memory.scope === 'long' ? 'wa-badge-accent' : 'wa-badge-warm') },
              t(`memory.scope.${memory.scope}`)),
            h('span', { className: 'wa-badge wa-badge-muted' }, t(`cat.${memory.category}`)),
            pending ? h('span', { className: 'wa-badge wa-badge-warn' }, t('memory.status.pending')) : null,
            memoryExpired ? h('span', { className: 'wa-badge wa-badge-error' }, t('memory.expiredTag')) : null),
          h('span', { className: 'wa-importance' }, t('memory.importance', { n: memory.importance }))),
        h('p', { className: 'wa-item-content' },note.pinned?'📌 ':'',memory.content),
        note.taskId !== undefined && note.taskId !== null
          ? h('p', { className: 'wa-meta' }, t('memory.sourceTask', { id: note.taskId }))
          : null,
        h('div',{className:'wa-tag-row'},
          !pending && !memoryExpired && !memory.archivedAt && h('label',null,h('input',{type:'checkbox',checked:ids.includes(id),disabled:!!busy || draft!==null,
            onChange:e=>choose(e.target.checked?[...ids,id]:ids.filter(i=>i!==id))}),' 合并'),
          h('span',{className:'wa-meta'},privateLibrary || note.local || memory.archivedAt?'仅本机':'可同步'),
          (note.tags || []).map(tag=>h('span',{key:tag,className:'wa-badge wa-badge-muted'},'#'+tag))),
        h('details', {className:'wa-meta'},
          h('summary',{style:{cursor:'pointer'}},'来源与详情 · '+(note.method || (memory.source==='proposal'?'助理提议':'历史记录'))),
          h('p',null,'更新于 '+new Date(memory.updatedAt).toLocaleString(),note.session?' · 来源会话 '+note.session:''),
          note.reason && h('p',null,note.reason),
          memory.confirmedAt && h('p',null,'确认于 '+new Date(memory.confirmedAt).toLocaleString()),
          memory.archivedAt && h('p',null,'归档于 '+new Date(memory.archivedAt).toLocaleString()),
          note.parents?.map(key=>h('p',{key},'原文 · '+([...archive,...memories].find(m=>m.id===key)?.content || '已移除'))),
          !pending && !memory.archivedAt && h('form',{onSubmit:e=>{e.preventDefault();annotate({tags:e.currentTarget.elements.tags.value})}},
            h('input',{name:'tags',className:'wa-input',placeholder:'最多 8 个标签，以空格分隔',defaultValue:(note.tags || []).join(' ')}),
            ActionButton({type:'submit',small:true,disabled:!!busy},'保存标签'))),
        note.history?.length>0 && h('details',{className:'wa-meta'},
          h('summary',{style:{cursor:'pointer'}},'正文历史 · '+note.history.length+' 个版本'),
          h('p',null,'恢复只替换正文，当前内容会保留为新版本，恢复后标为仅本机。'),
          note.history.map(version=>h('div',{className:'wa-card',key:version.key},
            h('small',null,new Date(version.changedAt).toLocaleString()+' · '+version.method+'前'),
            h('p',{className:'wa-item-content'},version.content),
            !memory.archivedAt && memory.content!==version.content && button('恢复这版正文',()=>{
              if (window.confirm('恢复这版正文并设为仅本机？')) void organize('restore-content',{id,key:version.key,expected:memory.content})
            })))),
        pending && memory.reason ? h('p', { className: 'wa-meta' }, t('memory.reason', { reason: memory.reason })) : null,
        h('div', { className: 'wa-item-meta' },
          h('span', null, t('memory.created', { date: formatShortDate(memory.createdAt, t) })),
          memory.expiresAt ? h('span', null, `· ${t('memory.expires', { date: formatShortDate(memory.expiresAt, t) })}`) : null),
        h('div', { className: 'wa-item-actions' }, ...actions))
      })

      return h('div', { className: 'wa-stack' },
        h('div', { className: 'wa-section-head' },
          h('div', null,
            h('h2', null, '记忆整理'),
            h('p', null, '置顶常用内容，勾选多条预览合并。归档内容可恢复，不参与日常检索。')),
          form === null ? ActionButton({
            variant: 'primary', onClick: () => setForm({ mode: 'add' }),
          }, `+ ${t('memory.add')}`) : null),
        h('input',{className:'wa-input',type:'search',placeholder:'搜索正文、标签、来源或分类',value:query,onChange:e=>setQuery(e.target.value)}),
        h('div',{className:'wa-category-grid'}, MEMORY_CATEGORIES.map(c=>{
          const rows=memories.filter(m=>m.category===c && !expired(m))
          const count=b=>rows.filter(m=>(m.status==='pending'?'pending':m.scope)===b).length
          const limits=state.memoryLimits?.[c]
          const amount=b=>count(b)+(limits?.[b]?'/'+limits[b]:'')
          return h('button',{key:c,type:'button',className:'wa-chip wa-layer','aria-pressed':category===c,
            onClick:()=>changeCategory(category===c?'':c)},
            h('strong',null,t(`cat.${c}`)), h('small',null,'长 '+amount('long')+' · 短 '+amount('short')+' · 待 '+amount('pending')))
        })),
        h('div',{className:'wa-quota-row'},
          h('span',{className:'wa-meta'},category?'正在查看「'+t(`cat.${category}`)+'」':'长 / 短 / 待 分别为长期、短期和待确认。各分类独立计数。'),
          category && ActionButton({small:true,onClick:()=>changeCategory('')},'显示全部分类')),
        h('details',{className:'wa-card'},
          h('summary',{style:{cursor:'pointer'}},'设置分类容量 · '+t(`cat.${category || 'preference'}`)),
          h('p',{className:'wa-meta'},'选择上方分类可分别设置。0 表示不设分类上限。每轮提示词最多选取 10 条。'),
          h('form',{className:'wa-quota-row',key:category,onSubmit:e=>{
            e.preventDefault()
            const inputs=e.currentTarget.elements
            void runAction('limits','memory-limits',{category:category || 'preference',long:+inputs.long.value,short:+inputs.short.value,pending:+inputs.pending.value},'该分类容量已更新')
          }},['long','short','pending'].map(b=>h('label',{key:b,className:'wa-field',style:{flex:1}},
            t(`memory.filter.${b}`),h('input',{className:'wa-input',type:'number',name:b,min:0,max:10000,required:true,defaultValue:state.memoryLimits?.[category || 'preference']?.[b] || 0}))),
            ActionButton({type:'submit',disabled:!!busy},'保存容量'))),
        h('div',{className:'wa-chip-row'},[...new Set([...memories,...archive].flatMap(m=>notes[m.id]?.tags || []))].map(tag=>
          h('button',{type:'button',key:tag,className:'wa-chip','aria-pressed':query===tag,onClick:()=>setQuery(query===tag?'':tag)},'#'+tag))),
        !selected.length && !form && h('div',{className:'wa-card wa-stack'},
          h('div',{className:'wa-section-head'},
            h('div',null,h('strong',null,'相似记忆检查'),h('p',{className:'wa-meta'},'仅比较当前库内期限相同的生效记录。按文字相似度提示，需手动确认。')),
            ActionButton({small:true,disabled:!!busy || scanning,onClick:review},scanning?'检查中…':'检查当前库')),
          scanError && h('p',{role:'alert'},scanError),
          suggestions && !suggestions.length && h('p',{className:'wa-meta'},'当前没有可显示的相似记忆。'),
          suggestions?.map(pair=>h('article',{className:'wa-item',key:pair.ids.join('/')},
            h('strong',null,'文字相似度 '+pair.score+'%'+(pair.conflict?' · 数值或否定表达不同，请核对':' ')),
            pair.original.map((content,i)=>h('p',{key:i,className:'wa-item-content'},content)),
            h('div',{className:'wa-item-actions'},
              ActionButton({small:true,onClick:()=>setPairs(pairs.filter(p=>p!==pair))},'本次忽略'),
              !pair.conflict && ActionButton({small:true,onClick:()=>beginMerge(pair.ids.map(id=>byId.get(id)))},'预览合并'))))),
        selected.length>0 && h('div',{className:'wa-card'},
          h('h3',null,'已选 '+selected.length+' 条 · 合并后保留原文归档'),
          selected.map(m=>h('p',{key:m.id,className:'wa-meta'},m.content)),
          draft!==null && h('textarea',{className:'wa-textarea',rows:4,value:draft,onChange:e=>preview(e.target.value)}),
          h('div',{className:'wa-item-actions'},
            ActionButton({disabled:!!busy,onClick:()=>{choose([]);preview(null)}},'取消'),
            draft===null ? ActionButton({disabled:selected.length<2,onClick:()=>beginMerge(selected)},'预览合并')
              : ActionButton({variant:'primary',disabled:!!busy || !draft.trim() || draft.length>280,
                onClick:()=>organize('merge-memory',{ids,content:draft,expected:original})},'确认合并 '+draft.length+'/280'))),
        counts.expired > 0 && h('div',null,ActionButton({
          small:true,variant:'danger',disabled:busy!=='',onClick:purgeExpired,
        },t('memory.purgeExpired',{n:counts.expired}))),
        form !== null ? h(MemoryForm, {
          key: form.mode === 'edit' ? form.entry.id : 'new',
          tags: notes[form.entry?.id]?.tags, defaultCategory:category, t, privateLibrary, initial: form.mode === 'edit' ? form.entry : null, busy, onSave: saveMemory,
          onCancel: () => setForm(null),
        }) : null,
        h('div', { className: 'wa-chip-row', role: 'group', 'aria-label': t('memory.filters') },
          ['all', 'long', 'short', 'pending', 'expired','archive'].map(id => h('button', {
            key: id, type: 'button', className: 'wa-chip', 'aria-pressed': filter === id,
            onClick: () => setFilter(id),
          }, `${id==='archive'?'归档':t(`memory.filter.${id}`)} ${counts[id]}`))),
        filtered.length === 0
          ? h('div', { className: 'wa-empty' },
            h('p', null, query || category ? '没有符合条件的记忆' : filter==='archive'?'暂无归档':t(`memory.empty.${filter}`)),
            h('p', { className: 'wa-muted' }, t('memory.emptyHint')))
          : h('div', { className: 'wa-list' }, ...items))
    }
