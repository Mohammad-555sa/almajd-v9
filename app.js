'use strict';
/* المجد - مدارس المجد الجديد الأهلية - نسخة تجريبية للعرض
   لا توجد قاعدة بيانات: كل البيانات تُحفظ في المتصفح فقط (localStorage) */
const supabaseClient = window.supabase && window.SUPABASE_URL && window.SUPABASE_PUBLISHABLE_KEY
  ? window.supabase.createClient(window.SUPABASE_URL, window.SUPABASE_PUBLISHABLE_KEY) : null;
let cloudReady = false, cloudBusy = false, cloudTimer = null, demoMode = false, cloudBaseline = new Map(), mustChangePassword = false;
const DEMO_KEY = 'almajd_demo_showcase_v1';
const KEY = 'almajd_demo_v4';
const RN = { admin: 'الإدارة', teacher: 'معلم', parent: 'ولي أمر', supervisor: 'مراقب', screen: 'شاشة الفصل', counselor: 'مرشد طلابي', deputy: 'وكيل' };
const ROLES = [
  { k: 'parent', n: 'ولي أمر', i: 'users', u: 'parent1' },
  { k: 'teacher', n: 'معلم', i: 'book', u: 'teacher1' },
  { k: 'screen', n: 'شاشة الفصل', i: 'screen', u: 'screen1' },
  { k: 'supervisor', n: 'مراقب', i: 'shield', u: 'guard1' },
  { k: 'counselor', n: 'مرشد طلابي', i: 'users', u: 'counselor1' },
  { k: 'deputy', n: 'وكيل', i: 'school', u: 'deputy1' },
  { k: 'admin', n: 'الإدارة', i: 'school', u: 'admin' }
];
const IC = {
  dash: '<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>',
  list: '<rect x="6" y="4" width="12" height="17" rx="2"/><path d="M9 4h6v3H9z"/><path d="M9 12h6M9 16h4"/>',
  cap: '<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c0 1.5 3 3 6 3s6-1.5 6-3v-5"/>',
  book: '<path d="M12 6c-2-1.5-5-2-9-2v14c4 0 7 .5 9 2 2-1.5 5-2 9-2V4c-4 0-7 .5-9 2z"/><path d="M12 6v14"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6"/><circle cx="17.5" cy="9" r="2.5"/><path d="M17 14c2.8 0 4.5 1.9 4.5 4.5"/>',
  school: '<path d="M3 21h18"/><path d="M5 21V9l7-5 7 5v12"/><path d="M10 21v-6h4v6"/><path d="M12 9v.01"/>',
  screen: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
  key: '<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M16 7l3 3M14 9l2 2"/>',
  sliders: '<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',
  folder: '<rect x="3" y="4" width="18" height="5" rx="1.5"/><path d="M5 9v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9"/><path d="M10 13h4"/>',
  logout: '<path d="M9 4H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4"/><path d="M16 8l4 4-4 4M20 12H9"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  alert: '<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18v.01"/>',
  go: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
  userplus: '<circle cx="10" cy="8" r="3.5"/><path d="M3 20c0-3.6 3-6 7-6s7 2.4 7 6M19 8v6M16 11h6"/>',
  eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  download: '<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>',
  play: '<path d="M6 4l14 8-14 8z"/>',
  image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="1.8"/><path d="M21 16l-5-5-8 8"/>',
  upload: '<path d="M12 16V5M7 9l5-5 5 5M5 20h14"/>',
  bus: '<rect x="3" y="5" width="18" height="12" rx="2.5"/><path d="M3 11h18"/><circle cx="7.5" cy="19" r="1.6"/><circle cx="16.5" cy="19" r="1.6"/><path d="M7 5v6M17 5v6"/>'
};
const ico = (n, sz) => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"${sz ? ` style="width:${sz}px;height:${sz}px"` : ''}>${IC[n]}</svg>`;
IC.bell = '<path d="M6 17v-6a6 6 0 0 1 12 0v6l2 2H4z"/><path d="M10 21h4"/>';
const PERMS = [
  ['request', 'إرسال طلب استدعاء'],
  ['addChild', 'إضافة ابن من حساب ولي الأمر'],
  ['view', 'عرض الطلبات'],
  ['send', 'إرسال الطالب للمراقب (أنا قادم)'],
  ['reject', 'رفض طلب الاستدعاء'],
  ['removeCall', 'حذف طلب الاستدعاء من السبورة'],
  ['cancelRequest', 'إلغاء ولي الأمر لطلب أنا قادم قبل بدء الإرسال'],
  ['deliver', 'تأكيد تسليم الطالب'],
  ['switchClass', 'تغيير الفصل (للشاشة أو المعلم)'],
  ['callParent', 'الاتصال الهاتفي بولي الأمر'],
  ['whatsappParent', 'فتح واتساب برسالة جاهزة'],
  ['quickReply', 'إرسال رد داخلي جاهز لولي الأمر'],
  ['notifyDelay', 'إرسال تذكير التأخير لولي الأمر'],
  ['broadcast', 'إرسال إعلان جماعي داخل الموقع'],
  ['resolveDelay', 'معالجة بلاغات التأخير'],
  ['prayer', 'تشغيل وحدة استدعاء الصلاة']
];
const ST = { sent: 'بانتظار الطالب', onway: 'الطالب في الطريق', delivered: 'تم التسليم', rejected: 'مرفوض', unfinished: 'لم يكتمل' };
const TABS = [['home', 'نظرة عامة', 'dash'], ['reqs', 'الطلبات', 'list'], ['stu', 'الطلاب', 'cap'], ['par', 'أولياء الأمور', 'users'],
  ['tea', 'المعلمون', 'book'], ['scr', 'الشاشات', 'screen'], ['cls', 'الفصول', 'school'], ['acc', 'الحسابات والدخول', 'key'],
  ['photos', 'الصور المتحركة', 'image'], ['sound', 'الأصوات والنطق', 'bell'], ['comm', 'التواصل والتنبيهات', 'bell'], ['prayer', 'استدعاء الصلاة', 'bell'], ['bus', 'بوابة الباصات', 'bus'], ['perm', 'الصلاحيات', 'sliders'], ['close', 'تقفيل اليوم', 'folder']];

function makeDefault() {
  const A = (id, user, pass, role, name, x = {}) => ({ id, user, pass, role, name, phone: '', cls: '', idNo: '', ...x });
  const on = (...k) => Object.fromEntries(PERMS.map(([p]) => [p, k.includes(p)]));
  return {
    classes: ['الأول أ', 'الأول ب', 'الثاني أ', 'الثالث أ'],
    accounts: [
      A('a0', 'admin', 'admin123', 'admin', 'إدارة المدرسة'),
      A('t1', 'teacher1', '1234', 'teacher', 'أ. سلطان الحربي', { phone: '0500000001', cls: 'الأول أ' }),
      A('t2', 'teacher2', '1234', 'teacher', 'أ. بدر الدوسري', { cls: 'الثاني أ' }),
      A('g1', 'guard1', '1234', 'supervisor', 'مراقب البوابة', { phone: '0500000003' }),
      A('c1', 'screen1', '1234', 'screen', 'شاشة الأول أ', { cls: 'الأول أ' }),
      A('c2', 'screen2', '1234', 'screen', 'شاشة الأول ب', { cls: 'الأول ب' }),
      A('c3', 'screen3', '1234', 'screen', 'شاشة الثاني أ', { cls: 'الثاني أ' }),
      A('c4', 'screen4', '1234', 'screen', 'شاشة الثالث أ', { cls: 'الثالث أ' }),
      A('p1', 'parent1', '1234', 'parent', 'محمد العتيبي', { phone: '0501234567', idNo: '1000000001' }),
      A('p2', 'parent2', '1234', 'parent', 'عبدالله الشمري', { phone: '0557654321', idNo: '1000000002' }),
      A('p3', 'parent3', '1234', 'parent', 'سعد القحطاني', { phone: '0533344455', idNo: '1000000003' })
    ],
    students: [
      { id: 's1', name: 'فهد محمد العتيبي', idNo: '1100000001', cls: 'الأول أ', parent: 'p1' },
      { id: 's2', name: 'ناصر محمد العتيبي', idNo: '1100000002', cls: 'الثالث أ', parent: 'p1' },
      { id: 's3', name: 'يوسف عبدالله الشمري', idNo: '1100000003', cls: 'الأول أ', parent: 'p2' },
      { id: 's4', name: 'خالد عبدالله الشمري', idNo: '1100000004', cls: 'الثاني أ', parent: 'p2' },
      { id: 's5', name: 'عمر سعد القحطاني', idNo: '1100000005', cls: 'الأول ب', parent: 'p3' },
      { id: 's6', name: 'تركي سعد القحطاني', idNo: '1100000006', cls: 'الثاني أ', parent: 'p3' }
    ],
    pending: [], parentSignupRequests: [], requests: [], history: [], messages: [], delayNotices: [],
    photos: [{ id: 'd1', src: 'assets/students.jpg', t: 'الطلاب عند البوابة' }, { id: 'd2', src: 'assets/classroom.jpg', t: 'الفصل والشاشة الذكية' }, { id: 'd3', src: 'assets/gate.jpg', t: 'المراقب عند البوابة' }],
    settings: {
      customRoles: [], customRoleAccounts: {},
      delayMin: 5, warnMin: 3, slideSec: 6, alertSound: true, alertVoice: false,
      volume: 80, soundNew: 'b_chime', soundStatus: 'b_simple',
      voiceName: '', voiceRate: 0.92, voicePitch: 1, voiceRepeat: 1,
      tplNew: 'طلب استدعاء جديد للطالب {name} من فصل {cls}',
      tplOnway: 'الطالب {name}، {cls}، يتوجه إلى البوابة',
      tplParent: '{name}: {status}',
      quickMessages: true, broadcastEnabled: true, delayNoticesEnabled: true,
      reminderEnabled: false, reminderTime: '12:30', reminderLeadMin: 10,
      tplOnwayParent: 'السلام عليكم، تم إرسال الطالب {name} من فصل {cls} إلى بوابة الانصراف. (مدارس المجد الجديد الأهلية)',
      tplLateParent: 'السلام عليكم، انتهى وقت الانصراف ولم يتم استلام الطالب {name} بعد. نرجو التوجه للبوابة. (مدارس المجد الجديد الأهلية)',
      prayer: { enabled: false, autoStart: true, startTime: '12:00', endTime: '13:00', prepMin: 2, intervalMin: 2, batchGapMin: 4, soundId: 'b_soft', voiceEnabled: true, callText: 'حان الآن موعد نزول فصل {cls} بصحبة المعلم {teacher} إلى الوضوء والمصلى', dua: 'اللهم أعنّا على ذكرك وشكرك وحسن عبادتك', plan: [] }
    },
    perms: {
      parent: on('request', 'addChild'),
      teacher: on('view', 'send', 'switchClass', 'callParent', 'whatsappParent', 'quickReply', 'notifyDelay', 'prayer'),
      screen: on('view', 'send', 'switchClass', 'prayer'),
      supervisor: on('view', 'deliver', 'callParent', 'whatsappParent', 'quickReply', 'notifyDelay', 'prayer'),
      counselor: on('view'), deputy: on('view')
    }
  };
}

