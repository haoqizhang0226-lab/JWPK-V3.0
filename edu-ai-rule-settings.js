(() => {
  const $ = id => document.getElementById(id);
  const escape = value => String(value).replace(/[&<>"']/g, character => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[character]));
  const storageKey = 'teacher-scheduling-v32-ai-rule-settings';
  const scopes = [
    ['formal','AI排课分析黑名单'],
    ['plans','AI咨单分析黑名单']
  ];
  const prompts = [
    ['initial','新增排课提示词','分析售前咨单、续排方案和新增排课单的排课要求。结合课程、开结课日期、原始文字与图片，以及按提交顺序排列的补充要求进行分析。要求明确时按已定义的字段输出排课策略；需要确认时分别说明开结课日期和排课时间要求中的待确认问题。'],
    ['change','顾问变更单提示词','依据原课节和本次变更要求，仅分析本次变更涉及的课程和日期范围。结合变更类型、开结课日期和历次补充要求生成同一结构的排课策略；存在无法确定的条件时，用自然语言分别返回开结课日期或排课时间要求中的待确认问题。'],
    ['homeroomChange','学管变更单提示词','依据学管变更单的原课节、变更类型和排课时间要求，仅分析所选课节和目标课程。汇总可排日期、时段、课节时长和授课老师要求，生成结构化排课策略。要求不明确时，列出待确认的课程和具体问题。']
  ];

  const catalog = window.prototypeCourseCatalog;
  const paths = ['全日制','择校','高端','英联邦','橡沐','青少','英研'].flatMap(division =>
    catalog.systemsFor(division).flatMap(system=>catalog.itemsFor(division,system).map(item=>[division,system,catalog.consultCourseItem(system,item)])));
  paths.push(['英联邦','英联邦学科','IB'],['橡沐','橡沐学科','AP'],['橡沐','橡沐语培','SAT'],['橡沐','橡沐语培','GRE']);
  const courseItems = new Map(paths.map(([division,system,item])=>[item,[division,catalog.planSystemLabel(system),item]]));
  const courses = [...courseItems.values()];

  function read() {
    try {return JSON.parse(localStorage.getItem(storageKey)||'null')||{};}
    catch {return {};}
  }

  function save(section,key,value,status) {
    try {
      const saved=read();
      const nextValue=typeof value==='function'?value(saved):value;
      const next={...saved,[section]:{...saved[section],[key]:nextValue}};
      localStorage.setItem(storageKey,JSON.stringify(next));
      status.textContent='已保存';
      return true;
    } catch {
      status.textContent='保存失败，请重试。';
      return false;
    }
  }

  function heading(title) {
    return '<div class="smart-config-crumb">排课规则配置 <span>／</span> '+title+'</div>'+
      '<div class="smart-config-heading"><h1>'+title+'</h1></div>';
  }

  const classTypes=['1V1','自组班','预设班'];
  const courseLabel=item=>courseItems.get(item)?.join(' / ')||item;
  const dimensions={
    courseItems:{label:'课程项',choices:courses.map(([, ,item])=>item),description:courseLabel},
    classTypes:{label:'班型',choices:classTypes,description:value=>value}
  };
  const dimensionLabel=(scope,name)=>scope==='plans'&&name==='classTypes'?'咨单类型':dimensions[name].label;
  function blacklist(scope,settings=read()) {
    const saved=settings.blacklists?.[scope];
    if(saved&&!Array.isArray(saved))return {courseItems:[],classTypes:[],...saved};
    return {
      courseItems:[...new Set((saved||[]).map(entry=>entry.item).concat(settings.disabledCourseItems?.[scope]||[]))],
      classTypes:[...new Set((saved||[]).map(entry=>entry.classType).filter(type=>classTypes.includes(type)))]
    };
  }

  function blacklistForm(scope,name) {
    const {choices,description}=dimensions[name];
    const label=dimensionLabel(scope,name);
    const id=`aiBlacklist-${scope}-${name}`;
    const options=choices.map(value=>`<option value="${escape(value)}">${escape(description(value))}</option>`).join('');
    return `<form class="smart-config-card ai-rule-card ai-blacklist-dimension" data-blacklist-dimension="${name}" aria-labelledby="${id}">
      <header><h3 id="${id}">${label}黑名单</h3></header>
      <div class="ai-blacklist-controls"><label>${label}<select name="${name}" aria-label="${label}"><option value="">请选择${label}</option>${options}</select></label>
        <button type="button" data-add-blacklist>添加${label}</button></div>
      <div class="smart-config-table-wrap"><table class="smart-config-table ai-rule-table">
        <thead><tr><th scope="col">${label}</th><th scope="col">操作</th></tr></thead><tbody></tbody>
      </table></div>
      <footer><span role="status"></span><button type="submit" class="smart-config-primary">保存黑名单</button></footer>
    </form>`;
  }

  function blacklistSection(scope,title) {
    return `<section class="ai-blacklist-section" data-analysis-scope="${scope}" aria-labelledby="aiBlacklist-${scope}">
      <h2 id="aiBlacklist-${scope}">${title}</h2>
      <div class="ai-blacklist-dimensions">${Object.keys(dimensions).map(name=>blacklistForm(scope,name)).join('')}</div>
    </section>`;
  }

  function promptCard(key,title,defaultPrompt) {
    const saved=read().prompts?.[key];
    return `<article class="smart-config-card ai-prompt-card" data-analysis-prompt="${key}">
      <header><h3>${escape(title)}</h3><span class="ai-prompt-state" data-custom="${saved!=null}">${saved==null?'默认':'已配置'}</span></header>
      <div class="ai-prompt-summary"><p>${escape(saved??defaultPrompt)}</p>
        <button type="button" class="ai-prompt-edit" aria-label="编辑${escape(title)}" aria-haspopup="dialog">编辑</button></div>
    </article>`;
  }

  $('aiRulesPage').innerHTML=heading('AI规则配置')+scopes.map(([key,title])=>blacklistSection(key,title)).join('')+
    `<section class="ai-prompt-management"><h2>AI提示词管理</h2>
      <div class="ai-prompt-grid">${prompts.map(values=>promptCard(...values)).join('')}</div>
      <dialog class="smart-config-card ai-prompt-dialog" id="aiPromptDialog" aria-labelledby="aiPromptDialogTitle">
        <form class="ai-rule-card"><header><h2 id="aiPromptDialogTitle"></h2>
          <button type="button" class="ai-prompt-close" data-close-prompt aria-label="关闭">×</button></header>
          <div class="ai-prompt-editor"><textarea name="prompt" aria-labelledby="aiPromptDialogTitle" rows="9" maxlength="12000" required autofocus></textarea></div>
          <footer><span role="status"></span><button type="button" class="ai-prompt-cancel" data-close-prompt>取消</button>
            <button type="submit" class="smart-config-primary">保存提示词</button></footer>
        </form>
      </dialog>
    </section>`;

  for (const form of document.querySelectorAll('form[data-blacklist-dimension]')) {
    const scope=form.closest('[data-analysis-scope]').dataset.analysisScope;
    const name=form.dataset.blacklistDimension;
    const {description}=dimensions[name];
    const label=dimensionLabel(scope,name);
    const status=form.querySelector('[role="status"]');
    const body=form.querySelector('tbody');
    const picker=form.elements.namedItem(name);
    const entries=[...blacklist(scope)[name]];
    function renderEntries(){
      body.innerHTML=entries.map((value,index)=>'<tr><td>'+escape(description(value))+'</td>'+
        '<td><button type="button" class="ai-blacklist-remove" data-remove-blacklist="'+index+'" aria-label="移除 '+escape(value)+'">移除</button></td></tr>').join('')||
        '<tr class="ai-blacklist-empty"><td colspan="2">暂无'+label+'黑名单</td></tr>';
    }
    form.addEventListener('click',event=>{
      const button=event.target.closest('button');
      if(button?.hasAttribute('data-add-blacklist')){
        const value=picker.value;
        if(!value){status.textContent='请选择'+label;picker.focus();return;}
        if(entries.includes(value)){status.textContent=label+'已在黑名单中';return;}
        entries.push(value);
      }else if(button?.hasAttribute('data-remove-blacklist')){
        entries.splice(Number(button.dataset.removeBlacklist),1);
      }else return;
      renderEntries();
      status.textContent='有未保存的修改';
    });
    renderEntries();
    form.addEventListener('submit',event=>{
      event.preventDefault();
      save('blacklists',scope,saved=>({...blacklist(scope,saved),[name]:entries}),status);
    });
  }

  const promptDialog=$('aiPromptDialog');
  const promptForm=promptDialog.querySelector('form');
  const promptInput=promptForm.elements.namedItem('prompt');
  const promptStatus=promptForm.querySelector('[role="status"]');
  let activePromptCard;
  for(const card of document.querySelectorAll('[data-analysis-prompt]')){
    card.querySelector('.ai-prompt-edit').addEventListener('click',()=>{
      activePromptCard=card;
      $('aiPromptDialogTitle').textContent=card.querySelector('h3').textContent;
      promptInput.value=card.querySelector('.ai-prompt-summary p').textContent;
      promptStatus.textContent='';
      promptDialog.showModal();
    });
  }
  promptForm.querySelectorAll('[data-close-prompt]').forEach(button=>
    button.addEventListener('click',()=>promptDialog.close()));
  promptInput.addEventListener('input',()=>{promptStatus.textContent='';});
  promptForm.addEventListener('submit',event=>{
    event.preventDefault();
    const value=promptInput.value.trim();
    if(!value){promptStatus.textContent='请填写提示词。';promptInput.focus();return;}
    if(!save('prompts',activePromptCard.dataset.analysisPrompt,value,promptStatus))return;
    activePromptCard.querySelector('.ai-prompt-summary p').textContent=value;
    const state=activePromptCard.querySelector('.ai-prompt-state');
    state.textContent='已配置';
    state.dataset.custom='true';
    promptDialog.close();
  });

  window.schedulingAiRules = {
    isEnabled(scope,item,classType) {
      const normalized=item==='高端竞赛'?'高阶竞赛':item;
      const type=/^1v1/i.test(classType||'')?'1V1':classType;
      const excluded=blacklist(scope);
      return !excluded.courseItems.includes(normalized)&&!excluded.classTypes.includes(type);
    },
    promptFor(key) {
      return read().prompts?.[key]??prompts.find(([type])=>type===key)?.[2];
    }
  };
})();
