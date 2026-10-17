# /nibblenation — staff area

Not part of the marketing site's page set. Deliberately outside the plain-HTML rule
in CLAUDE.md, because a password that lives in the browser is not a password.

## How it works

- `vercel.json` rewrites `/nibblenation` and `/nibblenation/*` to `api/nn.js`.
- `api/nn.js` checks a signed, HttpOnly session cookie and serves the pages.
- `api/_nn/assets.js` holds the hub, login and simulator HTML. It lives **inside**
  `api/`, so Vercel never serves it as a static file. Nothing protected exists in
  the public tree — if the rewrite breaks, the route 404s instead of leaking.
- The session cookie is HMAC-signed with the password itself, so changing the
  password signs everyone out.
- The 33 training videos are **not** in the repo. They live in Supabase Storage
  (bucket `nn-training`, folder `NNYT/`). `/nibblenation/v/<name>` checks the name
  against `api/_nn/files.js`, asks Storage for a signed link, and 302s to it.
  Links expire after 2 hours, so a forwarded URL stops working the same session.
  Only the 33 names in `files.js` will ever be signed.
  All four A.R.T. assessments (Crew Member, Shift Leader, AGM, Store Manager) email results to shaun@nibblenation.com and
  t.harvey@nibblenation.com on submit (from nibblenation@nexuscmd.io via
  Resend, best-effort — the printable result page is the record either way).
  The hub tutorial video lives under `GUIDE/` (whitelist inline in `api/nn.js`;
  produced 2026-09-02 from the approved narration script + local hub capture —
  regenerate via the scratch pipeline in the session records if screens change).
  Series 03 A.R.T. role videos live in the same bucket under `ART/` and are
  whitelisted in `api/_nn/art.js` (`ART_FILES`). Project + bucket file-size
  limits were raised to 150MB on 2026-09-02 for the 64MB Shift Leader video.

## Required setup (once)

Vercel → `nexuscmd-site` → Settings → Environment Variables:

    NIBBLE_PASSWORD = <the team password>
    NN_STORAGE_KEY  = <Supabase service key for the nn-training bucket>
    RESEND_API_KEY  = <managed Resend API key>

Apply to Production (and Preview if you want it there). Redeploy after adding them.
Without `NIBBLE_PASSWORD` the route returns a 500 that says so — it never opens.
Without `NN_STORAGE_KEY` the pages load but every video returns a 502.
Without `RESEND_API_KEY`, offboarding submissions fail safely without showing a
false confirmation.

## Routes

| URL | What |
|---|---|
| `/nibblenation` | Hub: Start Here tutorial, Company Systems links, tools, and the Training Library |
| `/nibblenation/hr` | Protected Human Resources section: offboarding, handbook, manager forms, and management contacts |
| `/nibblenation/hr/handbook` | Authenticated PDF download for the revised provisional 2026-2027 handbook |
| `/nibblenation/hr/manager-forms` | Authenticated PDF download for the revised provisional 2026-2027 manager forms and required acknowledgments |
| `/nibblenation/interview` | The interview simulator |
| `/nibblenation/inventory` | Inventory Conversion Calculator (counts/weights → Altametrics decimals) |
| `/nibblenation/certification` | NNLC Shift Manager and AGM Certification Simulator (full-shift, offline scoring; use `?role=AGM` for AGM; Store Manager remains planned) |
| `/nibblenation/art-test` | Series 03 A.R.T. Shift Leader assessment (13 questions; graded server-side in `api/_nn/art.js` — the answer key never reaches the browser; pass mark 11/13; printable result) |
| `/nibblenation/art-test/submit` | Server-side grading endpoint |
| `/nibblenation/art-test-agm` | Series 03 AGM assessment (9 auto-graded, pass 8/9, + written scenario for manager review; key server-side only) |
| `/nibblenation/art-test-agm/submit` | Server-side AGM grading endpoint |
| `/nibblenation/art-test-sm` | Series 03 Store Manager assessment (4 MC + 3 T/F + 3 fill-in, pass 9/10; key server-side only) |
| `/nibblenation/art-test-sm/submit` | Server-side SM grading endpoint |
| `/nibblenation/avoidable-moments` | Avoidable Moments — AGM customer-service course (6 sections; linked from the AGM row in Series 03) |
| `/nibblenation/role-play-playbook` | Manager playbook for the course's 12 live role-plays (printable; `#s1`–`#s6` opens one section) |
| `/nibblenation/offboarding` | Protected Employee Separation / Offboarding Form |
| `/nibblenation/offboarding/submit` | Protected server-side offboarding submission |
| `/nibblenation/login` | Password form (POST target) |
| `/nibblenation/logout` | Clears the session |

## Editing the pages

The HTML in `api/_nn/assets.js` is generated. Regenerate it rather than hand-editing.

**When exporting a page from an Artifact, export the authored document only.** The
Artifact platform wraps published content in its own
`<!doctype html><html><head>…` skeleton (you can recognise it by its
`[hidden]{display:none!important}` reset), so an export that captures the whole
served page stacks that skeleton on top of the authored document — two doctypes,
two `<html>`, two `<head>`, and no `</head>` or `<body>` at all. Browsers recover
silently and the hub smoke check still passes, so this ships unnoticed: it did, in
both Avoidable Moments pages, until 2026-09-11.

`tests/html-structure.test.mjs` asserts that every page served from `api/_nn` is a
single well-formed document, and runs on every push via the Tests workflow. A
document embedded in a JS string — the printable reports the interview and
certification simulators build at runtime — is exempt and does not count against
the page containing it.