/* ---------- state & helpers ---------- */
const $ = s => document.querySelector(s);
const esc = t => String(t == null ? '' : t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
const time = t => t ? new Date(t).toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' }) : '';
const mins = ms => Math.max(0, Math.round(ms / 60000));
let state = load();
function load() {
  if (supabaseClient) {
    const blank = makeDefault();
    blank.accounts=[]; blank.students=[]; blank.pending=[]; blank.requests=[]; blank.history=[]; blank.messages=[]; blank.delayNotices=[]; blank.classes=[];
    return blank;
  }
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (s && s.accounts) {
      const d = makeDefault();
      s.settings = Object.assign(d.settings, s.settings || {});
      s.messages = s.messages || []; s.delayNotices = s.delayNotices || [];
      if (!s.photos) s.photos = d.photos;
      if (!s.history) s.history = [];
      if (!s.pending) s.pending = [];
      if (!s.classes) s.classes = d.classes;
      s.students = s.students || [];
      s.accounts.forEach(a => { if (a.role === 'screen' && !Array.isArray(a.classes)) a.classes = a.cls ? [a.cls] : []; });
      return s;
    }
  } catch (e) {}
  return makeDefault();
}
function save(quiet) {
  if (demoMode) {
    try { localStorage.setItem(DEMO_KEY, JSON.stringify(state)); return true; }
    catch (e) { if (!quiet) alert('تعذر حفظ بيانات العرض التجريبي على هذا الجهاز.'); return false; }
  }
  if (supabaseClient) { if (cloudReady) queueCloudSave(); return true; }
  try { localStorage.setItem(KEY, JSON.stringify(state)); }
  catch (e) { if (!quiet) alert('تعذر الحفظ: مساحة المتصفح ممتلئة. احذف بعض الصور من قسم الصور.'); return false; }
  if (cloudReady && supabaseClient) queueCloudSave();
  return true;
}
const sess = () => { try { return JSON.parse(sessionStorage.getItem('s')); } catch (e) { return null; } };
const me = () => { const s = sess(); return s && state.accounts.find(a => a.id === s.id); };
const acc = id => state.accounts.find(a => a.id === id);
const par = id => acc(id) || { name: '—' };
const stu = id => state.students.find(s => s.id === id) || { name: 'طالب محذوف', cls: '—', parent: '' };
let prayerAccessUser='', prayerAccess=null;
const can = (role, k) => { if (role === 'admin') return true; const active = me(); if (k === 'prayer' && active && active.role === role && active.id === prayerAccessUser && prayerAccess !== null) return prayerAccess; const custom = active && active.role === role && active.customRole && (state.settings.customRoles || []).find(x => x.id === active.customRole); return custom ? !!custom.permissions?.[k] : !!(state.perms[role] && state.perms[role][k]); };
const isActive = r => r.status === 'sent' || r.status === 'onway';
const late = r => isActive(r) && (Date.now() - r.t) / 60000 >= state.settings.delayMin;
const phoneIntl = value => { let d = norm(value); if (d.startsWith('00')) d = d.slice(2); if (d.startsWith('05')) d = '966' + d.slice(1); else if (d.startsWith('5') && d.length === 9) d = '966' + d; return d; };
const QUICK_REPLIES = ['ابنك يستعد للنزول الآن', 'يرجى التوجه إلى بوابة الانصراف', 'يرجى مراجعة إدارة المدرسة'];
function parentCommsButtons(s, role, kind) {
  const p = par(s.parent), phone = phoneIntl(p.phone), out = [];
  if (phone && can(role, 'callParent')) out.push(`<a class="ghost sm" href="tel:+${phone}">اتصال</a>`);
  if (phone && can(role, 'whatsappParent')) {
    const tpl = kind === 'late' ? state.settings.tplLateParent : kind === 'onway' ? state.settings.tplOnwayParent : `السلام عليكم، طلب استدعاء الطالب ${s.name} من فصل ${s.cls}.`;
    const msg = fillTpl(tpl, s);
    out.push(`<a class="ghost sm" href="https://wa.me/${phone}?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener">واتساب</a>`);
  }
  if (can(role, 'quickReply') && state.settings.quickMessages) QUICK_REPLIES.forEach((_, i) => out.push(`<button class="ghost sm" data-act="quickReply" data-id="${esc(s.parent)}" data-sid="${esc(s.id)}" data-reply="${i}">رد ${i + 1}</button>`));
  return out.join('');
}
function maybeReminder() {
  const st = state.settings, a = me(); if (!a || a.role !== 'admin' || !st.reminderEnabled || !st.reminderTime) return;
  const [hh, mm] = st.reminderTime.split(':').map(Number); if (!Number.isFinite(hh) || !Number.isFinite(mm)) return;
  const now = new Date(), target = new Date(now); target.setHours(hh, mm, 0, 0);
  target.setMinutes(target.getMinutes() - (+st.reminderLeadMin || 10));
  const key = `reminder:${target.toLocaleDateString('en-CA')}:${st.reminderTime}`;
  if (now >= target && now <= new Date(target.getTime() + 60000) && st.lastReminderKey !== key) {
    const text = `تذكير: موعد انصراف الطلاب بعد ${+st.reminderLeadMin || 10} دقائق. يرجى الضغط على زر (أنا قادم) عند الوصول للبوابة.`;
    const at = Date.now(); state.accounts.filter(x => x.role === 'parent').forEach(p => state.messages.push({ id: uid(), parent: p.id, title: 'تذكير بموعد الخروج', text, t: at, kind: 'reminder' }));
    st.lastReminderKey = key; save(true);
  }
}
async function cloudAccountCall(action, payload) {
  // احصل على جلسة حديثة وأرسل رمز الدخول صراحةً إلى Edge Function.
  let { data: authState, error: sessionError } = await supabaseClient.auth.getSession();
  let session = authState?.session;
  const expiresSoon = !session?.expires_at || (session.expires_at * 1000) < (Date.now() + 60_000);
  if (!session || expiresSoon || sessionError) {
    const refreshed = await supabaseClient.auth.refreshSession();
    session = refreshed.data?.session || null;
    if (refreshed.error) console.warn('Supabase session refresh failed', refreshed.error);
  }
  if (!session?.access_token) { cloudReady=false; sessionStorage.removeItem('s'); await supabaseClient.auth.signOut(); render(true); alert('انتهت جلسة الإدارة. سجّل الدخول مرة أخرى ثم أعد العملية.'); return null; }
  const { data, error } = await supabaseClient.functions.invoke('admin-manage-account', {
    body: { action, ...payload },
    headers: { Authorization: `Bearer ${session.access_token}` }
  });
  if (error || data?.error) {
    let message = data?.error || error?.message || 'تعذر تنفيذ العملية';
    try { if (error?.context instanceof Response) message = (await error.context.clone().json()).error || message; } catch (_) {}
    if (error?.context?.status === 401) { cloudReady=false; sessionStorage.removeItem('s'); await supabaseClient.auth.signOut(); render(true); alert('انتهت جلسة الإدارة. سجّل الدخول مرة أخرى.'); return null; }
    alert('تعذر إدارة الحساب: ' + message);
    return null;
  }
  if (!await loadCloudState('admin')) return null;
  render();
  return data;
}
async function createRealAccount(roleKey) {
  const value = id => String(document.getElementById(id)?.value || '').trim();
  const custom = String(roleKey || '').startsWith('custom:') ? (state.settings.customRoles || []).find(c => c.id === String(roleKey).slice(7)) : null;
  const role = custom?.baseRole || roleKey;
  if (!value('an')) return alert('اكتب الاسم');
  if (!value('ap')) return alert('اكتب رقم الجوال');
  if (['screen','counselor','deputy'].includes(role) && !value('ac')) return alert('اختر الفصل لهذا الحساب');
  let idNo = '';
  if (role === 'parent') {
    idNo = norm(value('ai'));
    if (!validId(idNo)) return alert('رقم هوية ولي الأمر يجب أن يكون 10 أرقام ويبدأ بـ 1 أو 2');
    if (dupId(idNo, '', false)) return alert('رقم الهوية مسجل من قبل');
  }
  const generated = custom || ['parent','teacher','screen','supervisor','counselor','deputy'].includes(role) ? uniqueCredentials(role, value('ap'), idNo) : null;
  const username = generated ? generated.user : value('au');
  const password = generated ? generated.pass : value('aw');
  if (!username || !password) return alert('اكتب اسم المستخدم وكلمة المرور');
  if (password.length < 10) return alert('كلمة المرور يجب ألا تقل عن 10 خانات');
  if (state.accounts.some(x => x.user.toLowerCase() === username.toLowerCase())) return alert('اسم المستخدم مستخدم من قبل');
  const className = ['teacher','screen','counselor','deputy'].includes(role) ? value('ac') : '';
  if (custom) {
    const settingsRow = cloudRowsFromState().get('settings:main');
    const { error: settingsError } = await supabaseClient.from('school_data').upsert({ ...settingsRow, updated_by: (sess() || {}).id }, { onConflict: 'id' });
    if (settingsError) return alert('تعذر حفظ التصنيف في قاعدة المدرسة: ' + settingsError.message);
    cloudBaseline.set(settingsRow.id, settingsRow);
  }
  const result = await cloudAccountCall('create', {
    username, password, role, display_name: value('an'), phone: value('ap'),
    id_no: idNo, class_name: className, class_names: className ? [className] : [], teaching_band: role === 'teacher' ? value('aband') : ''
  });
  if (result && custom) {
    state.settings.customRoleAccounts = state.settings.customRoleAccounts || {};
    state.settings.customRoleAccounts[result.id] = custom.id;
    const created = state.accounts.find(x => x.id === result.id); if (created) created.customRole = custom.id;
    save(); render();
  }
  if (result) showCredentialDialog('بيانات الدخول المؤقتة — '+value('an'), 'اسم المستخدم: '+username+'\nكلمة المرور المؤقتة: '+password);
}
function uniqueCredentials(role, phone, idNo) {
  const prefix = ({ parent:'parent', teacher:'teacher', screen:'screen', counselor:'counselor', deputy:'deputy', supervisor:'guard' })[role] || 'user';
  const digits = norm(phone).slice(-8) || norm(idNo).slice(-8);
  const base = prefix + (digits || String(Date.now()).slice(-7));
  let user = base, i = 2;
  while (state.accounts.some(a => a.user.toLowerCase() === user.toLowerCase())) user = base + i++;
  const bytes = new Uint8Array(16);
  (window.crypto || window.msCrypto).getRandomValues(bytes);
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';
  return { user, pass: [...bytes].map(n => alphabet[n % alphabet.length]).join('') };
}
/* ---------- sound & voice engine ---------- */
const SKEY = 'almajd_sounds_v1';          // مكتبة الأصوات المرفوعة (مفتاح منفصل عن بيانات النظام)
const MAX_SND = 300 * 1024;               // أقصى حجم للملف الصوتي الواحد
const BUILTIN = [
  { id: 'b_simple', name: 'نغمة بسيطة', notes: [[740, 0, .16]] },
  { id: 'b_chime', name: 'جرس المدرسة (النغمة الجديدة)', notes: [[659, 0, .22], [784, .2, .22], [988, .4, .22], [1319, .6, .55]] },
  { id: 'b_ding', name: 'دينغ دونغ', notes: [[880, 0, .35], [660, .35, .55]] },
  { id: 'b_soft', name: 'تنبيه هادئ', notes: [[523, 0, .2], [659, .22, .4]] }
];
let customSounds = loadSounds();
function loadSounds() { try { const a = JSON.parse(localStorage.getItem(SKEY)); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
function saveSounds() { try { localStorage.setItem(SKEY, JSON.stringify(customSounds)); return true; } catch (e) { return false; } }
const allSounds = () => [...BUILTIN, ...customSounds.map(s => ({ ...s, custom: true }))];
const findSound = id => allSounds().find(s => s.id === id) || BUILTIN[0];
addEventListener('storage', e => { if (e.key === SKEY) customSounds = loadSounds(); });

let actx = null, audioReady = false;
function getCtx() {
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
  if (!actx) actx = new AC();
  if (actx.state === 'suspended') actx.resume();
  return actx;
}
function unlockAudio() {
  if (audioReady) return; audioReady = true;
  try { getCtx(); } catch (e) {}
  try { if ('speechSynthesis' in window) { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); } } catch (e) {}
  const b = $('#sndBanner'); if (b) b.remove();
}
['pointerdown', 'keydown', 'touchstart'].forEach(ev => addEventListener(ev, unlockAudio, { passive: true }));
function audioBanner() {
  const a = me(), old = $('#sndBanner');
  if (audioReady || !a || a.role === 'admin' || !(state.settings.alertSound || state.settings.alertVoice)) { if (old) old.remove(); return; }
  if (old) return;
  const d = document.createElement('div'); d.id = 'sndBanner'; d.className = 'sndbanner';
  d.innerHTML = ico('bell') + ' اضغط هنا لتفعيل الصوت والنطق على هذه الشاشة';
  document.body.appendChild(d);
}
function playSound(id, vol) {
  const s = findSound(id), v = Math.min(1, Math.max(0, (vol == null ? state.settings.volume : vol) / 100));
  return new Promise(done => {
    try {
      if (s.data) {
        const au = new Audio(s.data); au.volume = v; au.onended = au.onerror = () => done();
        au.play().catch(() => done()); setTimeout(done, 8000); return;
      }
      const ctx = getCtx(); if (!ctx) return done();
      const t0 = ctx.currentTime + .02; let end = 0;
      s.notes.forEach(([f, st, d]) => {
        const o = ctx.createOscillator(), g = ctx.createGain(), t = t0 + st;
        o.type = 'sine'; o.frequency.value = f;
        g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(.0002, v * .5), t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + d);
        o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + d + .05); end = Math.max(end, st + d);
      });
      setTimeout(done, end * 1000 + 80);
    } catch (e) { done(); }
  });
}
function pickVoice() {
  if (!('speechSynthesis' in window)) return null;
  const vs = speechSynthesis.getVoices().filter(v => /^ar/i.test(v.lang)), n = state.settings.voiceName;
  return vs.find(v => v.name === n) || vs.find(v => /^ar-SA/i.test(v.lang)) || vs[0] || null;
}
function speakText(text) {
  const st = state.settings;
  if (!('speechSynthesis' in window) || !text) return;
  try {
    speechSynthesis.cancel();
    const times = Math.min(5, Math.max(1, parseInt(st.voiceRepeat, 10) || 1)), vc = pickVoice();
    for (let i = 0; i < times; i++) {
      const u = new SpeechSynthesisUtterance(text);
      u.lang = vc ? vc.lang : 'ar-SA'; if (vc) u.voice = vc;
      u.rate = +st.voiceRate || .92; u.pitch = +st.voicePitch || 1; u.volume = Math.min(1, Math.max(0, (st.volume == null ? 80 : st.volume) / 100));
      speechSynthesis.speak(u);
    }
  } catch (e) {}
}
const fillTpl = (tpl, o) => String(tpl || '').replace(/\{(name|cls|status)\}/g, (_, k) => o[k] || '');
function alertPeople(message, kind, force) {
  const st = state.settings;
  const first = (force || st.alertSound) ? playSound(kind === 'new' ? st.soundNew : st.soundStatus) : Promise.resolve();
  if (force || st.alertVoice) first.then(() => speakText(message));
}
function announceChanges(previous, next) {
  const session = sess(), user = session && next.accounts.find(a => a.id === session.id);
  if (!user) return;
  const st = next.settings || state.settings, S = id => next.students.find(s => s.id === id) || {};
  const before = new Map((previous.requests || []).map(r => [r.id, r]));
  if (user.role === 'screen' || user.role === 'teacher') {
    const classes = user.role === 'screen' && user.classes && user.classes.length ? user.classes : [user.cls];
    const mine = r => classes.includes(S(r.sid).cls);
    const incoming = (next.requests || []).filter(r => r.status === 'sent' && !before.has(r.id) && mine(r));
    const onway = (next.requests || []).filter(r => r.status === 'onway' && before.has(r.id) && before.get(r.id).status !== 'onway' && mine(r));
    const msgs = [...incoming.map(r => fillTpl(st.tplNew, { name: S(r.sid).name, cls: S(r.sid).cls })), ...onway.map(r => fillTpl(st.tplOnway, { name: S(r.sid).name, cls: S(r.sid).cls }))];
    if (msgs.length) alertPeople(msgs.join('. '), incoming.length ? 'new' : 'status');
  } else if (user.role === 'parent') {
    const own = new Set((next.students || []).filter(s => s.parent === user.id).map(s => s.id));
    const updates = (next.requests || []).filter(r => own.has(r.sid) && before.has(r.id) && before.get(r.id).status !== r.status);
    if (updates.length) {
      const r = updates[updates.length - 1], student = S(r.sid);
      const status = { sent: 'بانتظار تجهيز الطالب', onway: 'الطالب في الطريق', delivered: 'تم تسليم الطالب', rejected: 'تم رفض الطلب', unfinished: 'لم يكتمل الطلب' }[r.status] || 'تحدث حالة الطلب';
      alertPeople(fillTpl(st.tplParent, { name: student.name, cls: student.cls, status }), 'status');
    }
  }
}
if ('speechSynthesis' in window) speechSynthesis.onvoiceschanged = () => { const u = me(); if (u && u.role === 'admin' && sessionStorage.getItem('tab') === 'sound' && !typing()) render(); };
function addSound(file) {
  if (!/^audio\//.test(file.type) && !/\.(mp3|wav|ogg|m4a|aac)$/i.test(file.name)) return alert('اختر ملفاً صوتياً (mp3 أو wav أو ogg)');
  if (file.size > MAX_SND) return alert('حجم الملف ' + Math.round(file.size / 1024) + ' ك.ب، والحد الأقصى ' + Math.round(MAX_SND / 1024) + ' ك.ب. اختصر النغمة أو اضغطها ثم أعد المحاولة.');
  const fr = new FileReader();
  fr.onload = () => {
    customSounds.push({ id: 'u' + uid(), name: file.name.replace(/\.[^.]+$/, '').slice(0, 40), data: fr.result });
    if (!saveSounds()) { customSounds.pop(); alert('تعذر حفظ الصوت: مساحة المتصفح ممتلئة. احذف صوتاً أو صوراً ثم حاول مجدداً.'); }
    render();
  };
  fr.onerror = () => alert('تعذرت قراءة الملف');
  fr.readAsDataURL(file);
}
function soundClick(a, id, user) {
  if (!user || user.role !== 'admin') return;
  const st = state.settings, T = { name: 'محمد أحمد', cls: 'الأول أ' };
  if (a === 'sndTest') { unlockAudio(); playSound(id); return; }
  if (a === 'voiceTest') { unlockAudio(); speakText(fillTpl(st.tplOnway, T)); return; }
  if (a === 'alertTest') { unlockAudio(); alertPeople(fillTpl(id === 'new' ? st.tplNew : st.tplOnway, T), id === 'new' ? 'new' : 'status', true); return; }
  const s = customSounds.find(x => x.id === id); if (!s) return;
  if (a === 'sndDl') {
    const mime = s.data.slice(5, s.data.indexOf(';')), ext = { 'audio/mpeg': 'mp3', 'audio/mp3': 'mp3', 'audio/wav': 'wav', 'audio/x-wav': 'wav', 'audio/ogg': 'ogg', 'audio/mp4': 'm4a' }[mime] || 'audio';
    const l = document.createElement('a'); l.href = s.data; l.download = s.name + '.' + ext; document.body.appendChild(l); l.click(); l.remove(); return;
  }
  if (a === 'sndDel') {
    if (!confirm('حذف الصوت "' + s.name + '"؟')) return;
    customSounds = customSounds.filter(x => x.id !== id); saveSounds();
    ['soundNew', 'soundStatus'].forEach(k => { if (st[k] === id) st[k] = k === 'soundNew' ? 'b_chime' : 'b_simple'; });
    save(); render();
  }
}
const clsBox = (id, sel, on) => {
  const act = id === 'me' ? 'myClasses' : 'screenClasses', n = state.classes.filter(c => sel.includes(c)).length;
  return `<div class="clsbox"><div class="clsbar"><span class="cnt">المختار: ${n} من ${state.classes.length}</span>${on ? `<button class="ghost sm" data-act="clsAll" data-id="${id}">تحديد الكل</button><button class="ghost sm" data-act="clsNone" data-id="${id}">إلغاء الكل</button>` : ''}</div>
  <div class="clsgrid">${state.classes.map(c => `<label class="${sel.includes(c) ? 'on' : ''}"><input type="checkbox" data-act="${act}" data-id="${id}" value="${esc(c)}"${sel.includes(c) ? ' checked' : ''}${on ? '' : ' disabled'}> ${esc(c)}</label>`).join('')}</div></div>`;
};
(function () {
  const s = document.createElement('style');
  s.textContent = `
.clsbox{flex:1 1 320px;min-width:0}
.clsbar{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px}
.clsbar .cnt{font-weight:700;margin-inline-end:auto}
.clsgrid{display:flex;flex-wrap:wrap;gap:8px}
.clsgrid label{display:inline-flex;align-items:center;gap:8px;padding:8px 14px;border:1.5px solid rgba(128,128,128,.4);border-radius:12px;cursor:pointer;user-select:none;font-weight:600}
.clsgrid label.on{border-color:#d4af37;background:rgba(212,175,55,.16)}
.clsgrid input{width:20px;height:20px;accent-color:#d4af37;cursor:pointer}
.clsgrid input:disabled{cursor:not-allowed}
.sndbanner{position:fixed;inset-inline:12px;bottom:12px;z-index:50;display:flex;align-items:center;justify-content:center;gap:8px;padding:14px 18px;border-radius:14px;background:#d4af37;color:#1a1a1a;font-weight:800;cursor:pointer;box-shadow:0 6px 24px rgba(0,0,0,.25)}
.sndbanner .ic{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2}
.sgrid{display:grid;grid-template-columns:minmax(150px,220px) 1fr;gap:12px 16px;align-items:center;padding:6px 0}
.sgrid > label{font-weight:700}
.sgrid .ctl{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.sgrid input[type=text]{flex:1 1 280px;min-width:0}
.sgrid input[type=range]{flex:1 1 180px;max-width:320px}
.sgrid output{min-width:46px;font-weight:700}
.sgrid .tg{display:inline-flex;align-items:center;gap:8px;font-weight:700;cursor:pointer}
.sgrid .tg input{width:22px;height:22px;accent-color:#d4af37}
@media(max-width:640px){.sgrid{grid-template-columns:1fr}}`;
  document.head.appendChild(s);
})();
document.addEventListener('input', e => {
  const c = e.target;
  if (c.dataset && c.dataset.act === 'sndSet' && c.type === 'range') { const o = c.parentNode.querySelector('output'); if (o) o.textContent = c.dataset.key === 'volume' ? c.value + '%' : c.value; }
});
function missing(a) {
  const m = [];
  if (['teacher', 'parent', 'supervisor'].includes(a.role) && !a.phone) m.push('الجوال');
  if (a.role === 'parent' && !a.idNo) m.push('رقم الهوية');
  if ((a.role === 'teacher' || a.role === 'screen') && !a.cls) m.push('الفصل');
  if (a.role === 'parent' && !state.students.some(s => s.parent === a.id)) m.push('الأبناء');
  return m;
}
const norm = t => String(t || '').replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/\D/g, '');
const validId = t => /^[12]\d{9}$/.test(t);
const mask = t => t ? '••••••' + String(t).slice(-4) : '';
const dupId = (d, self, isStu) => (isStu ? state.students : state.accounts.filter(a => a.role === 'parent')).some(x => x.idNo === d && x.id !== self);
const levelOf = ms => { const m = ms / 60000; return m >= state.settings.delayMin ? 'late' : m >= state.settings.warnMin ? 'warn' : 'ok'; };
const typing = () => { const e = document.activeElement; return e && /INPUT|SELECT|TEXTAREA/.test(e.tagName); };
addEventListener('storage', e => { if (e.key === KEY) { const previous = state; state = load(); announceChanges(previous, state); if (me() && !typing()) render(); } });
setInterval(() => { if (me() && !typing()) render(); }, 20000);

/* ---------- confetti ---------- */
const cv = $('#confetti'), cx = cv.getContext('2d');
let P = [], running = false, cont = false;
const COL = ['#d4af37', '#f6e08f', '#18a8d0', '#8fd6ee', '#ffffff'];
function fit() { cv.width = innerWidth; cv.height = innerHeight; }
addEventListener('resize', fit); fit();
function spawn(n, burst) {
  for (let i = 0; i < n; i++) P.push({
    x: Math.random() * cv.width, y: burst ? -20 - Math.random() * 250 : -10,
    w: 6 + Math.random() * 6, h: 10 + Math.random() * 8, vy: 1.5 + Math.random() * 2.5,
    vx: -1 + Math.random() * 2, r: Math.random() * 6, vr: -.1 + Math.random() * .2, c: COL[Math.random() * COL.length | 0]
  });
}
function loop() {
  cx.clearRect(0, 0, cv.width, cv.height);
  if (cont && P.length < 60) spawn(1);
  P = P.filter(p => p.y < cv.height + 20);
  for (const p of P) {
    p.x += p.vx; p.y += p.vy; p.r += p.vr;
    cx.save(); cx.translate(p.x, p.y); cx.rotate(p.r); cx.fillStyle = p.c; cx.globalAlpha = .85; cx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); cx.restore();
  }
  if (cont || P.length) requestAnimationFrame(loop); else running = false;
}
function confetti(mode) {
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  if (mode === 'loop') cont = true; else if (mode === 'stop') { if (cont) P = []; cont = false; } else spawn(130, true);
  if (!running) { running = true; loop(); }
}

/* ---------- moving photos ---------- */
let slideI = 0, slideT = null;
function slides() {
  const L = state.photos || [], n = L.length;
  return L.map((p, i) => `<img class="${i === slideI % n ? 'on' : ''}" src="${esc(p.src)}" alt="" onerror="this.remove()">`).join('');
}
function startSlides() {
  clearInterval(slideT);
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  slideT = setInterval(() => {
    slideI++;
    document.querySelectorAll('.slides').forEach(c => { const k = c.children.length; if (k) [...c.children].forEach((e, i) => e.classList.toggle('on', i === slideI % k)); });
  }, Math.max(3, state.settings.slideSec || 6) * 1000);
}
function shrink(f) {
  return new Promise((ok, no) => {
    const fr = new FileReader(); fr.onerror = no;
    fr.onload = () => { const im = new Image(); im.onerror = no; im.onload = () => {
      const k = Math.min(1, 1400 / im.width), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
      c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); ok(c.toDataURL('image/jpeg', .82)); }; im.src = fr.result; };
    fr.readAsDataURL(f);
  });
}
async function addPhotos(files) {
  const list = [...files].filter(f => f.type.startsWith('image/'));
  if (!list.length) return;
  const room = 12 - state.photos.length;
  if (room <= 0) return alert('الحد الأقصى 12 صورة. احذف بعض الصور أولاً.');
  const added = [];
  for (const f of list.slice(0, room)) { try { added.push({ id: uid(), src: await shrink(f), t: f.name.replace(/\.[^.]+$/, '') }); } catch (e) {} }
  if (!added.length) return alert('تعذرت قراءة الصور');
  state.photos.push(...added);
  if (!save(true)) { state.photos.splice(-added.length); return alert('مساحة المتصفح ممتلئة. احذف بعض الصور ثم حاول مرة ثانية.'); }
  render();
  if (list.length > room) alert('تمت إضافة ' + room + ' صور فقط (الحد الأقصى 12).');
}

/* ---------- shared pieces ---------- */
const logoImg = `<img src="assets/logo.png" alt="شعار المدرسة" onerror="this.replaceWith('م')">`;
function header(title, sub, a) {
  return `<header class="top"><div class="brand"><span class="tile mini">${logoImg}</span><div><h1>${title}</h1><p>${sub}</p></div></div>
  <div class="who"><span>${esc(a.name)}</span><button class="ghost sm" data-act="changePassword">تغيير كلمة المرور</button><button class="ghost sm" data-act="logout">${ico('logout')} خروج</button></div></header>`;
}
const banner = (_img, t, sub, cls = '') => `<section class="banner ${cls}"><div class="slides">${slides()}</div><div class="bn-t"><h2>${t}</h2><p>${sub}</p></div></section>`;

function reqCard(r, role) {
  const s = stu(r.sid), p = par(s.parent), act = isActive(r), lv = act ? levelOf(Date.now() - r.t) : null, isLate = lv === 'late';
  let b = '';
  if (r.status === 'sent' && can(role, 'send')) b += `<button class="gold arrow-action" data-act="send" data-id="${r.id}">${ico('go')} أنا قادم</button>`;
  if (r.status === 'onway' && can(role, 'deliver')) b += `<button class="gold" data-act="deliver" data-id="${r.id}">${ico('check')} تأكيد التسليم</button>`;
  if (act && can(role, 'removeCall')) b += `<button class="danger sm" data-act="removeCall" data-id="${r.id}" title="حذف طلب الاستدعاء فقط">${ico('x')} حذف الطلب</button>`;
  if (act && can(role, 'reject')) b += `<button class="danger" data-act="reject" data-id="${r.id}">${ico('x')} رفض</button>`;
  const wait = act ? ` - منذ ${mins(Date.now() - r.t)} د` : r.tDone ? ` - استغرق ${mins(r.tDone - r.t)} د` : '';
  const idl = (role === 'supervisor' || role === 'admin') && p.idNo ? ` - هوية ولي الأمر: ${mask(p.idNo)}` : '';
  const avatar = s.photo ? `<img src="${esc(s.photo)}" alt="" style="width:100%;height:100%;object-fit:cover;border-radius:50%">` : esc(s.name[0]);
  const comms = r.status === 'onway' || isLate ? parentCommsButtons(s, role, isLate ? 'late' : 'onway') : '';
  return `<div class="req ${r.status}${isLate ? ' late' : lv === 'warn' ? ' warn' : ''}"><div class="av">${avatar}</div>
  <div><h3>${esc(s.name)}</h3><p>${esc(s.cls)} - ولي الأمر: ${esc(p.name)}${idl} - طُلب ${time(r.t)}${wait}</p></div>
  <div class="tags"><span class="chip ${r.status}">${ST[r.status]}</span>${isLate ? `<span class="chip late">${ico('alert')} متأخر</span>` : lv === 'warn' ? '<span class="chip warn">يقترب من التأخير</span>' : ''}</div><div class="btns">${b}${comms}</div></div>`;
}
const noView = `<div class="empty">ليس لديك صلاحية عرض الطلبات. تواصل مع الإدارة.</div>`;

