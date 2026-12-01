// Pure function shared by the Node script and by the "Tracking plan" button of PM Mode
const q = v => /[",\n]/.test(v) ? `"${v.replaceAll('"', '""')}"` : v;
export function trackingPlanCsv(events) {
  const rows = Object.entries(events).map(([name, e]) => [name, e.stage, e.ui, e.params, e.purpose].map(v => q(String(v))).join(','));
  return ['event_name,aarrr_stage,ui_element,parameters,optimization_purpose', ...rows].join('\n') + '\n';
}
