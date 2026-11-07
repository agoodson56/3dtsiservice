import { buildProgram } from './program-planner-model.mjs';
const form = document.querySelector('#program-planner');
const result = document.querySelector('#program-result');
const status = document.querySelector('#planner-status');
const error = document.querySelector('#planner-error');
let currentPlan = null;
function renderList(id, items) {
  const list = document.querySelector(id);
  list.replaceChildren(...items.map(text => { const li = document.createElement('li'); li.textContent = text; return li; }));
}
form.addEventListener('submit', event => {
  event.preventDefault();
  try {
    currentPlan = buildProgram({
      goal: document.querySelector('#program-goal').value,
      footprint: document.querySelector('#program-footprint').value,
      timing: document.querySelector('#program-timing').value,
      priority: document.querySelector('#program-priority').value,
      systems: [...form.querySelectorAll('input[name="system"]:checked')].map(i => i.value)
    });
    document.querySelector('#program-summary').textContent = currentPlan.summary;
    document.querySelector('#program-text').textContent = currentPlan.text;
    renderList('#program-readiness', currentPlan.readiness);
    renderList('#program-records', currentPlan.records);
    document.querySelector('#planner-placeholder').hidden = true;
    result.hidden = false;
    error.textContent = '';
    status.textContent = 'Your brief is ready. Review it, then choose how to use it.';
    document.querySelector('.planner-output').scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  } catch (err) { currentPlan = null; error.textContent = err.message; result.hidden = true; document.querySelector('#planner-placeholder').hidden = false; }
});
// Editing invalidates the previous result so a stale brief cannot be sent accidentally.
form.addEventListener('change', () => { currentPlan = null; result.hidden = true; document.querySelector('#planner-placeholder').hidden = false; error.textContent = ''; });
document.querySelector('#copy-program').addEventListener('click', async () => {
  if (!currentPlan) return;
  try { await navigator.clipboard.writeText(currentPlan.text); status.textContent = 'Brief copied. You can paste it into your planning notes.'; }
  catch { document.querySelector('.planner-text').open = true; status.textContent = 'Open the complete text brief below to select and copy it.'; }
});
document.querySelector('#print-program').addEventListener('click', () => { if (currentPlan) window.print(); });
document.querySelector('#discuss-program').addEventListener('click', event => {
  if (!currentPlan) { event.preventDefault(); return; }
  try { sessionStorage.setItem('3d-program-brief-v1', JSON.stringify({ ...currentPlan, created: Date.now() })); }
  catch { event.preventDefault(); document.querySelector('.planner-text').open = true; status.textContent = 'This browser could not transfer the brief. Copy the text below and use the Let’s talk link to contact 3D.'; }
});
document.querySelector('#build-program').disabled = false;