/* ---------- login ---------- */
let parentSignupClasses = [], currentLoginMode = 'parent';
let signupClassOptions = [];
function signupChildRow() {
  const opts = signupClassOptions || [];
  const optionsHtml = opts.length
    ? `<option value="">اختر الفصل</option>${opts.map(c => `<option value="${esc(c)}">${esc(c)}</option>`).join('')}`
    : `<option value="">لا توجد فصول متاحة بعد</option>`;
  return `<div class="signup-child" data-kid-row style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:10px 0">
    <input data-kid-name placeholder="اسم الطالب" maxlength="120" required>
    <select data-kid-class required>${optionsHtml}</select>
    <input data-kid-id placeholder="هوية الطالب (اختياري)" inputmode="numeric" maxlength="10" dir="ltr">
    <button type="button" class="ghost sm" data-act="removeSignupChild">حذف هذا الابن</button>
  </div>`;
}
async function openParentSignup() {
  $('#lf').style.display = 'none'; $('#parentSignupPanel').style.display = 'block';
  $('#psStatus').textContent = 'اختر فصل كل طالب من القائمة. ستراجع الإدارة بياناتك قبل تفعيل الحساب.';
  if (!supabaseClient) return;
  const { data, error } = await supabaseClient.functions.invoke('parent-registration', { body: { action: 'classes' } });
  if (error || !data?.classes) return;
  signupClassOptions = data.classes;
  document.querySelectorAll('[data-kid-row]').forEach(row => {
    const sel = row.querySelector('[data-kid-class]'); if (!sel) return;
    const prev = sel.value;
    sel.innerHTML = `<option value="">اختر الفصل</option>${signupClassOptions.map(c => `<option value="${esc(c)}">${esc(c)}</option>`).join('')}`;
    if (signupClassOptions.includes(prev)) sel.value = prev;
  });
}
async function submitParentSignup() {
  const value = id => String($('#'+id)?.value || '').trim();
  const rows = [...document.querySelectorAll('[data-kid-row]')];
  const children = rows.map(row => ({
    name: row.querySelector('[data-kid-name]').value.trim(),
    class_name: row.querySelector('[data-kid-class]').value.trim(),
    id_no: norm(row.querySelector('[data-kid-id]').value),
  }));
  if (!value('psName') || !value('psEmail') || !value('psPhone') || !value('psId')) return alert('أكمل بيانات ولي الأمر');
  if (value('psPassword').length < 10) return alert('كلمة المرور يجب ألا تقل عن 10 خانات');
  if (value('psPassword') !== value('psPasswordConfirm')) return alert('تأكيد كلمة المرور غير مطابق');
  if (!children.length || children.some(k => !k.name || !k.class_name || (k.id_no && !validId(k.id_no)))) return alert('أكمل اسم وفصل كل طالب، وتحقق من رقم الهوية إن أُدخل');
  const button = $('#psSubmit'); button.disabled = true; $('#psStatus').textContent = 'جارٍ إرسال طلبك...';
  const { data, error } = await supabaseClient.functions.invoke('parent-registration', { body: {
    action: 'register', display_name: value('psName'), email: value('psEmail'), phone: value('psPhone'),
    id_no: norm(value('psId')), password: value('psPassword'), children
  }});
  button.disabled = false;
  if (error || data?.error) {
    let message = data?.error || error?.message || 'تعذر إرسال الطلب';
    try { if (error?.context instanceof Response) message = (await error.context.clone().json()).error || message; } catch (_) {}
    $('#psStatus').textContent = message; return;
  }
  $('#psStatus').textContent = 'وصل طلبك بنجاح. الحساب وأبناؤك سيظهرون بعد موافقة الإدارة. سجّل الدخول بالبريد وكلمة المرور لاحقاً لمراجعة حالة الطلب.';
}
function loginView() {
  return `<main class="auth"><section class="brandside"><div class="slides">${slides()}</div>
  <div class="bs-top"><div class="tile">${logoImg}</div><small>نظام المجد</small></div>
  <div><h1 class="school">مدارس المجد<br>الجديد الأهلية<em>انصراف آمن، منظّم، وهادئ</em></h1>
  <p class="sys">استدعاء ولي الأمر يصل إلى شاشة الفصل ثم إلى بوابة الانصراف خلال لحظات.</p>
  <div class="award"><div class="medal">★</div><div><b>حائزة على جائزة التميز</b><div class="years"><i>2024</i><i>2025</i><i>2026</i></div></div></div></div></section>
  <section class="formside"><form id="lf" class="card login"><h2>${currentLoginMode === "staff" ? "دخول طاقم المدرسة" : "دخول ولي الأمر"}</h2><p class="lead">${currentLoginMode === "staff" ? "استخدم بيانات الدخول التي أنشأتها الإدارة" : "أدخل البريد أو اسم المستخدم وكلمة المرور"}</p>
  <div class="login-modes" style="display:flex;gap:8px;margin:12px 0"><button type="button" class="${currentLoginMode === "parent" ? "gold" : "ghost"}" data-act="loginMode" data-mode="parent">ولي الأمر</button><button type="button" class="${currentLoginMode === "staff" ? "gold" : "ghost"}" data-act="loginMode" data-mode="staff">طاقم المدرسة</button></div>
  <label class="field">${currentLoginMode === "staff" ? "اسم المستخدم الذي أعطتك الإدارة" : "البريد الإلكتروني أو اسم المستخدم"}<input id="lu" autocomplete="username" autocapitalize="off" dir="ltr"></label>
  <label class="field">الرمز السري<span class="pw"><input id="lp" type="password" autocomplete="current-password" dir="ltr"><button type="button" class="eye" data-act="eye" aria-label="إظهار الرمز السري">${ico('eye')}</button></span></label>
  <p class="err" id="err" role="alert"></p><button class="gold big" type="submit">دخول</button>
  ${supabaseClient ? '<p class="note">للدخول الفعلي استخدم حسابك. التسجيل الذاتي لولي الأمر ينتظر موافقة الإدارة.</p><button type="button" class="ghost" data-act="forgotPassword">نسيت كلمة المرور؟</button><button type="button" class="ghost" data-act="parentSignupOpen">طلب تسجيل ولي أمر جديد</button>' : ''}
  <div class="quick"><span>عرض تجريبي — لا يستخدم قاعدة المدرسة</span><div>${ROLES.map(r => `<button type="button" class="pill" data-act="quick" data-u="${r.u}">${ico(r.i)} ${r.n}</button>`).join('')}</div></div>
  </form>
  ${supabaseClient ? `<section id="parentSignupPanel" class="card login" style="display:none"><h2>طلب تسجيل ولي أمر</h2><p class="lead">أدخل بياناتك وأسماء أبنائك، واكتب فصل كل طالب كما تعرفه. لن يتفعّل الحساب إلا بعد موافقة الإدارة.</p>
    <label class="field">اسم ولي الأمر<input id="psName" maxlength="120"></label>
    <label class="field">البريد الإلكتروني<input id="psEmail" type="email" dir="ltr" autocomplete="email"></label>
    <label class="field">رقم الجوال<input id="psPhone" type="tel" dir="ltr" autocomplete="tel"></label>
    <label class="field">رقم الهوية<input id="psId" inputmode="numeric" maxlength="10" dir="ltr"></label>
    <label class="field">كلمة المرور<input id="psPassword" type="password" minlength="10" autocomplete="new-password"></label>
    <label class="field">تأكيد كلمة المرور<input id="psPasswordConfirm" type="password" minlength="10" autocomplete="new-password"></label>
    <h3>الأبناء</h3><div id="psChildren">${signupChildRow()}</div>
    <button type="button" class="ghost" data-act="addSignupChild">إضافة ابن آخر</button>
    <p id="psStatus" class="note" role="status"></p>
    <button id="psSubmit" type="button" class="gold big" data-act="submitParentSignup">إرسال طلب التسجيل</button>
    <button type="button" class="ghost" data-act="parentSignupClose">العودة لتسجيل الدخول</button>
  </section>` : ''}
  </section></main>`;
}
async function doLogin(u, p) {
  if (supabaseClient) {
    const email = usernameEmail(u);
    const { data, error } = await supabaseClient.auth.signInWithPassword({ email, password: String(p) });
    if (error) { console.error('Supabase sign-in error:', error); const e = $('#err'); if (e) e.textContent = `تعذر الدخول (${error.code || error.message}). تأكد من البريد وكلمة المرور وتأكيد البريد.`; return; }
    const { data: profile, error: profileError } = await supabaseClient.from('user_profiles').select('*').eq('id', data.user.id).single();
    if (profileError || !profile) {
      const { data: signup } = await supabaseClient.from('parent_signup_requests').select('status').eq('user_id', data.user.id).maybeSingle();
      await supabaseClient.auth.signOut();
      const e = $('#err');
      if (e) e.textContent = signup?.status === 'pending' ? 'طلبك قيد مراجعة الإدارة. سيُفتح الحساب بعد الموافقة.' : signup?.status === 'rejected' ? 'لم تتم الموافقة على طلب التسجيل. تواصل مع الإدارة.' : 'الحساب غير مربوط بملف المدرسة. راجع الإدارة.';
      return;
    }
    mustChangePassword = data.user.user_metadata?.must_change_password === true;
    sessionStorage.setItem('s', JSON.stringify({ id: profile.id }));
    if (!await loadCloudState(profile.role)) { await supabaseClient.auth.signOut(); sessionStorage.removeItem('s'); render(true); return; }
    if (!state.accounts.some(x => x.id === profile.id)) state.accounts.push({ id: profile.id, user: profile.username, name: profile.display_name, role: profile.role, phone: '', cls: '', idNo: '' });
    sessionStorage.removeItem('tab'); render(true); subscribeCloudChanges(); return;
  }
  const a = state.accounts.find(x => x.user.toLowerCase() === String(u).trim().toLowerCase() && x.pass === p);
  if (!a) { const e = $('#err'); if (e) e.textContent = 'اسم المستخدم أو الرمز السري غير صحيح'; return; }
  sessionStorage.setItem('s', JSON.stringify({ id: a.id }));
  sessionStorage.removeItem('tab');
  render(true);
}

function usernameEmail(value) {
  const username = String(value || '').trim().toLowerCase();
  if (username.includes('@')) return username;
  const configured = window.SUPABASE_LOGIN_EMAILS && window.SUPABASE_LOGIN_EMAILS[username];
  return configured || `${username.replace(/[^a-z0-9._-]/g, '')}@almajd.local`;
}
function doDemoLogin(username) {
  if (supabaseClient) supabaseClient.auth.signOut();
  cloudReady = false;
  let showcase;
  try { showcase = JSON.parse(localStorage.getItem(DEMO_KEY)); } catch (_) {}
  if (!showcase || !showcase.accounts) { showcase = makeDefault(); localStorage.setItem(DEMO_KEY, JSON.stringify(showcase)); }
  state = showcase; demoMode = true;
  const account = state.accounts.find(a => a.user === username);
  if (!account) return;
  sessionStorage.setItem('s', JSON.stringify({ id: account.id }));
  sessionStorage.removeItem('tab'); render(true);
}
async function submitParentDelayNotice(studentId, minutes, user) {
  const student = state.students.find(x => x.id === studentId);
  if (!student || student.parent !== user.id) return;
  if (state.delayNotices.some(n => n.sid === studentId && n.parent === user.id && !n.done)) {
    alert('يوجد إشعار تأخير مفتوح لهذا الطالب بالفعل'); return;
  }
  const notice = { id: uid(), sid: studentId, parent: user.id, min: Math.max(0, Number(minutes) || 0), t: Date.now(), done: false };
  const row = {
    id: `delay_notice:${notice.id}`, record_type: 'delay_notice', parent_id: user.id,
    class_name: student.cls || '', payload: notice, updated_by: user.id
  };
  const { error } = await supabaseClient.from('school_data').insert(row);
  if (error) {
    console.error('Parent delay notice insert failed', error);
    alert('تعذر إرسال إشعار التأخير إلى المدرسة: ' + error.message);
    return;
  }
  if (!await loadCloudState('parent')) {
    alert('تم إرسال الإشعار، لكن تعذر تحديث الشاشة. حدّث الصفحة للتأكد.');
    return;
  }
  render();
}

async function loadCloudState(currentRole) {
  if (!supabaseClient) return;
  const profileFields = 'id,username,display_name,role,phone,class_name,class_names,teaching_band' + (currentRole === 'admin' ? ',id_no' : '');
  const [{ data: profiles, error: profileError }, { data: rows, error: rowsError }] = await Promise.all([
    supabaseClient.from(currentRole === 'admin' ? 'user_profiles' : 'school_contacts').select(profileFields),
    supabaseClient.from('school_data').select('id,record_type,parent_id,class_name,payload')
  ]);
  if (profileError || rowsError) { console.error('Supabase data load failed', profileError || rowsError); cloudReady = false; alert('تعذر تحميل بيانات Supabase. تأكد من تشغيل نسخة supabase-schema.sql الجديدة.'); return false; }
  let parentSignupRequests = [];
  if (currentRole === 'admin') {
    const { data, error } = await supabaseClient.from('parent_signup_requests').select('*').eq('status', 'pending').order('submitted_at', { ascending: true });
    if (error) { console.error('Parent signup requests failed', error); cloudReady = false; alert('تعذر تحميل طلبات تسجيل أولياء الأمور. تحقق من ترحيل قاعدة البيانات.'); return false; }
    parentSignupRequests = data || [];
  }
  const base = makeDefault();
  base.accounts = (profiles || []).map(p => ({ id:p.id, user:p.username, name:p.display_name, role:p.role, phone:p.phone || '', idNo:p.id_no || '', cls:p.class_name || '', classes:p.class_names || [], band:p.teaching_band || '' }));
  base.students=[]; base.requests=[]; base.pending=[]; base.parentSignupRequests=parentSignupRequests; base.history=[]; base.messages=[]; base.delayNotices=[]; base.classes=[];
  base.photos = makeDefault().photos;
  cloudBaseline = new Map((rows || []).map(x => [x.id, x]));
  const studentPhotos = [];
  for (const row of rows || []) {
    const p = row.payload || {};
    if (row.record_type === 'student') base.students.push(p);
    else if (row.record_type === 'student_photo') studentPhotos.push(p);
    else if (row.record_type === 'request') base.requests.push(p);
    else if (row.record_type === 'pending') base.pending.push(p);
    else if (row.record_type === 'history') base.history.push(p);
    else if (row.record_type === 'message') base.messages.push(p);
    else if (row.record_type === 'delay_notice') base.delayNotices.push(p);
    else if (row.record_type === 'class') base.classes.push(p.name || p);
    else if (row.record_type === 'settings') {
      if (String(row.id || '').startsWith('settings:prayer:')) base.messages.push(p);
      else base.settings = Object.assign(base.settings, p.settings || {});
      Object.entries(p.perms || {}).forEach(([role, values]) => { base.perms[role] = Object.assign(base.perms[role] || {}, values || {}); });
      base.photos = p.photos || base.photos;
    }
  }
  base.settings.customRoles = Array.isArray(base.settings.customRoles) ? base.settings.customRoles : [];
  base.settings.customRoleAccounts = base.settings.customRoleAccounts || {};
  base.accounts.forEach(x => { x.customRole = base.settings.customRoleAccounts[x.id] || ''; });
  studentPhotos.forEach(p => { const s = base.students.find(x => x.id === p.sid); if (s) s.photo = p.photo || ''; });
  state = base; cloudReady = true; return true;
}
function cloudRowsFromState() {
  const byId = new Map(), role = (me() || {}).role;
  const add = (type,id,payload,parent='',cls='') => byId.set(`${type}:${id}`, { id:`${type}:${id}`, record_type:type, parent_id:parent || null, class_name:cls || '', payload });
  state.students.forEach(s => { const {photo,...student}=s; add('student',s.id,student,s.parent,s.cls); if (photo) add('student_photo',s.id,{sid:s.id,photo},s.parent,s.cls); });
  state.requests.forEach(r => { const s=state.students.find(x=>x.id===r.sid), old=cloudBaseline.get(`request:${r.id}`); add('request',r.id,r,s?s.parent:(old&&old.parent_id),s?s.cls:(old&&old.class_name)); });
  state.pending.forEach(p => add('pending',p.id,p,p.parent,p.cls));
  if (role === 'admin') state.history.forEach(h => add('history',h.id,h));
  state.messages.forEach(m => { const linked = state.students.find(s => s.id === m.sid) || state.students.find(s => s.parent === (m.parent || (m.parents && m.parents[0]))), old=cloudBaseline.get(`message:${m.id}`); add('message',m.id,m,m.parent || (m.parents && m.parents[0]) || (old&&old.parent_id),linked ? linked.cls : (old&&old.class_name)); });
  state.delayNotices.forEach(n => { const s=state.students.find(x=>x.id===n.sid), old=cloudBaseline.get(`delay_notice:${n.id}`); add('delay_notice',n.id,n,n.parent || (s&&s.parent) || (old&&old.parent_id),(s&&s.cls) || (old&&old.class_name)); });
  if (role === 'admin' || role === 'teacher' || role === 'screen' || role === 'parent') state.classes.forEach(name => add('class',encodeURIComponent(name),{name},'',name));
  if (role === 'admin') add('settings','main',{settings:state.settings,perms:state.perms,photos:state.photos});
  return byId;
}
function queueCloudSave() {
  clearTimeout(cloudTimer);
  cloudTimer = setTimeout(async () => {
    if (!supabaseClient || !cloudReady) return;
    if (cloudBusy) { queueCloudSave(); return; }
    cloudBusy = true;
    const desired = cloudRowsFromState(), writes = [];
    for (const [id,row] of desired) {
      const old = cloudBaseline.get(id);
      if (!old || JSON.stringify(old.payload) !== JSON.stringify(row.payload) || old.parent_id !== row.parent_id || old.class_name !== row.class_name) writes.push({...row,updated_by:(sess()||{}).id});
    }
    let error = null;
    if (writes.length) ({error} = await supabaseClient.from('school_data').upsert(writes,{onConflict:'id'}));
    if (!error) for (const id of cloudBaseline.keys()) if (!desired.has(id)) { const del = await supabaseClient.from('school_data').delete().eq('id',id); if (del.error) { error=del.error; break; } }
    cloudBusy = false;
    if (error) { console.error('Supabase save failed', error); alert('رفضت صلاحيات Supabase حفظ بعض التغييرات. راجع سياسات الدور، ولم تحفظ هذه التغييرات سحابيًا.'); }
    else cloudBaseline = new Map([...desired].map(([id,row])=>[id,{...row}]));
  }, 350);
}
async function startSupabase() {
  if (!supabaseClient) return;
  const { data } = await supabaseClient.auth.getSession();
  mustChangePassword = data.session?.user?.user_metadata?.must_change_password === true;
  if (!data.session) { cloudReady = false; sessionStorage.removeItem('s'); render(true); return; }
  const { data: profile } = await supabaseClient.from('user_profiles').select('*').eq('id', data.session.user.id).maybeSingle();
  if (!profile) { await supabaseClient.auth.signOut(); render(true); return; }
  sessionStorage.setItem('s', JSON.stringify({ id: profile.id }));
  if (!await loadCloudState(profile.role)) { await supabaseClient.auth.signOut(); sessionStorage.removeItem('s'); return; }
  if (!state.accounts.some(x => x.id === profile.id)) state.accounts.push({ id: profile.id, user: profile.username, name: profile.display_name, role: profile.role, phone: '', cls: '', idNo: '' });
  render(true);
  subscribeCloudChanges();
}
function subscribeCloudChanges() {
  if (!supabaseClient || demoMode) return;
  supabaseClient.channel('almajd-school-data').on('postgres_changes',{event:'*',schema:'public',table:'school_data'},async(payload)=>{ prayerAnnounce(payload); if(cloudReady&&!demoMode){ const user=me(); if(user) await loadCloudState(user.role); if(me()) render(); } }).subscribe();
}

/* ---------- parent ---------- */
function steps(r) {
  if (r.status === 'rejected') return `<div class="chip rejected">تم رفض الطلب، تواصل مع الإدارة</div>`;
  const n = { sent: 1, onway: 2, delivered: 3 }[r.status] || 0;
  return `<div class="track">${['وصل الفصل', 'الطالب في الطريق', 'تم التسليم'].map((t, i) => `<div class="st ${i < n ? 'done' : ''}"><i></i><span>${t}</span></div>`).join('')}</div>`;
}
function parentView(a) {
  const kids = state.students.filter(s => s.parent === a.id), ok = can('parent', 'request');
  const canCancel = can('parent', 'cancelRequest');
  const cards = kids.map(k => {
    const r = state.requests.filter(x => x.sid === k.id).sort((x, y) => y.t - x.t)[0];
    const active = r && isActive(r);
    const photo = k.photo ? `<img src="${esc(k.photo)}" alt="صورة ${esc(k.name)}" style="width:100%;height:100%;object-fit:cover;border-radius:inherit">` : esc(k.name[0]);
    return `<div class="kid"><div class="av big">${photo}</div><h3>${esc(k.name)}</h3><p>${esc(k.cls)}</p>
    <label class="ghost sm upl" style="margin:4px auto">${k.photo ? 'تغيير صورة الطالب' : 'إضافة صورة الطالب'}<input type="file" accept="image/*" data-act="studentPhoto" data-id="${k.id}"></label>
    ${r && r.status !== 'delivered' ? steps(r) : ''}
    <button class="gold big arrow-action" data-act="request" data-id="${k.id}" ${active || !ok ? 'disabled' : ''}>${active ? ico('check') + ' تم إرسال الطلب' : ico('go') + ' أنا قادم'}</button>${r && r.status === 'sent' && canCancel ? `<button class="danger sm cancel-parent-request" data-act="cancelParentRequest" data-id="${r.id}">إلغاء الطلب</button>` : ''}</div>`;
  }).join('');
  const mine = new Set(kids.map(k => k.id));
  const hist = state.requests.filter(r => mine.has(r.sid) && !isActive(r)).sort((x, y) => y.t - x.t).slice(0, 6);
  const pend = state.pending.filter(x => x.parent === a.id);
  const messages = state.messages.filter(m => m.parent === a.id || (m.parents || []).includes(a.id)).sort((x, y) => y.t - x.t).slice(0, 20);
  const notices = kids.flatMap(k => state.delayNotices.filter(n => n.sid === k.id && n.parent === a.id && !n.done));
  const delayButtons = state.settings.delayNoticesEnabled ? `<h2 class="sec">إبلاغ المدرسة عن تأخير الاستلام</h2><div class="btns">${kids.map(k => `<div class="card"><b>${esc(k.name)}</b><div class="btns">${[10,20,0].map(n => `<button class="ghost sm" data-act="delayNotice" data-id="${k.id}" data-min="${n}">${n ? `سأتأخر ${n} دقيقة` : 'تأخير طارئ'}</button>`).join('')}</div></div>`).join('') || '<div class="empty">اربط أبناءك أولاً</div>'}</div>` : '';
  const add = can('parent', 'addChild') ? `<h2 class="sec">إضافة أو ربط ابن</h2><div class="card form"><input id="cn" placeholder="اسم الطالب، عند إضافته لأول مرة"><input id="ci" placeholder="رقم هوية الطالب" inputmode="numeric" maxlength="10" dir="ltr"><select id="cc"><option value="">الفصل، عند إضافته لأول مرة</option>${clsOpts()}</select><button class="gold" data-act="addChild">${ico('userplus')} إرسال طلب الربط</button><p class="note">لربط طالب مسجل، يكفي رقم هويته؛ أما الطالب الجديد فأدخل اسمه وفصله أيضاً.</p></div>` : '';
  return header(`أهلاً ${esc(a.name)}`, 'مدارس المجد الجديد الأهلية', a) + `<div class="wrap">
  ${banner('', 'أبناؤنا أمانة', 'اضغط "أنا قادم" عند وصولك إلى بوابة المدرسة، ونجهّز لك ابنك', 'sh')}
  <h2 class="sec" style="margin-top:22px">أبنائي</h2><div class="kids">${cards || '<div class="empty">لا يوجد أبناء مرتبطون بحسابك. أضف ابنك من الأسفل أو تواصل مع الإدارة.</div>'}</div>
  ${pend.length ? `<h2 class="sec">طلبات الإضافة</h2><div class="hist">${pend.map(x => `<div><span>${esc(x.name)} - ${esc(x.cls)}${x.linkSid ? ' - طلب ربط بسجل طالب موجود' : ''}</span><span><span class="chip ${x.status === 'pending' ? 'sent' : 'rejected'}">${x.status === 'pending' ? 'بانتظار موافقة الإدارة' : 'رفضتها الإدارة'}</span> <button class="ghost sm" data-act="delPend" data-id="${x.id}">إخفاء</button></span></div>`).join('')}</div>` : ''}
  ${delayButtons}
  ${notices.length ? `<div class="card"><b>إشعارات التأخير المرسلة</b>${notices.map(n => `<p>${esc(stu(n.sid).name)}: ${n.min ? `تأخير ${n.min} دقيقة` : 'تأخير طارئ'} — ${time(n.t)}</p>`).join('')}</div>` : ''}
  ${messages.length ? `<h2 class="sec">رسائل المدرسة</h2><div class="hist">${messages.map(m => `<div><span><b>${esc(m.title)}</b><br>${esc(m.text)}</span><small>${time(m.t)}</small></div>`).join('')}</div>` : ''}
  ${add}
  <h2 class="sec">آخر العمليات</h2><div class="hist">${hist.map(r => `<div><span>${esc(stu(r.sid).name)}</span><span class="chip ${r.status}">${ST[r.status]} - ${time(r.t)}</span></div>`).join('') || '<div class="empty">لا توجد عمليات سابقة</div>'}</div></div>`;
}

