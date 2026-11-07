const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#navigation');
function closeMenu() {
  menuButton?.setAttribute('aria-expanded', 'false');
  navigation?.classList.remove('open');
}
menuButton?.addEventListener('click', () => {
  const open = menuButton.getAttribute('aria-expanded') !== 'true';
  menuButton.setAttribute('aria-expanded', String(open));
  navigation.classList.toggle('open', open);
});
navigation?.addEventListener('click', event => { if (event.target.closest('a')) closeMenu(); });
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menuButton?.getAttribute('aria-expanded') === 'true') {
    closeMenu();
    menuButton.focus();
  }
});
document.addEventListener('click', event => {
  if (menuButton?.getAttribute('aria-expanded') === 'true' && !event.target.closest('.header')) closeMenu();
});
const desktopMenuQuery = window.matchMedia('(min-width: 761px)');
if (desktopMenuQuery.addEventListener) desktopMenuQuery.addEventListener('change', closeMenu);
else desktopMenuQuery.addListener(closeMenu);
document.querySelectorAll('.service-cta').forEach(link => link.addEventListener('click', () => {
  document.querySelector('#service-select').value = link.dataset.service;
  const options = document.querySelector('#inquiry-options');
  if (options) options.open = true;
}));
const inquiryForm = document.querySelector('#inquiry-form');
const sendButton = document.querySelector('#send-inquiry');
const submissionStatus = document.querySelector('#submission-status');
let directDelivery = true;
let sending = false;
let lastFingerprint = '';
let lastRequestId = '';
function updateQualificationFields() {
  const fields = document.querySelector('#qualification-fields');
  if (!fields) return;
  const show = document.querySelector('select[name="priority"]').value === 'Review vendor qualifications';
  fields.hidden = !show;
  fields.disabled = !show;
}
function emailAlternative(data) {
  const priority = data.get('priority');
  const subjects = { 'Evaluate one location': 'One-location evaluation', 'Review vendor qualifications': 'Qualification materials request', 'Discuss relevant experience privately': 'Private experience discussion', 'Discuss security & confidentiality': 'Security and NDA discussion', 'Plan a branch rollout': 'Branch rollout review' };
  const title = subjects[priority] || 'Financial services location review';
  const body = `Hello 3D Technology Services,\n\nI would like to discuss: ${priority}.\n\nName: ${data.get('name')}\nOrganization: ${data.get('institution')}\nEmail: ${data.get('email')}\nPhone: ${data.get('phone') || 'Not provided'}\nOrganization type: ${data.get('industry')}\nArea of interest: ${data.get('service')}\nLocation range: ${data.get('footprint')}\nGeneral regions: ${data.get('regions') || 'Not specified'}\nTarget timing: ${data.get('timing') || 'Not specified'}\nRequested materials: ${data.getAll('documents').join('; ') || 'Not specified'}\n\n${data.get('message')}\n\nThank you,\n${data.get('name')}`;
  document.querySelector('#brief-text').textContent = body;
  document.querySelector('#email-draft').href = `mailto:agoodson@3dtsi.com?subject=${encodeURIComponent(title + ' — ' + data.get('institution'))}&body=${encodeURIComponent(body)}`;
  document.querySelector('#email-preview').hidden = false;
  document.querySelector('#copy-status').textContent = '';
}
if (inquiryForm) {
  sendButton.disabled = true;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);
  fetch('/api/contact', { headers: { Accept: 'application/json' }, signal: controller.signal })
    .then(response => response.ok ? response.json() : Promise.reject(new Error('unavailable')))
    .then(state => { directDelivery = state.available === true; })
    .catch(() => { directDelivery = false; })
    .finally(() => {
      clearTimeout(timer);
      sendButton.disabled = false;
      if (!directDelivery) {
        sendButton.textContent = 'Prepare email introduction ↗';
        document.querySelector('#delivery-note').textContent = 'Direct delivery is temporarily unavailable. Prepare an email introduction, or call (916) 859-9111.';
      }
    });
  inquiryForm.addEventListener('change', updateQualificationFields);
  inquiryForm.addEventListener('input', () => {
    if (!sending) sendButton.disabled = false;
    if (!document.querySelector('#contact-result').hidden) {
      document.querySelector('#contact-result').hidden = true;
      sendButton.textContent = directDelivery ? 'Send your request ↗' : 'Prepare email introduction ↗';
    }
  });
  inquiryForm.addEventListener('submit', async event => {
    event.preventDefault();
    if (sending) return;
    const data = new FormData(inquiryForm);
    document.querySelector('#email-preview').hidden = true;
    document.querySelector('#contact-result').hidden = true;
    submissionStatus.textContent = '';
    if (!directDelivery) {
      emailAlternative(data);
      document.querySelector('#email-preview').scrollIntoView({ block: 'start', behavior: 'auto' });
      return;
    }
    const payload = Object.fromEntries(data);
    payload.documents = data.getAll('documents');
    delete payload.requestId;
    const fingerprint = JSON.stringify(payload);
    if (fingerprint !== lastFingerprint) {
      lastFingerprint = fingerprint;
      lastRequestId = crypto.randomUUID();
    }
    payload.requestId = lastRequestId;
    sending = true;
    sendButton.disabled = true;
    sendButton.textContent = 'Sending your request…';
    submissionStatus.textContent = 'Please keep this page open while we send your request.';
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 18000);
    try {
      const response = await fetch('/api/contact', { method: 'POST', signal: controller.signal, headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(payload) });
      const result = await response.json();
      if (!response.ok || result.success !== true) throw new Error(result.error || 'We could not confirm delivery. Please retry or use the email option below.');
      submissionStatus.textContent = '';
      const panel = document.querySelector('#contact-result');
      document.querySelector('#request-reference').textContent = `Your reference: ${result.reference}`;
      panel.hidden = false;
      panel.focus({ preventScroll: true });
      panel.scrollIntoView({ block: 'start', behavior: 'auto' });
      sendButton.textContent = 'Request sent';
    } catch (error) {
      submissionStatus.textContent = error.name === 'AbortError' ? 'Delivery could not be confirmed. Your details are still here. Retry, call, or use the email option below.' : error.message;
      emailAlternative(data);
      sendButton.disabled = false;
      sendButton.textContent = 'Retry sending your request ↗';
    } finally {
      clearTimeout(timer);
      sending = false;
    }
  });
}

