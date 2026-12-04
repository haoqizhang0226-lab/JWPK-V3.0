(() => {
  const panel = document.getElementById('hrLessonApprovalsPage');
  const toggle = document.getElementById('hrManagementToggle');
  const menu = document.getElementById('hrManagementMenu');
  const link = document.getElementById('hrLessonApprovalsMenu');
  const detail = document.getElementById('hrLessonApprovalDetail');
  const filters = panel.querySelector('form');
  const table = panel.querySelector('tbody');
  const pagination = panel.querySelector('.hr-approval-pagination');
  const tabs = [...panel.querySelectorAll('[data-approval-tab]')];
  const headings = ['排课单名称', '发起时间', '排课单类型', '排课单状态', '完成时间', '申请人姓名'];
  const records = {
    attendance: [
      ['授课反馈产品验收-英联邦学科-ALEVEL-计算机-1V1', '2026-12-03 16:10:25', '1V1排课单', '李春玲'],
      ['英联邦学科-ALEVEL-数学-1V1', '2026-12-03 13:42:10', '1V1排课单', '常竞文'],
      ['英联邦语培-雅思-阅读-1V1', '2026-12-02 09:15:00', '1V1排课单', '李春玲']
    ],
    cancel: [
      ['吴天任-英联邦学科-ALEVEL-商务-1V1', '2026-09-22 13:24:24', '1V1排课单', '李春玲'],
      ['英联邦学科-ALEVEL-数学&会计-1V8', '2026-09-21 16:50:56', '自组班排课单', '李春玲'],
      ['论文回归5-英联邦竞赛-英语论文写作', '2026-09-21 13:52:49', '1V1排课单', '李春玲'],
      ['重置222-英研课程-英国大学课程-工程', '2026-06-29 16:34:32', '1V1排课单', '常竞文'],
      ['重置11-英研课程-英国大学课程-生物', '2026-06-29 15:13:19', '1V1排课单', '常竞文'],
      ['论文0315-01-英联邦背提-IPQ/EPQ-1V1', '2026-03-18 09:56:44', '1V1排课单', '李春玲'],
      ['测试0906-英联邦学科-GCSE-地理-1V1', '2025-03-03 18:25:18', '1V1排课单', '李春玲'],
      ['论文0315-03-英联邦背提-IPQ/EPQ-1V1', '2024-12-10 11:29:33', '1V1排课单', '李春玲'],
      ['林俊杰教务优化-英联邦牛剑-模拟面试', '2024-05-21 15:57:20', '1V1排课单', '测试老师1'],
      ['流程36-英联邦学科-GCSE-物理&生物', '2024-05-20 13:48:40', '1V1排课单', '田震宇'],
      ['英联邦学科-ALEVEL-物理-1V1', '2024-05-17 10:22:00', '1V1排课单', '常竞文'],
      ['英联邦语培-雅思-听力-1V1', '2024-05-16 09:07:00', '1V1排课单', '李春玲']
    ],
    replan: [
      ['授课反馈产品验收-英联邦学科-ALEVEL-化学-1V1', '2026-12-04 10:35:20', '1V1排课单', '李春玲'],
      ['英联邦学科-ALEVEL-数学-1V1', '2026-12-03 15:22:14', '1V1排课单', '常竞文', '已通过', '2026-12-03 16:05:00']
    ]
  };
  let activeTab = 'cancel';
  let criteria = {applicant: '', name: '', status: '待审批'};
  let page = 1;
  let size = 10;
  let pageCount = 1;

  const statusFor = record => record[4] || '待审批';
  const valuesFor = ([name, started, type, applicant, status = '待审批', finished = '--']) =>
    [name, started, type, status, finished, applicant];

  function setMenu(open) {
    toggle.setAttribute('aria-expanded', String(open));
    menu.hidden = !open;
  }
  function showPage() {
    const active = location.hash === link.hash;
    if (active) {
      setMenu(true);
      link.setAttribute('aria-current', 'page');
      link.scrollIntoView({block: 'nearest'});
    } else {
      link.removeAttribute('aria-current');
      if (detail.open) detail.close();
    }
  }
  toggle.addEventListener('click', () => {
    setMenu(menu.hidden);
    if (!menu.hidden) link.scrollIntoView({block:'nearest'});
  });
  window.addEventListener('hashchange', showPage);

  function showDetail(record) {
    document.getElementById('hrLessonApprovalDetailTitle').textContent =
      tabs.find(tab => tab.dataset.approvalTab === activeTab).firstChild.textContent.trim() + '详情';
    detail.querySelector('dl').replaceChildren(...valuesFor(record).flatMap((value, index) => {
      const label = document.createElement('dt');
      label.textContent = headings[index];
      const field = document.createElement('dd');
      field.textContent = value;
      return [label, field];
    }));
    detail.showModal();
  }

  function render() {
    const matched = records[activeTab].filter(record =>
      record[0].toLowerCase().includes(criteria.name) &&
      record[3].toLowerCase().includes(criteria.applicant) &&
      (!criteria.status || statusFor(record) === criteria.status));
    pageCount = Math.max(1, Math.ceil(matched.length / size));
    page = Math.max(1, Math.min(page, pageCount));
    table.replaceChildren();
    for (const record of matched.slice((page - 1) * size, page * size)) {
      const row = table.insertRow();
      valuesFor(record).forEach((value, index) => {
        const cell = row.insertCell();
        cell.textContent = value;
        if (index === 0) cell.title = value;
      });
      const view = document.createElement('button');
      view.type = 'button';
      view.className = 'hr-service-link';
      view.textContent = '查看';
      view.addEventListener('click', () => showDetail(record));
      row.insertCell().append(view);
      row.insertCell();
    }
    if (!matched.length) {
      const empty = table.insertRow().insertCell();
      empty.className = 'hr-empty';
      empty.colSpan = 8;
      empty.textContent = '暂无审批记录';
    }
    const pages = Array.from({length: pageCount}, (_, index) => index + 1);
    pagination.innerHTML = `
      <button type="button" data-page="${page - 1}" aria-label="上一页" ${page === 1 ? 'disabled' : ''}>‹</button>
      ${pages.map(number => number === page
        ? `<span class="hr-page-current" aria-current="page">${number}</span>`
        : `<button type="button" data-page="${number}" aria-label="第${number}页">${number}</button>`).join('')}
      <button type="button" data-page="${page + 1}" aria-label="下一页" ${page === pageCount ? 'disabled' : ''}>›</button>
      <select aria-label="每页条数">${[10, 20, 50].map(value =>
        `<option value="${value}" ${value === size ? 'selected' : ''}>${value}条/页</option>`).join('')}</select>
      <span>共 ${matched.length} 条</span>
      <label>前往 <input type="number" min="1" max="${pageCount}" value="${page}" aria-label="前往页码"> 页</label>`;
  }
  function readFilters() {
    criteria = Object.fromEntries([...new FormData(filters)].map(([name, value]) =>
      [name, value.trim().toLowerCase()]));
    page = 1;
    render();
  }

  for (const tab of tabs) {
    const badge = tab.querySelector('.hr-red-badge');
    if (badge) badge.textContent = records[tab.dataset.approvalTab].filter(record => statusFor(record) === '待审批').length;
    tab.addEventListener('click', () => {
      if (activeTab === tab.dataset.approvalTab) return;
      activeTab = tab.dataset.approvalTab;
      tabs.forEach(item => item.setAttribute('aria-pressed', String(item === tab)));
      filters.reset();
    });
  }
  filters.addEventListener('submit', event => {
    event.preventDefault();
    readFilters();
  });
  filters.addEventListener('reset', () => queueMicrotask(readFilters));
  pagination.addEventListener('click', event => {
    const button = event.target.closest('[data-page]');
    if (!button) return;
    page = Number(button.dataset.page);
    render();
  });
  pagination.addEventListener('change', event => {
    if (event.target.matches('select')) {
      size = Number(event.target.value);
      page = 1;
    } else page = Math.trunc(Number(event.target.value)) || page;
    render();
  });
  render();
  showPage();
})();