/* ---------- class screen / teacher / supervisor ---------- */
function prayerToday() {
  const p=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Riyadh',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date()).reduce((o,x)=>(o[x.type]=x.value,o),{});return p.year+'-'+p.month+'-'+p.day;
}
function prayerClock() {
  return new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Riyadh', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(new Date());
}
function prayerDateOffset(days) {
  const p=prayerToday().split('-').map(Number), d=new Date(Date.UTC(p[0],p[1]-1,p[2]-days));
  return d.toISOString().slice(0,10);
}
function prayerRecords(date) {
  return state.messages.filter(x => x && x.kind === 'prayer' && (!date || x.date === date));
}
function applyPrayerRows(rows) {
  if (!Array.isArray(rows)) return false;
  const incoming=rows.filter(x=>x&&x.kind==='prayer'&&x.date);
  let changed=false;
  for (const item of incoming) {
    const prior=state.messages.find(x=>x&&x.kind==='prayer'&&x.date===item.date&&x.className===item.className);
    if (!prior || JSON.stringify(prior)!==JSON.stringify(item)) {
      if (item.status==='called'&&(!prior||prior.status!=='called')) prayerAnnounce({new:{payload:item}});
      changed=true;
    }
  }
  const dates=new Set(incoming.map(x=>x.date));
  if (dates.size) {
    state.messages=state.messages.filter(x=>!(x&&x.kind==='prayer'&&dates.has(x.date)));
    state.messages.push(...incoming);
  }
  return changed;
}
function prayerRecordFor(className, date) {
  return prayerRecords(date || prayerToday()).find(x => x.className === className);
}
function prayerStatusText(item) {
  return ({waiting:'بانتظار الدور',prep:'مرحلة الاستعداد',called:'تم النداء',onway:'في الطريق للمصلى',arrived:'وصل المصلى',ended:'انتهى الاستدعاء'})[item.status] || 'بانتظار الدور';
}
function prayerActive(item) {
  if (!item || item.date !== prayerToday() || item.active === false) return false;
  return !item.endTime || prayerClock() < item.endTime;
}
function prayerTeacherName(item) {
  const t=state.accounts.find(x => x.id === item.teacherId);
  return item.teacherName || (t && t.name) || 'المعلم المرافق';
}
function prayerFillCall(item) {
  return String(item.callText || 'حان الآن موعد نزول فصل {cls} بصحبة المعلم {teacher} إلى الوضوء والمصلى')
    .replace(/\{cls\}/g, item.className || '').replace(/\{teacher\}/g, prayerTeacherName(item));
}
function prayerAnnounce(row) {
  const p=row && row.new && row.new.payload;
  if (!p || p.kind !== 'prayer' || p.status !== 'called') return;
  const key='almajd_prayer_announced_'+p.id;
  try { if (localStorage.getItem(key)) return; localStorage.setItem(key,'1'); } catch (_) {}
  playSound(p.soundId || 'b_soft').then(() => { if (p.voiceEnabled !== false) speakText(prayerFillCall(p)); });
}
async function prayerCloudAction(action, payload) {
  const user=me();
  if (demoMode || !supabaseClient) return prayerDemoAction(action,payload || {});
  if (!cloudReady || !user) return alert('اتصال المدرسة غير جاهز. حدّث الصفحة وسجّل الدخول مجدداً.');
  const {data,error}=await supabaseClient.functions.invoke('admin-manage-account',{body:{action:'prayer-'+action,...(payload||{}),date:prayerToday(),nowIso:new Date().toISOString(),localTime:prayerClock()}});
  if (error || data?.error) {
    let message=data?.error || error?.message || 'تعذر تحديث حالة الصلاة';
    try { if(error?.context instanceof Response) message=(await error.context.clone().json()).error || message; } catch (_) {}
    alert(message); return null;
  }
  await loadCloudState(user.role);
  applyPrayerRows(data.prayerRows || []);
  render();
  return data;
}
async function savePrayerSettings() {
  if (demoMode || !supabaseClient) { save(); render(); return true; }
  if (!cloudReady || me()?.role !== 'admin') return alert('تأكد من تسجيل الدخول بحساب الإدارة.');
  const row=cloudRowsFromState().get('settings:main');
  const {error}=await supabaseClient.from('school_data').upsert({...row,updated_by:(sess()||{}).id},{onConflict:'id'});
  if(error){alert('تعذر حفظ إعدادات الصلاة: '+error.message);return false;}
  cloudBaseline.set(row.id,row);
  return true;
}
function prayerPlanDefaults() {
  const cfg=state.settings.prayer || {}, saved=Array.isArray(cfg.plan)?cfg.plan:[];
  return state.classes.map((className,index)=>{
    const prior=saved.find(x=>x.className===className);
    const teacher=state.accounts.find(x=>x.role==='teacher'&&(x.cls===className||(x.classes||[]).includes(className)));
    return {className,group:prior?.group||'الدفعة الأولى',order:+prior?.order||index+1,teacherId:prior?.teacherId||teacher?.id||'',teacherName:prior?.teacherName||teacher?.name||''};
  });
}
function collectPrayerSettings() {
  const v=id=>document.getElementById(id);
  const p={...(state.settings.prayer||{})};
  p.enabled=!!v('prayerEnabled')?.checked;p.autoStart=true;
  p.startTime=v('prayerStartTime')?.value||'12:00';p.endTime=v('prayerEndTime')?.value||'13:00';
  p.prepMin=Math.max(0,Math.min(15,parseInt(v('prayerPrepMin')?.value,10)||0));
  p.intervalMin=Math.max(1,Math.min(30,parseInt(v('prayerIntervalMin')?.value,10)||2));
  p.batchGapMin=Math.max(1,Math.min(60,parseInt(v('prayerBatchGapMin')?.value,10)||4));
  p.soundId=v('prayerSoundId')?.value||'b_soft';p.voiceEnabled=!!v('prayerVoiceEnabled')?.checked;
  p.callText=v('prayerCallText')?.value.trim()||'حان الآن موعد نزول فصل {cls} بصحبة المعلم {teacher} إلى الوضوء والمصلى';
  p.dua=v('prayerDua')?.value.trim()||'اللهم أعنّا على ذكرك وشكرك وحسن عبادتك';
  p.plan=[...document.querySelectorAll('tr[data-prayer-class]')].map((tr,index)=>{
    const g=tr.querySelector('[data-prayer-field="group"]'),o=tr.querySelector('[data-prayer-field="order"]'),t=tr.querySelector('[data-prayer-field="teacherId"]'),teacher=state.accounts.find(x=>x.id===t?.value);
    return {className:tr.dataset.prayerClass,group:g?.value.trim()||'الدفعة الأولى',order:Math.max(1,parseInt(o?.value,10)||index+1),teacherId:t?.value||'',teacherName:teacher?.name||''};
  }).sort((x,y)=>x.order-y.order);
  state.settings.prayer=p;return p;
}
function prayerPlanHtml() {
  const teachers=state.accounts.filter(x=>x.role==='teacher'), plan=prayerPlanDefaults();
  const rows=plan.map(x=>'<tr data-prayer-class="'+esc(x.className)+'"><td><b>'+esc(x.className)+'</b></td><td><input data-prayer-field="group" value="'+esc(x.group)+'" aria-label="مجموعة '+esc(x.className)+'"></td><td><input type="number" min="1" data-prayer-field="order" value="'+x.order+'"></td><td><select data-prayer-field="teacherId"><option value="">اختيار تلقائي</option>'+teachers.map(t=>'<option value="'+esc(t.id)+'"'+(t.id===x.teacherId?' selected':'')+'>'+esc(t.name)+'</option>').join('')+'</select></td></tr>').join('');
  return '<div class="card scroll"><table><tr><th>الفصل</th><th>الدور / الدفعة</th><th>ترتيب النزول</th><th>المعلم المرافق</th></tr>'+rows+'</table></div>';
}
function prayerRowsHtml(items, mode) {
  if (!items.length) return '<div class="empty">لا توجد فصول مجدولة لهذا اليوم.</div>';
  return '<div class="card scroll"><table><tr><th>الفصل والدفعة</th><th>المعلم المرافق</th><th>الحالة</th><th>الموعد</th><th>التقييم</th><th>الإجراء</th></tr>'+items.map(x=>{
    let buttons='';
    if((mode==='admin'||mode==='supervisor')&&['waiting','prep'].includes(x.status)) buttons='<button class="gold sm" data-act="prayerCall" data-class="'+esc(x.className)+'">نداء الفصل الآن</button>';
    if(mode==='supervisor'&&x.active&&x.status!=='arrived') buttons=['excellent','good','improve'].map((r,i)=>'<button class="ghost sm" data-act="prayerRate" data-rating="'+r+'" data-class="'+esc(x.className)+'">'+['ممتاز','جيد','يحتاج تحسين'][i]+'</button>').join(' ');
    const rating=({excellent:'ممتاز',good:'جيد',improve:'يحتاج تحسين'})[x.rating]||'—';
    return '<tr><td>'+(mode==='report'?'<small>'+esc(x.date)+'</small><br>':'')+'<b>'+esc(x.className)+'</b><br><small>'+esc(x.group||'')+'</small></td><td>'+esc(prayerTeacherName(x))+'</td><td><span class="chip '+(x.status==='arrived'?'delivered':x.status==='called'||x.status==='onway'?'c':x.status==='ended'?'rejected':'')+'">'+prayerStatusText(x)+'</span></td><td>'+time(x.scheduledAt)+'<br><small>'+((x.leftAt&&('نزول '+time(x.leftAt)+' · '))||'')+(x.arrivedAt?('وصول '+time(x.arrivedAt)):'')+'</small></td><td>'+rating+'</td><td>'+buttons+'</td></tr>';
  }).join('')+'</table></div>';
}
function prayerWeeklyExport() {
  const rows=prayerRecords().filter(x=>x.date>=prayerDateOffset(6)).sort((x,y)=>x.date.localeCompare(y.date)||(+x.order||0)-(+y.order||0));
  const data=[['التاريخ','الفصل','الدفعة','المعلم المرافق','وقت النداء','وقت النزول','وقت الوصول','تقييم السكينة','الحالة'],...rows.map(x=>[x.date,x.className,x.group||'',prayerTeacherName(x),time(x.calledAt),time(x.leftAt),time(x.arrivedAt),({excellent:'ممتاز',good:'جيد',improve:'يحتاج تحسين'})[x.rating]||'',prayerStatusText(x)])];
  XL.save('تقرير-استدعاء-الصلاة-الأسبوعي',[{name:'سجل الصلاة',freeze:true,widths:[16,22,20,26,16,16,16,20,22],rows:data}]);
}
function aPrayer() {
  const p=state.settings.prayer || {}, today=prayerRecords(prayerToday()).sort((x,y)=>(+x.order||0)-(+y.order||0));
  const week=prayerRecords().filter(x=>x.date>=prayerDateOffset(6)).sort((x,y)=>y.date.localeCompare(x.date));
  return '<h2 class="sec" style="margin-top:0">إعدادات استدعاء الصلاة</h2><div class="card"><div class="sgrid">'+
    '<label>تفعيل الجدولة اليومية</label><div><input id="prayerEnabled" type="checkbox" '+(p.enabled?'checked':'')+'></div>'+
    '<label>بدء الدفعة الأولى</label><div><input id="prayerStartTime" type="time" value="'+esc(p.startTime||'12:00')+'"></div>'+
    '<label>عودة الشاشة لوضع الانصراف</label><div><input id="prayerEndTime" type="time" value="'+esc(p.endTime||'13:00')+'"></div>'+
    '<label>تنبيه الاستعداد قبل النزول (دقيقة)</label><div><input id="prayerPrepMin" type="number" min="0" max="15" value="'+(+p.prepMin||0)+'"></div>'+
    '<label>الفاصل بين فصول الدفعة (دقيقة)</label><div><input id="prayerIntervalMin" type="number" min="1" max="30" value="'+(+p.intervalMin||2)+'"></div>'+
    '<label>الفاصل بين الدفعات (دقيقة)</label><div><input id="prayerBatchGapMin" type="number" min="1" max="60" value="'+(+p.batchGapMin||4)+'"></div>'+
    '<label>النغمة</label><div><select id="prayerSoundId">'+BUILTIN.map(s=>'<option value="'+esc(s.id)+'"'+(s.id===(p.soundId||'b_soft')?' selected':'')+'>'+esc(s.name)+'</option>').join('')+'</select></div>'+
    '<label>النطق الصوتي</label><div><input id="prayerVoiceEnabled" type="checkbox" '+(p.voiceEnabled!==false?'checked':'')+'></div>'+
    '<label>نص النداء الصوتي</label><div><input id="prayerCallText" value="'+esc(p.callText||'حان الآن موعد نزول فصل {cls} بصحبة المعلم {teacher} إلى الوضوء والمصلى')+'"></div>'+
    '<label>الذكر الظاهر على شاشة الفصل</label><div><textarea id="prayerDua" rows="2">'+esc(p.dua||'اللهم أعنّا على ذكرك وشكرك وحسن عبادتك')+'</textarea></div>'+
    '</div><h3>ترتيب الفصول ومرافقيها</h3>'+prayerPlanHtml()+
    '<div class="btns"><button class="gold" data-act="prayerSave">حفظ الإعدادات</button><button class="ghost" data-act="prayerStart">بدء النداء الآن</button><button class="danger" data-act="prayerEnd">إنهاء وضع الصلاة</button><button class="ghost" data-act="prayerTest">تجربة النغمة والنطق</button></div>'+
    '<p class="note">يبدأ الاستعداد قبل الموعد المحدد، ثم تنادى الفصول وفق الترتيب والفواصل. الجدولة تعمل ما دامت شاشة المدرسة أو أحد حسابات المدرسة مفتوحًا.</p></div>'+
    '<h2 class="sec">مراقبة اليوم — '+esc(prayerToday())+'</h2>'+prayerRowsHtml(today,'admin')+
    '<div class="btns"><h2 class="sec">السجل الأسبوعي</h2><button class="ghost" data-act="prayerExport">تنزيل Excel</button></div>'+prayerRowsHtml(week.slice(0,60),'report');
}
function prayerTeacherCard(className) {
  if (!can('teacher','prayer')) return '';
  const x=prayerRecordFor(className);
  if (!x) return '<div class="prayer-card"><b>استدعاء الصلاة</b><p>لا يوجد نزول مجدول لهذا الفصل اليوم.</p></div>';
  const button=x.status==='called'?'<button class="gold" data-act="prayerLeft" data-class="'+esc(className)+'">تم النزول للمصلى</button>':'';
  return '<div class="prayer-card"><div><b>استدعاء الصلاة — '+esc(className)+'</b><span class="chip '+(x.status==='called'?'c':'')+'">'+prayerStatusText(x)+'</span></div><p>المعلم المرافق: '+esc(prayerTeacherName(x))+' · الموعد '+time(x.scheduledAt)+'</p>'+(x.status==='prep'?'<p>استعدوا، ينزل فصلكم بعد '+Math.max(1,Math.ceil((new Date(x.scheduledAt).getTime()-Date.now())/60000))+' دقيقة.</p>':'')+button+'</div>';
}
function prayerScreenView(a, assigned) {
  const rows=assigned.map(c=>prayerRecordFor(c)).filter(Boolean).sort((x,y)=>(+x.order||0)-(+y.order||0));
  const current=rows.find(x=>x.status==='called'||x.status==='onway')||rows.find(x=>x.status==='prep')||rows[0];
  const dua=(current&&current.dua)||'اللهم أعنّا على ذكرك وشكرك وحسن عبادتك';
  return header('استدعاء الصلاة','النزول إلى الوضوء والمصلى بهدوء وانتظام',a)+'<div class="wrap xl"><div class="prayer-screen"><div class="prayer-screen-title">استدعاء صلاة الظهر</div><div class="prayer-dua">'+esc(dua)+'</div><div class="prayer-stage-list">'+rows.map(x=>'<div class="prayer-stage '+(x.status==='called'?'active':x.status==='prep'?'preparing':'')+'"><b>'+esc(x.className)+'</b><span>'+prayerStatusText(x)+'</span><small>'+esc(prayerTeacherName(x))+' · '+time(x.scheduledAt)+'</small></div>').join('')+'</div></div></div>';
}
function prayerStaffPanel(role) {
  if (!can(role,'prayer')) return '';
  const rows=prayerRecords().filter(x=>x.date===prayerToday()&&x.active).sort((x,y)=>(+x.order||0)-(+y.order||0));
  return '<h2 class="sec">استدعاء الصلاة اليوم</h2>'+prayerRowsHtml(rows,role==='supervisor'?'supervisor':'staff');
}
function prayerDemoAction(action,payload) {
  const date=prayerToday(), p=state.settings.prayer||{}, now=Date.now();
  if (action==='sync') {
    if(!p.enabled||p.autoStart===false)return null;
    const clock=prayerClock(), parts=clock.split(':').map(Number), nowMinute=parts[0]*60+parts[1], startParts=(p.startTime||'12:00').split(':').map(Number), endParts=(p.endTime||'13:00').split(':').map(Number), start=startParts[0]*60+startParts[1], end=endParts[0]*60+endParts[1];
    let rows=prayerRecords(date), changed=false;
    if(!rows.length&&nowMinute>=Math.max(0,start-(+p.prepMin||0))&&nowMinute<end){
      const plan=prayerPlanDefaults().sort((x,y)=>x.order-y.order), base=Date.parse(date+'T'+(p.startTime||'12:00')+':00+03:00');let offset=0,last='';
      plan.forEach((x,i)=>{if(i>0)offset+=(x.group===last?(+p.intervalMin||2):(+p.batchGapMin||4))*60000;last=x.group;const at=base+offset,prep=at-(+p.prepMin||0)*60000,teacher=state.accounts.find(t=>t.id===x.teacherId),status=now>=at?'called':now>=prep?'prep':'waiting';state.messages.push({id:'prayer:'+date+':'+encodeURIComponent(x.className),kind:'prayer',date,className:x.className,group:x.group,order:x.order,teacherId:x.teacherId,teacherName:teacher?.name||'',status,active:true,scheduledAt:at,prepAt:prep,calledAt:status==='called'?now:null,endTime:p.endTime,dua:p.dua,soundId:p.soundId,voiceEnabled:p.voiceEnabled,callText:p.callText,t:now});});
      rows=prayerRecords(date);changed=true;
    }
    rows.forEach(x=>{if(!x.active)return;if(nowMinute>=end){x.active=false;if(x.status!=='arrived')x.status='ended';changed=true;}else if(now>=x.scheduledAt&&['waiting','prep'].includes(x.status)){x.status='called';x.calledAt=now;changed=true;}else if(now>=x.prepAt&&x.status==='waiting'){x.status='prep';changed=true;}});
    if(changed){save();render();}return null;
  }
  if (action==='start') {
    if(!p.enabled)return alert('فعّل الجدولة أولاً واحفظ الإعدادات.');
    const plan=prayerPlanDefaults().sort((x,y)=>x.order-y.order);
    let offset=0,lastGroup=null;
    plan.forEach((x,i)=>{if(i>0)offset+=(x.group===lastGroup?(+p.intervalMin||2):(+p.batchGapMin||4))*60000;lastGroup=x.group;const at=now+offset,teacher=state.accounts.find(t=>t.id===x.teacherId);state.messages.push({id:'prayer:'+date+':'+encodeURIComponent(x.className),kind:'prayer',date,className:x.className,group:x.group,order:x.order,teacherId:x.teacherId,teacherName:teacher?.name||'',status:i===0?'prep':'waiting',active:true,scheduledAt:at,prepAt:at-(+p.prepMin||2)*60000,endTime:p.endTime,dua:p.dua,soundId:p.soundId,voiceEnabled:p.voiceEnabled,callText:p.callText,t:now});});
  } else if(action==='end') prayerRecords(date).forEach(x=>{x.active=false;if(x.status!=='arrived')x.status='ended';});
  else {const x=prayerRecordFor(payload.className,date);if(!x)return alert('لا توجد حالة لهذا الفصل اليوم.');if(action==='call'){x.status='called';x.calledAt=now;}else if(action==='left'){x.status='onway';x.leftAt=now;}else if(action==='arrive'){x.status='arrived';x.arrivedAt=now;x.rating=payload.rating;x.ratingBy=me()?.id;}}
  save();render();return true;
}
async function prayerScheduleTick() {
  const u=me(); if(!u||u.role==='parent'||(prayerAccessUser===u.id&&prayerAccess===false))return;
  if(demoMode||!supabaseClient||!cloudReady){if(demoMode||!supabaseClient)prayerDemoAction('sync',{});return;}
  if(Date.now()-(window._prayerTick||0)<25000)return; window._prayerTick=Date.now();
  const {data,error}=await supabaseClient.functions.invoke('admin-manage-account',{body:{action:'prayer-sync',date:prayerToday(),localTime:prayerClock(),nowIso:new Date().toISOString()}});
  if(error)console.warn('Prayer schedule sync failed',error);
  else if(data&&typeof data.canPrayer==='boolean'){const changed=prayerAccessUser!==u.id||prayerAccess!==data.canPrayer;prayerAccessUser=u.id;prayerAccess=data.canPrayer;const recordsChanged=applyPrayerRows(data.prayerRows||[]);if(changed||recordsChanged)render();}
}

function classView(a) {
  const role = a.role, cls = a.cls, isScr = role === 'screen', canSw = can(role, 'switchClass');
  const assigned = isScr && a.classes && a.classes.length ? a.classes : (cls ? [cls] : []);
  if (isScr && can(role,'prayer') && assigned.some(c => prayerActive(prayerRecordFor(c)))) return prayerScreenView(a, assigned);
  const reqs = state.requests.filter(r => assigned.includes(stu(r.sid).cls) && isActive(r)).sort((x, y) => x.t - y.t);
  const kids = state.students.filter(s => assigned.includes(s.cls));
  const body = !assigned.length ? '<div class="empty">لم يتم تحديد فصل لهذا الحساب. اختر الفصول من الإدارة.</div>' : !can(role, 'view') ? noView : reqs.length ? reqs.map(r => reqCard(r, role)).join('') : '<div class="empty">لا توجد طلبات استدعاء حالياً</div>';
  const shown = assigned.join('، ');
  const chooser = isScr
    ? clsBox('me', assigned, canSw)
    : `<select data-act="myCls" aria-label="الفصل الحالي" ${canSw ? '' : 'disabled'}><option value="">اختر الفصل</option>${clsOpts(cls)}</select>`;
  const sw = `<div class="switch card"><span class="sw-i">${ico('school')}</span><div><b>${isScr ? 'الفصول المعروضة' : 'الفصل الحالي'}${shown ? ': ' + esc(shown) : ''}</b><small>${isScr ? 'يمكن اختيار أكثر من فصل لهذه الشاشة' : canSw ? 'يمكنك نقل حسابك إلى فصل آخر' : 'تغيير الفصل من صلاحيات الإدارة'}</small></div>${chooser}</div>`;
  return header(isScr ? 'شاشة الفصل' : 'لوحة المعلم', esc(isScr ? (shown || 'بدون فصل') : (cls || 'بدون فصل')), a) +
  `<div class="wrap${isScr ? ' xl' : ''}">${isScr ? banner('students.jpg', 'إلى اللقاء، وغداً نلتقي بإذن الله', 'انصراف آمن ومنظّم') : banner('classroom.jpg', 'أهلاً ' + esc(a.name), 'متابعة طلبات الاستدعاء لفصلك لحظة بلحظة', 'sh')}
  ${sw}${role === 'teacher' ? prayerTeacherCard(cls) : ''}<h2 class="sec">الطلبات الواردة</h2><div class="list">${body}</div>
  <h2 class="sec">${isScr ? 'طلاب الفصول المحددة' : 'طلاب الفصل'} (${kids.length})</h2><div class="chips">${kids.map(k => `<span class="pill">${esc(k.name)}</span>`).join('') || '<div class="empty">لا يوجد طلاب في هذا الفصل</div>'}</div></div>`;
}
function supView(a) {
  const reqs = state.requests.filter(r => r.status === 'onway').sort((x, y) => x.t - y.t);
  const waiting = state.requests.filter(r => r.status === 'sent').length;
  return header('بوابة الانصراف', 'تأكد من اسم ولي الأمر ثم سلّم الطالب', a) + `<div class="wrap">
  ${banner('gate.jpg', 'بوابة الخروج', 'تحقق من الاسم، سلّم الطالب، وأكّد التسليم', 'sh')}
  <div class="stats">${statCard('طلاب عند البوابة', reqs.length, 'c', 'go')}${statCard('بانتظار نزول الطالب', waiting, '', 'clock')}</div>
  <h2 class="sec">بانتظار التسليم</h2><div class="list">${!can('supervisor', 'view') ? noView : reqs.length ? reqs.map(r => reqCard(r, 'supervisor')).join('') : '<div class="empty">لا يوجد طلاب عند البوابة الآن</div>'}</div>
  ${prayerStaffPanel('supervisor')}
  <h2 class="sec">إشعارات تأخير أولياء الأمور</h2><div class="hist">${state.delayNotices.filter(n => !n.done).sort((x,y) => y.t-x.t).map(n => `<div><span><b>${esc(stu(n.sid).name)}</b> — ${esc(par(n.parent).name)} — ${n.min ? `سيتأخر ${n.min} دقيقة` : 'تأخير طارئ'} (${time(n.t)})</span><span>${parentCommsButtons(stu(n.sid), 'supervisor', 'late')} <button class="ghost sm" data-act="resolveDelay" data-id="${n.id}">تم الاطلاع</button></span></div>`).join('') || '<div class="empty">لا توجد إشعارات تأخير</div>'}</div></div>`;
}

