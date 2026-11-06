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
