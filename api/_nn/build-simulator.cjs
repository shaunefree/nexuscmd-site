// Regenerate the protected Hub simulator from the read-only NNLC engine source.
// Usage: node api/_nn/build-simulator.cjs /path/to/NNLC_Simulator_M1
// Requires the pinned esbuild CLI in npm's cache (or network access).
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const source = path.resolve(process.argv[2] || '');
if (!process.argv[2]) throw new Error('Supply the NNLC_Simulator_M1 source directory');
let app = fs.readFileSync(path.join(source, 'ui/app.js'), 'utf8');
function replaceOnce(from, to) {
  if (app.split(from).length !== 2) throw new Error('Source changed; review release transform: ' + from);
  app = app.replace(from, to);
}
replaceOnce('Assistant General Manager Certification — Coming Soon', 'Assistant General Manager Certification');
replaceOnce('Built and in validation. Run the same restaurant operation while directing, coaching, and verifying Shift Manager Frank. Opens when the build is complete.</p>',
  "Run the same restaurant operation while directing, coaching, and verifying Shift Manager Frank.</p>${button('START AGM CERTIFICATION','start-agm','primary')}");
replaceOnce('AGM · COMING SOON', 'AGM · AVAILABLE NOW');
replaceOnce('<p class="sub">Locked until the AGM build is complete and validated.</p>',
  "<div class=\"button-row\">${button('START AGM CERTIFICATION','start-agm','primary')}</div>");
replaceOnce('<b>Active tier</b>', '<b>Shift Manager certification</b>');
replaceOnce('<b>Coming soon</b><p>AGM certification is built and in validation;', '<b>AGM certification</b><p>AGM certification is available;');
replaceOnce('Store Manager follows AGM on the same restaurant foundation.', 'Store Manager is planned on the same restaurant foundation.');
replaceOnce("let screen = IS_AGM ? 'briefing' : 'home';", "let screen = IS_AGM || new URLSearchParams(location.search).has('role') ? 'briefing' : 'home';");
replaceOnce("document.addEventListener('click', event => { const target=event.target.closest('[data-action=\"start-agm\"]'); if(!target)return; event.preventDefault(); window.location.search='?role=AGM'; }, true);",
  "document.addEventListener('click', event => { const target=event.target.closest('[data-action=\"start-agm\"],[data-action=\"briefing\"]'); if(!target || (target.dataset.action==='briefing' && !IS_AGM))return; event.preventDefault(); event.stopImmediatePropagation(); window.location.search=target.dataset.action==='start-agm'?'?role=AGM':'?role=SHIFT_MANAGER'; }, true);");
const bundle = execFileSync('npx', ['--yes', 'esbuild@0.28.2', '--bundle', '--format=esm', '--minify', '--loader=js', '--log-level=warning'], {
  cwd: path.join(source, 'ui'), input: app, encoding: 'utf8', maxBuffer: 10 * 1024 * 1024
});
const css = ['ui/styles.css', 'ui/odl.css'].map(file => fs.readFileSync(path.join(source, file), 'utf8')).join('\n');
// Explicit allowlist: AGM is live; unrecognized roles keep the Shift Manager default.
const roleGate = `const params = new URLSearchParams(location.search);
const requestedRole = (params.get('role') || '').toUpperCase();
history.replaceState(null, '', location.pathname + (['AGM', 'SHIFT_MANAGER'].includes(requestedRole) ? '?role=' + requestedRole : ''));`;
const page = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex, nofollow"><title>NNLC Manager Certification Simulator</title>
<style>${css}</style></head><body><main id="app" aria-live="polite"></main>
<script>${roleGate}</script><script type="module">${bundle.replace(/<\/script/gi, '<\\/script')}</script></body></html>`;
fs.writeFileSync(path.join(__dirname, 'simulator.js'),
  '/* Generated from NNLC_Simulator_M1 by build-simulator.cjs. Shift Manager and AGM enabled; Store Manager remains planned. */\nmodule.exports = { PAGE: ' + JSON.stringify(page) + ' };\n');
console.log('Generated protected simulator bundle: Shift Manager + AGM.');