/* ---------- admin ---------- */
const clsOpts = sel => state.classes.map(c => `<option${c === sel ? ' selected' : ''}>${esc(c)}</option>`).join('');
const parOpts = sel => state.accounts.filter(a => a.role === 'parent').map(p => `<option value="${p.id}"${p.id === sel ? ' selected' : ''}>${esc(p.name)}</option>`).join('');
const statCard = (n, v, c, i) => `<div class="stat ${c || ''}"><span class="si">${ico(i || 'list')}</span><div><b>${v}</b><span>${n}</span></div></div>`;
function adminView(a) {
  const tab = sessionStorage.getItem('tab') || 'home';
  const badge = { stu: state.pending.filter(x => x.status === 'pending').length, par: (state.parentSignupRequests || []).filter(x => x.status === 'pending').length, home: state.requests.filter(late).length, comm: state.delayNotices.filter(n => !n.done).length };
  const cur = TABS.find(t => t[0] === tab) || TABS[0];
  const nav = `<nav class="nav" aria-label="أقسام لوحة الإدارة">${TABS.map(([k, n, i]) => `<button class="${k === cur[0] ? 'on' : ''}" data-act="tab" data-id="${k}">${ico(i)}${n}${badge[k] ? `<em>${badge[k]}</em>` : ''}</button>`).join('')}</nav>`;
  const V = { home: aHome, reqs: aReqs, stu: aStu, par: aPar, tea: aTea, scr: aScr, cls: aCls, acc: aAcc, photos: aPhotos, sound: aSound, comm: aComms, prayer: aPrayer, bus: aBus, perm: aPerm, close: aClose }[cur[0]];
  const date = new Date().toLocaleDateString('ar-SA-u-ca-gregory', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  return `<div class="dash"><aside class="side"><div class="side-head"><span class="tile mini">${logoImg}</span><div><b>المجد</b><small>مدارس المجد الجديد الأهلية</small></div></div>${nav}
  <div class="side-foot"><span class="av">${esc(a.name[0])}</span><div><b>${esc(a.name)}</b><small>الإدارة</small></div><button class="ghost sm" data-act="logout" aria-label="خروج" title="خروج">${ico('logout')}</button></div></aside>
  <section class="main"><div class="bar"><h1>${cur[1]}</h1><span>${ico('cal')} ${date}</span></div>${V()}</section></div>`;
}
function aHome() {
  const c = s => state.requests.filter(r => r.status === s).length;
  const lt = state.requests.filter(late).length;
  const act = state.requests.filter(isActive).sort((x, y) => x.t - y.t);
  return `${banner('classroom.jpg', 'مرحباً بك في لوحة المجد', 'متابعة الانصراف، الحسابات، والتقارير في مكان واحد', 'sh')}
  <div class="stats">${statCard('طلبات اليوم', state.requests.length, '', 'list')}${statCard('بانتظار الطالب', c('sent'), '', 'clock')}${statCard('في الطريق', c('onway'), 'c', 'go')}
  ${statCard('تم التسليم', c('delivered'), 'g', 'check')}${statCard('مرفوضة', c('rejected'), 'r', 'x')}${statCard('متأخرة الآن', lt, lt ? 'r' : '', 'alert')}
  ${statCard('إضافات بانتظار القبول', state.pending.filter(x => x.status === 'pending').length, 'c', 'userplus')}</div>
  ${state.delayNotices.some(n => !n.done) ? `<h2 class="sec">رسائل أولياء الأمور — تأخير الاستلام</h2><div class="hist">${state.delayNotices.filter(n => !n.done).sort((x,y) => y.t-x.t).slice(0,8).map(n => `<div><span><b>${esc(stu(n.sid).name)}</b> — ${esc(par(n.parent).name)} — ${n.min ? `سيتأخر ${n.min} دقيقة` : 'تأخير طارئ'} (${time(n.t)})</span><button class="ghost sm" data-act="resolveDelay" data-id="${esc(n.id)}">تم الاطلاع</button></div>`).join('')}</div><button class="ghost" data-act="tab" data-id="comm">عرض سجل التواصل</button>` : ''}
  <h2 class="sec">الطلبات الحالية</h2><div class="btns" style="margin-bottom:12px"><button class="gold" data-act="demo">${ico('play')} إنشاء طلب تجريبي</button></div>
  <div class="list">${act.map(r => reqCard(r, 'admin')).join('') || '<div class="empty">لا توجد طلبات حالية. أنشئ طلباً تجريبياً لتجربة النظام.</div>'}</div>`;
}
function aReqs() {
  const all = [...state.requests].sort((x, y) => y.t - x.t).slice(0, 60);
  return `<div class="list">${all.map(r => reqCard(r, 'admin')).join('') || '<div class="empty">لا توجد طلبات اليوم</div>'}</div>`;
}
let rosterImportDraft = null;
const ROSTER_FIELDS = {
  studentName: ['اسم الطالب','اسم الطالب الكامل','اسم الطالب/ة','studentname','student'],
  studentId: ['هوية الطالب','رقم هوية الطالب','رقم الهوية الطالب','رقم الهوية','رقم الطالب','studentid','studentidnumber'],
  className: ['الفصل','اسم الفصل','الشعبة','class','classname'],
  parentName: ['اسم ولي الأمر','ولي الأمر','اسم ولي الامر','اسم الوالد','guardianname','parentname'],
  parentId: ['هوية ولي الأمر','رقم هوية ولي الأمر','رقم هوية ولي الامر','guardianid','parentid'],
  parentPhone: ['جوال ولي الأمر','رقم جوال ولي الأمر','جوال ولي الامر','جوال ولي الأمر','الجوال','رقم الجوال','guardianphone','parentphone','phone']
};
function rosterHeaderKey(value) {
  return String(value || '').toLowerCase().replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[\s_\-./()\u200e\u200f]+/g, '');
}
function rosterRowsFromWord(html) {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const rows = [...doc.querySelectorAll('table tr')].map(tr => [...tr.querySelectorAll('th,td')].map(td => td.textContent.trim())).filter(r => r.length);
  if (rows.length) return rows;
  throw new Error('ملف Word يجب أن يحتوي جدولاً منظماً بعناوين الأعمدة. نزّل نموذج Excel، ثم انسخ جدوله إلى Word.');
}
async function readRosterFile(file) {
  const ext = String(file.name || '').split('.').pop().toLowerCase();
  let rows;
  if (ext === 'docx') {
    if (!window.mammoth) throw new Error('مكتبة قراءة Word غير محمّلة.');
    const result = await mammoth.convertToHtml({ arrayBuffer: await file.arrayBuffer() });
    rows = rosterRowsFromWord(result.value);
  } else if (['xlsx','xls','csv'].includes(ext)) {
    if (!window.XLSX) throw new Error('مكتبة Excel غير محمّلة.');
    const wb = XLSX.read(await file.arrayBuffer(), { type:'array', cellText:true });
    const sheet = wb.Sheets[wb.SheetNames[0]];
    if (!sheet) throw new Error('لم أجد ورقة بيانات في الملف.');
    rows = XLSX.utils.sheet_to_json(sheet, { header:1, defval:'', raw:false });
  } else throw new Error('الصيغ المدعومة: Excel وWord.');
  if (!rows || !rows.length) throw new Error('الملف فارغ أو لا يحتوي جدولاً قابلاً للقراءة.');
  let headerAt=-1, indexes={};
  const keys=Object.keys(ROSTER_FIELDS);
  for(let i=0;i<Math.min(rows.length,30);i++){
    const values=(rows[i]||[]).map(rosterHeaderKey), found={};
    for(const key of keys){const aliases=ROSTER_FIELDS[key].map(rosterHeaderKey);found[key]=values.findIndex(v=>aliases.includes(v));}
    if(found.studentName>=0){headerAt=i;indexes=found;break;}
  }
  if(headerAt<0)throw new Error('يجب أن يحتوي الملف على عمود اسم الطالب. بقية الحقول اختيارية.');
  const seen=new Set(),ready=[],issues=[];
  for(let i=headerAt+1;i<rows.length;i++){
    const row=rows[i]||[],get=key=>indexes[key]>=0?String(row[indexes[key]]??'').trim():'';
    const entry={studentName:get('studentName'),studentId:norm(get('studentId')),className:get('className'),parentName:get('parentName'),parentId:norm(get('parentId')),parentPhone:norm(get('parentPhone')),line:i+1};
    if(![entry.studentName,entry.studentId,entry.className,entry.parentName,entry.parentId,entry.parentPhone].some(Boolean))continue;
    const problem=[];
    if(!entry.studentName)problem.push('اسم الطالب ناقص');
    if(entry.parentPhone.length===9&&entry.parentPhone[0]==='5')entry.parentPhone='0'+entry.parentPhone;
    if(entry.studentId&&seen.has(entry.studentId))problem.push('رقم الطالب مكرر داخل الملف');
    if(entry.studentId)seen.add(entry.studentId);
    const existing=entry.studentId?state.students.find(st=>norm(st.idNo)===entry.studentId):(entry.className?state.students.find(st=>st.name===entry.studentName&&st.cls===entry.className):null);
    if(existing&&entry.className&&existing.cls&&existing.cls!==entry.className)problem.push('الطالب موجود في فصل مختلف: '+existing.cls);
    const parent=entry.parentId&&validId(entry.parentId)?state.accounts.find(x=>x.role==='parent'&&norm(x.idNo)===entry.parentId):null;
    if(existing&&existing.parent&&parent&&existing.parent!==parent.id)problem.push('الطالب مرتبط بولي أمر مختلف');
    if(problem.length)issues.push({line:entry.line,name:entry.studentName||'—',message:problem.join('؛')});
    else ready.push(entry);
  }
  if(!ready.length&&!issues.length)throw new Error('لم أجد سجلات بعد صف العناوين.');
  return {fileName:file.name,ready,issues};
}
async function loadRosterFile(file) {
  rosterImportDraft = { loading:true, fileName:file.name };
  render();
  try { rosterImportDraft = await readRosterFile(file); render(); }
  catch (e) { rosterImportDraft = null; render(); alert(e.message || 'تعذر قراءة الملف.'); }
}
function rosterImportPanel() {
  const d = rosterImportDraft;
  return `<h2 class="sec">استيراد الطلاب وأولياء الأمور</h2><div class="card form"><button class="ghost" data-act="dlRosterTemplate">تنزيل نموذج Excel</button><label class="gold upl">اختيار ملف Word أو Excel<input type="file" accept=".docx,.xlsx,.xls,.csv" data-act="rosterFile"></label><p class="note">الصيغ المدعومة: Excel ‏(.xlsx و.xls و.csv) وWord ‏(.docx). ملف Word يجب أن يحتوي جدولاً. يكفي إدخال اسم الطالب. الهوية والفصل وبيانات ولي الأمر اختيارية؛ لا يلزم أن يكون الفصل أو ولي الأمر مسجلاً مسبقاً. يربط النظام ولي الأمر تلقائياً إذا كان له حساب بالهوية.</p></div>
  ${d ? `<div class="card" style="margin-bottom:16px"><b>${d.loading ? 'جارٍ قراءة الملف: ' + esc(d.fileName) : 'معاينة: ' + esc(d.fileName)}</b>${d.loading ? '<p class="note">انتظر قليلاً حتى تكتمل القراءة.</p>' : `<p class="note">سجلات جاهزة: ${d.ready.length}، صفوف تحتاج تصحيحاً: ${d.issues.length}.</p>${d.issues.length ? `<ul class="note">${d.issues.slice(0,8).map(x => `<li>السطر ${x.line}، ${esc(x.name)}: ${esc(x.message)}</li>`).join('')}</ul>` : ''}<div class="btns"><button class="gold" data-act="confirmRosterImport" ${d.ready.length ? '' : 'disabled'}>استيراد ${d.ready.length} سجل</button><button class="ghost" data-act="cancelRosterImport">إلغاء</button></div>`}</div>` : ''}`;
}
async function commitRosterImport() {
  const draft=rosterImportDraft;
  if(!draft||draft.loading||!draft.ready.length)return;
  if(supabaseClient&&!demoMode&&!cloudReady)return alert('قاعدة Supabase غير جاهزة. سجّل الدخول مجددًا قبل الاستيراد.');
  const oldStudents=state.students.map(x=>({...x})),counts={students:0,linked:0,existing:0};
  for(const row of draft.ready){
    const parent=row.parentId&&validId(row.parentId)?state.accounts.find(x=>x.role==='parent'&&norm(x.idNo)===row.parentId):null;
    let student=row.studentId?state.students.find(x=>norm(x.idNo)===row.studentId):(row.className?state.students.find(x=>x.name===row.studentName&&x.cls===row.className):null);
    if(student){
      if(!student.parent&&parent){student.parent=parent.id;counts.linked++;}
      if(!student.cls&&row.className)student.cls=row.className;
      counts.existing++;
    } else {
      state.students.push({id:uid(),name:row.studentName,idNo:row.studentId||'',cls:row.className||'',parent:parent?.id||'',photo:''});
      counts.students++;
    }
  }
  if(!save()){state.students=oldStudents;rosterImportDraft=draft;alert('تعذر حفظ الطلاب. تحقق من الاتصال بسوبا بيس ثم أعد المحاولة.');render();return;}
  const rejected=draft.issues.length;rosterImportDraft=null;render();
  alert('اكتمل الاستيراد: أضيف '+counts.students+' طالب، وربط '+counts.linked+' طالب، وتجاوز '+counts.existing+' سجل موجود. الصفوف التي لم تُستورد لغياب الاسم أو تكرار الهوية: '+rejected+'. الفصل والهوية وولي الأمر حقول اختيارية؛ ربط ولي الأمر يتم إذا كان له حساب مسجل.');
}

function parentSearchLabel(parent) { return parent ? parent.name+' — '+(parent.idNo||'بدون هوية') : ''; }
function findParentBySearch(query) {
  const raw=String(query||'').trim(); if(!raw)return null;
  const parents=state.accounts.filter(x=>x.role==='parent');
  const exactLabel=parents.find(x=>parentSearchLabel(x).toLocaleLowerCase()===raw.toLocaleLowerCase()); if(exactLabel)return exactLabel;
  const digits=norm(raw), byId=digits.length===10?parents.filter(x=>norm(x.idNo)===digits):[]; if(byId.length===1)return byId[0];
  const exactName=parents.filter(x=>x.name.toLocaleLowerCase()===raw.toLocaleLowerCase()); if(exactName.length===1)return exactName[0];
  const byName=parents.filter(x=>x.name.toLocaleLowerCase().includes(raw.toLocaleLowerCase())); return byName.length===1?byName[0]:null;
}
function aStu() {
  const pend = state.pending.filter(x => x.status === 'pending');
  return `${pend.length ? `<h2 class="sec" style="margin-top:0">طلبات إضافة من أولياء الأمور</h2><div class="list" style="margin-bottom:18px">${pend.map(x => `<div class="req"><div class="av">${esc(x.name[0])}</div><div><h3>${esc(x.name)}</h3><p>${esc(x.cls)} - هوية الطالب: ${esc(x.idNo) || 'غير مكتوبة'} - ولي الأمر: ${esc(par(x.parent).name)}</p></div><div></div><div class="btns"><button class="gold" data-act="okPend" data-id="${x.id}">قبول</button><button class="danger" data-act="noPend" data-id="${x.id}">رفض</button></div></div>`).join('')}</div>` : ''}
  <h2 class="sec" style="margin-top:0">إضافة طالب</h2>
  <div class="card form"><input id="sn" placeholder="اسم الطالب"><input id="si" placeholder="رقم هوية الطالب (10 أرقام)" inputmode="numeric" maxlength="10" dir="ltr"><select id="sc">${clsOpts()}</select><input id="sp" list="parentSearchOptions" placeholder="ابحث عن ولي الأمر بالاسم أو رقم الهوية"><button class="gold" data-act="addStu">إضافة طالب</button></div>
  ${rosterImportPanel()}
  <datalist id="parentSearchOptions">${state.accounts.filter(p=>p.role==='parent').flatMap(p=>[parentSearchLabel(p),p.name,p.idNo].filter(Boolean)).map(value=>`<option value="${esc(value)}"></option>`).join('')}</datalist><div class="card scroll"><table><tr><th>الطالب</th><th>رقم الهوية</th><th>الفصل</th><th>ولي الأمر (ابحث بالاسم أو الهوية)</th><th class="c">حذف</th></tr>
  ${state.students.map(s => `<tr><td>${s.photo ? `<img src="${esc(s.photo)}" alt="" style="width:36px;height:36px;object-fit:cover;border-radius:50%;vertical-align:middle"> ` : ''}${esc(s.name)} <label class="ghost sm upl">${s.photo ? 'تغيير الصورة' : 'إضافة صورة'}<input type="file" accept="image/*" data-act="studentPhoto" data-id="${s.id}"></label></td><td dir="ltr" style="text-align:right">${esc(s.idNo) || '<span class="chip rejected">ناقص</span>'} <button class="ghost sm" data-act="editId" data-id="${s.id}">تعديل</button></td><td><select data-act="reclass" data-id="${s.id}">${clsOpts(s.cls)}</select></td><td><input list="parentSearchOptions" data-act="relinkSearch" data-id="${s.id}" value="${esc(parentSearchLabel(state.accounts.find(p=>p.id===s.parent&&p.role==='parent')))}" placeholder="اسم ولي الأمر أو هويته"></td><td class="c"><button class="danger sm" data-act="delStu" data-id="${s.id}">حذف</button></td></tr>`).join('')}</table></div>
  <p class="note">غيّر الفصل أو ولي الأمر من القوائم مباشرة، ويُحفظ التغيير فوراً. رقم الهوية 10 أرقام ويبدأ بـ 1 أو 2.</p>`;
}
function accForm(role) {
  const sel = role ? '' : `<select id="ar">${['parent','teacher','screen','supervisor','counselor','deputy'].map(r => `<option value="${r}">${RN[r]}</option>`).join('')}${(state.settings.customRoles || []).map(r => `<option value="custom:${esc(r.id)}">${esc(r.name)}</option>`).join('')}</select>`;
  const needCls = !role || ['teacher','screen','counselor','deputy'].includes(role), needId = !role || role === 'parent';
  const automatic = !role || role === 'parent' || ['teacher','screen','supervisor','counselor','deputy'].includes(role);
  return `<div class="card form">${sel}<input id="an" placeholder="الاسم"><input id="ap" placeholder="الجوال" inputmode="tel">
  ${needId ? `<input id="ai" placeholder="رقم الهوية${role ? ' (10 أرقام)' : ' (لولي الأمر)'}" inputmode="numeric" maxlength="10" dir="ltr">` : ''}
  ${needCls ? `<select id="ac"><option value="">${role ? 'الفصل' : 'الفصل للموظف'}</option>${clsOpts()}</select>` : ''}
  ${role === 'teacher' ? '<select id="aband"><option value="lower">صفوف دنيا</option><option value="upper">صفوف عليا</option></select>' : ''}
  ${automatic ? '<p class="note">سيُنشأ اسم المستخدم وكلمة المرور تلقائياً.</p>' : '<input id="au" placeholder="اسم المستخدم" dir="ltr" autocapitalize="off"><input id="aw" placeholder="الرمز السري" dir="ltr">'}<button class="gold" data-act="addAcc" data-role="${role || ''}">إضافة</button></div>`;
}
function aPar() {
  const L = state.accounts.filter(a => a.role === 'parent');
  const requests = (state.parentSignupRequests || []).filter(x => x.status === 'pending');
  const signupPanel = requests.length ? `<div class="list" style="margin-bottom:18px">${requests.map(x => `<div class="req"><div class="av">${esc((x.display_name || 'و')[0])}</div><div><h3>${esc(x.display_name)}</h3><p>البريد: <b dir="ltr">${esc(x.email)}</b> · الجوال: ${esc(x.phone)} · الهوية: <b dir="ltr">${esc(x.id_no)}</b></p><p>الأبناء: ${(x.children || []).map(k => `${esc(k.name)} — ${esc(k.class_name)}${k.id_no ? ' · هوية ' + esc(k.id_no) : ''}`).join('، ')}</p></div><div></div><div class="btns"><button class="gold" data-act="approveParentSignup" data-id="${x.id}">قبول وإنشاء الحساب</button><button class="danger" data-act="rejectParentSignup" data-id="${x.id}">رفض</button></div></div>`).join('')}</div>` : '<p class="note">لا توجد طلبات تسجيل جديدة معلّقة.</p>';
  return `<h2 class="sec" style="margin-top:0">طلبات تسجيل ولي الأمر ${requests.length ? `<span class="chip">${requests.length}</span>` : ''}</h2>${signupPanel}
  <h2 class="sec">إضافة ولي أمر من الإدارة</h2>${accForm('parent')}<p class="note">يمكن للإدارة إنشاء الحساب مباشرة. أما التسجيل الذاتي فينتظر موافقة الإدارة. تُنشأ الفصول التي يكتبها ولي الأمر عند القبول، ويُنشأ لكل فصل حساب شاشة تلقائياً.</p>
  <div class="card scroll"><table><tr><th>الاسم</th><th>رقم الهوية</th><th>الجوال</th><th>اسم المستخدم</th><th>كلمة المرور</th><th class="c">الأبناء</th><th class="c">إجراءات</th></tr>
  ${L.map(p => `<tr><td>${esc(p.name)}</td><td dir="ltr" style="text-align:right">${esc(p.idNo) || '<span class="chip rejected">ناقص</span>'}</td><td>${esc(p.phone) || '<span class="chip rejected">ناقص</span>'}</td><td dir="ltr">${esc(p.user)}</td><td dir="ltr">${esc(p.pass || (supabaseClient && !demoMode ? 'غير معروضة لأسباب أمنية' : '—'))}</td><td class="c">${state.students.filter(s => s.parent === p.id).length}</td><td class="c"><button class="ghost sm" data-act="editId" data-id="${p.id}">الهوية</button> <button class="ghost sm" data-act="editPhone" data-id="${p.id}">الجوال</button> <button class="danger sm" data-act="delAcc" data-id="${p.id}">حذف</button></td></tr>`).join('')}</table></div>`;
}
function aPhotos() {
  const L = state.photos, kb = Math.round(JSON.stringify(L).length / 1024);
  return `${banner('', 'معاينة الشريط المتحرك', 'هكذا تظهر الصور في شاشة الدخول وأعلى كل واجهة', 'sh')}
  <div class="card setting" style="margin:16px 0"><label class="gold upl">${ico('upload')} إضافة صور<input type="file" accept="image/*" multiple data-act="photoFile"></label>
  <span>مدة بقاء كل صورة</span><input id="ss" type="number" min="3" max="30" value="${state.settings.slideSec}" aria-label="مدة بقاء الصورة بالثواني"><span>ثانية</span><button class="ghost" data-act="saveSlide">حفظ</button></div>
  <div class="pgrid">${L.map((p, i) => `<figure class="ph"><img src="${esc(p.src)}" alt=""><figcaption>${i + 1}. ${esc(p.t || '')}</figcaption><button class="danger sm" data-act="delPhoto" data-id="${p.id}">${ico('x')} حذف</button></figure>`).join('') || '<div class="empty">لا توجد صور. أضف صوراً لتظهر متحركة في الواجهات.</div>'}</div>
  <p class="note">عدد الصور ${L.length} من 12. تُصغَّر الصور تلقائياً عند الرفع (المحفوظ الآن حوالي ${kb} كيلوبايت). يمكنك رفع عدة صور دفعة واحدة.</p>
  <button class="danger" data-act="resetPhotos">إرجاع الصور الأصلية</button>`;
}

