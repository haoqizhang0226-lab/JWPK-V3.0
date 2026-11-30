(() => {
  const storageKey = 'teacher-scheduling-v32-educator-assignments';
  const read = () => {
    try { return JSON.parse(localStorage.getItem(storageKey) || '{}') || {}; }
    catch { return {}; }
  };
  const packages = order => {
    const submission = order.submission;
    const valid = (submission?.packages || []).filter(pack => pack?.courses?.length);
    if (valid.length) return valid;
    // Older submissions may store the selected package against each course.
    const courses = submission?.courses || [];
    if (!courses.length || courses.some(course => !course.package)) return [];
    const grouped = new Map();
    for (const course of courses) {
      const name = course.package;
      if (!grouped.has(name)) grouped.set(name,{name,system:course.system,item:course.item,courses:[]});
      grouped.get(name).courses.push(course);
    }
    return [...grouped.values()];
  };
  const combined = order => order.packageIndex == null && packages(order).length > 1;
  const isChild = order => order.packageIndex != null
    && (order.combinedPackageCount == null ? Boolean(order.combinedOrderName) : order.combinedPackageCount > 1);
  const packageName = (submission, pack) => {
    const first = pack.courses[0];
    const subjects = [...new Set(pack.courses.map(course => course.subject || course.name).filter(Boolean))];
    return [submission.student || submission.studentInfo?.name, pack.system || first.system,
      pack.item || first.item, subjects.join('&'), (first.classType || '1v1').toUpperCase()].filter(Boolean).join('-');
  };
  const combinedName = submission => {
    const names = packages({submission}).map(pack => [pack.system, pack.item].filter(Boolean).join('/') || pack.name);
    return [submission.student || submission.studentInfo?.name, names.filter(Boolean).join('&'), '1V1组合排课单'].filter(Boolean).join('-');
  };
  const apply = (order, assignments = read()) => {
    const change = assignments[String(order.id)];
    return change ? {...order, ...change} : order;
  };

  function children(order, assignments = read()) {
    const coursePackages = packages(order);
    if (order.packageIndex != null || coursePackages.length < 2) return [];
    return coursePackages.map((pack, index) => {
      const positional = order.suborders?.[index];
      const details = order.suborders?.find(item => item?.packageIndex === index)
        ?? (positional?.packageIndex == null ? positional : undefined);
      const ownsStatus = details?.status != null || pack.status != null;
      const sources = pack.courses.map(course => ({...course, system:course.system || pack.system, item:course.item || pack.item}));
      return apply({
        ...order,
        id: `${order.id}:package:${index + 1}`,
        packageIndex:index,
        combinedOrderId:order.id,
        combinedPackageCount:coursePackages.length,
        combinedOrderName:combinedName(order.submission),
        course:details?.course || details?.name || packageName(order.submission,pack),
        orderNumber:details?.orderNumber || (order.orderNumber || order.orderNo ? (order.orderNumber || order.orderNo) + '-' + (index + 1) : undefined),
        strategyAnalysis:details?.strategyAnalysis ?? order.strategyAnalysis,
        status:details?.status ?? pack.status ?? order.status,
        handler:details?.handler ?? pack.handler ?? (ownsStatus ? '--' : order.handler),
        finished:details?.finished ?? pack.finished ?? (ownsStatus ? '--' : order.finished),
        rejectReason:details?.rejectReason ?? pack.rejectReason ?? (ownsStatus ? '' : order.rejectReason),
        scheduleCompletion:details?.scheduleCompletion ?? pack.scheduleCompletion,
        hours:sources.reduce((total, course) => total + (Number(course.hours) || 0), 0),
        submission:{...order.submission, courses:sources, packages:[{...pack, courses:sources}]}
      }, assignments);
    });
  }

  function summarize(order) {
    const childOrders = children(order);
    const statuses = new Set(childOrders.map(child => child.status));
    const handlers = [...new Set(childOrders.map(child => child.handler).filter(name => name && name !== '--'))];
    const status = statuses.size === 1 ? childOrders[0].status : statuses.has('待分配') ? '待分配'
      : childOrders.every(child => ['已完成','已驳回'].includes(child.status)) ? '已完成' : '处理中';
    return {...order,course:combinedName(order.submission),childOrders,status,handler:handlers.join('、') || '--'};
  }

  function pending(order, assignments = read()) {
    return (combined(order) ? children(order, assignments) : [apply(order, assignments)])
      .filter(child => child.status === '待分配');
  }

  function assign(orders, packageIndex = null) {
    const assignments = read();
    const targets = orders.flatMap(order => pending(order, assignments))
      .filter(child => packageIndex == null || child.packageIndex === packageIndex);
    for (const child of targets) assignments[String(child.id)] = {handler:'李春玲', status:'处理中'};
    if (targets.length) localStorage.setItem(storageKey, JSON.stringify(assignments));
    return targets.length;
  }

  window.packageOrderAssignment = {apply, packages, combined, isChild, packageName, combinedName, children, summarize, pending, assign};
})();
