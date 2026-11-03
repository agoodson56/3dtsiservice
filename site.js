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
}));
document.querySelector('#inquiry-form')?.addEventListener('submit', event => {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  const privateExperience = data.get('priority') === 'Discuss relevant experience privately';
  const qualificationReview = data.get('priority') === 'Review vendor qualifications';
  const branchRollout = data.get('priority') === 'Plan a branch rollout';
  const confidentialityReview = data.get('priority') === 'Discuss security & confidentiality';
  const requestTitle = confidentialityReview ? 'Security and confidentiality discussion' : branchRollout ? 'Branch rollout review' : privateExperience ? 'Private experience discussion' : qualificationReview ? 'Vendor qualification discussion' : 'Financial services location review';
  const opening = confidentialityReview ? 'I would like a private discussion about security, confidentiality, and NDA requirements for our organization.' : branchRollout ? 'I would like to plan a branch rollout with your team.' : privateExperience ? 'I would like a private conversation about experience relevant to our institution.' : qualificationReview ? 'I would like to review vendor qualification requirements for our institution.' : 'I would like to discuss the technology, communications, security, or service needs across our locations.';
  const body = `Hello 3D Technology Services,\n\n${opening}\n\nName: ${data.get('name')}\nInstitution / organization: ${data.get('institution')}\nOrganization type: ${data.get('industry') || 'Not specified'}\nLocation range: ${data.get('footprint')}\nFirst priority: ${data.get('priority')}\nArea of interest: ${data.get('service')}\n\n${data.get('message')}\n\nThank you,\n${data.get('name')}`;
  document.querySelector('#brief-text').textContent = body;
  document.querySelector('#email-draft').href = `mailto:info@3dtsi.com?subject=${encodeURIComponent(requestTitle + ' — ' + data.get('institution'))}&body=${encodeURIComponent(body)}`;
  document.querySelector('#email-preview').hidden = false;
  document.querySelector('#copy-status').textContent = '';
  const preview = document.querySelector('#email-preview');
  preview.setAttribute('tabindex', '-1');
  preview.focus({ preventScroll: true });
  preview.scrollIntoView({ behavior: 'auto', block: 'start' });
});
document.querySelector('.copy-brief')?.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(document.querySelector('#brief-text').textContent);
    document.querySelector('#copy-status').textContent = 'Introduction copied. Paste it into an email to info@3dtsi.com.';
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