let teacherImportDraft=null;
async function loadTeacherFile(file){
  try{
    let rows; const ext=file.name.split('.').pop().toLowerCase();
    if(ext==='docx'){if(!window.mammoth)throw Error('مكتبة Word غير محمّلة');const doc=await mammoth.convertToHtml({arrayBuffer:await file.arrayBuffer()});rows=rosterRowsFromWord(doc.value);}
    else {if(!window.XLSX)throw Error('مكتبة Excel غير محمّلة');const wb=XLSX.read(await file.arrayBuffer(),{type:'array',cellText:true});rows=XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{header:1,defval:'',raw:false});}
    const key=x=>rosterHeaderKey(x), h=(rows[0]||[]).map(key);
    const ix=names=>h.findIndex(x=>names.map(key).includes(x));
    const n=ix(['اسم المعلم','اسم المعلمة','اسم الموظف','name','teacher']), p=ix(['الجوال','رقم الجوال','جوال المعلم','phone']);
    if(n<0||p<0)throw Error('يجب أن يحتوي الملف على عمودين: اسم المعلم والجوال');
    const ready=[],issues=[]; rows.slice(1).forEach((r,i)=>{const name=String(r[n]||'').trim(),phone=String(r[p]||'').trim();if(!name&&!phone)return;if(!name||!phone){issues.push('السطر '+(i+2)+': أكمل الاسم والجوال');return;}ready.push({name,phone,cls:'',band:'lower'});});
    teacherImportDraft={ready,issues};render();
  }catch(e){teacherImportDraft=null;render();alert(e.message||'تعذر قراءة الملف');}
}
async function commitTeacherImport(){
 const d=teacherImportDraft;if(!d||!d.ready.length)return;
 if(supabaseClient&&!demoMode){ if(!cloudReady)return alert('قاعدة Supabase غير جاهزة. سجّل الدخول مجددًا قبل الاستيراد.'); let {data:s}=await supabaseClient.auth.getSession(); if(!s?.session)s=(await supabaseClient.auth.refreshSession()).data; if(!s?.session)return alert('انتهت جلسة الإدارة. سجّل الدخول مجددًا قبل الاستيراد.'); }
 const logins=[],used=new Set(state.accounts.map(x=>x.user.toLowerCase()));
 for(const t of d.ready){const c=uniqueCredentials('teacher',t.phone,'');while(used.has(c.user.toLowerCase()))c.user+='2';used.add(c.user.toLowerCase());
  if(supabaseClient&&!demoMode){const {data,error}=await supabaseClient.functions.invoke('admin-manage-account',{body:{action:'create',username:c.user,password:c.pass,role:'teacher',display_name:t.name,phone:t.phone,class_name:t.cls,class_names:t.cls?[t.cls]:[],teaching_band:t.band}});if(error||data?.error){alert('توقف الاستيراد عند '+t.name+': '+(data?.error||error.message));break;}}
  else state.accounts.push({id:uid(),user:c.user,pass:c.pass,role:'teacher',name:t.name,phone:t.phone,cls:t.cls,band:t.band});
  logins.push(t.name+': '+c.user+' / '+c.pass);
 }
 teacherImportDraft=null;if(supabaseClient&&!demoMode)await loadCloudState('admin');else save();render();if(logins.length)showCredentialDialog('بيانات دخول المعلمين الجدد',logins.join('\n'));
}
function teacherImportPanel(){
 const d=teacherImportDraft;
 return '<h2 class="sec">استيراد المعلمين من Excel أو Word</h2><div class="card form"><button type="button" class="ghost" data-act="teacherTemplate">تنزيل نموذج الاسم والجوال</button><label class="gold upl">اختيار ملف<input type="file" accept=".xlsx,.xls,.csv,.docx" data-act="teacherFile"></label><span class="note">يكفي عمودان: اسم المعلم والجوال. ينشئ النظام بيانات الدخول تلقائياً.</span></div>'+
 (d?'<div class="card"><p>جاهز: '+d.ready.length+' · ملاحظات: '+d.issues.join('، ')+'</p><button class="gold" data-act="teacherImportConfirm">إنشاء الحسابات</button><button class="ghost" data-act="teacherImportCancel">إلغاء</button></div>':'');
}

function aTea() {
  const L = state.accounts.filter(a => a.role === 'teacher');
  return `<h2 class="sec" style="margin-top:0">إضافة معلم</h2>${accForm('teacher')}${teacherImportPanel()}<p class="note">حساب المعلم ينشأ من الإدارة فقط، ولا يوجد تسجيل ذاتي للمعلمين.</p>
  <div class="card scroll"><table><tr><th>الاسم</th><th>الجوال</th><th>المرحلة</th><th>الفصل (الربط)</th><th>اسم المستخدم</th><th>كلمة المرور</th><th class="c">إجراءات</th></tr>
  ${L.map(t => `<tr><td>${esc(t.name)}</td><td>${esc(t.phone) || '<span class="chip rejected">ناقص</span>'}</td><td>${t.band === 'upper' ? 'عليا' : 'دنيا'}</td><td><select data-act="accCls" data-id="${t.id}"><option value="">بدون فصل</option>${clsOpts(t.cls)}</select></td><td dir="ltr">${esc(t.user)}</td><td dir="ltr">${esc(t.pass || (supabaseClient && !demoMode ? 'غير معروضة لأسباب أمنية' : '—'))}</td><td class="c"><button class="ghost sm" data-act="editPhone" data-id="${t.id}">الجوال</button> <button class="danger sm" data-act="delAcc" data-id="${t.id}">حذف</button></td></tr>`).join('')}</table></div>`;
}
function aScr() {
  const L = state.accounts.filter(a => a.role === 'screen');
  return `<h2 class="sec" style="margin-top:0">إضافة شاشة</h2>${accForm('screen')}
  <div class="card scroll"><table><tr><th>الشاشة</th><th>الفصول المعروضة، اختر أكثر من فصل</th><th>اسم المستخدم</th><th class="c">حذف</th></tr>
  ${L.map(t => { const selected = t.classes && t.classes.length ? t.classes : (t.cls ? [t.cls] : []); return `<tr><td>${esc(t.name)}</td><td>${clsBox(t.id, selected, true)}</td><td dir="ltr">${esc(t.user)}</td><td class="c"><button class="danger sm" data-act="delAcc" data-id="${t.id}">حذف</button></td></tr>`; }).join('')}</table></div>
  <p class="note">ضع علامة ✔ أمام كل فصل تريد عرضه على الشاشة (أو استخدم تحديد الكل). ويمكن للشاشة نفسها تغيير الفصول المعروضة إذا فعّلت لها صلاحية "تغيير الفصل".</p>`;
}
function aCls() {
  return `<h2 class="sec" style="margin-top:0">إضافة فصل</h2><div class="card form"><input id="cname" placeholder="اسم الفصل"><button class="gold" data-act="addCls">إضافة فصل</button></div>
  <div class="card scroll"><table><tr><th>الفصل</th><th class="c">الطلاب</th><th>المعلم</th><th class="c">حذف</th></tr>
  ${state.classes.map((c, i) => `<tr><td>${esc(c)}</td><td class="c">${state.students.filter(s => s.cls === c).length}</td><td>${state.accounts.filter(a => a.role === 'teacher' && a.cls === c).map(a => esc(a.name)).join('، ') || '<span class="chip rejected">بدون معلم</span>'}</td><td class="c"><button class="danger sm" data-act="delCls" data-id="${i}">حذف</button></td></tr>`).join('')}</table></div>`;
}
function customRolePanel() {
  const categories = state.settings.customRoles || [];
  const permissionOptions = PERMS.map(([k,n]) => '<label>' + esc(n) + '</label><div><input type="checkbox" data-act="customRolePerm" data-key="' + esc(k) + '"></div>').join('');
  const categoryRows = categories.map(c => '<tr><td>' + esc(c.name) + '</td><td>' + esc(RN[c.baseRole] || c.baseRole) + '</td><td>' + PERMS.filter(([k]) => c.permissions && c.permissions[k]).map(([,n]) => esc(n)).join('، ') + '</td><td><button class="danger sm" data-act="deleteCustomRole" data-id="' + esc(c.id) + '">حذف</button></td></tr>').join('');
  return '<h2 class="sec" style="margin-top:0">التصنيفات والصلاحيات</h2><div class="card form"><input id="customRoleName" placeholder="اسم التصنيف الجديد"><select id="customRoleBase">' + ['parent','teacher','screen','supervisor','counselor','deputy'].map(r => '<option value="' + r + '">' + esc(RN[r]) + '</option>').join('') + '</select><details><summary style="cursor:pointer">اضغط لاختيار الصلاحيات</summary><div class="sgrid">' + permissionOptions + '</div></details><button class="gold" data-act="createCustomRole">إضافة التصنيف</button></div>' + (categories.length ? '<div class="card scroll"><table><tr><th>التصنيف</th><th>نوع الحساب</th><th>الصلاحيات</th><th></th></tr>' + categoryRows + '</table></div>' : '');
}
function aAcc() {
  return `${customRolePanel()}<h2 class="sec" style="margin-top:0">إضافة حساب</h2>${accForm('')}<p class="note">تُنشأ حسابات ولي الأمر والمعلم من قسميهما، ويُولد اسم المستخدم وكلمة المرور تلقائياً.</p>
  <div class="card scroll"><table><tr><th>الاسم</th><th>الدور</th><th>الفصل</th><th>اسم المستخدم</th><th>الرمز السري</th><th>اكتمال البيانات</th><th class="c">إجراءات</th></tr>
  ${state.accounts.map(a => { const m = missing(a); return `<tr><td>${esc(a.name)}</td><td>${esc(((state.settings.customRoles || []).find(q => q.id === a.customRole) || {}).name || RN[a.role] || a.role)}</td><td>${esc(a.cls) || '—'}</td><td dir="ltr">${esc(a.user)}</td><td dir="ltr">${esc(a.pass || (supabaseClient && !demoMode ? 'غير معروضة لأسباب أمنية' : '—'))}</td>
  <td>${m.length ? `<span class="chip rejected">ناقص: ${m.join('، ')}</span>` : '<span class="chip delivered">مكتمل</span>'}</td>
  <td class="c"><button class="ghost sm" data-act="editAcc" data-id="${a.id}">تعديل الدخول</button>${a.role === 'admin' ? '' : ` <button class="danger sm" data-act="delAcc" data-id="${a.id}">حذف</button>`}</td></tr>`; }).join('')}</table></div>
  <p class="note">هذه نسخة تجريبية تعرض الرموز السرية للإدارة. في النسخة الحقيقية تُحفظ مشفّرة ولا تظهر.</p>`;
}
function aSound() {
  const st = state.settings, opts = sel => allSounds().map(s => `<option value="${esc(s.id)}"${s.id === sel ? ' selected' : ''}>${esc(s.name)}</option>`).join('');
  const voices = ('speechSynthesis' in window) ? speechSynthesis.getVoices() : [];
  const ar = voices.filter(v => /^ar/i.test(v.lang)), other = [];
  const vopt = vs => vs.map(v => `<option value="${esc(v.name)}"${v.name === st.voiceName ? ' selected' : ''}>${esc(v.name)} (${esc(v.lang)})</option>`).join('');
  const rng = (key, min, max, step, val, suffix) => `<input type="range" data-act="sndSet" data-key="${key}" min="${min}" max="${max}" step="${step}" value="${val}"><output>${val}${suffix || ''}</output>`;
  const used = id => [st.soundNew === id ? 'طلب جديد' : '', st.soundStatus === id ? 'تغيّر الحالة' : ''].filter(Boolean).join('، ');
  return `<h2 class="sec" style="margin-top:0">التحكم العام</h2>
  <div class="card"><div class="sgrid">
    <label>التنبيه الصوتي (نغمة)</label><div class="ctl"><label class="tg"><input type="checkbox" data-act="alertSetting" data-key="alertSound" ${st.alertSound ? 'checked' : ''}> ${st.alertSound ? 'مفعّل' : 'متوقف'}</label></div>
    <label>النطق بالعربية</label><div class="ctl"><label class="tg"><input type="checkbox" data-act="alertSetting" data-key="alertVoice" ${st.alertVoice ? 'checked' : ''}> ${st.alertVoice ? 'مفعّل' : 'متوقف'}</label></div>
    <label>مستوى الصوت</label><div class="ctl">${rng('volume', 0, 100, 5, st.volume, '%')}</div>
  </div><p class="note">المعلم والشاشة يسمعون التنبيه عند وصول طلب جديد وعند إرسال الطالب، وولي الأمر عند تغيّر حالة طلبه.</p></div>

  <h2 class="sec">الصوت العربي الثابت</h2><p class="note">اختر صوتاً عربياً واحداً ليستخدم في جميع تنبيهات النطق. يلزم توفر الصوت نفسه على أجهزة العرض لتوحيد الصوت بينها.</p>
  <div class="card"><div class="sgrid">
    <label>طلب استدعاء جديد</label><div class="ctl"><select data-act="sndSet" data-key="soundNew">${opts(st.soundNew)}</select><button class="ghost sm" data-act="sndTest" data-id="${esc(st.soundNew)}">${ico('play')} تجربة</button></div>
    <label>تغيّر حالة الطلب</label><div class="ctl"><select data-act="sndSet" data-key="soundStatus">${opts(st.soundStatus)}</select><button class="ghost sm" data-act="sndTest" data-id="${esc(st.soundStatus)}">${ico('play')} تجربة</button></div>
  </div></div>

  <h2 class="sec">مكتبة الأصوات</h2>
  <div class="card setting" style="margin-bottom:12px"><label class="gold upl">${ico('upload')} رفع صوت جديد<input type="file" accept="audio/*,.mp3,.wav,.ogg,.m4a" data-act="sndFile"></label><span class="note">mp3 / wav / ogg، بحد أقصى ${Math.round(MAX_SND / 1024)} ك.ب للملف. تُحفظ الأصوات في هذا المتصفح.</span></div>
  <div class="card scroll"><table><tr><th>الصوت</th><th>النوع</th><th>مستخدم في</th><th class="c">إجراءات</th></tr>
  ${allSounds().map(s => `<tr><td>${esc(s.name)}</td><td>${s.custom ? 'مرفوع' : 'مدمج'}</td><td>${used(s.id) || '—'}</td><td class="c"><button class="ghost sm" data-act="sndTest" data-id="${esc(s.id)}">${ico('play')} تجربة</button>${s.custom ? ` <button class="ghost sm" data-act="sndDl" data-id="${esc(s.id)}">${ico('download')} تنزيل</button> <button class="danger sm" data-act="sndDel" data-id="${esc(s.id)}">حذف</button>` : ''}</td></tr>`).join('')}</table></div>

  <h2 class="sec">المستدعي الناطق</h2>
  <div class="card"><div class="sgrid">
    <label>الصوت الناطق</label><div class="ctl"><select data-act="sndSet" data-key="voiceName"><option value="">تلقائي (أول صوت عربي)</option>${ar.length ? `<optgroup label="أصوات عربية">${vopt(ar)}</optgroup>` : ''}${other.length ? `<optgroup label="أصوات أخرى">${vopt(other)}</optgroup>` : ''}</select></div>
    <label>سرعة النطق</label><div class="ctl">${rng('voiceRate', 0.5, 1.5, 0.05, st.voiceRate)}</div>
    <label>درجة الصوت</label><div class="ctl">${rng('voicePitch', 0.5, 1.5, 0.1, st.voicePitch)}</div>
    <label>عدد مرات التكرار</label><div class="ctl"><select data-act="sndSet" data-key="voiceRepeat">${[1, 2, 3].map(n => `<option value="${n}"${+st.voiceRepeat === n ? ' selected' : ''}>${n === 1 ? 'مرة واحدة' : n + ' مرات'}</option>`).join('')}</select></div>
    <label>جملة الطلب الجديد</label><div class="ctl"><input type="text" data-act="sndSet" data-key="tplNew" value="${esc(st.tplNew)}"></div>
    <label>جملة إرسال الطالب</label><div class="ctl"><input type="text" data-act="sndSet" data-key="tplOnway" value="${esc(st.tplOnway)}"></div>
    <label>جملة ولي الأمر</label><div class="ctl"><input type="text" data-act="sndSet" data-key="tplParent" value="${esc(st.tplParent)}"></div>
  </div>
  <p class="note">المتغيرات المتاحة داخل الجمل: {name} اسم الطالب، {cls} الفصل، {status} الحالة (لولي الأمر).</p>
  <div class="ctl" style="display:flex;gap:8px;flex-wrap:wrap"><button class="gold sm" data-act="alertTest" data-id="new">${ico('play')} تجربة: طلب جديد (صوت + نطق)</button><button class="gold sm" data-act="alertTest" data-id="onway">${ico('play')} تجربة: الطالب في الطريق</button><button class="ghost sm" data-act="voiceTest">تجربة النطق فقط</button></div>
  ${voices.length && !ar.length ? '<p class="note">لا يوجد صوت عربي مثبت في هذا الجهاز، لذلك قد يُنطق الكلام بصوت غير عربي. ثبّت حزمة صوت عربي من إعدادات اللغة في النظام.</p>' : ''}
  <p class="note">النطق يعتمد على أصوات جهاز الشاشة نفسه. إن لم يوجد الصوت المختار هناك، يُستخدم أول صوت عربي متاح.</p></div>`;
}
function aPerm() {
  return `<h2 class="sec" style="margin-top:0">صلاحيات الأدوار</h2><div class="card scroll"><table><tr><th>الصلاحية</th>${ROLES.map(r => `<th class="c">${r.n}</th>`).join('')}</tr>
  ${PERMS.map(([k, n]) => `<tr><td>${n}</td>${ROLES.map(r => `<td class="c"><input type="checkbox" aria-label="${n} - ${r.n}" data-act="perm" data-role="${r.k}" data-key="${k}" ${can(r.k, k) ? 'checked' : ''} ${r.k === 'admin' ? 'disabled' : ''}></td>`).join('')}</tr>`).join('')}</table></div>
  <p class="note">التغييرات تُطبّق فوراً على كل الشاشات. صلاحيات الإدارة ثابتة.</p>
  <button class="danger" data-act="reset">إعادة البيانات التجريبية</button>`;
}
function aComms() {
  const st = state.settings, parents = state.accounts.filter(x => x.role === 'parent');
  const groups = [...new Set(state.students.map(s => s.cls).filter(Boolean))];
  return `<h2 class="sec" style="margin-top:0">التحكم بالتواصل والتنبيهات</h2>
  <div class="card"><div class="sgrid">
    <label>تفعيل الردود الجاهزة</label><div><input type="checkbox" data-act="commSetting" data-key="quickMessages" ${st.quickMessages ? 'checked' : ''}></div>
    <label>تفعيل الإعلانات الجماعية داخل الموقع</label><div><input type="checkbox" data-act="commSetting" data-key="broadcastEnabled" ${st.broadcastEnabled ? 'checked' : ''}></div>
    <label>السماح لولي الأمر بإبلاغ التأخير</label><div><input type="checkbox" data-act="commSetting" data-key="delayNoticesEnabled" ${st.delayNoticesEnabled ? 'checked' : ''}></div>
    <label>تذكير موعد الخروج</label><div><input type="checkbox" data-act="commSetting" data-key="reminderEnabled" ${st.reminderEnabled ? 'checked' : ''}></div>
    <label>موعد الخروج</label><div><input type="time" data-act="commSetting" data-key="reminderTime" value="${esc(st.reminderTime || '12:30')}"></div>
    <label>التذكير قبل الموعد (دقيقة)</label><div><input type="number" min="1" max="60" data-act="commSetting" data-key="reminderLeadMin" value="${+st.reminderLeadMin || 10}"></div>
  </div><div class="btns" style="margin-top:12px"><button class="gold" data-act="reminderSend" ${st.reminderEnabled ? '' : 'disabled'}>إرسال تذكير موعد الخروج الآن</button></div><p class="note">موعد الخروج يساعد في ضبط نص التذكير. في النسخة الحالية يظهر التذكير داخل الموقع ولا يعمل كإشعار مجدول في الخلفية.</p></div>
  <h2 class="sec">إرسال إعلان جماعي</h2><div class="card form"><label>المستلمون<select id="commAudience"><option value="all">كل أولياء الأمور</option>${groups.map(c => `<option value="class:${esc(c)}">فصل ${esc(c)}</option>`).join('')}</select></label><label>عنوان الرسالة<input id="commTitle" maxlength="80" value="تذكير بموعد الانصراف"></label><label>نص الرسالة<textarea id="commText" rows="3">أولياء الأمور الكرام، نذكركم بأن موعد انصراف الطلاب اليوم سيبدأ بعد ${+st.reminderLeadMin || 10} دقائق. يرجى الضغط على زر (أنا قادم) عند الوصول للبوابة.</textarea></label><button class="gold" data-act="broadcastSend" ${st.broadcastEnabled ? '' : 'disabled'}>إرسال داخل الموقع</button><p class="note">الإعلان يظهر داخل حساب ولي الأمر عند فتح الموقع. لإرسال واتساب جماعي فعلي يلزم ربط WhatsApp Business API بخادم.</p></div>
  <h2 class="sec">سجل إشعارات التأخير</h2><div class="hist">${[...state.delayNotices].sort((x,y) => y.t-x.t).slice(0,30).map(n => `<div><span>${esc(stu(n.sid).name)} — ${esc(par(n.parent).name)} — ${n.min ? `${n.min} دقيقة` : 'طارئ'}</span><span>${time(n.t)} ${n.done ? '— تمت المراجعة' : ''}</span></div>`).join('') || '<div class="empty">لا توجد إشعارات تأخير</div>'}</div>`;
}

