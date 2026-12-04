(() => {
  const byId = id => document.getElementById(id);
  const studentHash = '#student=VA100078710';
  const student = {
    student: '授课反馈产品验收', studentNo: 'S100078710', customerNo: 'VA100078710',
    school: '唯寻西南', grade: '8年级', teacher: '李春玲', tag: '黑金',
  };
  const classPrefix = '授课反馈产品验收-英联邦学科-ALEVEL-';
  const alevelPackage = '英联邦-英联邦学科-ALEVEL-1v1';
  const gcsePackage = '英联邦-英联邦学科-GCSE-1v1';
  const ieltsPackage = '英联邦-英联邦学科-雅思-1V1';
  const room = '雅仕-37F-艾克塞特学院（多媒体）';
  const diagnostic = {course:'ALEVEL-数学-AQA-线上',teacher:'李春玲',className:'测试前测',classNo:'01077804261119-0003',type:'diagnostic',medal:true,room:''};
  const accounting = {course:'ALEVEL-会计-EDX-线下',teacher:'李春玲',className:classPrefix+'会计-1v1',type:'regular',medal:true};
  const advancedMath = {course:'ALEVEL-高数-WJEC-线上',teacher:'出师签约测试5',className:classPrefix+'高数-1v1',classNo:'01077801260917-0001',type:'regular',room:'111雅仕-1F上层-Seattle（多媒体）111'};
  const computing = {course:'ALEVEL-计算机-AQA-线上',teacher:'常竞文',className:classPrefix+'计算机-1v1',classNo:'01077801260826-0001',type:'regular',change:true,room:''};
  const aprilClass={classNo:'01086201260428-0001',className:student.student+'-英联邦语培-雅思-阅读&听力&写作-1v1',
    package:ieltsPackage,type:'regular',teacher:'李春玲',medal:true};
  const aprilLessons=[
    ...[19,18,16,15,14].map(day=>({...aprilClass,course:'雅思-听力-线下',date:'2026-04-'+day,time:'13:30-15:30',homeworkAssigned:day===19})),
    {...aprilClass,package:alevelPackage,course:'ALEVEL-商务-OCR-线上',className:classPrefix+'商务-1v1',classNo:'01077801260414-0002',date:'2026-04-14',time:'10:30-10:45'},
    ...[13,12,10].map(day=>({...aprilClass,course:'雅思-阅读-线上',date:'2026-04-'+day,time:'10:30-12:30',homeworkAssigned:day===13})),
    {...aprilClass,package:alevelPackage,course:'ALEVEL-计算机-AQA-线上',className:classPrefix+'商务&计算机-1v1',classNo:'01077801260409-0002',date:'2026-04-13',time:'08:20-10:20'}
  ];
  const cancelledKey='homeroom-cancelled-lessons:'+student.customerNo;
  function readCancelledIds(){
    try {return new Set(JSON.parse(localStorage.getItem(cancelledKey)||'[]'));}
    catch {return new Set();}
  }
  const cancelledIds=readCancelledIds();
  const lessons = [
    {...diagnostic,date:'2026-11-29',time:'18:30-20:30',homeworkAssigned:true},
    {...diagnostic,date:'2026-11-29',time:'10:30-12:30'},
    {...diagnostic,date:'2026-11-22',time:'10:30-12:30'},
    {...diagnostic,date:'2026-11-22',time:'08:20-10:20'},
    {...computing,date:'2026-11-20',time:'00:00-01:00'},
    {...accounting,date:'2026-10-29',time:'13:30-15:30',classNo:'01077801261020-0004',room,roomCampus:'雅仕校区'},
    {...accounting,date:'2026-10-21',time:'13:30-15:30',classNo:'01077801261020-0002',room:'数学2',roomCampus:'雅仕校区'},
    {...accounting,date:'2026-10-21',time:'10:30-12:30',classNo:'01077801261020-0002',room,roomCampus:'雅仕校区'},
    {...advancedMath,date:'2026-09-25',time:'10:30-12:30'},
    {...advancedMath,date:'2026-09-24',time:'10:30-12:30'},
    {...computing,date:'2026-11-27',time:'08:20-10:20',homeworkAssigned:true},
    {...computing,date:'2026-11-27',time:'13:30-15:30'},
    {...accounting,date:'2026-11-28',time:'16:00-18:00',classNo:'01077801261020-0004',campus:'雅仕校区',room,change:true},
    {...computing,course:'ALEVEL-物理-AQA-AS-线上',className:classPrefix+'物理-1v1',classNo:'01077801260826-0002',date:'2026-11-25',time:'08:20-10:20'},
    {...computing,package:gcsePackage,course:'GCSE-数学-CAIE-GCSE-线上',className:'授课反馈产品验收-英联邦学科-GCSE-数学-1v1',classNo:'01077801260826-0003',date:'2026-11-24',time:'08:20-10:20'},
    {...computing,package:gcsePackage,course:'GCSE-物理-AQA-GCSE-线上',className:'授课反馈产品验收-英联邦学科-GCSE-物理-1v1',classNo:'01077801260826-0004',date:'2026-11-24',time:'10:30-12:30'},
    ...aprilLessons,
  ].map((lesson,index) => {
    const id = index + 1;
    const lock = window.studentSlotLocks.forLesson(student.customerNo, id);
    return {package:alevelPackage,...lesson,id,orderNo:lesson.change?'ORD-202611-'+lesson.classNo.slice(-4):'ORD-'+lesson.classNo,
      cancelled:cancelledIds.has(id)||Boolean(lock)};
  });
  const fixtureLessonCount=lessons.length;
  const roomStateKey='homeroom-classroom-schedule-v1:'+student.customerNo;
  const roomAssignmentDelay=30_000;
  let savedRoomStates={};
  try { savedRoomStates=JSON.parse(localStorage.getItem(roomStateKey)||'{}')||{}; }
  catch { /* The prototype can still allocate rooms during the current session. */ }
  for(const lesson of lessons){
    const saved=savedRoomStates[lesson.id];
    if(saved&&!lesson.cancelled)Object.assign(lesson,saved);
  }
  function saveRoomState(lesson){
    if(!lesson.roomAssignmentAt&&!Object.hasOwn(savedRoomStates,lesson.id))return;
    if(lesson.cancelled)delete savedRoomStates[lesson.id];
    else{
      const {course,date,time,campus,room,roomCampus,roomAssignmentAt,preferMultimedia,preferredRoomBuilding,preferredRoomFloor}=lesson;
      savedRoomStates[lesson.id]={course,date,time,campus,room,roomCampus,roomAssignmentAt,preferMultimedia,preferredRoomBuilding,preferredRoomFloor};
    }
    try {localStorage.setItem(roomStateKey,JSON.stringify(savedRoomStates));}
    catch { /* Keep the current session usable when storage is disabled. */ }
  }
  window.readHomeroomStudentLessons=name=>name===student.student
    ? lessons.filter(lesson=>!lesson.cancelled).map(lesson=>({...lesson})): [];
  const roomsByCampus = new Map([
    ['舜元中心',['舜元 101','舜元 102','舜元 103']],
    ['雅仕校区',[room,'数学2','雅仕 302']],
    ['鸿寿校区',['鸿寿 201','鸿寿 202']],
    ['浦东校区',['浦东 101','浦东 102']],
    ['苏悦校区',['苏悦 201','苏悦 202']],
  ]);
  // 原型中的其他课表占用，用于演示教师冲突和教室替换。
  const otherBookings = [
    {teacher:'常竞文',date:'2026-11-20',time:'10:30-12:30'},
    {campus:'舜元中心',room:'舜元 101',date:'2026-11-20',time:'00:00-01:00'},
    {campus:'雅仕校区',room:'数学2',date:'2026-11-20',time:'00:00-01:00'},
  ];

  let scope = 'mine';
  let studentStatus = 'all';
  let lessonType = 'all';
  const filters = byId('hrFilters');
  const batchButton = byId('hrBatchChange');
  const batchDialog = byId('hrBatchDialog');
  const batchConfirm=byId('hrConfirmBatchLessons');
  const heldSlotsDialog=byId('hrHeldSlotsDialog');
  const batchActionsByType={
    time:[['time','人工排课'],['replan','智能排课']]
  };
  const changeSubmitLabels={
    cancel:'确认取消',hold:'确认取消并保留时段',replan:'确认取消重排',
    location:'确认修改',time:'确认修改',teacher:'发起教务排课'
  };
  let batchChangeType='';
  let batchChangeLabel='';
  let singleTimeRooms=new Map();
  const batchCourses = byId('hrBatchCourses');
  const batchRows = byId('hrBatchRows');
  const selectAll = byId('hrSelectLessons');
  const batchLocationDialog = byId('hrBatchLocationDialog');
  const batchLocationForm = byId('hrBatchLocationForm');
  const batchLocationFields = batchLocationForm.elements;
  const batchLocationMessage = byId('hrBatchLocationMessage');
  const batchCampusField = byId('hrBatchCampusField');
  const submitBatchLocation = byId('hrSubmitBatchLocation');
  const batchOperationDialog = byId('hrBatchOperationDialog');
  const batchOperationForm = byId('hrBatchOperationForm');
  const batchOperationFields = batchOperationForm.elements;
  const batchOperationLessons=byId('hrBatchOperationLessons');
  const batchMethods=byId('hrBatchMethods');
  const batchTimeEditor=byId('hrBatchTimeEditor');
  const batchReplanTarget=byId('hrBatchReplanTarget');
  const singleReplanTarget=byId('hrSingleReplanTarget');
  let readBatchTarget=()=>null;
  let readSingleTarget=()=>null;
  const batchAiFields = byId('hrBatchAiFields');
  const batchOperationNotice = byId('hrBatchOperationNotice');
  const holdLessonNotice=byId('hrHoldLessonNotice');
  const submitBatchOperation = byId('hrSubmitBatchOperation');
  let batchOperation = '';
  const lessonRows = byId('hrLessonRows');
  const lessonTabs = byId('hrDetailTabs');
  const lessonDialog = byId('hrLessonDialog');
  const lessonChangeMenu = byId('hrLessonChangeMenu');
  const lessonEditForm = byId('hrLessonEditForm');
  const lessonFields = lessonEditForm.elements;
  const originalLesson = byId('hrOriginalLesson');
  const changeTimeFields = byId('hrChangeTimeFields');
  const adjustmentMode = byId('hrLessonTimeMode');
  const changeModeField = byId('hrChangeModeField');
  const replanFields = byId('hrReplanFields');
  const lessonChangeStatus = byId('hrLessonChangeStatus');
  const refundedMinutesByOrder = new Map();
  const minutesOf = time => Number(time.slice(0,2)) * 60 + Number(time.slice(3,5));
  const durationOf = (start, end) => minutesOf(end) - minutesOf(start);
  function endAfter(start, duration) {
    const end = minutesOf(start) + duration;
    if (!start || !(duration > 0) || end > 1440) return '';
    return `${String(Math.floor(end / 60)).padStart(2,'0')}:${String(end % 60).padStart(2,'0')}`;
  }
  const hoursText = minutes => Number((minutes / 60).toFixed(2)) + ' 小时';
  const locationFields = byId('hrLessonLocationFields');
  const changeReasonGroups={
    cancel:byId('hrCancelLessonReasons'),
    hold:byId('hrHoldLessonReason'),
    teacher:byId('hrTeacherChangeReasons')
  };
  const fixedChangeReasons={hold:'不可抗力客观原因/换排标签',replan:'换排标签'};
  const submitLessonEdit=byId('hrSubmitLessonEdit');
  const conflictPanel = byId('hrLessonConflict');
  const conflictMessage = byId('hrLessonConflictMessage');
  const singleClassroom = byId('hrSingleClassroom');
  const batchClassroom = byId('hrBatchClassroom');
  let editingLesson = null;
  let initialLessonValues = null;
  let roomCampus = '';
  const aiChangeDialog = document.createElement('dialog');
  aiChangeDialog.className = 'hr-order-form-dialog hr-change-frame-dialog';
  aiChangeDialog.setAttribute('aria-label', '变更排课');
  document.body.append(aiChangeDialog);
  let nextLessonId = lessons.length + 1;
  const escape = value => String(value ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  let appliedFilters = new FormData(filters);

  function setupTabs(attribute, onChange) {
    const buttons = [...document.querySelectorAll('['+attribute+']')];
    buttons.forEach(button => button.addEventListener('click', () => {
      buttons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
      onChange(button.getAttribute(attribute));
    }));
  }

  function renderStudents() {
    const found = ['mine','matched'].includes(scope) && ['all','waiting'].includes(studentStatus) &&
      [...appliedFilters].every(([key,value]) => !value.trim() || student[key].toLowerCase().includes(value.trim().toLowerCase()));
    byId('hrStudentRow').hidden = !found;
    byId('hrStudentEmpty').hidden = found;
    byId('hrStudentCount').textContent = found ? '1' : '0';
  }

  function showPage() {
    const detail = window.location.hash === studentHash;
    if (detail) renderLessons();
    const scheduling = ['#my-scheduling', '#renewal-plans'].includes(window.location.hash);
    const approvals = window.location.hash === '#lesson-approvals';
    byId('hrListPage').hidden = detail || scheduling || approvals;
    byId('hrLessonApprovalsPage').hidden = !approvals;
    byId('hrDetailPage').hidden = !detail;
    byId('hrSchedulingPage').hidden = !scheduling;
    if (scheduling || approvals) byId('hrStudentMenu').removeAttribute('aria-current');
    else byId('hrStudentMenu').setAttribute('aria-current', 'page');
    if (!detail && lessonDialog.open) lessonDialog.close();
    if (!detail && batchLocationDialog.open) batchLocationDialog.close();
    if (!detail && batchOperationDialog.open) batchOperationDialog.close();
    if (!detail && batchDialog.open) batchDialog.close();
    if (!detail && aiChangeDialog.open) aiChangeDialog.close();
    window.scrollTo(0,0);
  }
  function latestLessonFirst(a,b) {
    return b.date.localeCompare(a.date) || b.time.localeCompare(a.time);
  }
  function updateSelection() {
    const total = batchRows.querySelectorAll('tr:not([hidden]) input').length;
    const visibleSelected = batchRows.querySelectorAll('tr:not([hidden]) input:checked').length;
    const selected = batchRows.querySelectorAll('input:checked').length;
    selectAll.disabled = total === 0;
    selectAll.checked = total > 0 && visibleSelected === total;
    selectAll.indeterminate = visibleSelected > 0 && visibleSelected < total;
    batchConfirm.disabled=selected===0;
  }
  function renderLessons() {
    const rows = lessons.filter(lesson => !lesson.cancelled &&
      (lessonType === 'all' || lesson.type === lessonType)).sort(latestLessonFirst);
    lessonRows.innerHTML = rows.map(lesson => `<tr>
      <td>${escape(lesson.date)}</td><td>${escape(lesson.time)}</td>
      <td><span class="hr-course-name"><i aria-hidden="true">★</i>${escape(lesson.course)}</span></td>
      <td>${lesson.medal?`<span class="hr-teacher-medal"><i aria-hidden="true">🏅</i>${escape(lesson.teacher)}</span>`:escape(lesson.teacher)}</td>
      <td>${lesson.type==='diagnostic'?escape(lesson.className):`<span class="hr-lesson-class">${escape(lesson.className)}</span>`}</td>
      <td>${escape(lesson.classNo)}</td><td>${[lesson.campus,lesson.room].filter(Boolean).map(escape).join(' · ')}${lesson.roomAssignmentAt&&!lesson.cancelled?' <span class="hr-room-pending">待分配</span>':''}</td><td>李春玲</td>
      <td>${lesson.confirmed ? '已确认' : '未确认'}</td>
      <td><div class="hr-row-actions">
        <button type="button" class="hr-button hr-primary" data-edit-lesson="${lesson.id}" popovertarget="hrLessonChangeMenu">变更</button>
        <span class="hr-homework${lesson.homeworkAssigned?' is-assigned':''}" title="${lesson.homeworkAssigned?'已布置作业':'未布置作业'}">作业</span>
      </div></td>
    </tr>`).join('') || '<tr><td class="hr-empty" colspan="10">暂无课节</td></tr>';
    byId('hrLessonCount').textContent = String(rows.length);
  }
  function openBatchDialog(type,label) {
    batchChangeType=type;
    batchChangeLabel=label;
    byId('hrBatchTitle').textContent=label;
    const rows = lessons.filter(lesson => !lesson.cancelled).sort(latestLessonFirst);
    const courseNames = rows.map(lesson => lesson.course.replace(/-(线上|线下|OMO)$/, ''));
    const availableCourses = [...new Set(courseNames)];
    batchCourses.innerHTML = '<button type="button" data-batch-course="" aria-pressed="true">全部</button>' +
      availableCourses.map(name => `<button type="button" data-batch-course="${escape(name)}" aria-pressed="false">${escape(name)}</button>`).join('');
    batchRows.innerHTML = rows.map((lesson,index) => `<tr data-batch-course="${escape(courseNames[index])}">
      <td><input type="checkbox" value="${lesson.id}" aria-label="选择 ${escape(lesson.date)} ${escape(lesson.time)} ${escape(lesson.course)}"></td>
      <td>${escape(lesson.date)}</td><td>${escape(lesson.time)}</td><td>${escape(lesson.course)}</td>
      <td>${escape(lesson.teacher)}</td><td>${escape(lesson.className)}</td>
      <td>${[lesson.campus,lesson.room].filter(Boolean).map(escape).join(' · ') || '--'}</td>
    </tr>`).join('') || '<tr><td class="hr-empty" colspan="7">暂无可变更课节</td></tr>';
    updateSelection();
    batchDialog.showModal();
  }

  const heldRows=byId('hrHeldSlotsRows');
  function formatHeldCountdown(expiresAt, now){
    const seconds=Math.max(0,Math.ceil((expiresAt-now)/1000));
    const units=[Math.floor(seconds/3600),Math.floor(seconds/60)%60,seconds%60];
    return units.map((value,index)=>String(value).padStart(2,'0')+'hms'[index]).join(' ');
  }
  function updateHeldCountdowns(){
    const now=Date.now();
    for(const cell of heldRows.querySelectorAll('[data-held-expiry]')){
      const expiresAt=Number(cell.dataset.heldExpiry);
      if(expiresAt<=now){
        renderHeldSlotList();
        renderLessons();
        return;
      }
      cell.textContent=formatHeldCountdown(expiresAt,now);
    }
  }
  function renderHeldSlotList(){
    const records=window.studentSlotLocks.listFor(student.customerNo)
      .sort((a,b)=>a.date.localeCompare(b.date)||a.time.localeCompare(b.time));
    const formatExpiry=new Intl.DateTimeFormat('zh-CN',{
      timeZone:'Asia/Shanghai',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hour12:false
    });
    const groups=new Map();
    const now=Date.now();
    for(const lock of records){
      const source=lessons.find(lesson=>lock.id===`${student.customerNo}:${lesson.id}`);
      const course=lock.course||source?.course||'—';
      const campus=lock.campus||source?.campus||source?.roomCampus||'';
      const active=!lock.used&&lock.expiresAt>now;
      const key=JSON.stringify([course,lock.teacher,active]);
      if(!groups.has(key))groups.set(key,{course,teacher:lock.teacher,active,records:[]});
      groups.get(key).records.push({...lock,course,campus});
    }
    const heldSlotGroups=[...groups.values()].sort((a,b)=>Number(b.active)-Number(a.active));
    heldRows.innerHTML=heldSlotGroups.map((group,index)=>{
      const hours=group.records.reduce((sum,lock)=>sum+durationOf(...lock.time.split('-')),0)/60;
      const expiry=Math.min(...group.records.map(lock=>lock.usedAt||lock.expiresAt));
      const popoverId=`hrHeldTimes-${index}`;
      const times=group.records.map(lock=>{
        const weekday='日一二三四五六'[new Date(`${lock.date}T00:00:00Z`).getUTCDay()];
        return `<li>${escape(lock.date)}（周${weekday}） ${escape(lock.time)}</li>`;
      }).join('');
      return `<tr>
        <td>${escape(group.teacher)}</td>
        <td>${escape(group.course)}</td>
        <td>${group.active?Number(hours.toFixed(2)):0} 课时</td>
        <td><span class="hr-held-state${group.active?' is-active':''}">${group.active?'有效':'失效'}</span></td>
        <td title="最早失效时间">${formatExpiry.format(expiry)}</td>
        <td class="hr-held-countdown"${group.active?` data-held-expiry="${expiry}"`:''}>${formatHeldCountdown(group.active?expiry:now,now)}</td>
        <td>
          <div class="hr-held-action-buttons">
            <button type="button" class="hr-service-link" popovertarget="${popoverId}">查看时段</button>
          </div>
          <div class="hr-held-times" id="${popoverId}" popover aria-label="保留时段"><ul>${times}</ul></div>
        </td>
      </tr>`;
    }).join('')||'<tr><td class="hr-empty" colspan="7">暂无保留时段</td></tr>';
  }
  function selectedBatchLessons() {
    const selectedIds = new Set([...batchRows.querySelectorAll('input:checked')].map(input => Number(input.value)));
    return lessons.filter(lesson => !lesson.cancelled && selectedIds.has(lesson.id));
  }

  function mountBatchReasons(host,type) {
    host.replaceChildren();
    const template=changeReasonGroups[type];
    if(!template)return;
    const group = template.cloneNode(true);
    const prefix = host.id + '-';
    group.id = prefix + template.id;
    for (const label of group.querySelectorAll('[id]')) label.id = prefix + label.id;
    for (const part of group.querySelectorAll('[aria-labelledby]')) {
      part.setAttribute('aria-labelledby', prefix + part.getAttribute('aria-labelledby'));
    }
    group.querySelectorAll('input[type="checkbox"]').forEach(option=>{option.checked=option.defaultChecked;});
    group.hidden = false;
    group.disabled = false;
    if(type==='teacher')mountSpecifiedCourses(group,selectedBatchLessons(),{sharedReason:true});
    host.replaceChildren(group);
  }

  function mountSpecifiedCourses(group,selected,{sharedReason=false}={}){
    const courses=new Map();
    for(const lesson of selected){
      if(!courses.has(lesson.course))courses.set(lesson.course,[]);
      courses.get(lesson.course).push(lesson.teacher);
    }
    const reasonField='<label class="hr-lesson-field"><span>指定原因 <b aria-hidden="true">*</b></span><textarea data-teacher-reason required rows="2" maxlength="200" placeholder="请输入具体的指定理由"></textarea></label>';
    group.querySelector('[data-specified-courses]').innerHTML=[...courses].map(([course,teachers])=>{
      const options=Object.keys(window.prototypeTeacherProfiles).filter(name=>
        !teachers.some(teacher=>window.studentSlotLocks.sameTeacher(teacher,name)));
      return `<section class="hr-specified-course" data-specified-course="${escape(course)}">
        <strong>${escape(course)}</strong>
        <div class="hr-specified-course-fields${sharedReason?' hr-specified-course-fields-shared':''}">
          <label class="hr-lesson-field"><span>指定授课老师 <b aria-hidden="true">*</b></span><select data-teacher-name required>
            <option value="">请选择授课老师</option>${options.map(name=>`<option value="${escape(name)}">${escape(name)}</option>`).join('')}
          </select></label>
          ${sharedReason?'':reasonField}
        </div>
      </section>`;
    }).join('')+(sharedReason?reasonField:'');
  }

  function applySpecifiedTeachers(selected,specifiedTeachers){
    return selected.map(lesson=>{
      const teacher=specifiedTeachers.find(entry=>entry.course===lesson.course);
      return {...lesson,specifiedTeacher:teacher?.name||'',specifiedTeacherReason:teacher?.reason||''};
    });
  }

  function syncChangeReasons(type,form){
    const group=form.querySelector('.hr-change-reasons:not([hidden])');
    const fixed=fixedChangeReasons[type];
    const reasons=fixed?[fixed]:group?[...group.querySelectorAll('input[name="changeReason"]:checked')].map(input=>input.value):[];
    const required=Boolean(group&&!fixed&&!reasons.length);
    const hint=group?.querySelector('[data-change-reason-required]');
    if(hint)hint.hidden=!required;
    const specified=group?.querySelector('.hr-specified-teacher-fields');
    const needsTeacher=reasons.includes('指定老师');
    if(specified)specified.hidden=specified.disabled=!needsTeacher;
    const sharedReason=specified?.querySelector('[data-specified-courses] > label [data-teacher-reason]');
    const specifiedTeachers=needsTeacher?[...specified.querySelectorAll('[data-specified-course]')].map(card=>({
      course:card.dataset.specifiedCourse,
      name:card.querySelector('[data-teacher-name]').value,
      reason:(sharedReason||card.querySelector('[data-teacher-reason]')).value.trim()
    })):[];
    const missingTeacher=needsTeacher&&(!specifiedTeachers.length||specifiedTeachers.some(({name,reason})=>!name||!reason));
    return {reasons,specifiedTeachers,incomplete:required||missingTeacher};
  }

  const totalLessonMinutes = selected => selected.reduce((total, lesson) => total + durationOf(...lesson.time.split('-')), 0);



  function mountReplanTarget(host,selected,onChange,{batch=false}={}){
    const packages=new Map();
    for(const lesson of selected){
      if(!packages.has(lesson.package))packages.set(lesson.package,[]);
      packages.get(lesson.package).push(lesson);
    }
    host.innerHTML=`<section class="hr-target-course" aria-label="目标课程">
      ${window.lessonChangeCard.heading('目标课程')}
      <div class="lesson-change-module-body" data-replan-groups></div>
    </section>`;
    const groups=host.querySelector('[data-replan-groups]');
    const schedule=mountReplanSchedule(onChange,batch);
    const packageForms=[...packages].map(([packageName,source])=>mountReplanPackage(groups,packageName,source,onChange));
    groups.append(schedule.element);
    return ()=>{
      const forms=packageForms.map(form=>form());
      const targets=forms.flatMap(form=>form.targets);
      const plan=schedule.read(targets);
      const hasLessons=plan?.method==='direct'?plan.rows.length>0:targets.some(target=>target.minutes>0);
      return forms.every(form=>form.complete)&&hasLessons&&plan?{targets,plan}:null;
    };
  }

  let replanControlNumber=0;
  const automaticReplanRoom={auto:true,room:'',preferMultimedia:false,preferredRoomBuilding:'',preferredRoomFloor:''};

  const singleTimePreferences=mountAutomaticRoomPreferences(byId('hrSingleTimePreferences'));
  const batchTimePreferences=mountAutomaticRoomPreferences(byId('hrBatchTimePreferences'));

  function mountAutomaticRoomPreferences(host){
    host.classList.add('hr-replan-ai-room');
    host.innerHTML=`<strong>教室偏好</strong>
      <label class="hr-auto-room"><input type="checkbox">优先多媒体</label>
      <label>教室楼栋 <select aria-label="偏好楼栋" data-preferred-building></select></label>
      <label>教室楼层 <select aria-label="偏好楼层" data-preferred-floor></select></label>`;
    const multimedia=host.querySelector('input');
    const building=host.querySelector('[data-preferred-building]');
    const floor=host.querySelector('[data-preferred-floor]');
    let rooms=[];
    building.addEventListener('input',()=>{
      floor.value='';
      syncRoomPreferenceOptions(building,floor,rooms,!host.hidden);
    });
    return {sync(campuses,visible){
      host.hidden=!visible;
      rooms=campuses.flatMap(campus=>roomsByCampus.get(campus)||[]).map(roomDetails);
      syncRoomPreferenceOptions(building,floor,rooms,visible);
    },read(){
      return {...automaticReplanRoom,preferMultimedia:multimedia.checked,preferredRoomBuilding:building.value,preferredRoomFloor:floor.value};
    }};
  }

  function timeClassroomCampus(lesson){
    return /(线下|OMO)$/.test(lesson.course)?lesson.campus||lesson.roomCampus||'':'';
  }

  function mountReplanSchedule(onChange,batch){
    const element=document.createElement('div');
    element.className='hr-replan-schedule';
    element.innerHTML=`
      <div class="hr-replan-list-heading"><strong>排课方式</strong>
        <div class="hr-replan-methods" role="group" aria-label="排课方式">
          <button type="button" data-replan-method="direct" aria-pressed="true">人工排课</button>
          <button type="button" data-replan-method="ai" aria-pressed="false">智能排课</button>
        </div>
      </div>
      <div class="hr-replan-schedule-grid">
        <section class="hr-replan-direct" aria-label="人工排课">
          <div data-replan-manual-slots></div>
          <p class="hr-reason-required" data-replan-manual-error role="status" hidden></p>
        </section>
        <section class="hr-replan-ai" aria-label="智能排课" hidden>
          <label class="hr-replan-time-requirement">排课时间要求
            <textarea data-ai-requirement rows="4" maxlength="2000" placeholder="请输入排课时间要求，例如：希望排在周二或周四 10:30–12:30。"></textarea>
          </label>
          ${batch?'':'<div data-ai-room-options hidden></div>'}
        </section>
      </div>
      ${batch?'<div data-ai-room-options hidden></div>':''}`;
    let method='direct';
    const manualCourses=new Map();
    const directTab=element.querySelector('[data-replan-method="direct"]');
    const aiTab=element.querySelector('[data-replan-method="ai"]');
    const directPanel=element.querySelector('.hr-replan-direct');
    const aiPanel=element.querySelector('.hr-replan-ai');
    const manualSlots=directPanel.querySelector('[data-replan-manual-slots]');
    const manualError=directPanel.querySelector('[data-replan-manual-error]');
    const ai=element.querySelector('[data-ai-requirement]');
    const automaticRooms=mountAutomaticRoomPreferences(element.querySelector('[data-ai-room-options]'));
    function selectMethod(active){
      method=active;
      const manual=method==='direct';
      directTab.setAttribute('aria-pressed',String(manual));
      aiTab.setAttribute('aria-pressed',String(!manual));
      directPanel.hidden=!manual;
      aiPanel.hidden=manual;
    }
    directTab.onclick=()=>{selectMethod('direct');onChange();};
    aiTab.onclick=()=>{selectMethod('ai');onChange();};
    function mountManualCourse(target){
      const card=document.createElement('section');
      card.className='hr-replan-manual-course';
      const inPerson=!target.name.endsWith('-线上');
      card.innerHTML=`
        <header>
          <h4>${escape(target.name)}</h4>
          <p>应排 <strong data-required-hours></strong>课时 · 未排 <strong data-unplanned-hours></strong>课时</p>
        </header>
        <div class="hr-replan-manual-course-body">
          <div data-manual-rows></div>
          <button type="button" class="hr-button" data-add-manual-time>＋ 添加上课时间</button>
        </div>`;
      const rows=card.querySelector('[data-manual-rows]');
      let roomSection,roomEditor;
      if(inPerson&&!batch){
        roomSection=document.createElement('div');
        roomSection.className='hr-replan-course-room';
        roomSection.innerHTML='<p class="hr-original-lesson" data-room-campus-required><strong>教室</strong> · 请先选择授课校区。</p>';
        roomEditor=mountChangeClassroom(roomSection);
        card.querySelector('.hr-replan-manual-course-body').insertBefore(roomSection,card.querySelector('[data-add-manual-time]'));
        roomSection.hidden=true;
      }
      function addManualRow(){
        const row=document.createElement('div');
        row.className='hr-replan-manual-row';
        row.setAttribute('data-manual-row','');
        row.innerHTML=`
          <div class="hr-replan-lesson-number" data-replan-lesson-number></div>
          <div class="hr-replan-direct-time">
            <label>上课日期<input type="date" data-manual-field="date"></label>
            ${lessonTimePicker()}
            <button type="button" class="hr-replan-remove" aria-label="移除上课时间">移除</button>
          </div>`;
        rows.append(row);
        row.querySelector('button').onclick=()=>{row.remove();onChange();};
        return row;
      }
      card.querySelector('[data-add-manual-time]').onclick=()=>{
        addManualRow().querySelector('input').focus();
        onChange();
      };
      addManualRow();
      manualSlots.append(card);
      return {card,rows,roomSection,roomEditor};
    }

    function syncAutomaticRooms(targets,visible){
      const courses=targets.filter(target=>!target.name.endsWith('-线上'));
      automaticRooms.sync(courses.map(target=>target.details.campus),visible&&courses.length>0);
      const preferences=automaticRooms.read();
      for(const target of courses)target.autoRoomRequest=preferences;
    }

    function manualCourseData(target,course){
      const lessonRows=[...course.rows.querySelectorAll('[data-manual-row]')];
      let requestedRoom=batch&&target.details.campus?target.autoRoomRequest:null;
      if(course.roomEditor){
        const anchor=lessonRows.length===1?lessonRows[0]:course.rows.parentElement;
        if(course.roomSection.parentElement!==anchor){
          if(anchor===course.rows.parentElement)anchor.insertBefore(course.roomSection,anchor.querySelector('[data-add-manual-time]'));
          else anchor.append(course.roomSection);
        }
        course.roomSection.hidden=false;
        course.roomSection.querySelector('[data-room-campus-required]').hidden=Boolean(target.details.campus);
        course.roomEditor.sync(target.details.campus||'');
        course.roomEditor.setAutoOnly(lessonRows.length>1);
        requestedRoom=course.roomEditor.read();
      }
      const rows=lessonRows.map((row,index)=>{
        row.querySelector('[data-replan-lesson-number]').textContent=`课节 ${index+1}`;
        const date=row.querySelector('[data-manual-field="date"]').value;
        const {startTime:start,endTime:end}=readPeriodPicker(row);
        const minutes=date&&start&&end?Math.max(0,durationOf(start,end)):0;
        return {target,date,start,end,minutes,requestedRoom};
      });
      const total=rows.reduce((sum,row)=>sum+row.minutes,0);
      course.card.querySelector('[data-required-hours]').textContent=Number((target.minutes/60).toFixed(2));
      course.card.querySelector('[data-unplanned-hours]').textContent=Number((Math.max(0,target.minutes-total)/60).toFixed(2));
      return rows;
    }

    return {element,read(targets){
      directTab.disabled=targets.some(target=>!target.historical);
      if(directTab.disabled)selectMethod('ai');
      const keys=new Set(targets.map(target=>JSON.stringify([target.packageName,target.key])));
      for(const [key,course] of manualCourses){
        if(keys.has(key))continue;
        course.card.remove();
        manualCourses.delete(key);
      }
      manualSlots.querySelector('[data-empty-manual]')?.remove();
      if(!targets.length)manualSlots.insertAdjacentHTML('afterbegin','<p data-empty-manual>请选择目标课程</p>');
      const manual=(method==='direct');
      syncAutomaticRooms(targets,batch||!manual);
      const result=[];
      let invalid=false;
      let incompleteRoom=false;
      for(const target of targets){
        const key=JSON.stringify([target.packageName,target.key]);
        if(!manualCourses.has(key))manualCourses.set(key,mountManualCourse(target));
        const course=manualCourses.get(key);
        if(!manual)continue;
        const rows=manualCourseData(target,course);
        invalid||=rows.some(row=>!row.minutes);
        incompleteRoom||=!target.name.endsWith('-线上')&&rows.some(row=>row.minutes&&(!row.requestedRoom||!roomReady(row.requestedRoom)));
        result.push(...rows);
      }
      if(!manual)return ai.value.trim()?{method,requirement:ai.value.trim()}:null;
      manualError.hidden=!invalid&&!incompleteRoom;
      manualError.textContent=invalid?'请填写有效的上课日期和起止时间。'
        :incompleteRoom?'请设置线下课程的教室。':'';
      return manualError.hidden?{method,rows:result}:null;
    }};
  }

  function mountReplanPackage(host,packageName,source,onChange){
    const catalog=window.prototypeCourseCatalog;
    const [item]=source[0].course.split('-');
    const originalSubjects=new Set(source.map(lesson=>lesson.course.split('-')[1]));
    const available=catalog.orderCatalogFor(item);
    const originalMinutes=totalLessonMinutes(source);
    const availableHours=catalog.orderPackages.find(entry=>entry.name===packageName)?.stats[3];
    const displayPackage=packageName.replace(/-1v1$/i,'-1V1');
    const courseName=course=>[item,course.subject,course.board,course.grade,course.mode].filter(value=>value&&value!=='--').join('-');
    const courseKey=course=>[courseName(course),course.module||'/'].join('|');
    const options=(values,chosen='')=>values.map(value=>`<option value="${escape(value)}"${value===chosen?' selected':''}>${escape(value||'请选择')}</option>`).join('');
    const history=new Map();
    for(const lesson of lessons){
      if(lesson.package!==packageName||lesson.cancelled)continue;
      const [,subject,board,...rest]=lesson.course.split('-');
      const mode=rest.at(-1)||board;
      const match=available.find(course=>course.subject===subject&&course.board===board&&course.mode===mode);
      const course={subject,board:rest.length?board:'--',grade:rest.slice(0,-1).join('-')||match?.grade||'--',mode,
        module:lesson.module||match?.module||'/',campus:lesson.campus||lesson.roomCampus||'',
        studentLevel:lesson.studentLevel,expectedGrade:lesson.expectedGrade};
      const key=courseKey(course);
      if(!history.has(key))history.set(key,{...course,teachers:new Set(),originalNames:new Set()});
      history.get(key).teachers.add(lesson.teacher);
      history.get(key).originalNames.add(lesson.course);
    }
    const group=document.createElement('section');
    group.className='hr-replan-package';
    group.innerHTML=`
      <div class="hr-replan-package-heading">
        <div class="hr-replan-package-name"><span>课时包</span><strong>${escape(displayPackage)}</strong></div>
        <div class="hr-replan-package-hours">
          <span>可用课时 <b>${escape(availableHours??'—')}</b></span>
          <span>排课课时 <b data-replan-total>0</b></span>
        </div>
      </div>
      <fieldset class="hr-replan-history"><legend>历史已排课</legend>
        ${history.size?[...history].map(([key,course])=>`<label><input type="checkbox" value="${escape(key)}">${escape(courseName(course))}</label>`).join(''):'<span>该课时包暂无其他历史科目</span>'}
      </fieldset>
      <div class="hr-replan-selected"></div>
      <div class="hr-replan-new"><button type="button" class="hr-button hr-replan-add" aria-haspopup="dialog">＋ 添加科目</button></div>`;
    host.append(group);
    const picked=new Map();
    const selectedCards=group.querySelector('.hr-replan-selected');
    const historyPanel=group.querySelector('.hr-replan-history');
    const add=group.querySelector('.hr-replan-add');
    const levels=catalog.consultStudentLevels;
    const teacherNames=[...new Set(lessons.filter(lesson=>!lesson.cancelled).map(lesson=>lesson.teacher))];
    function syncHistory(key,checked){
      const checkbox=[...historyPanel.querySelectorAll('input')].find(input=>input.value===key);
      if(checkbox)checkbox.checked=checked;
    }
    function removeCourse(key){
      picked.get(key)?.card.remove();
      picked.delete(key);
      syncHistory(key,false);
      onChange();
    }
    function addCourse(course){
      const key=courseKey(course);
      if(picked.has(key))return;
      course=history.get(key)||course;
      const card=document.createElement('section');
      card.className='hr-replan-course';
      const suggestedHours=picked.size?0:Number((originalMinutes/60).toFixed(3));
      const campus=course.mode==='线上'?'<span>／</span>':
        `<select aria-label="校区" data-target-field="campus">${options(['',...catalog.consultCampuses],course.campus||'')}</select>`;
      const teacherListId=host.closest('[id]').id+'-target-teachers';
      card.innerHTML=`
        <header><h4>${escape(courseName(course))}</h4><button type="button" class="hr-replan-remove" aria-label="移除 ${escape(courseName(course))}">移除</button></header>
        <div class="hr-replan-course-fields">
          <label>模块<input aria-label="模块" data-target-field="module" value="${escape(course.module||'/')}"></label>
          <label>学生水平<select aria-label="学生水平" data-target-field="studentLevel">${options(['',...levels],course.studentLevel||levels[0])}</select></label>
          <label>期望成绩<select aria-label="期望成绩" data-target-field="expectedGrade">${options([...new Set([...levels,course.expectedGrade].filter(Boolean))],course.expectedGrade||levels[0])}</select></label>
          <label>校区${campus}</label>
          <label>课时<input type="number" step="any" min="0" aria-label="课时" data-replan-hours value="${suggestedHours}"></label>
          <label>指定授课老师<input aria-label="指定授课老师" data-target-field="specifiedTeacher" list="${teacherListId}" ${history.has(key)?'placeholder="选填"':'disabled placeholder="新科目不可指定"'}></label>
        </div>`;
      selectedCards.append(card);
      picked.set(key,{card,course});
      syncHistory(key,true);
      card.querySelector('button').onclick=()=>removeCourse(key);
    }
    const teacherListId=host.closest('[id]').id+'-target-teachers';
    if(!document.getElementById(teacherListId)){
      const list=document.createElement('datalist');
      list.id=teacherListId;
      list.replaceChildren(...teacherNames.map(name=>new Option(name,name)));
      host.append(list);
    }
    historyPanel.onchange=event=>{
      const key=event.target.value;
      if(event.target.checked){addCourse(history.get(key));onChange();}
      else removeCourse(key);
    };
    add.onclick=()=>openReplanCoursePicker(available,course=>originalSubjects.has(course.subject)&&!history.has(courseKey(course)),courseKey,course=>picked.has(courseKey(course)),courses=>{
      courses.forEach(addCourse);
      onChange();
    });
    return ()=>{
      let complete=picked.size>0;
      const targets=[...picked].map(([key,{card,course}])=>{
        const entered=card.querySelector('[data-replan-hours]').valueAsNumber;
        const minutes=entered>0?Math.round(entered*60):0;
        const details=Object.fromEntries([...card.querySelectorAll('[data-target-field]:not(:disabled)')].map(input=>[input.dataset.targetField,input.value.trim()]));
        complete&&=Number.isSafeInteger(minutes)&&(minutes===0||
          (Boolean(details.studentLevel)&&Boolean(details.expectedGrade)&&(course.mode==='线上'||Boolean(details.campus))));
        return {key,source,name:courseName(course),packageName,minutes,details,historical:history.has(key),originalNames:course.originalNames,
          historicalTeacher:course.teachers?[...course.teachers].join('、'):''};
      });
      const total=targets.reduce((sum,target)=>sum+target.minutes,0);
      group.querySelector('[data-replan-total]').textContent=Number((total/60).toFixed(2));
      return {targets,complete};
    };
  }

  function openReplanCoursePicker(courses,isExcluded,courseKey,alreadyAdded,onConfirm){
    const picker=document.createElement('dialog');
    picker.className='hr-lesson-dialog hr-replan-course-picker';
    picker.setAttribute('aria-label','课程信息');
    picker.innerHTML=`<form method="dialog">
      <header><h2>课程信息</h2><button class="hr-dialog-close" value="cancel" aria-label="关闭">×</button></header>
      <div class="hr-lesson-dialog-fields hr-table-scroll">
        <table class="hr-table" aria-label="全部科目">
          <thead><tr><th scope="col">选择</th><th scope="col">科目</th><th scope="col">考试局</th><th scope="col">年级</th><th scope="col">模块</th><th scope="col">授课模式</th></tr></thead>
          <tbody>${courses.map((course,index)=>{
            const added=alreadyAdded(course);
            const original=isExcluded(course);
            return `<tr><td><input type="checkbox" value="${index}" aria-label="选择 ${escape(courseKey(course).replace('|',' '))}" ${added?'checked disabled':original?'disabled':''}></td>
              <td>${escape(course.subject)}${original?' <small>原科目</small>':added?' <small>已添加</small>':''}</td>
              ${[course.board,course.grade,course.module,course.mode].map(value=>`<td>${escape(value)}</td>`).join('')}</tr>`;
          }).join('')}</tbody>
        </table>
      </div>
      <footer><button class="hr-button" value="cancel">取消</button><button class="hr-button hr-primary" value="confirm" disabled>确认</button></footer>
    </form>`;
    const confirm=picker.querySelector('[value="confirm"]');
    const checked=()=>[...picker.querySelectorAll('input:checked:not(:disabled)')];
    picker.onchange=()=>{confirm.disabled=!checked().length;};
    picker.addEventListener('close',()=>{
      if(picker.returnValue==='confirm')onConfirm(checked().map(input=>courses[Number(input.value)]));
      picker.remove();
    },{once:true});
    document.body.append(picker);
    picker.showModal();
  }

  function makeReplanLesson(target,lesson,targetMinutes,requestedRoom){
    const [item,subject]=target.name.split('-');
    const sameCourse=target.originalNames?.has(lesson.course);
    return {...lesson,...target.details,course:sameCourse?lesson.course:target.name,package:target.packageName,
      specifiedTeacher:target.details.specifiedTeacher||'',targetMinutes,
      requestedRoom:requestedRoom??(target.details.campus?(target.autoRoomRequest||automaticReplanRoom):null),
      campus:target.name.endsWith('-线上')?'':target.details.campus,roomCampus:'',
      className:sameCourse?lesson.className:`${student.student}-${item}-${subject}`,classNo:sameCourse?lesson.classNo:'待关联',
      historicalTeacher:target.historicalTeacher,room:'',roomAssignmentAt:null};
  }

  function allocateReplanTargets(targets){
    const usedByLesson=new Map();
    const extraDays=new Map();
    const standardMinutes=Math.max(...window.teacherAvailabilityCalendar.standardSlots.map(period=>durationOf(...period.split('-'))));
    return targets.filter(target=>target.minutes>0&&Number.isSafeInteger(target.minutes)).flatMap(target=>{
      let remaining=target.minutes;
      const slots=target.source.flatMap(lesson=>{
        const used=usedByLesson.get(lesson.id)||0;
        const minutes=Math.min(remaining,durationOf(...lesson.time.split('-'))-used);
        if(!minutes)return [];
        remaining-=minutes;
        usedByLesson.set(lesson.id,used+minutes);
        return [makeReplanLesson(target,lesson,minutes)];
      });
      if(!remaining)return slots;
      const anchor=target.source.reduce((latest,lesson)=>latestLessonFirst(lesson,latest)<0?lesson:latest);
      const initialStart=anchor.time.split('-')[0];
      const firstExtra=extraDays.get(anchor.date)||0;
      const count=Math.ceil(remaining/standardMinutes);
      for(let index=0;index<count;index++){
        const minutes=Math.min(remaining,standardMinutes);
        const day=new Date(anchor.date+'T00:00:00Z');
        day.setUTCDate(day.getUTCDate()+firstExtra+index+1);
        const start=endAfter(initialStart,minutes)?initialStart:standardLessonStarts[0];
        slots.push({...makeReplanLesson(target,anchor,minutes),date:day.toISOString().slice(0,10),time:start+'-'+endAfter(start,minutes)});
        remaining-=minutes;
      }
      extraDays.set(anchor.date,firstExtra+count);
      return slots;
    });
  }

  function replanUsingTarget(selected,{targets,plan},reasons){
    if(plan.method==='ai'){
      const revised=allocateReplanTargets(targets);
      openChangeAnalysis('duration-replan',selected,revised,reasons,{requirement:plan.requirement});
      return '';
    }
    const selectedIds=new Set(selected.map(lesson=>lesson.id));
    const existing=lessons.filter(lesson=>!selectedIds.has(lesson.id)&&!lesson.cancelled);
    const replacements=[];
    for(const {target,date,start,end,minutes,requestedRoom} of plan.rows){
      const source=target.source.find(lesson=>target.originalNames?.has(lesson.course))||target.source[0];
      const lesson=makeReplanLesson(target,source,minutes,requestedRoom);
      const teacher=lesson.specifiedTeacher||lesson.teacher;
      const booking={date,startTime:start,endTime:end};
      const studentBusy=overlappingBookings(booking,[...existing,...replacements]).length;
      const teacherBusy=overlappingBookings(booking,[...otherBookings,...window.studentSlotLocks.active()])
        .some(entry=>window.studentSlotLocks.sameTeacher(entry.teacher,teacher));
      if(studentBusy||teacherBusy)return `${date} ${start} 有师生日程冲突，请调整老师或时间。`;
      const assigned=applyRequestedClassroom({...lesson,date,time:start+'-'+end,teacher,changeReasons:reasons},
        [...existing,...otherBookings,...replacements]);
      if(!assigned)return `${date} ${start} 所选教室不可用，请调整教室或时间。`;
      replacements.push(assigned);
    }
    applyReplacements(selectedIds,replacements);
    return '';

  }
  function syncBatchOperation() {
    const selected = selectedBatchLessons();
    const reasonState=syncChangeReasons(batchChangeType,batchOperationForm);
    const notice=batchOperation==='hold'?holdLessonNotice.textContent:'';
    batchOperationNotice.textContent = notice;
    batchOperationNotice.hidden = !notice;
    submitBatchOperation.textContent=changeSubmitLabels[batchChangeType];
    submitBatchOperation.disabled = reasonState.incomplete || (batchChangeType==='replan'&&!readBatchTarget()) || !selected.length ||
      (!batchAiFields.hidden && !batchOperationFields.requirement.value.trim());
  }


  const standardLessonStarts=window.teacherAvailabilityCalendar.standardSlots.map(slot=>slot.split('-')[0]);
  const customTimeOptions=[...new Set(window.teacherAvailabilityCalendar.standardSlots.flatMap(slot=>slot.split('-')))].sort();
  byId('hrCustomLessonTimes').replaceChildren(...customTimeOptions.map(value=>new Option(value,value)));

  function lessonTimePicker(lesson,labelPrefix=''){
    const key='lesson-time-'+(++replanControlNumber);
    const original=lesson?.time||'';
    const [start='',end='']=original.split('-');
    const periods=lesson
      ?standardLessonStarts.map(from=>[from,endAfter(from,durationOf(start,end))]).filter(([,to])=>to).map(pair=>pair.join('-'))
      :window.teacherAvailabilityCalendar.standardSlots;
    const standard=!lesson||periods.includes(original);
    const customInput=(field,label,value)=>`<label>${label}<input type="text" list="hrCustomLessonTimes" aria-label="${labelPrefix+label}"
      placeholder="HH:mm" data-custom-time="${field}" value="${escape(value)}"></label>`;
    return `<div class="hr-replan-period" data-time-period-picker>
      <div class="hr-replan-period-mode">
        <strong>选择时段</strong>
        <div class="hr-replan-period-switch" role="group" aria-label="${labelPrefix}选择时段">
          <label><input type="radio" name="${key}" value="standard" data-period-mode${standard?' checked':''}>标准时段</label>
          <label><input type="radio" name="${key}" value="custom" data-period-mode${standard?'':' checked'}>自定义时段</label>
        </div>
      </div>
      <label data-standard-time${standard?'':' hidden'}>选择标准时段
        <select aria-label="${labelPrefix}选择标准时段">
          <option value="">请选择标准时段</option>
          ${periods.map(slot=>`<option value="${slot}"${slot===original?' selected':''}>${slot}</option>`).join('')}
        </select>
      </label>
      <div class="hr-time-custom" data-custom-period${standard?' hidden':''}>${customInput('start','开始时间',start)}${customInput('end','结束时间',end)}</div>
    </div>`;
  }

  function updatePeriodPicker(target){
    if(!target.matches('[data-period-mode]'))return;
    const picker=target.closest('[data-time-period-picker]');
    const custom=target.value==='custom';
    picker.querySelector('[data-standard-time]').hidden=custom;
    picker.querySelector('[data-custom-period]').hidden=!custom;
  }

  function normalizeLessonClock(input,allowMidnight=false){
    const value=input.trim();
    if(allowMidnight&&value==='24:00')return value;
    const match=value.match(/^(\d{1,2}):([0-5]\d)$/);
    return match&&Number(match[1])<24?match[1].padStart(2,'0')+':'+match[2]:'';
  }

  function readPeriodPicker(picker){
    const mode=picker.querySelector('input[data-period-mode]:checked, select[data-period-mode]');
    if(mode.value==='standard'){
      const selected=picker.querySelector('select[data-standard-time], [data-standard-time] select');
      const [startTime='',endTime='']=(selected?.value||'').split('-');
      return {startTime,endTime};
    }
    const read=field=>normalizeLessonClock(picker.querySelector(`[data-custom-time="${field}"]`).value,field==='end');
    return {startTime:read('start'),endTime:read('end')};
  }

  function readBatchTimeChanges() {
    const selected = new Map(selectedBatchLessons().map(lesson => [lesson.id,lesson]));
    return [...batchTimeEditor.querySelectorAll('[data-lesson-id]')].map(row => {
      const lesson = selected.get(Number(row.dataset.lessonId));
      return {lesson,date:row.querySelector('[data-time-field="date"]').value,...readPeriodPicker(row),
        requestedRoom:timeClassroomCampus(lesson)?batchTimePreferences.read():null};
    }).filter(({lesson,date,startTime,endTime,requestedRoom})=>date!==lesson.date||
      `${startTime}-${endTime}`!==lesson.time||roomConfigurationChanged(lesson,requestedRoom));
  }

  function renderBatchTimeEditor(selected) {
    const rows=selected.map((lesson,index)=>`<section class="hr-replan-manual-row hr-time-change-row" data-lesson-id="${lesson.id}">
      <div class="hr-replan-lesson-number">课节 ${index+1} · ${escape(lesson.course)}</div>
      <div class="hr-replan-direct-time">
        <label>上课日期<input type="date" aria-label="第${index+1}节上课日期" data-time-field="date" value="${escape(lesson.date)}" required></label>
        ${lessonTimePicker(lesson,`第${index+1}节`)}
      </div>
    </section>`).join('');
    return `<section class="hr-batch-time-editor" aria-label="调整后时间">${rows}</section>`;
  }

  function openBatchOperation(action) {
    const selected=selectedBatchLessons().sort(latestLessonFirst);
    if(!selected.length)return;
    batchOperation=action;
    batchOperationDialog.toggleAttribute('data-cancellation',['cancel','hold'].includes(action));
    const opening=!batchOperationDialog.open;
    if(opening)batchOperationForm.reset();
    const methods=batchActionsByType[batchChangeType];
    batchMethods.hidden=!methods;
    const methodButtons=methods?.map(([value,text])=>
      `<button type="button" data-batch-method="${value}" aria-pressed="${value===action}">${text}</button>`).join('');
    batchMethods.innerHTML=methods?`<strong class="hr-schedule-mode-heading">排课方式</strong>${methodButtons}`:'';
    const showAi=action==='replan';
    batchReplanTarget.hidden=!(showAi&&batchChangeType==='replan');
    batchReplanTarget.replaceChildren();
    readBatchTarget=batchReplanTarget.hidden?()=>null:mountReplanTarget(batchReplanTarget,selected,syncBatchOperation,{batch:true});
    byId('hrBatchOperationTitle').textContent=batchChangeLabel;
    batchAiFields.hidden=batchAiFields.disabled=!showAi||batchChangeType==='replan';
    if(opening){
      batchOperationLessons.innerHTML=window.lessonChangeCard.renderBatch(selected);
      batchTimeEditor.innerHTML=batchChangeType==='time'?renderBatchTimeEditor(selected):'';
    }
    batchTimeEditor.hidden=action!=='time';
    for(const field of batchTimeEditor.querySelectorAll('input,select'))field.disabled=batchTimeEditor.hidden;
    const campuses=batchChangeType==='time'?selected.map(timeClassroomCampus).filter(Boolean):[];
    batchTimePreferences.sync(campuses,campuses.length>0);
    mountBatchReasons(byId('hrBatchOperationReasons'),batchChangeType);
    syncBatchOperation();
    if(!batchOperationDialog.open)batchOperationDialog.showModal();
    if(!batchAiFields.hidden)batchOperationFields.requirement.focus();
  }

  function submitBatchChange(event) {
    event.preventDefault();
    syncBatchOperation();
    if (submitBatchOperation.disabled) return;
    const selected = selectedBatchLessons();
    const {reasons,specifiedTeachers}=syncChangeReasons(batchChangeType,batchOperationForm);
    if (batchOperation === 'time') {
      const changes = readBatchTimeChanges();
      const error = changes.length?saveDirectTimeChanges(changes,reasons):'请至少修改一节课的日期或起止时间。';
      if (error) {
        batchOperationNotice.hidden = false;
        batchOperationNotice.textContent = error;
        return;
      }
    }
    if (batchOperation === 'replan' || batchOperation === 'teacher') {
      const requirement = batchOperation === 'replan' ? batchOperationFields.requirement.value.trim() : '';
      if(batchChangeType==='replan'){
        const target=readBatchTarget();
        const error=replanUsingTarget(selected,target,reasons);
        if(error){
          batchOperationNotice.hidden=false;
          batchOperationNotice.textContent=error;
        }else if(target.plan.method==='direct'){
          batchOperationDialog.close();
          batchDialog.close();
        }
      }else {
        const revised=batchOperation==='teacher'?applySpecifiedTeachers(selected,specifiedTeachers):
          selected.map(lesson=>({...lesson,requestedRoom:timeClassroomCampus(lesson)?batchTimePreferences.read():null}));
        openChangeAnalysis(batchOperation==='replan'?'duration-replan':'teacher',selected,revised,reasons,{requirement});
      }
      return;
    }
    if (['cancel','hold'].includes(batchOperation)) {
      cancelLessons(selected,reasons,batchOperation==='hold');
    }
    renderLessons();
    batchOperationDialog.close();
    batchDialog.close();
  }

  function cancelLessons(selected,reasons,slotLocked){
    const ids=readCancelledIds();
    for(const lesson of selected){
      if(slotLocked)window.studentSlotLocks.lock(student.customerNo,lesson);
      if(lesson.id<=fixtureLessonCount)ids.add(lesson.id);
      Object.assign(lesson,{cancelled:true,changeReasons:reasons});
      saveRoomState(lesson);
    }
    localStorage.setItem(cancelledKey,JSON.stringify([...ids]));
  }

  function applyReplacements(selectedIds,replacements){
    for (let index=lessons.length-1;index>=0;index--) {
      if (selectedIds.has(lessons[index].id)) {
        saveRoomState({...lessons[index],cancelled:true});
        lessons.splice(index,1);
      }
    }
    replacements.forEach(lesson => lessons.push({...lesson,id:nextLessonId++,homeworkAssigned:false}));
    renderLessons();
  }

  function openChangeAnalysis(type, original, revised, reasons, {requirement = '', description = ''} = {}) {
    const selectedIds = new Set(original.map(lesson => lesson.id));
    const untouched = () => lessons.filter(lesson => !selectedIds.has(lesson.id) && !lesson.cancelled);
    const groups = new Map();
    for (const lesson of revised) {
      const key = JSON.stringify([lesson.package,lesson.course,lesson.module,lesson.classNo,lesson.specifiedTeacher||lesson.teacher,lesson.requestedRoom]);
      if (!groups.has(key)) groups.set(key, { base: lesson, slots: [] });
      groups.get(key).slots.push([lesson.date,lesson.time,...(lesson.targetMinutes?[lesson.targetMinutes]:[])]);
    }
    const changeGroups = [...groups.values()];
    const courses = changeGroups.map(({base,slots}) => {
      const [item,subject,...rest] = base.course.split('-');
      return { item,name:subject,courseName:base.course,board:rest.length>1?rest[0]:'--',mode:rest.at(-1),
        grade:rest.length>2?rest.slice(1,-1).join('-'):'--',
        campus:base.campus||base.roomCampus||'',package:base.package,module:base.module,studentLevel:base.studentLevel,
        expectedGrade:base.expectedGrade,currentTeacher:base.specifiedTeacher||base.currentTeacher,historicalTeacher:base.historicalTeacher,teacherDiscussed:base.teacherDiscussed,hours:slots.reduce((sum,[,time,targetMinutes]) => sum+(targetMinutes||durationOf(...time.split('-'))),0)/60 };
    });
    const dates = revised.map(lesson => lesson.date).sort();
    const order = {
      id:Date.now(), source:'homeroom-change', course:`${student.student}-变更排课`,
      submission:{student:student.student,start:dates[0],end:dates.at(-1),endMode:'SPECIFIED_DATE',courses},
      supplements:requirement?[{text:requirement}]:[],
      change:{
        type,reasons,description,batch:batchDialog.open,original:original.map(({course,date,time,teacher,campus,roomCampus}) => ({course,date,time,teacher,campus:campus||roomCampus})),
        autoAnalyze:Boolean(requirement||type==='teacher'&&revised.some(lesson=>lesson.specifiedTeacher)),
        groups:changeGroups.map(({base,slots}) => ({
          teacher:type==='teacher'?base.teacher:base.specifiedTeacher||base.teacher,slots,
          ...(type==='teacher'&&base.specifiedTeacher?{specifiedTeacher:{name:base.specifiedTeacher,reason:base.specifiedTeacherReason}}:{}),
          requestedRoom:base.requestedRoom?.room||'',campus:base.campus||base.roomCampus||''
        })),
        busy:[...untouched().map(({date,time,teacher,room,campus,roomCampus}) =>
          ({date,time,teacher,room,campus:campus||roomCampus,student:true})),
          ...otherBookings,...window.studentSlotLocks.active()]
      }
    };
    const frame = document.createElement('iframe');
    frame.title = '变更排课';
    frame.src = `educator.html?embed-homeroom-supplement=1#flow-order=${encodeURIComponent(JSON.stringify(order))}`;
    aiChangeDialog.classList.toggle('hr-batch-change-frame',batchDialog.open);
    aiChangeDialog.replaceChildren(frame);
    function receive(event) {
      if (event.source !== frame.contentWindow || event.origin !== location.origin) return;
      if (event.data?.kind === 'homeroom-supplement-close') aiChangeDialog.close();
      if (event.data?.kind !== 'homeroom-change-submit') return;
      const replacements = event.data.lessons.map(([date,time,courseId]) => {
        const {base} = changeGroups[Number(courseId.slice(7))-1];
        return {...base,date,time,teacher:event.data.teachers[courseId],changeReasons:reasons,changeDescription:description};
      });
      const originalMinutes = totalLessonMinutes(original);
      const incorrectDuration = type === 'duration-replan' ? changeGroups.some(({slots},index)=>{
        const expected=slots.reduce((sum,[,time,minutes])=>sum+(minutes||durationOf(...time.split('-'))),0);
        const actual=totalLessonMinutes(replacements.filter((_,row)=>Number(event.data.lessons[row][2].slice(7))-1===index));
        return actual!==expected;
      }) : totalLessonMinutes(replacements)>originalMinutes;
      const conflicting = replacements.some((lesson,index) => {
        const [startTime,endTime] = lesson.time.split('-');
        const target = {date:lesson.date,startTime,endTime};
        if (durationOf(startTime,endTime)<=0||!lesson.teacher||
          (typeof lesson.specifiedTeacher==='string'&&lesson.specifiedTeacher&&!window.studentSlotLocks.sameTeacher(lesson.teacher,lesson.specifiedTeacher))) return true;
        return overlappingBookings(target,[...untouched().filter(item => !item.cancelled),...replacements.slice(0,index)])
          .some(item => !item.cancelled) || overlappingBookings(target,[...otherBookings,...window.studentSlotLocks.active()]).some(item=>window.studentSlotLocks.sameTeacher(item.teacher,lesson.teacher));
      });
      if (!replacements.length || incorrectDuration || conflicting) {
        const durationMessage = type === 'duration-replan' ? '重排总时长须与本次要求的课时一致。' : '变更后的课时不能超过原课时。';
        frame.contentWindow.postMessage({kind:'homeroom-change-rejected',message:incorrectDuration
          ? durationMessage : '请检查待提交课节和师生日程冲突。'},location.origin);
        return;
      }
      const bookings=[...untouched(),...otherBookings];
      for(let index=0;index<replacements.length;index++){
        const adjusted=applyRequestedClassroom(replacements[index],bookings);
        if(!adjusted){
          frame.contentWindow.postMessage({kind:'homeroom-change-rejected',message:'所选教室在排课时段不可用，请返回调整教室或时间。'},location.origin);
          return;
        }
        replacements[index]=adjusted;
        bookings.push(adjusted);
      }
      applyReplacements(selectedIds,replacements);
      aiChangeDialog.close();
      for (const dialog of [lessonDialog,batchOperationDialog,batchDialog]) if (dialog.open) dialog.close();
    }
    window.addEventListener('message',receive);
    aiChangeDialog.addEventListener('close',()=>{
      window.removeEventListener('message',receive);
      frame.remove();
    },{once:true});
    aiChangeDialog.showModal();
  }

  function syncBatchLocation() {
    const mode = batchLocationFields.mode.value;
    const inPerson = mode === '线下' || mode === 'OMO';
    batchCampusField.hidden = !inPerson;
    batchLocationFields.campus.disabled = !inPerson;
    if (!inPerson) batchLocationFields.campus.value = '';
    const campus=batchLocationFields.campus.value;
    const selected=selectedBatchLessons();
    const bookings=[...lessons.filter(lesson=>!selected.includes(lesson)),...otherBookings];
    const available=(roomsByCampus.get(campus)||[]).filter(room=>selected.every(lesson=>{
      const [startTime,endTime]=lesson.time.split('-');
      return getAvailableRooms({campus},overlappingBookings({date:lesson.date,startTime,endTime},bookings,null)).includes(room);
    }));
    syncClassroom(batchClassroom,batchLocationFields,campus,available,inPerson);
    submitBatchLocation.disabled = !mode || (inPerson && (!campus||(batchLocationFields.roomAssignmentMode.value!=='auto'&&!batchLocationFields.room.value)));
    batchLocationMessage.textContent = '';
  }

  function applyBatchLocation(event) {
    event.preventDefault();
    const selected = selectedBatchLessons();
    const mode = batchLocationFields.mode.value;
    const campus = mode === '线上' ? '' : batchLocationFields.campus.value;
    if (!selected.length || submitBatchLocation.disabled) return;

    const selectedIds = new Set(selected.map(lesson => lesson.id));
    const bookings = [...lessons.filter(lesson => !selectedIds.has(lesson.id)), ...otherBookings];
    const autoRoom=Boolean(campus)&&batchLocationFields.roomAssignmentMode.value==='auto';
    const changes = [];
    for (const lesson of selected) {
      const updated = {...lesson, campus, room: '', roomCampus: '',roomAssignmentAt:autoRoom?Date.now()+roomAssignmentDelay:null,
        preferMultimedia:autoRoom&&batchLocationFields.preferMultimedia.checked,
        preferredRoomBuilding:autoRoom?batchLocationFields.preferredRoomBuilding.value:'',
        preferredRoomFloor:autoRoom?batchLocationFields.preferredRoomFloor.value:'',
        course: lesson.course.replace(/-(线上|线下|OMO)$/, `-${mode}`), changeReasons:[]};
      if (campus&&!autoRoom) {
        const [startTime, endTime] = lesson.time.split('-');
        const overlapping = overlappingBookings({date:lesson.date, startTime, endTime}, bookings);
        const available = getAvailableRooms({campus}, overlapping);
        updated.room = available.includes(batchLocationFields.room.value)?batchLocationFields.room.value:'';
        if (!updated.room) {
          batchLocationMessage.textContent = `${lesson.date} ${lesson.time} 在${campus}没有可用教室，请选择其他校区。`;
          return;
        }
      }
      bookings.push(updated);
      changes.push([lesson, updated]);
    }
    changes.forEach(([lesson, updated]) => {Object.assign(lesson, updated);saveRoomState(lesson);});
    renderLessons();
    batchLocationDialog.close();
    batchDialog.close();
  }

  function roomDetails(name){
    const floor=name.match(/(\d+)F/u)?.[1]||name.match(/\s(\d)\d{2}/u)?.[1]||(name==='数学2'?'2':'');
    return {name,floor:floor?floor+'层':'其他楼层',building:name===room||name==='数学2'?'教学楼':'主楼',
      type:name.includes('多媒体')||/(101|201|302)$/.test(name)?'多媒体':'普通教室'};
  }

  function syncRoomPreferenceOptions(building,floor,rooms,enabled){
    function setOptions(select,values,placeholder){
      const options=['',...new Set(values)];
      const current=[...select.options].map(option=>option.value);
      if(select.options[0]?.text===placeholder&&current.length===options.length&&current.every((value,index)=>value===options[index]))return;
      const selected=select.value;
      select.replaceChildren(new Option(placeholder,''),...options.slice(1).map(value=>new Option(value,value)));
      if(options.includes(selected))select.value=selected;
    }
    building.disabled=!enabled||!rooms.length;
    setOptions(building,rooms.map(room=>room.building),'请选择楼栋（选填）');
    const floors=rooms.filter(room=>room.building===building.value).map(room=>room.floor)
      .sort((a,b)=>a.localeCompare(b,'zh-CN',{numeric:true}));
    floor.disabled=!enabled||!building.value;
    setOptions(floor,floors,building.value?'请选择楼层（选填）':'请先选择楼栋');
  }

  function syncClassroom(host,fields,campus,available,visible){
    const rooms=(roomsByCampus.get(campus)||[]).map(roomDetails);
    const modes=[...host.querySelectorAll('.hr-room-mode input')];
    const mode=visible?modes.find(option=>option.checked)?.value:'';
    const autoRoom=mode==='auto';
    const manualRoom=mode==='manual';
    host.hidden=!visible;
    const preferences=host.querySelector('[data-room-preferences]');
    preferences.hidden=!autoRoom;
    for(const option of modes)option.disabled=!visible;
    host.querySelector('.hr-classroom-controls').hidden=!manualRoom;
    fields.preferMultimedia.disabled=!autoRoom;
    function options(field,values,placeholder){
      const previous=field.value;
      field.replaceChildren(new Option(placeholder,''),...[...new Set(values)].map(value=>new Option(value,value)));
      if(values.includes(previous))field.value=previous;
    }
    fields.roomBuilding.disabled=fields.roomFloor.disabled=fields.roomType.disabled=fields.room.disabled=!manualRoom;
    options(fields.roomBuilding,rooms.map(room=>room.building),'全部楼栋');
    const inBuilding=rooms.filter(room=>!fields.roomBuilding.value||room.building===fields.roomBuilding.value);
    options(fields.roomFloor,inBuilding.map(room=>room.floor),'全部楼层');
    const onFloor=inBuilding.filter(room=>!fields.roomFloor.value||room.floor===fields.roomFloor.value);
    options(fields.roomType,onFloor.map(room=>room.type),'全部类型');
    const choices=onFloor.filter(room=>available.includes(room.name)&&(!fields.roomType.value||room.type===fields.roomType.value));
    options(fields.room,choices.map(room=>room.name),'请选择教室');
    syncRoomPreferenceOptions(fields.preferredRoomBuilding,fields.preferredRoomFloor,rooms,autoRoom);
  }


  let classroomEditorNumber=0;
  function mountChangeClassroom(parent,lesson={}){
    const host=singleClassroom.cloneNode(true);
    host.removeAttribute('id');
    host.classList.add('hr-change-classroom');
    parent.append(host);
    const fields={};
    for(const field of host.querySelectorAll('select,input[type="checkbox"]')){
      fields[field.name]=field;
      field.removeAttribute('name');
    }
    const modeName='change-classroom-'+(++classroomEditorNumber);
    const modes=[...host.querySelectorAll('.hr-room-mode input')];
    const defaultMode=lesson.roomAssignmentAt?'auto':lesson.room?'manual':'';
    let autoOnly=false;
    let savedMode='';
    for(const radio of modes){
      radio.name=modeName;
      radio.checked=radio.value===defaultMode;
    }
    fields.preferMultimedia.checked=Boolean(lesson.preferMultimedia);
    fields.room.replaceChildren(new Option(lesson.room||'',lesson.room||''));
    let campus;
    function refresh(){
      syncClassroom(host,fields,campus,roomsByCampus.get(campus)||[],Boolean(campus));
      if(autoOnly)modes.find(radio=>radio.value==='manual').disabled=true;
    }
    host.addEventListener('input',event=>{
      if(event.target===fields.preferredRoomBuilding)fields.preferredRoomFloor.value='';
      refresh();
    });
    return {sync(value){
      if(campus===value)return;
      const initialized=Boolean(campus);
      campus=value;
      refresh();
      if(!initialized&&lesson.preferredRoomBuilding){
        fields.preferredRoomBuilding.value=lesson.preferredRoomBuilding;
        refresh();
        fields.preferredRoomFloor.value=lesson.preferredRoomFloor||'';
      }
    },setAutoOnly(only){
      if(autoOnly===only)return;
      if(only)savedMode=modes.find(radio=>radio.checked)?.value||'';
      autoOnly=only;
      for(const radio of modes)radio.checked=radio.value===(only?'auto':savedMode);
      refresh();
    },read(){
      if(!campus)return null;
      const mode=modes.find(radio=>radio.checked)?.value;
      const auto=mode==='auto';
      return {auto,room:mode==='manual'?fields.room.value:'',preferMultimedia:auto&&fields.preferMultimedia.checked,
        preferredRoomBuilding:auto?fields.preferredRoomBuilding.value:'',preferredRoomFloor:auto?fields.preferredRoomFloor.value:''};
    }};
  }

  function mountTimeClassrooms(host,selected){
    host.replaceChildren();
    const editors=new Map();
    for(const lesson of selected){
      const campus=lesson.campus||lesson.roomCampus;
      if(!campus||!/(线下|OMO)$/.test(lesson.course))continue;
      const section=document.createElement('section');
      section.className='hr-time-classroom-card';
      if(selected.length>1){
        const title=document.createElement('h3');
        title.textContent=lesson.course+' · '+lesson.date+' '+lesson.time;
        section.append(title);
      }
      host.append(section);
      const editor=mountChangeClassroom(section,lesson);
      editor.sync(campus);
      editors.set(lesson.id,editor);
    }
    host.hidden=!editors.size;
    return editors;
  }

  const roomReady=room=>!room||room.auto||Boolean(room.room);
  function roomConfigurationChanged(lesson,request){
    if(!request)return false;
    return request.auto!==Boolean(lesson.roomAssignmentAt)||(request.auto?
      request.preferMultimedia!==Boolean(lesson.preferMultimedia)||request.preferredRoomBuilding!==(lesson.preferredRoomBuilding||'')||
      request.preferredRoomFloor!==(lesson.preferredRoomFloor||''):
      request.room!==lesson.room);
  }

  function applyRequestedClassroom(lesson,bookings){
    const request=lesson.requestedRoom;
    if(!request)return lesson;
    const campus=lesson.campus||lesson.roomCampus;
    if(!campus)return lesson;
    if(!request.auto){
      const [startTime,endTime]=lesson.time.split('-');
      const busy=overlappingBookings({date:lesson.date,startTime,endTime},bookings,null);
      if(!getAvailableRooms({campus},busy).includes(request.room))return null;
    }
    return {...lesson,campus,room:request.room,roomCampus:'',roomAssignmentAt:request.auto?Date.now()+roomAssignmentDelay:null,
      preferMultimedia:request.preferMultimedia,preferredRoomBuilding:request.preferredRoomBuilding,preferredRoomFloor:request.preferredRoomFloor,requestedRoom:null};
  }

  function syncLessonLocation() {
    const inPerson = ['线下','OMO'].includes(lessonFields.mode.value);
    locationFields.hidden = !inPerson || changeModeField.hidden;
    lessonFields.campus.disabled = locationFields.hidden;
    if(!locationFields.hidden)updateRoomOptions();
  }

  function updateRoomOptions() {
    const values=readLessonEdit();
    syncClassroom(singleClassroom,lessonFields,values.campus,getAvailableRooms(values),!locationFields.hidden);
  }
  function overlappingBookings({date,startTime,endTime}, bookings = [...lessons, ...otherBookings], excludedLesson=editingLesson) {
    return bookings.filter(booking => {
      const [start,end] = booking.time.split('-');
      return booking !== excludedLesson && !booking.cancelled &&
        booking.date === date && start < endTime && startTime < end;
    });
  }
  function getAvailableRooms(values, bookings = overlappingBookings(values)) {
    const rooms = roomsByCampus.get(values.campus) || [];
    return rooms.filter(name => !bookings.some(booking =>
      !booking.cancelled && booking.room === name && (booking.campus || booking.roomCampus) === values.campus));
  }
  function runRoomAssignment(){
    const now=Date.now();
    let updated=false;
    for(const lesson of lessons){
      if(!lesson.roomAssignmentAt||lesson.roomAssignmentAt>now||lesson.cancelled||lesson===editingLesson)continue;
      const [startTime,endTime]=lesson.time.split('-');
      const values={date:lesson.date,startTime,endTime,campus:lesson.campus};
      const bookings=overlappingBookings(values,[...lessons,...otherBookings],lesson);
      const available=getAvailableRooms(values,bookings).map(roomDetails);
      const rank=room=>{
        const building=room.building===lesson.preferredRoomBuilding;
        return Number(building)*4+Number(building&&room.floor===lesson.preferredRoomFloor)*2+
          Number(Boolean(lesson.preferMultimedia)&&room.type==='多媒体');
      };
      const room=available.sort((left,right)=>rank(right)-rank(left))[0]?.name;
      if(!room)continue;
      Object.assign(lesson,{room,roomAssignmentAt:null});
      saveRoomState(lesson);
      updated=true;
    }
    if(updated&&window.location.hash===studentHash)renderLessons();
  }
  function clearLessonConflict() {
    conflictPanel.hidden = true;
    conflictMessage.textContent = '';
  }
  function showLessonConflict(message) {
    conflictMessage.textContent = message;
    conflictPanel.hidden = false;
    conflictMessage.focus();
  }
  function readLessonEdit() {
    const {date,mode,campus,room} = lessonFields;
    const [originalStart,originalEnd] = editingLesson.time.split('-');
    const online = mode.value === '线上';
    const original = {date:editingLesson.date,startTime:originalStart,endTime:originalEnd};
    const autoRoom=!online&&lessonFields.roomAssignmentMode.value==='auto';
    const location = {mode:mode.value,campus:online?'':campus.value.trim(),room:online||autoRoom?'':room.value.trim(),autoRoom,
      preferMultimedia:autoRoom&&lessonFields.preferMultimedia.checked,
      preferredRoomBuilding:autoRoom?lessonFields.preferredRoomBuilding.value:'',preferredRoomFloor:autoRoom?lessonFields.preferredRoomFloor.value:''};
    if (!initialLessonValues || lessonFields.changeType.value === 'location') return {...original,...location};
    if (lessonFields.changeType.value !== 'time') return {...initialLessonValues};
    return {...initialLessonValues,date:date.value,...readPeriodPicker(byId('hrSingleTimePeriod'))};
  }

  function syncDuration() {
    const {startTime,endTime} = readLessonEdit();
    const adjusted = startTime && endTime ? durationOf(startTime,endTime) : 0;
    const remaining = durationOf(...editingLesson.time.split('-')) - adjusted;
    lessonFields.duration.value = adjusted > 0 ? Number((adjusted / 60).toFixed(2)) : '';
    byId('hrRefundField').hidden = !(adjusted > 0 && remaining > 0);
    byId('hrRefundDuration').textContent = remaining > 0 ? hoursText(remaining) : '';
  }

  const usesAiTimeAdjustment = () => lessonFields.changeType.value === 'time' && lessonFields.adjustmentMode.value === 'ai';
  function syncChangeType() {
    const type = lessonFields.changeType.value;
    changeModeField.hidden = type !== 'location';
    adjustmentMode.hidden = type !== 'time';
    changeTimeFields.hidden = changeTimeFields.disabled = type !== 'time' || usesAiTimeAdjustment();
    const intelligent=usesAiTimeAdjustment();
    replanFields.hidden=replanFields.disabled=!intelligent;
    byId('hrSingleTimeRooms').hidden=intelligent||!singleTimeRooms.size;
    const campus=type==='time'?timeClassroomCampus(editingLesson):'';
    singleTimePreferences.sync(campus?[campus]:[],intelligent&&Boolean(campus));
    if (!changeTimeFields.hidden) syncDuration();
    syncLessonLocation();
  }
  function refreshLessonReasons(values = readLessonEdit()) {
    const type = lessonFields.changeType.value;
    const manualTime = type === 'time' && !usesAiTimeAdjustment();
    const editExisting = manualTime || type === 'location';
    const requestedRoom=singleTimeRooms.get(editingLesson.id)?.read();
    const changed = editExisting && initialLessonValues !== null &&
      (Object.keys(values).some(key => values[key] !== initialLessonValues[key])||
        (manualTime&&roomConfigurationChanged(editingLesson,requestedRoom)));
    for(const [reasonType,group] of Object.entries(changeReasonGroups)){
      group.hidden=group.disabled=reasonType!==type;
    }
    const {reasons,incomplete}=syncChangeReasons(type,lessonEditForm);
    submitLessonEdit.textContent=changeSubmitLabels[type];
    const invalidManualTime = manualTime && (!changed || !values.date || !values.startTime ||
      !values.endTime || durationOf(values.startTime,values.endTime) <= 0);
    submitLessonEdit.disabled = (type === 'replan' && !readSingleTarget()) || invalidManualTime || (type === 'location' && !changed) ||
      incomplete || (manualTime&&!roomReady(requestedRoom)) ||
      (usesAiTimeAdjustment() && !lessonFields.replanRequirement.value.trim());
    return reasons;
  }
  function openLessonEdit(lesson, type, title) {
    editingLesson = lesson;
    lessonEditForm.reset();
    lessonFields.changeType.value = type;
    holdLessonNotice.hidden=type!=='hold';
    byId('hrLessonDialogTitle').textContent = title;
    lessonChangeStatus.hidden = true;
    initialLessonValues = null;
    changeTimeFields.hidden = false;
    const mode = lesson.course.match(/-(线上|线下|OMO)$/)?.[1] || '线上';
    originalLesson.innerHTML=window.lessonChangeCard.renderSingle(lesson);
    if(type==='teacher')mountSpecifiedCourses(changeReasonGroups.teacher,[lesson]);
    lessonFields.date.value=lesson.date;
    byId('hrSingleTimePeriod').innerHTML=type==='time'?lessonTimePicker(lesson):'';
    singleTimeRooms=mountTimeClassrooms(byId('hrSingleTimeRooms'),type==='time'?[lesson]:[]);
    singleReplanTarget.hidden=type!=='replan';
    singleReplanTarget.replaceChildren();
    readSingleTarget=singleReplanTarget.hidden?()=>null:mountReplanTarget(singleReplanTarget,[lesson],refreshLessonReasons);
    lessonFields.mode.value = mode;
    lessonFields.campus.value = lesson.campus || lesson.roomCampus || '';
    lessonFields.roomAssignmentMode.value=lesson.roomAssignmentAt?'auto':lesson.room?'manual':'';
    lessonFields.preferMultimedia.checked=Boolean(lesson.preferMultimedia);
    roomCampus=lessonFields.campus.value;
    const currentRoom=lesson.room||'';
    lessonFields.room.replaceChildren(new Option(currentRoom,currentRoom));
    updateRoomOptions();
    lessonFields.preferredRoomBuilding.value=lesson.preferredRoomBuilding||'';
    updateRoomOptions();
    lessonFields.preferredRoomFloor.value=lesson.preferredRoomFloor||'';
    initialLessonValues = readLessonEdit();
    syncChangeType();
    clearLessonConflict();
    refreshLessonReasons();
    lessonDialog.showModal();
  }

  let lessonChangeTrigger;
  lessonRows.addEventListener('click', event => {
    const button = event.target.closest('[data-edit-lesson]');
    if (button) lessonChangeTrigger = button;
  });
  batchButton.addEventListener('click',()=>{lessonChangeTrigger=batchButton;});
  lessonChangeMenu.addEventListener('toggle', event => {
    if (event.newState !== 'open' || !lessonChangeTrigger) return;
    const anchor = lessonChangeTrigger.getBoundingClientRect();
    const {width, height} = lessonChangeMenu.getBoundingClientRect();
    const left = Math.max(8, Math.min(anchor.left + (anchor.width - width) / 2, window.innerWidth - width - 8));
    const opensAbove = anchor.bottom + height + 16 > window.innerHeight && anchor.top >= height + 8;
    lessonChangeMenu.style.left = left + 'px';
    const preferredTop = opensAbove ? anchor.top - height - 8 : anchor.bottom + 8;
    lessonChangeMenu.style.top = Math.max(8, Math.min(preferredTop, window.innerHeight - height - 8)) + 'px';
  });
  const dismissLessonChangeMenu = () => lessonChangeMenu.hidePopover();
  window.addEventListener('scroll', event => {
    if (!event.target.closest?.('.hr-lesson-change-menu')) dismissLessonChangeMenu();
  }, {capture:true, passive:true});
  window.addEventListener('resize', dismissLessonChangeMenu);
  lessonChangeMenu.addEventListener('click', event => {
    const choice = event.target.closest('[data-lesson-change-type]');
    if (!choice || !lessonChangeTrigger) return;
    const type=choice.dataset.lessonChangeType;
    const label=choice.querySelector('strong').textContent;
    dismissLessonChangeMenu();
    if(lessonChangeTrigger===batchButton){
      openBatchDialog(type,label);
      return;
    }
    const id = Number(lessonChangeTrigger.dataset.editLesson);
    const lesson = lessons.find(item => item.id === id && !item.cancelled);
    if (lesson) openLessonEdit(lesson,type,label);
  });
  lessonDialog.querySelectorAll('[data-close-lesson-edit]').forEach(button => {
    button.addEventListener('click', () => lessonDialog.close());
  });
  lessonDialog.addEventListener('close', () => {
    const button = lessonRows.querySelector(`[data-edit-lesson="${editingLesson?.id}"]`);
    editingLesson = null;
    initialLessonValues = null;
    if (!byId('hrDetailPage').hidden) button?.focus();
  });
  lessonEditForm.addEventListener('input', event => {
    const target = event.target;
    if(target===lessonFields.preferredRoomBuilding)lessonFields.preferredRoomFloor.value='';
    if (target === lessonFields.campus) {
      const campus = target.value.trim();
      if (campus !== roomCampus) {
        roomCampus = campus;
        for(const key of ['roomBuilding','roomFloor','roomType','room','preferredRoomBuilding','preferredRoomFloor'])lessonFields[key].value='';
        if(campus===initialLessonValues?.campus&&initialLessonValues.room){
          lessonFields.room.replaceChildren(new Option(initialLessonValues.room,initialLessonValues.room));
        }
      }
    }
    updatePeriodPicker(target);
    if (target.name !== 'changeReason') {
      syncChangeType();
      clearLessonConflict();
    }
    refreshLessonReasons();
  });

  function saveDirectTimeChanges(changes,reasons) {
    const changing = new Set(changes.map(({lesson}) => lesson.id));
    const remaining = lessons.filter(lesson => !changing.has(lesson.id));
    const revised = [];
    const refunds = [];
    for (const {lesson,date,startTime,endTime,requestedRoom} of changes) {
      if (!date || !startTime || !endTime || endTime <= startTime) return '请选择有效的时段，课节须在当天结束。';
      const originalMinutes = durationOf(...lesson.time.split('-'));
      const refund = originalMinutes - durationOf(startTime,endTime);
      if (refund < 0) return `${lesson.date} ${lesson.time} 的调整后时长不能超过原课的 ${hoursText(originalMinutes)}。`;
      const bookings = overlappingBookings({date,startTime,endTime},[...remaining,...otherBookings,...revised]);
      const held=overlappingBookings({date,startTime,endTime},window.studentSlotLocks.active());
      const teacherBusy = [...bookings,...held].find(booking => window.studentSlotLocks.sameTeacher(booking.teacher,lesson.teacher));
      const studentBusy = bookings.find(booking => booking.id && !booking.cancelled);
      if (teacherBusy || studentBusy) {
        const conflict = teacherBusy || studentBusy;
        return `${date} ${conflict.time} ${teacherBusy ? '授课老师' : '学员'}已有排课，请另选时段。`;
      }
      const updated=applyRequestedClassroom({...lesson,date,time:`${startTime}-${endTime}`,requestedRoom,changeReasons:reasons},bookings);
      if(!updated)return `${date} 所选教室不可用，请调整教室或时间。`;
      revised.push(updated);
      refunds.push({order:lesson.orderNo||lesson.classNo,minutes:refund});
    }
    for (const [index,{lesson}] of changes.entries()){
      Object.assign(lesson,revised[index]);
      saveRoomState(lesson);
    }
    let totalRefund = 0;
    for (const {order,minutes} of refunds) {
      if (!minutes) continue;
      refundedMinutesByOrder.set(order,(refundedMinutesByOrder.get(order)||0)+minutes);
      totalRefund += minutes;
    }
    const order = refunds[0]?.order;
    const aggregate = changes.length===1&&order&&totalRefund?`原订单累计返还 ${hoursText(refundedMinutesByOrder.get(order))}。`:'';
    lessonChangeStatus.textContent = `已更新 ${changes.length} 节课。${totalRefund?`已返还 ${hoursText(totalRefund)}。${aggregate}`:''}`;
    lessonChangeStatus.hidden = false;
    return '';
  }

  lessonEditForm.addEventListener('submit', event => {
    event.preventDefault();
    if (!editingLesson) return;
    const values = readLessonEdit();
    const reasons = refreshLessonReasons(values);
    if (submitLessonEdit.disabled) return;
    const type = lessonFields.changeType.value;
    clearLessonConflict();
    if (['cancel','hold'].includes(type)) {
      cancelLessons([editingLesson],reasons,type!=='cancel');
      renderLessons();
      lessonDialog.close();
      return;
    }
    if (type === 'replan' || usesAiTimeAdjustment()) {
      const requirement=lessonFields.replanRequirement.value.trim();
      if(type==='replan'){
        const target=readSingleTarget();
        const error=replanUsingTarget([editingLesson],target,reasons);
        if(error)showLessonConflict(error);
        else if(target.plan.method==='direct')lessonDialog.close();
      }else openChangeAnalysis('duration-replan',[editingLesson],[{...editingLesson,requestedRoom:timeClassroomCampus(editingLesson)?singleTimePreferences.read():null}],reasons,{requirement});
      return;
    }
    if (type === 'time') {
      const error = saveDirectTimeChanges([{lesson:editingLesson,...values,requestedRoom:singleTimeRooms.get(editingLesson.id)?.read()}],reasons);
      if (error) { showLessonConflict(error); return; }
      renderLessons();
      lessonDialog.close();
      return;
    }
    if (type === 'teacher') {
      const {specifiedTeachers}=syncChangeReasons(type,lessonEditForm);
      openChangeAnalysis(type,[editingLesson],applySpecifiedTeachers([editingLesson],specifiedTeachers),reasons);
      return;
    }
    const {date,startTime,endTime,mode,campus,room,autoRoom,preferMultimedia,preferredRoomBuilding,preferredRoomFloor} = values;
    if (mode !== '线上' && !roomsByCampus.has(campus)) {
      showLessonConflict('请选择有效的授课校区。');
      lessonFields.campus.focus();
      return;
    }
    if (mode !== '线上' && !autoRoom) {
      const availableRooms = getAvailableRooms(values);
      if (!availableRooms.includes(room)) {
        const message = !availableRooms.length ? '该校区在上课时段暂无可用教室，请调整校区。'
          : room ? `教室「${room}」在所选校区和时段不可用，请重新选择。` : '请选择可用教室或切换到系统分配。';
        showLessonConflict(message);
        return;
      }
    }
    Object.assign(editingLesson,{
      date,
      time:`${startTime}-${endTime}`,
      course:editingLesson.course.replace(/-(线上|线下|OMO)$/, `-${mode}`),
      campus,
      room:autoRoom?'':room,
      roomCampus:'',
      roomAssignmentAt:autoRoom?Date.now()+roomAssignmentDelay:null,
      preferMultimedia,preferredRoomBuilding,preferredRoomFloor,
      changeReasons:reasons,
    });
    saveRoomState(editingLesson);
    if(autoRoom){
      lessonChangeStatus.textContent='课节已保存，教室待系统分配。';
      lessonChangeStatus.hidden=false;
    }
    renderLessons();
    lessonDialog.close();
  });

  filters.addEventListener('submit', event => {
    event.preventDefault();
    appliedFilters = new FormData(filters);
    renderStudents();
  });
  filters.addEventListener('reset', event => {
    event.preventDefault();
    for (const control of filters.elements) {
      if (control.matches('input, select')) control.value = '';
    }
    appliedFilters = new FormData(filters);
    renderStudents();
  });
  setupTabs('data-scope',value => { scope=value; renderStudents(); });
  setupTabs('data-student-status',value => { studentStatus=value; renderStudents(); });
  setupTabs('data-lesson-type',value => { lessonType=value; renderLessons(); });
  document.querySelector('.hr-role-switch').addEventListener('click', event => {
    const button = event.currentTarget;
    button.setAttribute('aria-checked',String(button.getAttribute('aria-checked') !== 'true'));
  });
  byId('hrRefresh').addEventListener('click', () => window.location.reload());
  byId('hrTabsLeft').addEventListener('click', () => lessonTabs.scrollBy({left:-380,behavior:'smooth'}));
  byId('hrTabsRight').addEventListener('click', () => lessonTabs.scrollBy({left:380,behavior:'smooth'}));
  batchConfirm.addEventListener('click',()=>{
    const selected=selectedBatchLessons().sort(latestLessonFirst);
    if(!selected.length)return;
    if(batchChangeType==='location'){
      batchLocationForm.reset();
      byId('hrBatchLocationLessons').innerHTML=window.lessonChangeCard.renderBatch(selected);

      syncBatchLocation();
      batchLocationDialog.showModal();
      return;
    }
    openBatchOperation(batchChangeType);
  });
  batchMethods.addEventListener('click',event=>{
    const method=event.target.closest('[data-batch-method]')?.dataset.batchMethod;
    if(method&&method!==batchOperation)openBatchOperation(method);
  });
  batchOperationForm.addEventListener('input', event => {
    updatePeriodPicker(event.target);
    syncBatchOperation();
  });
  batchOperationForm.addEventListener('submit', submitBatchChange);
  batchOperationDialog.querySelectorAll('[data-close-batch-operation]').forEach(button => {
    button.addEventListener('click', () => batchOperationDialog.close());
  });
  for(const campus of roomsByCampus.keys()){
    lessonFields.campus.add(new Option(campus,campus));
    batchLocationFields.campus.add(new Option(campus,campus));
  }
  batchLocationForm.addEventListener('change',event=>{
    if(event.target===batchLocationFields.preferredRoomBuilding)batchLocationFields.preferredRoomFloor.value='';
    syncBatchLocation();
  });
  batchLocationForm.addEventListener('submit', applyBatchLocation);
  batchLocationDialog.querySelectorAll('[data-close-batch-location]').forEach(button => {
    button.addEventListener('click', () => batchLocationDialog.close());
  });
  batchCourses.addEventListener('click', event => {
    const button = event.target.closest('button[data-batch-course]');
    if (!button) return;
    const course = button.dataset.batchCourse;
    for (const tab of batchCourses.querySelectorAll('button')) {
      tab.setAttribute('aria-pressed', String(tab === button));
    }
    for (const row of batchRows.querySelectorAll('tr[data-batch-course]')) {
      row.hidden = Boolean(course) && row.dataset.batchCourse !== course;
    }
    updateSelection();
  });
  batchDialog.querySelectorAll('[data-close-batch]').forEach(button => {
    button.addEventListener('click', () => batchDialog.close());
  });
  selectAll.addEventListener('change', () => {
    batchRows.querySelectorAll('tr:not([hidden]) input').forEach(input => { input.checked = selectAll.checked; });
    updateSelection();
  });
  batchRows.addEventListener('change', updateSelection);
  window.addEventListener('hashchange', showPage);
  window.addEventListener('storage', () => {
    const ids=readCancelledIds();
    for(const lesson of lessons){
      if(ids.has(lesson.id)||window.studentSlotLocks.forLesson(student.customerNo,lesson.id))lesson.cancelled=true;
    }
    if(heldSlotsDialog.open)renderHeldSlotList();
    if (window.location.hash === studentHash) renderLessons();
  });
  byId('hrViewHeldSlots').addEventListener('click',()=>{
    renderHeldSlotList();
    heldSlotsDialog.showModal();
  });
  heldSlotsDialog.querySelectorAll('[data-close-held-slots]').forEach(button=>{
    button.addEventListener('click',()=>heldSlotsDialog.close());
  });
  byId('hrStartHeldSlotOrder').addEventListener('click',()=>{
    heldSlotsDialog.close();
    window.openHomeroomOrderFromHeldSlots([]);
  });
  window.setInterval(runRoomAssignment,5000);
  window.setInterval(()=>{
    if(heldSlotsDialog.open)updateHeldCountdowns();
  },1000);
  renderStudents();
  renderLessons();
  showPage();
})();
