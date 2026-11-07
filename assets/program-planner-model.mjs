export const choices = Object.freeze({
  goal: ['Open new locations', 'Refresh existing locations', 'Standardize multiple locations', 'Review service and support'],
  footprint: ['1 location', '2–10 locations', '11–50 locations', '51–200 locations', 'More than 200 locations'],
  timing: ['Exploring options', 'Within 90 days', '3–6 months', 'More than 6 months'],
  priority: ['Keep locations operational', 'Prepare for opening day', 'Improve consistency across sites', 'Strengthen ongoing support']
});
const systems = {
  computers: { name: 'Computers & workstations', service: 'Technology infrastructure', ready: 'Confirm equipment, peripherals, placement, power and data outlets; assign customer IT deployment responsibilities.', record: 'Equipment placement and connection checks, installed inventory and unresolved items.' },
  voice: { name: 'Communications & VoIP', service: 'Communications & VoIP', ready: 'Coordinate handset locations, network and power dependencies, carrier responsibilities and approved call checks.', record: 'Agreed call checks, connection records and service-provider handover contacts.' },
  access: { name: 'Access control', service: 'Physical security', ready: 'Review the door schedule, readers, controllers, power, other trades and authorized programming responsibilities.', record: 'Reader and door checks, equipment identification and customer acceptance records.' },
  video: { name: 'Video surveillance', service: 'Physical security', ready: 'Review camera views, mounting, pathways, recording requirements and authorized system interfaces.', record: 'Camera identification, agreed view checks and recording-system handover requirements.' },
  infrastructure: { name: 'Copper, fiber & network spaces', service: 'Technology infrastructure', ready: 'Confirm pathways, copper and fiber specifications, rack space, power and testing criteria.', record: 'Applicable copper/fiber test reports, labels, port records and as-built documentation.' }
};
export function buildProgram(input) {
  for (const field of Object.keys(choices)) {
    if (!choices[field].includes(input[field])) throw new Error('Choose a valid program, location range, planning horizon and priority.');
  }
  if (!Array.isArray(input.systems) || !input.systems.length || input.systems.some(id => !Object.hasOwn(systems, id))) {
    throw new Error('Select at least one system to include in your plan.');
  }
  const selected = [...new Set(input.systems)].map(id => systems[id]);
  const readiness = ['Agree on the scope, responsible contacts, access permissions and work windows.', ...selected.map(s => s.ready)];
  if (input.footprint !== '1 location') readiness.push('Identify a first-location sequence, field capacity, reporting frequency and approval route before scaling the program.');
  if (input.priority === 'Keep locations operational') readiness.push('Agree on cutover, recovery responsibilities and restrictions around customer-facing operations.');
  if (input.goal === 'Review service and support' || input.priority === 'Strengthen ongoing support') readiness.push('Review installed assets, service channels, coverage and escalation in the applicable service agreement.');
  const records = [...selected.map(s => s.record), 'List outstanding items, their owners and acceptance decisions; confirm the transition into support.'];
  const summary = `${input.goal}\n${input.footprint} · ${input.timing}\nPriority: ${input.priority}\nSystems: ${selected.map(s => s.name).join('; ')}`;
  const text = ['3D PROGRAM PLANNING BRIEF', summary, '', 'BEFORE WORK BEGINS', ...readiness.map(t => '- ' + t), '', 'COMPLETION AND HANDOVER', ...records.map(t => '- ' + t), '', 'Planning discussion only. Scope, responsibilities, timing and service commitments are agreed with 3D.'].join('\n');
  return { summary, readiness, records, text, service: input.goal === 'Review service and support' ? 'Service & support' : selected.length === 1 ? selected[0].service : 'National deployment', priority: input.goal === 'Review service and support' || input.priority === 'Strengthen ongoing support' ? 'Improve ongoing support' : input.goal === 'Refresh existing locations' ? 'Plan a rollout or refresh' : 'Plan a branch rollout', footprint: input.footprint === '1 location' || input.footprint === '2–10 locations' ? '1–10 locations' : input.footprint, timing: input.timing };
}