/* ---------- end of day + excel ---------- */
const dStr = t => new Date(t).toLocaleDateString('en-CA');
const tStr = t => t ? new Date(t).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit' }) : '';
const fmt = ms => { const x = Math.round(ms / 1000); return String(Math.floor(x / 60)).padStart(2, '0') + ':' + String(x % 60).padStart(2, '0'); };
const maskX = t => t ? '******' + String(t).slice(-4) : '';
const LS = { ok: 'green', warn: 'yellow', late: 'red' }, LBL = { ok: 'ممتاز', warn: 'متوسط', late: 'متأخر' };
function rowsOf(reqs) {
  const now = Date.now();
  return [...reqs].sort((a, b) => a.t - b.t).map(r => {
    const s = stu(r.sid), p = par(s.parent);
    const tot = r.status === 'rejected' ? null : r.tDone ? r.tDone - r.t : (r.tEnd || now) - r.t;
    return { r, n: r.n || s.name, c: r.c || s.cls, p: r.p || p.name, pi: r.pi != null ? r.pi : maskX(p.idNo),
      s1: r.tOn ? r.tOn - r.t : null, s2: r.tOn && r.tDone ? r.tDone - r.tOn : null, tot, lv: tot == null ? null : levelOf(tot) };
  });
}
function statsOf(reqs) {
  const R = rowsOf(reqs), d = R.filter(x => x.r.tDone), w = d.map(x => x.tot), n = l => R.filter(x => x.lv === l).length;
  return { total: R.length, done: d.length, rej: R.filter(x => x.r.status === 'rejected').length, open: R.filter(x => !x.r.tDone && x.r.status !== 'rejected').length,
    ok: n('ok'), warn: n('warn'), late: n('late'), avg: w.length ? w.reduce((a, b) => a + b, 0) / w.length : 0, max: w.length ? Math.max(...w) : 0 };
}
function sheetsOf(reqs, label) {
  const R = rowsOf(reqs), S = statsOf(reqs), st = state.settings, c = (v, k) => ({ v, s: k });
  const H = ['م', 'التاريخ', 'اسم الطالب', 'الفصل', 'ولي الأمر', 'هوية ولي الأمر', 'بداية الطلب', 'وقت نزول الطالب', 'نهاية الطلب (التسليم)',
    'المرحلة 1: من الطلب حتى نزول الطالب (د:ث)', 'المرحلة 2: من النزول حتى التسليم (د:ث)', 'الإجمالي (د:ث)', 'التقييم', 'الحالة'].map(h => c(h, 'head'));
  const line = (x, i) => {
    const k = x.lv ? LS[x.lv] : 'mid';
    return [c(i + 1, 'mid'), c(dStr(x.r.t), 'mid'), c(x.n, k), c(x.c, 'mid'), c(x.p, 'mid'), c(x.pi, 'mid'), c(tStr(x.r.t), 'mid'), c(tStr(x.r.tOn), 'mid'),
      c(tStr(x.r.tDone || x.r.tRej || x.r.tEnd), 'mid'), c(x.s1 == null ? '' : fmt(x.s1), 'mid'), c(x.s2 == null ? '' : fmt(x.s2), 'mid'),
      c(x.tot == null ? '' : fmt(x.tot), k), c(x.lv ? LBL[x.lv] : '—', k), c(ST[x.r.status], 'mid')];
  };
  const W = [6, 12, 26, 12, 22, 16, 14, 16, 20, 26, 26, 16, 12, 14];
  const lateRows = R.filter(x => x.lv === 'late').map(line);
  const classes = [...new Set([...state.classes, ...R.map(x => x.c)])];
  return [
    { name: 'ملخص', widths: [30, 52], rows: [[c('البند', 'head'), c('القيمة', 'head')], [c('التقرير', 'label'), c(label, 'mid')], [c('إجمالي الطلبات', 'label'), c(S.total, 'mid')],
      [c('تم التسليم', 'label'), c(S.done, 'mid')], [c('مرفوضة', 'label'), c(S.rej, 'mid')], [c('لم تكتمل', 'label'), c(S.open, 'mid')],
      [c('متوسط الإجمالي (د:ث)', 'label'), c(fmt(S.avg), 'mid')], [c('أطول وقت (د:ث)', 'label'), c(fmt(S.max), 'mid')],
      [c('ممتاز (أخضر)', 'green'), c(`${S.ok} طالب: أقل من ${st.warnMin} د`, 'mid')],
      [c('متوسط (أصفر)', 'yellow'), c(`${S.warn} طالب: من ${st.warnMin} إلى أقل من ${st.delayMin} د`, 'mid')],
      [c('متأخر (أحمر)', 'red'), c(`${S.late} طالب: ${st.delayMin} د فأكثر`, 'mid')]] },
    { name: 'الطلبات', freeze: true, widths: W, rows: [H, ...R.map(line)] },
    { name: 'المتأخرون', freeze: true, widths: W, rows: [H, ...(lateRows.length ? lateRows : [[c('لا يوجد متأخرون', 'mid')]])] },
    { name: 'حسب الفصل', freeze: true, widths: [18, 12, 12, 22, 10, 10, 10], rows: [['الفصل', 'الطلبات', 'تم التسليم', 'متوسط الإجمالي (د:ث)', 'ممتاز', 'متوسط', 'متأخر'].map(h => c(h, 'head')), ...classes.map(k => {
      const x = R.filter(y => y.c === k), d = x.filter(y => y.r.tDone), w = d.map(y => y.tot);
      return [c(k, 'label'), c(x.length, 'mid'), c(d.length, 'mid'), c(w.length ? fmt(w.reduce((a, b) => a + b, 0) / w.length) : '', 'mid'),
        c(x.filter(y => y.lv === 'ok').length, 'green'), c(x.filter(y => y.lv === 'warn').length, 'yellow'), c(x.filter(y => y.lv === 'late').length, 'red')];
    })] }
  ];
}
const download = (name, sheets) => XL.save(name, sheets);
function aBus() {
  return `<div class="card" style="text-align:center;padding:48px 20px">${ico('bus', 48)}<h2 class="sec" style="border:0;margin-top:14px">بوابة الباصات</h2><p class="note" style="font-size:15px">هذه الميزة قريباً إن شاء الله.</p></div>`;
}
function aClose() {
  const S = statsOf(state.requests), open = state.requests.filter(isActive), st = state.settings;
  return `<div class="stats" style="margin-top:0">${statCard('إجمالي الطلبات', S.total, '', 'list')}${statCard('تم التسليم', S.done, 'g', 'check')}${statCard('ممتاز (أخضر)', S.ok, 'g', 'check')}
  ${statCard('متوسط (أصفر)', S.warn, 'y', 'clock')}${statCard('متأخر (أحمر)', S.late, S.late ? 'r' : '', 'alert')}${statCard('متوسط الإجمالي (د:ث)', fmt(S.avg), 'c', 'clock')}</div>
  <h2 class="sec">ألوان التقييم في Excel</h2><div class="card setting"><span>أخضر (ممتاز): أقل من</span><input id="wn" type="number" min="1" max="59" value="${st.warnMin}" aria-label="حد الأخضر بالدقائق"><span>دقيقة. أصفر (متوسط) حتى</span><input id="dl" type="number" min="2" max="60" value="${st.delayMin}" aria-label="حد الأحمر بالدقائق"><span>دقيقة. وبعدها أحمر (متأخر).</span><button class="ghost" data-act="saveDelay">حفظ</button></div>
  ${open.length ? `<h2 class="sec">طلبات لم تكتمل (${open.length})</h2><div class="list">${open.map(r => reqCard(r, 'admin')).join('')}</div>` : ''}
  <h2 class="sec">التقفيل والتقرير</h2><div class="btns"><button class="ghost" data-act="dl">${ico('download')} تنزيل تقرير اليوم دون تقفيل</button><button class="gold" data-act="close">${ico('folder')} تقفيل اليوم وتنزيل Excel</button></div>
  <p class="note">عند التقفيل تُحفظ طلبات اليوم في السجل، وما لم يكتمل يُسجَّل "لم يكتمل"، ثم يبدأ يوم جديد فارغ. الملف يحتوي كل الأسماء مع بداية الطلب ووقت نزول الطالب ووقت التسليم ومدة كل مرحلة والإجمالي، واسم الطالب ملوّن: أخضر للممتاز، أصفر للمتوسط، أحمر للمتأخر. وفيه أيضاً ورقة للمتأخرين وتقرير حسب الفصل.</p>
  <h2 class="sec">سجل الأيام السابقة</h2><div class="hist">${[...state.history].reverse().map(h => `<div><span>${h.date} - ${h.reqs.length} طلب</span><button class="ghost sm" data-act="dlDay" data-id="${h.id}">${ico('download')} تنزيل Excel</button></div>`).join('') || '<div class="empty">لا توجد أيام مقفلة بعد</div>'}</div>`;
}

/* ---------- render ---------- */
async function createCloudClassWithScreen(name, showCredentials = true) {
  const classId='class:'+encodeURIComponent(name), c=uniqueCredentials('screen','','');
  const {error}=await supabaseClient.from('school_data').upsert({id:classId,record_type:'class',parent_id:null,class_name:name,payload:{name},updated_by:(me()||{}).id},{onConflict:'id'});
  if(error)return alert('تعذر حفظ الفصل: '+error.message);
  const result=await cloudAccountCall('create',{username:c.user,password:c.pass,role:'screen',display_name:'شاشة '+name,class_name:name,class_names:[name]});
  if(!result){alert('تم حفظ الفصل، لكن لم يتم إنشاء حساب شاشته. أعد المحاولة من قسم الشاشات.');return;}
  if(showCredentials)showCredentialDialog('بيانات شاشة '+name,'اسم المستخدم: '+c.user+'\nكلمة المرور المؤقتة: '+c.pass);
  return {className:name,user:c.user,pass:c.pass};
}

function requiredPasswordView(a) {
  return '<main class="auth"><section class="formside" style="grid-column:1/-1"><form id="requiredPasswordForm" class="card login"><h2>أنشئ كلمة مرورك الخاصة</h2><p class="lead">مرحباً '+esc(a.name)+'، هذه كلمة مؤقتة من الإدارة. غيّرها الآن لتفعيل حسابك.</p><label class="field">كلمة المرور الجديدة<input id="newRequiredPassword" type="password" minlength="10" autocomplete="new-password" required></label><label class="field">تأكيد كلمة المرور<input id="confirmRequiredPassword" type="password" minlength="10" autocomplete="new-password" required></label><p id="requiredPasswordStatus" class="err" role="alert"></p><button class="gold big" type="submit">حفظ كلمة المرور والدخول</button><button type="button" class="ghost" data-act="logout">خروج</button></form></section></main>';
}
async function submitRequiredPasswordChange() {
  const password=$('#newRequiredPassword')?.value||'', confirm=$('#confirmRequiredPassword')?.value||'', status=$('#requiredPasswordStatus');
  if(password.length<10){status.textContent='كلمة المرور يجب ألا تقل عن 10 خانات';return;}
  if(password!==confirm){status.textContent='تأكيد كلمة المرور غير مطابق';return;}
  const {data:session}=await supabaseClient.auth.getSession();
  const metadata=session?.session?.user?.user_metadata||{};
  const {error}=await supabaseClient.auth.updateUser({password,data:{...metadata,must_change_password:false}});
  if(error){status.textContent='تعذر تحديث كلمة المرور: '+error.message;return;}
  mustChangePassword=false;render(true);
}
function showCredentialDialog(heading, text) {
  document.getElementById('credentialDialog')?.remove();
  const box=document.createElement('div'); box.id='credentialDialog';
  box.style.cssText='position:fixed;inset:0;z-index:9999;background:#081126cc;display:grid;place-items:center;padding:16px';
  box.innerHTML='<section class="card" style="width:min(540px,100%);padding:24px"><h2>'+esc(heading)+'</h2><p class="note">انسخ البيانات وأرسلها لصاحب الحساب. سيُطلب منه تغيير كلمة المرور المؤقتة عند أول دخول.</p><textarea id="credentialText" readonly rows="6" style="width:100%;direction:ltr;text-align:left">'+esc(text)+'</textarea><div class="btns"><button type="button" class="gold" data-act="copyCredential">نسخ بيانات الدخول</button><button type="button" class="ghost" data-act="closeCredentialDialog">إغلاق</button></div><p id="credentialCopyStatus" class="note" role="status"></p></section>';
  document.body.appendChild(box);
}
async function copyCredentialText() {
  const field=document.getElementById('credentialText'); if(!field)return;
  const status=document.getElementById('credentialCopyStatus');
  try { await navigator.clipboard.writeText(field.value); if(status)status.textContent='تم نسخ البيانات. أرسلها لصاحب الحساب.'; }
  catch (_) { field.focus();field.select();const ok=document.execCommand('copy');if(status)status.textContent=ok?'تم نسخ البيانات. أرسلها لصاحب الحساب.':'تعذر النسخ تلقائياً؛ حدّد النص وانسخه يدوياً.'; }
}

function render(top) {
  maybeReminder();
  setTimeout(audioBanner, 0);
  const a = me(), app = $('#app');
  if (a && supabaseClient && !demoMode && mustChangePassword) { confetti('stop'); app.innerHTML = requiredPasswordView(a); if (top) scrollTo(0,0); return; }
  if (!a) { sessionStorage.removeItem('s'); app.innerHTML = loginView(); confetti('loop'); if (top) scrollTo(0, 0); return; }
  confetti('stop');
  app.innerHTML = a.role === 'parent' ? parentView(a) : a.role === 'admin' ? adminView(a) : a.role === 'supervisor' ? supView(a) : classView(a);
  if (demoMode) app.insertAdjacentHTML('afterbegin', '<div style="position:sticky;top:0;z-index:1000;background:#fff2bf;color:#523d00;padding:10px 16px;text-align:center;font-weight:700">وضع العرض التجريبي — البيانات محلية ولا تتصل بقاعدة المدرسة</div>');
  if (top) scrollTo(0, 0);
}
setInterval(() => { const before = state.settings.lastReminderKey; maybeReminder(); if (state.settings.lastReminderKey !== before && me()) render(); }, 60000);