## Human Resources

The Hub groups HR materials under `/nibblenation/hr`. The section links to the
existing protected offboarding form, serves the owner-supplied revised provisional
2026-2027 handbook as an authenticated download, and lists the fixed upper-management
email contacts already used by the offboarding workflow. It also serves the
owner-supplied revised provisional 2026-2027 manager forms and required
acknowledgments packet as a second authenticated download.

Both PDF binaries stay under `api/_nn/`; each is returned only after `api/nn.js`
validates the signed Hub session. Do not place HR documents in the public static tree.
Each download is pinned to its exact bytes by a SHA-256 assertion in
`tests/hr.test.mjs`, so replacing a document is a deliberate change that updates the
hash alongside the file.

## Employee offboarding

The offboarding form is served from the protected `api/_nn/offboarding.js` module;
it is not placed in the public static tree. It creates a print-friendly management
record and sends the server-generated record from `nibblenation@nexuscmd.io` to
`shaun@nibblenation.com` and `t.harvey@nibblenation.com`, with a confirmation copy
to the submitting manager. The sender and recipients are fixed server-side.

The Store Manager's rehire value is a recommendation (`SM-R`), not Area Supervisor
approval. The form must not contain Social Security numbers, credentials, payment
card data, or unnecessary medical details. Its structured output supports follow-up
in Gusto, Altametrics, and Little Caesars Gateway; those systems are not changed by
this form. V1 uses email and the immediate print view rather than a new database or
public file storage.

## Inventory calculator

Served from the generated `api/_nn/inventory.js` (single self-contained page,
inline CSS/JS/catalog). Source of truth for the calculator lives in iCloud Drive
under `00_INBOX/Downloads Review 2026-09-21/NN_Documents_and_Tools/3 Inventory Calculator/inventory-calculator/`
(not Downloads or Desktop — verified 2026-09-29) — edit `inventory-data.js`
there, run its tests, and regenerate rather than hand-editing the module.
Owner-confirmed package bases applied 2026-08-31 (Mtn Dew 12/case, thin crust
20/bag, sauces counted by container). Mozzarella 4/4# CASE/BAG and Chicken
Wings ORDER(8) switched from `nobasis` to `plain` whole-unit counting
2026-09-29 (owner-confirmed, matching the Pepper Rings precedent — no invented
weight/count basis). Also 2026-09-29 (owner-confirmed): every BAG/CASE column
whose weight is printed on the count sheet label (e.g. `BAG (5LB)`, `BAG (2LBS)`,
`BAG (12.5LB)`, `CASE (20LBS)`) switched from whole-unit to `container` at that
label weight, so an open bag can be weighed and converts to a decimal. The gallon
sauces/jars (Pepper Rings, Buffalo, BBQ, Garlic Parm, Crazy Bread Spread, Release
Oil, Sauce) are still whole-container counts until their label net weights are
added. No fields currently show `CONVERSION BASIS REQUIRED`;
see that folder's README for how to reintroduce one if a future item needs it.
Since 2026-10-17 any item with both a weighable container column and an LB column
(15 products: the 5/2/12.5/15/27 lb bags and the 20 lb string cheese case) shows a
"weigh it once" note, because weighing the same open bag in both sections counts it
twice. The rule is generic (`Calc.doubleWeighUnits`), not a product list.

**Regenerate** with `node api/_nn/build-inventory.cjs "<source>/inventory-calculator"`.
It runs the calculator's own test suite first and writes nothing if a test fails.
Run unchanged against the 2026-09-29 source, it reproduced the live page byte-for-byte.

## Still to do

- ~~Video re-render~~ **DONE (owner-confirmed live 2026-08-31):** modules re-rendered
  against Field Guide v3.4, master file live. See `NNLA/NNYT/RUNNING_ORDER.md`.
- ~~Calculator: mozzarella 4/4# CASE/BAG and chicken wings ORDER(8)~~ **DONE
  (owner-confirmed 2026-09-29):** switched to `plain` whole-unit counting,
  matching the Pepper Rings precedent, rather than deriving a weight basis from
  the label. Owner still plans to weigh the by-container sauce items later for
  real oz bases.

## Running order

The hub plays the 33 modules in teaching order, which is **not** filename order —
`29_form_categories` and `30_if_then` come 9th and 10th, and `31_manager_script`
is last. The source of truth is `NNLA/NNYT/RUNNING_ORDER.md`; the hub, `files.js`
and that document were verified identical (order, numbering, titles, durations and
all six `ESCALATE ALWAYS` chips) on 2026-08-24. Re-check after any re-render.

## AGM simulator release — 2026-09-14

Shaun authorized unlocking AGM alongside Shift Manager. The Hub AGM launch link uses
`/nibblenation/certification?role=AGM`. The wrapper permits AGM and defaults all other
role values to Shift Manager; staff authentication is unchanged. The simulator
home and tutorial also offer an AGM start button.

Regenerate the protected bundle with
`node api/_nn/build-simulator.cjs /path/to/NNLC_Simulator_M1`. The generator reads
the existing validated engine without modifying it, applies the Hub release copy
and entry points, then bundles with esbuild 0.28.2. Generated source stays under
`api/_nn`; never copy it into the public static tree.

Technical AGM validation is recorded in the simulator source’s
`AGM_INDEPENDENT_VALIDATION.md`. This release does not assert a completed human AGM
playtest. Certification scoring, role authority, and Store Manager availability
are unchanged.