document.querySelector('.copy-brief')?.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(document.querySelector('#brief-text').textContent);
    document.querySelector('#copy-status').textContent = 'Introduction copied. Paste it into an email to agoodson@3dtsi.com.';
  } catch {
    document.querySelector('#copy-status').textContent = 'Select and copy the introduction above, then paste it into your email.';
  }
});
const year = document.querySelector('#year');
if (year) year.textContent = new Date().getFullYear();
document.querySelector('[data-print]')?.addEventListener('click', () => window.print());
// Retire any service worker left by the previous site on this origin.
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.getRegistrations().then(registrations => registrations.forEach(registration => registration.unregister()));
}

// Preselect the visitor's requested conversation without sending or storing any information.
const inquiryType = new URLSearchParams(window.location.search).get('inquiry');
const prioritySelect = document.querySelector('select[name="priority"]');
if (prioritySelect && inquiryType === 'experience') prioritySelect.value = 'Discuss relevant experience privately';
if (prioritySelect && inquiryType === 'qualifications') prioritySelect.value = 'Review vendor qualifications';
if (prioritySelect && inquiryType === 'confidentiality') prioritySelect.value = 'Discuss security & confidentiality';
if (prioritySelect && inquiryType === 'pilot') prioritySelect.value = 'Evaluate one location';
if (prioritySelect && inquiryType === 'service') {
  prioritySelect.value = 'Improve ongoing support';
  document.querySelector('#service-select').value = 'Service & support';
}
if (prioritySelect && inquiryType === 'rollout') {
  prioritySelect.value = 'Plan a branch rollout';
  document.querySelector('#service-select').value = 'National deployment';
}