/* ---------- actions ---------- */
function setStatus(id, st) {
  const r = state.requests.find(x => x.id === id); if (!r) return;
  const now = Date.now(); r.status = st;
  if (st === 'onway') r.tOn = now; else if (st === 'delivered') r.tDone = now; else if (st === 'rejected') r.tRej = now;
}
document.addEventListener('submit', e => {
  if (e.target.id === 'requiredPasswordForm') { e.preventDefault(); submitRequiredPasswordChange(); return; }
  if (e.target.id !== 'lf') return;
  e.preventDefault(); doLogin($('#lu').value, $('#lp').value);
});
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-act]');
  if (!b || b.type === 'checkbox' || b.tagName === 'SELECT' || b.disabled) return;
  const a = b.dataset.act, id = b.dataset.id, v = x => ($('#' + x) || { value: '' }).value.trim();
  const user = me();
  if (user && supabaseClient && !demoMode && user.role === 'admin' && !cloudReady && !['logout','changePassword','forgotPassword','eye','copyCredential','closeCredentialDialog'].includes(a)) return alert('اتصال Supabase غير جاهز؛ لم تُحفظ العملية. حدّث الصفحة وسجّل الدخول مجددًا.');
  if (a === 'reset' && supabaseClient && !demoMode) return alert('إعادة ضبط البيانات غير متاحة أثناء استخدام قاعدة المدرسة. احذف السجلات المطلوبة من لوحة الإدارة بعد أخذ نسخة احتياطية.');
  if (a === 'copyCredential') return copyCredentialText();
  if (a === 'closeCredentialDialog') { document.getElementById('credentialDialog')?.remove(); return; }
  if (a === 'parentSignupOpen') return openParentSignup();
  if (a === 'parentSignupClose') { $('#parentSignupPanel').style.display = 'none'; $('#lf').style.display = ''; return; }
  if (a === 'addSignupChild') { $('#psChildren').insertAdjacentHTML('beforeend', signupChildRow()); return; }
  if (a === 'removeSignupChild') { const rows = document.querySelectorAll('[data-kid-row]'); if (rows.length > 1) b.closest('[data-kid-row]').remove(); else { b.closest('[data-kid-row]').querySelectorAll('input').forEach(x => x.value = ''); b.closest('[data-kid-row]').querySelector('[data-kid-class]').value = ''; } return; }
  if (a === 'submitParentSignup') return submitParentSignup();
  if (a === 'eye') { const p = $('#lp'); p.type = p.type === 'password' ? 'text' : 'password'; return; }
  if (a === 'quick') return doDemoLogin(b.dataset.u);
  if (a === 'loginMode') { currentLoginMode=b.dataset.mode==='staff'?'staff':'parent'; render(); return; }
  if (a === 'logout') { mustChangePassword=false; sessionStorage.removeItem('s'); if (!demoMode && supabaseClient) supabaseClient.auth.signOut(); demoMode = false; cloudReady = false; return render(true); }
  if (a === 'tab') { sessionStorage.setItem('tab', id); return render(true); }
  if (a === 'sndTest' || a === 'sndDel' || a === 'sndDl' || a === 'voiceTest' || a === 'alertTest') return soundClick(a, id, me());
  if (!user) return;
  if (a === 'approveParentSignup' && user.role === 'admin') {
    if (!confirm('قبول الطلب وإنشاء حساب ولي الأمر وإضافة الأبناء؟ ستُنشأ الفصول غير الموجودة مع حساب شاشة تلقائي.')) return;
    const request=(state.parentSignupRequests||[]).find(x=>x.id===id), createdScreens=[];
    const missing=[...new Set((request?.children||[]).map(x=>String(x.class_name||'').trim()).filter(Boolean))].filter(c=>!state.classes.includes(c));
    for(const className of missing){const screen=await createCloudClassWithScreen(className,false);if(!screen){if(createdScreens.length)showCredentialDialog('بيانات الشاشات التي أُنشئت',createdScreens.map(x=>'الفصل: '+x.className+'\nاسم المستخدم: '+x.user+'\nكلمة المرور المؤقتة: '+x.pass).join('\n\n'));return;}createdScreens.push(screen);}
    const result=await cloudAccountCall('approve-parent-signup',{id});
    if(createdScreens.length)showCredentialDialog('بيانات شاشات الفصول الجديدة',createdScreens.map(x=>'الفصل: '+x.className+'\nاسم المستخدم: '+x.user+'\nكلمة المرور المؤقتة: '+x.pass).join('\n\n'));
    return result;
  }
  if (a === 'prayerTest' && user.role === 'admin') {
    const p=collectPrayerSettings();unlockAudio();playSound(p.soundId).then(()=>{if(p.voiceEnabled)speakText(p.callText.replace(/\{cls\}/g,'الأول أ').replace(/\{teacher\}/g,'المعلم'));});return;
  }
  if ((a === 'prayerSave' || a === 'prayerStart') && user.role === 'admin') {
    const p=collectPrayerSettings();
    if(!p.plan.length)return alert('أضف الفصول أولاً من قسم الفصول.');
    if(p.endTime<=p.startTime)return alert('وقت العودة يجب أن يكون بعد بدء استدعاء الصلاة.');
    if(!await savePrayerSettings())return;
    if(a==='prayerSave'){alert('تم حفظ إعدادات استدعاء الصلاة.');return;}
    if(!p.enabled)return alert('فعّل الجدولة ثم احفظ الإعدادات قبل بدء النداء.');
    return prayerCloudAction('start');
  }
  if (a === 'prayerEnd' && user.role === 'admin') { if(confirm('إنهاء وضع الصلاة وإعادة شاشات الفصول لوضع الانصراف؟'))return prayerCloudAction('end'); return; }
  if (a === 'prayerCall' && (user.role === 'admin'||user.role==='supervisor') && can(user.role,'prayer')) return prayerCloudAction('call',{className:b.dataset.class});
  if (a === 'prayerLeft' && user.role === 'teacher' && can('teacher','prayer')) return prayerCloudAction('left',{className:b.dataset.class});
  if (a === 'prayerRate' && (user.role === 'supervisor'||user.role === 'admin') && can(user.role,'prayer')) return prayerCloudAction('arrive',{className:b.dataset.class,rating:b.dataset.rating});
  if (a === 'prayerExport' && user.role === 'admin') return prayerWeeklyExport();
  if (a === 'teacherTemplate') { if(!window.XLSX)return alert('مكتبة Excel غير محملة.'); const wb=XLSX.utils.book_new(),ws=XLSX.utils.aoa_to_sheet([['اسم المعلم','الجوال'],['أحمد محمد','0500000000']]);XLSX.utils.book_append_sheet(wb,ws,'المعلمون');XLSX.writeFile(wb,'نموذج-المعلمين.xlsx');return; }
  if (a === 'teacherImportConfirm') return commitTeacherImport();
  if (a === 'teacherImportCancel') {teacherImportDraft=null;render();return;}
  if (a === 'changePassword') { const p1=prompt('كلمة المرور الجديدة (10 خانات على الأقل):'); if(p1===null)return; if(p1.length<10)return alert('كلمة المرور يجب ألا تقل عن 10 خانات'); const p2=prompt('أعد كتابة كلمة المرور:'); if(p1!==p2)return alert('كلمتا المرور غير متطابقتين'); supabaseClient.auth.updateUser({password:p1}).then(({error})=>alert(error?'تعذر تغيير كلمة المرور: '+error.message:'تم تغيير كلمة المرور.')); return; }
  if (a === 'forgotPassword') { const email=prompt('أدخل البريد الإلكتروني المسجل:'); if(!email)return; supabaseClient.auth.resetPasswordForEmail(email.trim(),{redirectTo:location.href.split('#')[0]}).then(({error})=>alert(error?'تعذر إرسال رابط الاستعادة: '+error.message:'إذا كان البريد مسجلاً، سيصلك رابط استعادة.')); return; }
  if (a === 'rejectParentSignup' && user.role === 'admin') {
    if (!confirm('رفض طلب التسجيل؟ لن يتمكن ولي الأمر من استخدام النظام.')) return;
    return cloudAccountCall('reject-parent-signup', { id });
  }
  if (a === 'createCustomRole' && user?.role === 'admin') {
    const name=v('customRoleName'), baseRole=v('customRoleBase');
    if(!name)return alert('اكتب اسم التصنيف');
    state.settings.customRoles=state.settings.customRoles||[];
    if(state.settings.customRoles.some(x=>x.name.toLowerCase()===name.toLowerCase()))return alert('اسم التصنيف موجود من قبل');
    const permissions=Object.fromEntries([...document.querySelectorAll('input[data-act="customRolePerm"]')].map(x=>[x.dataset.key,x.checked]));
    state.settings.customRoles.push({id:uid(),name,baseRole,permissions}); save(); render(); return alert('تم حفظ التصنيف وصلاحياته.');
  }
  if (a === 'deleteCustomRole' && user?.role === 'admin') {
    const id=b.dataset.id;
    if(Object.values(state.settings.customRoleAccounts||{}).includes(id))return alert('لا يمكن حذف تصنيف مرتبط بحساب.');
    if(confirm('حذف هذا التصنيف؟')){state.settings.customRoles=(state.settings.customRoles||[]).filter(x=>x.id!==id);save();render();}
    return;
  }
  if (a === 'addAcc' && supabaseClient && !demoMode && user?.role === 'admin') { if(!cloudReady)return alert('قاعدة Supabase غير جاهزة. سجّل الدخول مجددًا قبل الإضافة.'); return createRealAccount(b.dataset.role || v('ar')); }
  if (a === 'clsAll' || a === 'clsNone') {
    const t = id === 'me' ? (user.role === 'screen' && can(user.role, 'switchClass') ? user : null) : (user.role === 'admin' ? acc(id) : null);
    if (!t || t.role !== 'screen') return;
    t.classes = a === 'clsAll' ? [...state.classes] : []; t.cls = t.classes[0] || ''; save(); render(); return;
  }
  const admin = user.role === 'admin';
  if (a === 'delayNotice') {
    if (user.role !== 'parent' || !state.settings.delayNoticesEnabled || !can(user.role, 'notifyDelay')) return;
    if (supabaseClient && !demoMode) return submitParentDelayNotice(id, b.dataset.min, user);
    const s = stu(id); if (s.parent !== user.id) return;
    if (state.delayNotices.some(n => n.sid === id && n.parent === user.id && !n.done)) return alert('يوجد إشعار تأخير مفتوح لهذا الطالب بالفعل');
    state.delayNotices.push({ id: uid(), sid: id, parent: user.id, min: Math.max(0, +b.dataset.min || 0), t: Date.now(), done: false });
    state.messages.push({ id: uid(), parent: user.id, title: 'تم إرسال إشعار التأخير', text: `تم إبلاغ المدرسة بأن استلام ${s.name} سيتأخر${+b.dataset.min ? ` ${+b.dataset.min} دقيقة` : ' لظرف طارئ'}.`, t: Date.now(), kind: 'ack' });
  } else if (a === 'quickReply') {
    if (!can(user.role, 'quickReply') || !state.settings.quickMessages) return;
    const s = stu(b.dataset.sid); if (s.parent !== id) return;
    state.messages.push({ id: uid(), parent: id, sid: b.dataset.sid, title: 'رسالة من المدرسة', text: QUICK_REPLIES[+b.dataset.reply] || QUICK_REPLIES[0], t: Date.now(), kind: 'quick' });
  } else if (a === 'resolveDelay') {
    if (!admin && !can(user.role, 'resolveDelay')) return;
    const n = state.delayNotices.find(x => x.id === id); if (n) n.done = true;
  } else if (a === 'broadcastSend') {
    if (!admin || !state.settings.broadcastEnabled) return;
    const title = v('commTitle'), text = v('commText'), audience = ($('#commAudience') || {}).value || 'all';
    if (!title || !text) return alert('اكتب عنوان الرسالة ونصها');
    let recipients = state.accounts.filter(x => x.role === 'parent');
    if (audience.startsWith('class:')) { const cls = audience.slice(6), ids = new Set(state.students.filter(s => s.cls === cls && s.parent).map(s => s.parent)); recipients = recipients.filter(p => ids.has(p.id)); }
    if (!recipients.length) return alert('لا يوجد أولياء أمور مرتبطون بهذا الاختيار');
    const at = Date.now(); recipients.forEach(p => state.messages.push({ id: uid(), parent: p.id, title, text, t: at, kind: 'broadcast' }));
    alert(`تم نشر الرسالة داخل الموقع إلى ${recipients.length} حساب ولي أمر`);
  } else if (a === 'reminderSend') {
    if (!admin) return;
    const text = `تذكير: موعد انصراف الطلاب بعد ${+state.settings.reminderLeadMin || 10} دقائق. يرجى الضغط على زر (أنا قادم) عند الوصول للبوابة.`;
    const recipients = state.accounts.filter(x => x.role === 'parent'); const at = Date.now();
    recipients.forEach(p => state.messages.push({ id: uid(), parent: p.id, title: 'تذكير بموعد الخروج', text, t: at, kind: 'reminder' }));
    alert(`تم نشر التذكير داخل الموقع إلى ${recipients.length} حساب ولي أمر`);
  } else if (a === 'dlRosterTemplate') {
    if (!admin) return;
    const headers = ['اسم الطالب','هوية الطالب','الفصل','اسم ولي الأمر','هوية ولي الأمر','جوال ولي الأمر'];
    XL.save('almajd-student-parent-import-template', [{ name:'قائمة الاستيراد', freeze:true, widths:[26,20,18,26,20,20], rows:[headers, ['','','','','','']] }]); return;
  } else if (a === 'confirmRosterImport') { if (!admin) return; commitRosterImport(); return; }
  else if (a === 'cancelRosterImport') { if (!admin) return; rosterImportDraft = null; render(); return; }
  if (a === 'cancelParentRequest') {
    if (user.role !== 'parent' || !can('parent', 'cancelRequest')) return;
    const r = state.requests.find(x => x.id === id);
    if (!r || r.status !== 'sent' || stu(r.sid).parent !== user.id) return alert('يمكن إلغاء طلبك فقط قبل بدء إرسال الطالب.');
    if (!confirm('إلغاء طلب أنا قادم؟')) return;
    state.requests = state.requests.filter(x => x.id !== id);
  } else if (a === 'removeCall') {
    if (!can(user.role, 'removeCall')) return;
    const r = state.requests.find(x => x.id === id);
    if (!r || !isActive(r)) return alert('لا يمكن حذف طلب غير نشط.');
    if (!confirm('حذف طلب الاستدعاء من السبورة؟ لن يُحذف سجل الطالب.')) return;
    state.requests = state.requests.filter(x => x.id !== id);
  } else if (a === 'request') {
    if (user.role !== 'parent' || !can('parent', 'request')) return;
    const k = stu(id); if (k.parent !== user.id) return;
    if (!state.requests.some(r => r.sid === id && isActive(r))) state.requests.push({ id: uid(), sid: id, status: 'sent', t: Date.now() });
  } else if (a === 'addChild') {
    if (user.role !== 'parent' || !can('parent', 'addChild')) return;
    const d = norm(v('ci'));
    if (!validId(d)) return alert('رقم هوية الطالب يجب أن يكون 10 أرقام ويبدأ بـ 1 أو 2');
    if (state.pending.some(x => x.idNo === d && x.status === 'pending')) return alert('يوجد طلب ربط بانتظار موافقة الإدارة');
    const matched = state.students.find(x => x.idNo === d);
    if (matched && matched.parent && matched.parent !== user.id) return alert('الطالب مرتبط بولي أمر آخر. تواصل مع الإدارة لإتمام الربط.');
    if (matched && matched.parent === user.id) return alert('هذا الطالب مرتبط بحسابك بالفعل.');
    if (!matched && dupId(d, '', true)) return alert('رقم الهوية مسجل بصورة غير مكتملة. تواصل مع الإدارة.');
    if (!matched && (!v('cn') || !v('cc'))) return alert('للطالب الجديد، اكتب الاسم واختر الفصل');
    state.pending.push({ id: uid(), name: matched ? matched.name : v('cn'), idNo: d, cls: matched ? matched.cls : v('cc'), parent: user.id, linkSid: matched ? matched.id : '', status: 'pending', t: Date.now() });
  } else if (a === 'delPend') {
    state.pending = state.pending.filter(x => x.id !== id || (x.parent !== user.id && !admin));
  } else if (a === 'send') { if (can(user.role, 'send')) setStatus(id, 'onway'); }
  else if (a === 'deliver') { if (can(user.role, 'deliver')) setStatus(id, 'delivered'); }
  else if (a === 'reject') { if (can(user.role, 'reject')) setStatus(id, 'rejected'); }
  else if (!admin) return;
  else if (a === 'demo') {
    const free = state.students.filter(s => !state.requests.some(r => r.sid === s.id && isActive(r)));
    if (!free.length) return alert('كل الطلاب لديهم طلبات حالية');
    state.requests.push({ id: uid(), sid: free[Math.random() * free.length | 0].id, status: 'sent', t: Date.now() });
  } else if (a === 'okPend') {
    const x = state.pending.find(p => p.id === id); if (!x) return;
    const existing = x.linkSid && state.students.find(s => s.id === x.linkSid);
    if (existing) { if (existing.parent && existing.parent !== x.parent) return alert('الطالب ارتبط بحساب آخر. راجع الطلب يدوياً.'); existing.parent = x.parent; }
    else { if (x.idNo && dupId(x.idNo, '', true)) return alert('رقم هوية هذا الطالب مسجل من قبل'); state.students.push({ id: uid(), name: x.name, idNo: x.idNo || '', cls: x.cls, parent: x.parent, photo: '' }); }
    state.pending = state.pending.filter(p => p.id !== id);
  } else if (a === 'noPend') {
    const x = state.pending.find(p => p.id === id); if (x) x.status = 'rejected';
  } else if (a === 'addStu') {
    if (!v('sn') || !v('sc')) return alert('اكتب اسم الطالب واختر الفصل');
    const d = norm(v('si'));
    if (!validId(d)) return alert('رقم هوية الطالب يجب أن يكون 10 أرقام ويبدأ بـ 1 أو 2');
    if (dupId(d, '', true)) return alert('رقم الهوية مسجل من قبل');
    const parentQuery=v('sp'), selectedParent=findParentBySearch(parentQuery);
    if(parentQuery&&!selectedParent)return alert('اختر ولي الأمر من القائمة أو اكتب اسماً أو هوية تطابق حساباً واحداً.');
    state.students.push({ id: uid(), name: v('sn'), idNo: d, cls: v('sc'), parent: selectedParent?.id||'' });
  } else if (a === 'delStu') {
    state.students = state.students.filter(s => s.id !== id); state.requests = state.requests.filter(r => r.sid !== id);
  } else if (a === 'addAcc') {
    const role = b.dataset.role || v('ar');
    if (!v('an')) return alert('اكتب الاسم');
    if (['screen','counselor','deputy'].includes(role) && !v('ac')) return alert('اختر الفصل لهذا الحساب');
    let idNo = '';
    if (role === 'parent') {
      idNo = norm(v('ai'));
      if (!validId(idNo)) return alert('رقم هوية ولي الأمر يجب أن يكون 10 أرقام ويبدأ بـ 1 أو 2');
      if (dupId(idNo, '', false)) return alert('رقم الهوية مسجل من قبل');
    }
    const generated = ['parent','teacher','screen','counselor','deputy'].includes(role) ? uniqueCredentials(role, v('ap'), idNo) : null;
    const u = generated ? generated.user : v('au'), pw = generated ? generated.pass : v('aw');
    if (!u || !pw) return alert('اكتب اسم المستخدم والرمز السري');
    if (state.accounts.some(x => x.user.toLowerCase() === u.toLowerCase())) return alert('اسم المستخدم مستخدم من قبل');
    state.accounts.push({ id: uid(), user: u, pass: pw, role, name: v('an'), phone: v('ap'), idNo, cls: ['teacher','screen','counselor','deputy'].includes(role) ? v('ac') : '', classes: role === 'screen' ? [v('ac')] : undefined, band: role === 'teacher' ? v('aband') : '' });
  } else if (a === 'editPhone') {
    const x = acc(id); if (!x) return; const n = prompt('رقم الجوال', x.phone || ''); if (n === null) return;
    if (supabaseClient && !demoMode) return cloudAccountCall('update', { id, phone: n.trim() });
    x.phone = n.trim();
  } else if (a === 'editAcc') {
    const x = acc(id); if (!x) return;
    if (supabaseClient && !demoMode) {
      const u = prompt('اسم المستخدم', x.user); if (u === null) return;
      if (!u.trim() || state.accounts.some(y => y.id !== id && y.user.toLowerCase() === u.trim().toLowerCase())) return alert('اسم المستخدم فارغ أو مستخدم من قبل');
      const name = prompt('اسم الحساب', x.name); if (name === null || !name.trim()) return;
      const p = prompt('كلمة مرور جديدة (اتركها فارغة للإبقاء على الحالية)', '');
      if (p === null) return;
      if (p && p.length < 10) return alert('كلمة المرور يجب ألا تقل عن 10 خانات');
      return cloudAccountCall('update', { id, username: u.trim(), display_name: name.trim(), ...(p ? { password: p } : {}) });
    }
    const u = prompt('اسم المستخدم', x.user); if (u === null) return;
    if (!u.trim() || state.accounts.some(y => y.id !== id && y.user.toLowerCase() === u.trim().toLowerCase())) return alert('اسم المستخدم فارغ أو مستخدم من قبل');
    const p = prompt('الرمز السري', x.pass); if (p === null || !p.trim()) return alert('اكتب كلمة المرور');
    x.user = u.trim(); x.pass = p.trim();
  } else if (a === 'delAcc') {
    const x = acc(id); if (!x || x.role === 'admin') return;
    if (x.role === 'parent' && state.students.some(s => s.parent === id)) return alert('انقل أبناء ولي الأمر أو احذفهم أولاً');
    if (!confirm('حذف الحساب "' + x.name + '"؟')) return;
    if (supabaseClient && !demoMode) return cloudAccountCall('delete', { id });
    state.accounts = state.accounts.filter(y => y.id !== id);
  } else if (a === 'addCls') {
    const n = v('cname'); if (!n) return alert('اكتب اسم الفصل');
    if (!state.classes.includes(n)) { if(supabaseClient&&!demoMode)return createCloudClassWithScreen(n); state.classes.push(n); const c=uniqueCredentials('screen','',''); state.accounts.push({id:uid(),user:c.user,pass:c.pass,role:'screen',name:'شاشة '+n,cls:n,classes:[n]}); alert('أُنشئ حساب شاشة الفصل تلقائياً:\n'+c.user+'\n'+c.pass); }
  } else if (a === 'delCls') {
    const c = state.classes[+id];
    if (state.students.some(s => s.cls === c) || state.accounts.some(x => x.cls === c)) return alert('انقل طلاب وحسابات هذا الفصل أولاً');
    state.classes.splice(+id, 1);
  } else if (a === 'editId') {
    const isStu = !acc(id), x = acc(id) || state.students.find(q => q.id === id); if (!x) return;
    const n = prompt('رقم الهوية (10 أرقام)', x.idNo || ''); if (n === null) return;
    const d = norm(n);
    if (!validId(d)) return alert('رقم الهوية يجب أن يكون 10 أرقام ويبدأ بـ 1 أو 2');
    if (dupId(d, id, isStu)) return alert('رقم الهوية مسجل من قبل');
    if (supabaseClient && !demoMode && acc(id)) return cloudAccountCall('update', { id, id_no: d });
    x.idNo = d;
  } else if (a === 'delPhoto') {
    state.photos = state.photos.filter(q => q.id !== id);
  } else if (a === 'resetPhotos') {
    if (!confirm('إرجاع الصور الأصلية وحذف الصور التي أضفتها؟')) return;
    state.photos = makeDefault().photos;
  } else if (a === 'saveSlide') {
    const n = parseInt(v('ss'), 10); if (!(n >= 3 && n <= 30)) return alert('اكتب رقماً من 3 إلى 30');
    state.settings.slideSec = n; startSlides();
  } else if (a === 'saveDelay') {
    const w = parseInt(v('wn'), 10), n = parseInt(v('dl'), 10);
    if (!(w >= 1 && n <= 60 && w < n)) return alert('حد الأخضر لازم يكون أقل من حد الأحمر (من 1 إلى 60 دقيقة)');
    state.settings.warnMin = w; state.settings.delayMin = n;
  } else if (a === 'dl') {
    download('almajd-' + dStr(Date.now()), sheetsOf(state.requests, 'تقرير اليوم ' + dStr(Date.now())));
    return;
  } else if (a === 'close') {
    if (!confirm('تقفيل اليوم؟ سيتم حفظ الطلبات في السجل وبدء يوم جديد.')) return;
    const now = Date.now();
    const reqs = state.requests.map(r => ({ ...r, ...(isActive(r) ? { status: 'unfinished', tEnd: now } : {}), n: stu(r.sid).name, c: stu(r.sid).cls, p: par(stu(r.sid).parent).name, pi: maskX(par(stu(r.sid).parent).idNo) }));
    const day = { id: uid(), date: dStr(now), closedAt: now, reqs };
    state.history.push(day); state.requests = []; save(); render();
    return download('almajd-' + day.date + '-closed', sheetsOf(reqs, 'تقفيل ' + day.date));
  } else if (a === 'dlDay') {
    const h = state.history.find(x => x.id === id); if (h) download('almajd-' + h.date, sheetsOf(h.reqs, 'يوم ' + h.date));
    return;
  } else if (a === 'reset') {
    if (!confirm('سيتم حذف كل التغييرات وإعادة البيانات التجريبية. متأكد؟')) return;
    state = makeDefault(); sessionStorage.removeItem('s'); save(); return render(true);
  } else return;
  save(); render();
  if (a === 'addAcc' && ['parent','teacher','screen','counselor','deputy'].includes(b.dataset.role || v('ar'))) {
    const created = state.accounts[state.accounts.length - 1];
    showCredentialDialog('بيانات الدخول المؤقتة — '+created.name,'اسم المستخدم: '+created.user+'\nكلمة المرور المؤقتة: '+created.pass);
  }
  if (a === 'deliver') confetti();
});
document.addEventListener('change', e => {
  const c = e.target, a = c.dataset && c.dataset.act, u = me();
  if (a === 'teacherFile') { const f=c.files?.[0]; c.value=''; if(u?.role==='admin'&&f)loadTeacherFile(f); return; }
  if (a === 'rosterFile') {
    const file = c.files && c.files[0]; c.value = '';
    if (u && u.role === 'admin' && file) loadRosterFile(file);
    return;
  }
  if (a === 'sndFile') {
    if (u && u.role === 'admin' && c.files.length) addSound(c.files[0]);
    c.value = ''; return;
  }
  if (a === 'photoFile') {
    if (u && u.role === 'admin' && c.files.length) addPhotos(c.files).then(() => { c.value = ''; });
    return;
  }
  if (a === 'studentPhoto') {
    const student = state.students.find(s => s.id === c.dataset.id);
    if (!student || !u || (u.role !== 'admin' && !(u.role === 'parent' && student.parent === u.id)) || !c.files.length) { c.value = ''; return; }
    shrink(c.files[0]).then(data => { const old = student.photo; student.photo = data; if (!save()) { student.photo = old; alert('تعذر حفظ الصورة. اختر صورة أصغر ثم حاول مجدداً.'); } render(); }).catch(() => alert('تعذرت قراءة الصورة. جرّب صورة أخرى.'));
    return;
  }
  if (a === 'myClasses') {
    if (u && u.role === 'screen' && can(u.role, 'switchClass')) { u.classes = [...c.closest('.clsbox').querySelectorAll('input:checked')].map(i => i.value); u.cls = u.classes[0] || ''; save(); render(); }
    return;
  }
  if (a === 'myCls') {
    if (u && (u.role === 'teacher' || u.role === 'screen') && can(u.role, 'switchClass')) { u.cls = c.value; if (u.role === 'screen') u.classes = c.value ? [c.value] : []; save(); render(); }
    return;
  }
  if (!a || !u || u.role !== 'admin') return;
  if (a === 'alertSetting') { state.settings[c.dataset.key] = c.checked; save(); render(); return; }
  if (a === 'commSetting') { const k = c.dataset.key; state.settings[k] = ['quickMessages','broadcastEnabled','delayNoticesEnabled','reminderEnabled'].includes(k) ? c.checked : c.value; save(); render(); return; }
  if (a === 'sndSet') {
    const k = c.dataset.key; let val = c.value;
    if (['volume', 'voiceRate', 'voicePitch', 'voiceRepeat'].includes(k)) val = parseFloat(val);
    if (['tplNew', 'tplOnway', 'tplParent'].includes(k)) val = String(val).trim() || makeDefault().settings[k];
    state.settings[k] = val; save();
    if (k === 'tplNew' || k === 'tplOnway' || k === 'tplParent') render();
    return;
  }
  if (a === 'screenClasses') { const x = acc(c.dataset.id); if (x && x.role === 'screen') { x.classes = [...c.closest('.clsbox').querySelectorAll('input:checked')].map(i => i.value); x.cls = x.classes[0] || ''; if (supabaseClient && !demoMode) { cloudAccountCall('update', { id:x.id, class_name:x.cls, class_names:x.classes }); return; } save(); render(); } return; }
  if (a === 'perm') (state.perms[c.dataset.role] = state.perms[c.dataset.role] || {})[c.dataset.key] = c.checked;
  else if (a === 'reclass') { const s = state.students.find(x => x.id === c.dataset.id); if (s) s.cls = c.value; }
  else if (a === 'relinkSearch') { const s=state.students.find(x=>x.id===c.dataset.id); if(!s)return; const q=c.value.trim(), parent=findParentBySearch(q); if(q&&!parent){alert('اختر ولي الأمر من القائمة أو اكتب اسماً أو هوية تطابق حساباً واحداً.');return;} s.parent=parent?.id||''; }
  else if (a === 'relink') { const s = state.students.find(x => x.id === c.dataset.id); if (s) s.parent = c.value; }
  else if (a === 'accCls') { const x = acc(c.dataset.id); if (x) { x.cls = c.value; if (supabaseClient && !demoMode) { cloudAccountCall('update', { id:x.id, class_name:x.cls, class_names:x.cls ? [x.cls] : [] }); return; } } }
  else return;
  save(); render();
});
render(true);
startSupabase();
setTimeout(prayerScheduleTick,2500);
setInterval(prayerScheduleTick,30000);
startSlides();

