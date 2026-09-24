/* Protected Human Resources page and document downloads for Nibble Nation. */
const fs = require('fs');
const path = require('path');

const HANDBOOK_SOURCE = 'nibble-nation-employee-handbook-2026-2027.pdf';
const HANDBOOK_DOWNLOAD = 'Nibble-Nation-Employee-Handbook-and-Management-Field-Guide-2026-2027.pdf';
const HANDBOOK_PATH = path.join(__dirname, HANDBOOK_SOURCE);

const FORMS_SOURCE = 'nibble-nation-manager-forms-acknowledgments-2026-2027.pdf';
const FORMS_DOWNLOAD = 'Nibble-Nation-Manager-Forms-and-Required-Acknowledgments-2026-2027.pdf';
const FORMS_PATH = path.join(__dirname, FORMS_SOURCE);

const PAGE = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex, nofollow">
<meta name="color-scheme" content="light dark">
<title>Human Resources | Nibble Nation</title>
<style>
:root{--paper:#f7f4ee;--card:#fffdfa;--ink:#29231f;--muted:#6f665e;--line:#ded7ce;--basil:#496632;--basil-ink:#fff;--soft:#edf2e8;--brass:#956f27;--pending:#f5efe1;--shadow:0 1px 2px rgba(48,38,28,.06),0 10px 28px rgba(48,38,28,.07)}
@media(prefers-color-scheme:dark){:root{--paper:#1a1714;--card:#24201c;--ink:#f3eee7;--muted:#b0a79e;--line:#403a34;--basil:#9bc37a;--basil-ink:#15210e;--soft:#263221;--brass:#d9b66d;--pending:#30291f;--shadow:0 1px 2px rgba(0,0,0,.4),0 10px 28px rgba(0,0,0,.28)}}
*{box-sizing:border-box}body{margin:0;background:var(--paper);color:var(--ink);font:16px/1.55 Inter,ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif}a{color:inherit}.wrap{width:min(920px,100%);margin:auto;padding:0 22px 64px}.mast{border-bottom:1px solid var(--line);background:var(--card)}.mast-in{width:min(920px,100%);margin:auto;padding:15px 22px;display:flex;align-items:center;gap:13px}.mark{width:38px;height:38px;border-radius:10px;background:var(--basil);color:var(--basil-ink);display:grid;place-items:center;font-weight:800}.brand{font-weight:750}.sub{font-size:.8rem;color:var(--muted)}.grow{flex:1}.back{font-size:.9rem;font-weight:650;text-decoration:none}.back:hover{text-decoration:underline}.hero{padding:48px 0 28px}.eyebrow{font-size:.72rem;letter-spacing:.14em;text-transform:uppercase;color:var(--brass);font-weight:800}.hero h1{font-family:Georgia,serif;font-size:clamp(2rem,6vw,3rem);line-height:1.08;margin:8px 0 12px}.hero p{max-width:62ch;color:var(--muted);margin:0}.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}.card{background:var(--card);border:1px solid var(--line);border-radius:15px;padding:22px;box-shadow:var(--shadow);display:flex;flex-direction:column;gap:12px}.card h2{font:700 1.3rem/1.2 Georgia,serif;margin:0}.card p{margin:0;color:var(--muted)}.meta{font-size:.78rem;letter-spacing:.06em;text-transform:uppercase;color:var(--brass);font-weight:750}.btn{display:inline-flex;align-items:center;justify-content:center;align-self:flex-start;border:1px solid var(--basil);background:var(--basil);color:var(--basil-ink);border-radius:10px;padding:10px 15px;text-decoration:none;font-weight:700}.btn:hover{filter:brightness(1.08)}.btn-secondary{background:var(--card);color:var(--ink);border-color:var(--line)}.contacts{display:grid;gap:9px}.contact{padding:11px 12px;border:1px solid var(--line);border-radius:10px;background:var(--paper)}.contact b{display:block}.contact a{color:var(--basil);font-weight:700;overflow-wrap:anywhere}.pending{background:var(--pending);border-style:dashed}.disabled{background:transparent;color:var(--muted);border-color:var(--line);cursor:not-allowed;filter:none}.note{margin-top:22px;padding:15px 17px;border-left:4px solid var(--brass);background:var(--pending);color:var(--muted);font-size:.9rem}footer{margin-top:48px;padding-top:20px;border-top:1px solid var(--line);color:var(--muted);font-size:.82rem}@media(max-width:680px){.grid{grid-template-columns:1fr}.mast-in{align-items:flex-start}.back{padding-top:8px}}
</style>
</head>
<body>
<header class="mast"><div class="mast-in"><div class="mark">NN</div><div><div class="brand">Nibble Nation</div><div class="sub">Human Resources</div></div><div class="grow"></div><a class="back" href="/nibblenation">Back to Hub</a></div></header>
<main class="wrap">
  <section class="hero"><div class="eyebrow">Management resources</div><h1>Human Resources</h1><p>Protected tools, current handbook access, and management contacts for employee support and documentation.</p></section>
  <section class="grid" aria-label="Human Resources tools">
    <article class="card"><div class="meta">Employee records</div><h2>Employee Offboarding</h2><p>Document a resignation or termination and submit the management separation record through the existing protected workflow.</p><a class="btn" href="/nibblenation/offboarding">Open offboarding form</a></article>
    <article class="card"><div class="meta">2026-2027 revised provisional edition</div><h2>Employee Handbook and Management Field Guide</h2><p>Download the management-supplied handbook. The file is 194 pages and remains protected by the Hub sign-in.</p><a class="btn" href="/nibblenation/hr/handbook" download>Download handbook PDF</a></article>
    <article class="card"><div class="meta">Upper management</div><h2>Email Contacts</h2><p>Use these addresses for management review, escalation, and HR follow-up.</p><div class="contacts"><div class="contact"><b>Shaun Hudley</b><a href="mailto:shaun@nibblenation.com">shaun@nibblenation.com</a></div><div class="contact"><b>T. Harvey</b><a href="mailto:t.harvey@nibblenation.com">t.harvey@nibblenation.com</a></div></div></article>
    <article class="card"><div class="meta">2026-2027 revised provisional edition</div><h2>Manager Forms and Required Acknowledgments</h2><p>Download the management-supplied forms packet, including the required acknowledgements. The file is 42 pages and remains protected by the Hub sign-in.</p><a class="btn" href="/nibblenation/hr/manager-forms" download>Download forms PDF</a></article>
  </section>
  <div class="note"><strong>Document status:</strong> The handbook and the manager forms packet are both labeled revised provisional. Use the current management-approved versions and replace these downloads when a final edition is issued.</div>
  <footer>Nibble Nation internal management resource. Authentication is required.</footer>
</main>
</body>
</html>`;

function sendDocument(res, source, filename, label) {
  try {
    const pdf = fs.readFileSync(source);
    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Length', String(pdf.length));
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.setHeader('Cache-Control', 'private, no-store, max-age=0');
    res.setHeader('X-Robots-Tag', 'noindex, nofollow, noarchive');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    return res.end(pdf);
  } catch (error) {
    res.statusCode = 503;
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 'private, no-store, max-age=0');
    return res.end(`<!doctype html><meta charset="utf-8"><title>${label} unavailable</title><p style="font:16px system-ui;padding:40px">The ${label.toLowerCase()} download is temporarily unavailable. <a href="/nibblenation/hr">Return to Human Resources</a>.</p>`);
  }
}

function sendHandbook(res) {
  return sendDocument(res, HANDBOOK_PATH, HANDBOOK_DOWNLOAD, 'Handbook');
}

function sendManagerForms(res) {
  return sendDocument(res, FORMS_PATH, FORMS_DOWNLOAD, 'Manager forms');
}

module.exports = {
  PAGE,
  sendHandbook,
  sendManagerForms,
  HANDBOOK_PATH,
  HANDBOOK_DOWNLOAD,
  FORMS_PATH,
  FORMS_DOWNLOAD,
};