// Use only recognized industry choices when a visitor follows an industry-specific link.
const sectorChoices = {
  insurance: 'Insurance organization', mortgage: 'Mortgage lender / servicer',
  wealth: 'Wealth management / brokerage', lending: 'Consumer finance / lending',
  payments: 'Payments organization', trust: 'Trust / investment management'
};
const sectorKey = new URLSearchParams(window.location.search).get('sector');
const industrySelect = document.querySelector('#industry-select');
if (industrySelect && Object.prototype.hasOwnProperty.call(sectorChoices, sectorKey)) {
  industrySelect.value = sectorChoices[sectorKey];
  document.querySelector('#service-select').value = 'Financial services location program';
}

updateQualificationFields();
const inquiryContext = document.querySelector('#inquiry-context');
if (inquiryContext && prioritySelect && ['experience', 'qualifications', 'confidentiality', 'pilot', 'rollout', 'service'].includes(inquiryType)) {
  inquiryContext.textContent = `Your request: ${prioritySelect.value}`;
  inquiryContext.hidden = false;
}
if (inquiryType === 'qualifications') {
  const options = document.querySelector('#inquiry-options');
  if (options) options.open = true;
}
prioritySelect?.addEventListener('change', () => {
  if (inquiryContext) {
    inquiryContext.textContent = `Your request: ${prioritySelect.value}`;
    inquiryContext.hidden = false;
  }
});

