    function SpaceRule({rule,mode,busy,runAction}) {
      const [editing,edit] = useState(false)
      const [name,setName] = useState(rule.name)
      const [instructions,setInstructions] = useState(rule.instructions || '')
      const path = rule.path
      return h('article',{className:'wa-item'},
        h('div',{className:'wa-section-head'},
          h('strong',null,rule.name),h('span',{className:'wa-badge'},mode)),
        h('p',{className:'wa-meta'},path),
        editing ? h('div',{className:'wa-stack'},
          h('input',{className:'wa-input','aria-label':'空间名称',value:name,maxLength:40,onChange:e=>setName(e.target.value)}),
          h('textarea',{className:'wa-textarea','aria-label':'工作规范',value:instructions,rows:4,maxLength:800,
            placeholder:'例如：数据库变更附回滚脚本，提交前运行相关测试。',onChange:e=>setInstructions(e.target.value)}),
          h('p',{className:'wa-meta'},'仅保存在本机，将加入该空间项目的模型提示词。请勿填写密钥。'),
          h('div',{className:'wa-item-actions'},
            ActionButton({disabled:!!busy,onClick:()=>edit(false)},'取消'),
            ActionButton({disabled:!!busy || !name.trim(),variant:'primary',onClick:async()=>{
              if(await runAction('edit-space','edit-space',{path,name,instructions},'已保存，下轮对话生效。')) edit(false)
            }},'保存规范'))) :
          h(React.Fragment,null,
            rule.instructions && h('p',{className:'wa-item-content'},rule.instructions),
            h('div',{className:'wa-item-actions'},
              ActionButton({small:true,disabled:!!busy,onClick:()=>{setName(rule.name);setInstructions(rule.instructions || '');edit(true)}},'编辑名称与规范'),
              ActionButton({small:true,disabled:!!busy,variant:'danger',onClick:()=>{
                if(window.confirm('解绑「'+rule.name+'」？此目录的规范将移除。会话和记忆文件保留，重新绑定相同目录和类型可恢复记忆。'))
                  void runAction('unbind-space','unbind-space',{path,confirm:true},'已解绑。按原路径和类型重新绑定可恢复记忆。')
              }},'解绑目录'))))
    }

    function Spaces({ state, runAction, busy, t }) {
      const [name, setName] = useState('')
      const [path, setPath] = useState('')
      const [kind, setKind] = useState('company')
      const modes = { company: '正式项目 · 专业研发', personal: '个人项目 · 快速验证', study: '学习研究', daily: '日常助理' }
      return h('div', { className: 'wa-card', style: {display:'grid',gap:12} },
        h('h3', null, '工作空间'),
        h('p', {className:'wa-meta'}, '按目录加载工作规范与项目记忆。空间和项目内容仅存本机，飞书可保持开启。'),
        (state.spaces || []).map(rule=>h(SpaceRule,{key:rule.path,rule,mode:modes[rule.kind],busy,runAction})),
        h('input',{className:'wa-input',placeholder:'空间名称',value:name,onChange:e=>setName(e.target.value)}),
        h('input',{className:'wa-input',placeholder:'已有目录的绝对路径，包含子目录',value:path,onChange:e=>setPath(e.target.value)}),
        h('select',{className:'wa-input',value:kind,onChange:e=>setKind(e.target.value)},
          Object.entries(modes).map(([value,label])=>h('option',{key:value,value},label))),
        ActionButton({disabled:!!busy || !name || !path,onClick:async()=>{
          if (await runAction('space','bind-space',{path,name,kind},'已绑定，请新建对话。')) setPath('')
        }},'绑定工作目录'),
        state.spaces && !state.reviewed && h('div',null,
          h('p',null,'旧记忆、人格与成长目标保留在共享库，暂停同步。请在记忆页将不应上传的内容设为仅本机，并核对人格及目标。'),
          ActionButton({disabled:!!busy,onClick:()=>runAction('review','review-library',{confirm:true},'共享库已允许同步')},'我已核对，允许共享库同步至 Gitee')),
        h('p',{className:'wa-meta'},'前往「记忆」管理通用、空间和项目记忆。'))
    }