// A fictional branch model explains services; it contains no customer telemetry or layout.
const branchExperience = document.querySelector('#connected-branch');
if (branchExperience) {
  const systems = {
    computers: { index: '01 / COMPUTERS', title: 'Ready for the people who work here.', copy: 'Computer and workstation installation connects the equipment on the desk with the infrastructure behind it. Plan the placement, connections, and deployment requirements around your branch.', items: ['Equipment placement and connection requirements', 'Site readiness and approved work windows', 'Agreed checks and handover records'], action: 'Discuss computer deployment', service: 'Technology infrastructure' },
    voice: { index: '02 / VOIP', title: 'Every conversation starts with a connection.', copy: 'Bring VoIP phones, voice and data connections, and business communications into the same location plan. Coordinate the installation and cutover around the people who use them.', items: ['Phone placement and connectivity requirements', 'Approved cutover windows and dependencies', 'Agreed call checks and service transition'], action: 'Discuss communications & VoIP', service: 'Communications & VoIP' },
    access: { index: '03 / ACCESS CONTROL', title: 'Access belongs in the plan from day one.', copy: 'Door access is part of the wider branch environment. Coordinate installation requirements with your authorized contacts, operating restrictions, and approved handling of sensitive information.', items: ['Door and system requirements within scope', 'Authorized contacts and site access', 'Agreed system checks and handover'], action: 'Discuss access control', service: 'Physical security' },
    video: { index: '04 / SURVEILLANCE', title: 'A clearer view of what matters.', copy: 'Video surveillance installation starts with the requirements of the location. Bring equipment, connectivity, operational priorities, and acceptance checks together in an agreed scope.', items: ['Site-specific coverage requirements', 'Equipment and infrastructure coordination', 'Agreed verification and completion records'], action: 'Discuss video surveillance', service: 'Physical security' },
    network: { index: '05 / INFRASTRUCTURE', title: 'The connections behind every connection.', copy: 'Structured copper and fiber cabling and organized network infrastructure form the physical foundation for branch technology. Plan the pathways, equipment spaces, and records alongside the systems they support.', items: ['Cabling, pathways, and equipment spaces', 'Labeling and applicable test requirements', 'As-built and completion documentation'], action: 'Discuss your infrastructure', service: 'Technology infrastructure' }
  };
  let activeSystem = 'computers';
  function selectSystem(key) {
    const item = systems[key];
    if (!item) return;
    activeSystem = key;
    branchExperience.dataset.activeSystem = key;
    branchExperience.querySelectorAll('[data-branch-system]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.branchSystem === key)));
    branchExperience.querySelectorAll('[data-device]').forEach(device => device.classList.toggle('active', key === 'network' || device.dataset.device === key));
    branchExperience.querySelectorAll('[data-circuit]').forEach(circuit => circuit.classList.toggle('active', circuit.dataset.circuit === key));
    document.querySelector('#branch-detail-index').textContent = item.index;
    document.querySelector('#branch-detail-title').textContent = item.title;
    document.querySelector('#branch-detail-copy').textContent = item.copy;
    document.querySelector('#branch-detail-list').replaceChildren(...item.items.map(text => { const li = document.createElement('li'); li.textContent = text; return li; }));
    const action = document.querySelector('#branch-detail-cta');
    action.replaceChildren(document.createTextNode(item.action + ' '));
    const arrow = document.createElement('span'); arrow.setAttribute('aria-hidden', 'true'); arrow.textContent = '↗'; action.append(arrow);
  }
  branchExperience.querySelectorAll('[data-branch-system]').forEach(button => button.addEventListener('click', () => selectSystem(button.dataset.branchSystem)));
  document.querySelector('#branch-detail-cta').addEventListener('click', () => {
    document.querySelector('#service-select').value = systems[activeSystem].service;
    document.querySelector('#inquiry-options').open = true;
    const context = document.querySelector('#inquiry-context');
    context.textContent = `Area of interest: ${systems[activeSystem].index.replace(/^\d+ \/ /, '')}`;
    context.hidden = false;
  });
  const motionButton = document.querySelector('#branch-motion');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  function setMotionPaused(paused) {
    branchExperience.classList.toggle('motion-paused', paused);
    motionButton.setAttribute('aria-pressed', String(paused));
    motionButton.textContent = paused ? 'Play motion ▷' : 'Pause motion Ⅱ';
  }
  motionButton.addEventListener('click', () => setMotionPaused(!branchExperience.classList.contains('motion-paused')));
  reducedMotion.addEventListener?.('change', event => setMotionPaused(event.matches));
  setMotionPaused(reducedMotion.matches);
  selectSystem(activeSystem);
}

// Transfer a visitor's browser-local planning brief only when they choose to discuss it.
if (inquiryForm && new URLSearchParams(location.search).get('plan') === '1') {
  try {
    const raw = sessionStorage.getItem('3d-program-brief-v1');
    if (raw) {
      const plan = JSON.parse(raw);
      const age = Date.now() - plan.created;
      const message = inquiryForm.querySelector('[name="message"]');
      if (typeof plan.text === 'string' && plan.text.startsWith('3D PROGRAM PLANNING BRIEF\n') && plan.text.length <= 2800 && Number.isFinite(age) && age >= 0 && age <= 86400000 && !message.value) {
        message.value = plan.text;
        for (const [name, value] of [['service', plan.service], ['footprint', plan.footprint], ['priority', plan.priority]]) {
          const select = inquiryForm.querySelector('[name="' + name + '"]');
          if ([...select.options].some(option => option.value === value)) select.value = value;
        }
        if (typeof plan.timing === 'string') inquiryForm.querySelector('[name="timing"]').value = plan.timing.slice(0,120);
        document.querySelector('#inquiry-options').open = true;
        const context = document.querySelector('#inquiry-context');
        context.textContent = 'Your planning brief is included below. Add your contact details and review it before sending.';
        context.hidden = false;
      }
      sessionStorage.removeItem('3d-program-brief-v1');
    }
  } catch { /* Normal inquiries remain available when browser storage is unavailable. */ }
}
