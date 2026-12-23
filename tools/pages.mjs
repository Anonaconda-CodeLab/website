#!/usr/bin/env node
// Builds the app pages, the user-manual pages, sitemap.xml and robots.txt for anonacondacodelab.com.
// The site itself has no build step: run this after changing a page's content or a manual, then commit the output.
//   node tools/pages.mjs [still-point/docs/MANUAL.md] [lead-one-ecg/docs/MANUAL.md] [rounds/docs/MANUAL.md] [unmarked/docs/MANUAL.md] [flatbed/docs/MANUAL.md] [redact/docs/MANUAL.md] [remark/docs/MANUAL.md] [renew/docs/MANUAL.md]
// Each manual path defaults to the app's repository cloned next to this one (../still-point, ../lead-one-ecg, ../rounds, ../unmarked, ../flatbed, ../redact, ../remark, ../renew).
// A manual that can't be found is skipped and its existing page is left as it is.
// A default (sibling) manual is only used if that folder is a git clone that is up to date with GitHub, so an old
// copy can't quietly overwrite a newer live manual. Pass a path explicitly to use a file as it is.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { md } from './md.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://anonacondacodelab.com';
const arg = process.argv.slice(2), sib = r => join(root, '..', r, 'docs', 'MANUAL.md');
const git = (dir, ...a) => execFileSync('git', ['-C', dir, ...a], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
// returns why a sibling manual can't be trusted, or '' if it's current
function stale(f) {
  const repo = join(dirname(f), '..');
  if (!existsSync(f)) return '';
  try { git(repo, 'rev-parse', '--git-dir'); } catch { return 'not a git clone'; }
  try { git(repo, 'fetch', '-q', 'origin'); } catch { return 'could not check GitHub for a newer version'; }
  let behind; try { behind = +git(repo, 'rev-list', '--count', 'HEAD..@{upstream}'); } catch { return 'branch has no upstream'; }
  return behind ? `${behind} commit(s) behind GitHub; pull first` : '';
}
const pick = (i, name) => { if (arg[i]) return arg[i]; const f = sib(name), why = stale(f); if (why) { console.warn(`skipped ${name} manual: ../${name} is ${why}`); return ''; } return f; };
const spManual = pick(0, 'still-point'), loManual = pick(1, 'lead-one-ecg'), rdManual = pick(2, 'rounds'), unManual = pick(3, 'unmarked'), fbManual = pick(4, 'flatbed'), rxManual = pick(5, 'redact'), rmManual = pick(6, 'remark'), rnManual = pick(7, 'renew');
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const out = (p, s) => { mkdirSync(dirname(join(root, p)), { recursive: true }); writeFileSync(join(root, p), s); };

const CSS = `@font-face{font-family:"Instrument Sans";font-style:normal;font-display:swap;font-weight:400 700;font-stretch:75% 100%;
  src:url(/fonts/InstrumentSans-latin-variable.woff2) format("woff2-variations")}
:root{--paper:#ECEFE7; --new:#B31F39; --new-ink:#FFFFFF;--ink:#22362B;--line:#6E7F3A;--muted:#5E6B61;--rule:#CBD2C4;--head:#8FA048;--card:#F6F8F3;color-scheme:light dark}
@media (prefers-color-scheme:dark){:root{--paper:#141A16; --new:#F07A8D; --new-ink:#141A16;--ink:#E3E8DE;--line:#A9B865;--muted:#94A096;--rule:#2C362F;--head:#B9C97A;--card:#1A221D}}
*{box-sizing:border-box}
html{-webkit-text-size-adjust:100%}
body{margin:0;background:var(--paper);color:var(--ink);font:400 17px/1.6 "Instrument Sans",system-ui,sans-serif}
a{color:inherit}
a:focus-visible,summary:focus-visible{outline:2px solid var(--line);outline-offset:3px;border-radius:4px}
.wrap{max-width:760px;margin:0 auto;padding-left:max(20px,env(safe-area-inset-left,0px));padding-right:max(20px,env(safe-area-inset-right,0px))}
.crumbs{display:flex;align-items:center;gap:10px;padding-top:28px;font-size:15px;color:var(--muted)}
.crumbs a{display:flex;align-items:center;gap:10px;font-weight:600;text-decoration:none}
.crumbs img{width:30px;height:30px}
header.hero{padding:40px 0 8px}
.hero .icon{width:64px;height:64px;display:block}
h1{font-size:clamp(44px,10vw,80px);line-height:.95;font-stretch:75%;font-weight:650;letter-spacing:-.01em;margin:18px 0 0;text-wrap:balance}
.lede{font-size:clamp(19px,2.6vw,22px);line-height:1.45;max-width:32em;margin:18px 0 0}
.needs{font-size:15px;color:var(--muted);max-width:40em;margin:10px 0 0}
.links{display:flex;flex-wrap:wrap;gap:10px 18px;align-items:center;margin-top:20px}
.open{display:inline-block;background:var(--ink);color:var(--paper);text-decoration:none;font-weight:600;padding:11px 20px;border-radius:999px}
.open:hover{background:var(--line);color:#fff}
.links a:not(.open){font-weight:500;text-underline-offset:3px}
.soon{font-size:15px;margin-top:12px}
.soon span{display:inline-block;font-size:11.5px;font-weight:650;letter-spacing:.06em;text-transform:uppercase;background:var(--line);color:var(--paper);padding:2px 9px;border-radius:999px;margin-right:9px;vertical-align:1px}
.soon.new{margin-top:14px;padding:11px 14px;border-left:4px solid var(--new);border-radius:10px;background:color-mix(in srgb,var(--new) 9%,transparent);font-weight:550}
.soon.new span{background:var(--new);color:var(--new-ink);font-size:13px;padding:3px 11px}
.soon.new a{color:var(--new);font-weight:700}
.shots{display:flex;gap:14px;overflow-x:auto;padding:28px 2px 18px;margin:20px 0 0;scroll-snap-type:x mandatory}
.shots figure{margin:0;flex:none;width:210px;scroll-snap-align:start}
.shots img{width:100%;height:auto;display:block;border-radius:18px;border:1px solid var(--rule);background:var(--card)}
.shots.wide figure{width:280px}
.shots figcaption{font-size:13.5px;color:var(--muted);margin-top:8px;line-height:1.35}
h2{font-size:30px;font-stretch:85%;font-weight:600;line-height:1.1;margin:44px 0 6px;text-wrap:balance}
h3{font-size:18.5px;font-weight:600;margin:0}
.features{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:22px 28px;margin-top:18px}
.features p{margin:4px 0 0;font-size:16px}
.needlist{margin:10px 0 0;padding-left:20px}
.needlist li{margin:4px 0}
.ph{font-size:17px;margin:18px 0 0}
.inst code{font-size:.84em}
.inst code.hash{font-size:13.5px;overflow-wrap:anywhere;word-break:break-all}
details{border-top:1px solid var(--rule);padding:14px 0}
details:last-of-type{border-bottom:1px solid var(--rule)}
summary{cursor:pointer;font-weight:600;font-size:17.5px}
details p{margin:8px 0 0;max-width:40em}
.note{font-size:15px;color:var(--muted);margin-top:26px;max-width:40em}
.manual{max-width:42em}
.manual h2{font-size:26px;margin-top:36px}
.manual h3{margin-top:22px;font-size:18px}
.manual ul,.manual ol{padding-left:22px}
.manual li{margin:4px 0}
.manual code{font-size:14px;background:var(--card);border:1px solid var(--rule);border-radius:5px;padding:0 4px;overflow-wrap:anywhere}
.manual .callout{border:2px solid var(--head);border-radius:14px;padding:4px 18px;margin:18px 0;background:var(--card)}
.manual hr{border:0;border-top:1px solid var(--rule);margin:28px 0}
.manual table{border-collapse:collapse;margin:14px 0;font-size:16px;display:block;overflow-x:auto;max-width:100%}
.manual th,.manual td{border-bottom:1px solid var(--rule);padding:6px 16px 6px 0;text-align:left;white-space:nowrap}
.manual th{font-weight:600}
footer{border-top:1px solid var(--rule);margin-top:48px;padding:26px 0 48px;font-size:15px;color:var(--muted)}
footer nav{display:flex;flex-wrap:wrap;gap:8px 22px;margin-bottom:14px}
footer nav a{color:var(--ink);font-weight:500;text-underline-offset:3px}
footer p{margin:6px 0;max-width:40em}`;

function head({ title, desc, path, image, jsonld }) {
  const url = SITE + path;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Anonaconda Code Lab">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE}${image}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="referrer" content="no-referrer">
<meta name="theme-color" content="#22362B">
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" href="/favicon-192.png" type="image/png" sizes="192x192">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
${jsonld ? `<script type="application/ld+json">${JSON.stringify(jsonld)}</script>\n` : ''}<style>
${CSS}
</style>
</head>
<body>
<div class="wrap">
  <div class="crumbs"><a href="/"><img src="/favicon-192.png" alt="">Anonaconda Code Lab</a></div>`;
}
const FOOT = `
  <footer>
    <nav aria-label="Studio links">
      <a href="/">All apps</a>
      <a href="/blog/">Blog</a>
      <a href="/why/">Why not Google Play?</a>
      <a href="https://ko-fi.com/anonacondacodelab">Support on Ko-fi</a>
      <a href="https://github.com/Anonaconda-CodeLab">GitHub</a>
      <a href="https://mastodon.social/@anonacondacodelab" rel="me">Mastodon</a>
    </nav>
    <p>No cookies, no analytics, no tracking, on this page or in the apps.</p>
    <p class="made">Each app is designed and tested by one person, on real phones. The code is written with Claude, Anthropic’s AI, checked by CodeRabbit, an independent AI code reviewer, and all of it is open on <a href="https://github.com/Anonaconda-CodeLab">GitHub</a>.</p>
    <p>© 2026 Anonaconda Code Lab. Apps are free software under the GNU GPL v3. Polar and H10 are trademarks of Polar Electro Oy; Garmin, HRM-Dual and HRM-Pro of Garmin Ltd.; Wahoo and TICKR of Wahoo Fitness; Coospo, Magene and Decathlon of their respective owners. These apps are independent and not affiliated with any of them. The site’s font is Instrument Sans, under the <a href="/fonts/OFL-InstrumentSans.txt">SIL Open Font License</a>.</p>
  </footer>
</div>
</body>
</html>
`;
const appLd = a => ({
  '@context': 'https://schema.org', '@type': a.ldType || 'WebApplication', name: a.name, url: a.appUrl, description: a.desc,
  applicationCategory: a.category || 'HealthApplication', operatingSystem: a.os || 'Android (Chrome or Chromium), Windows, macOS, ChromeOS, Linux',
  browserRequirements: a.browserReq || 'Requires Web Bluetooth (Google Chrome or Chromium) and a Polar H10 chest strap',
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' }, isAccessibleForFree: true, license: 'https://www.gnu.org/licenses/gpl-3.0.html',
  image: SITE + a.image, author: { '@type': 'Organization', name: 'Anonaconda Code Lab', url: SITE + '/' }
});

function appPage(a) {
  return head({ title: a.title, desc: a.desc, path: a.path, image: a.image, jsonld: appLd(a) }) + `
  <header class="hero">
    <img class="icon" src="${a.icon}" alt="">
    <h1>${esc(a.name)}</h1>
    <p class="lede">${a.lede}</p>
    <p class="needs">${a.needs}</p>
    ${a.isNew ? `<p class="soon new"><span>New</span>${a.isNew}</p>` : ''}
    ${a.soon ? `<p class="soon"><span>Coming soon</span>${a.soon}</p>` : ''}
    <div class="links"><a class="open" href="${a.openUrl || a.appUrl}">${esc(a.openLabel || 'Open ' + a.name)}</a>${(a.links || [[a.path + 'manual/', 'User manual']]).map(([h, t]) => `<a href="${h}">${esc(t)}</a>`).join('')}</div>
  </header>
  <main>
    <div class="shots${a.wide ? ' wide' : ''}" role="list" aria-label="Screenshots">
      ${a.shots.map(([src, cap, w, h]) => `<figure role="listitem"><img src="${src}" alt="${esc(cap)}" width="${w}" height="${h}" loading="lazy"><figcaption>${esc(cap)}</figcaption></figure>`).join('\n      ')}
    </div>
    <h2>What it does</h2>
    <div class="features">
      ${a.features.map(([h, p]) => `<div><h3>${esc(h)}</h3><p>${p}</p></div>`).join('\n      ')}
    </div>
    <h2>What you need</h2>
    <ul class="needlist">${a.need.map(x => `<li>${x}</li>`).join('')}</ul>
${a.install ? `    <h2 id="install">Install it</h2>\n    <div class="inst">${a.install}</div>\n` : ''}    <h2>What the Android app is allowed to do</h2>
    ${permsHtml(a)}
    <h2>Questions</h2>
    ${a.faq.map(([q, ans]) => `<details><summary>${esc(q)}</summary><p>${ans}</p></details>`).join('\n    ')}
    <p class="note">${a.disclaimer}</p>
  </main>` + FOOT;
}
function manualPage(a, mdText) {
  // [[android]] … [[/android]] markers (Unmarked's manual) wrap Android-only parts: the apps are released, so keep the text
  const body = md(mdText.replace(/^# .*\n/, '').replace(/^\[\[\/?android\]\]\n/gm, '').replace(/\[\[\/?android\]\]/g, ''));
  return head({ title: `${a.name} user manual`, desc: `How to use ${a.name}: ${a.manualDesc}`, path: a.path + 'manual/', image: a.image }) + `
  <header class="hero">
    <img class="icon" src="${a.icon}" alt="">
    <h1>${esc(a.name)} user manual</h1>
    <div class="links"><a class="open" href="${a.openUrl || a.appUrl}">${esc(a.openLabel || 'Open ' + a.name)}</a><a href="${a.path}">About ${esc(a.name)}</a></div>
  </header>
  <main><article class="manual">
${body}
  </article></main>` + FOOT;
}

// "What the Android app is allowed to do": checked against each released APK's manifest (15 Nov 2026).
// Update it whenever an app's AndroidManifest.xml (or a plugin) adds or drops a permission.
const RECEIVER_NOTE = 'Tools that list an APK’s permissions also show one entry ending in <code translate="no">DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION</code>. It isn’t access to anything on your phone: Android’s support library adds it as an internal lock, so that no other app can send this one messages.';
const CHECK_NOTE = n => `To see what you’ve allowed: Settings → Apps → ${n} → Permissions. The full list is in the app’s <code translate="no">AndroidManifest.xml</code> on GitHub.`;
const noPerms = (n, how, extra = '') => ({
  intro: `<b>Nothing.</b> The ${n} Android app asks for no permissions at all: no internet, no camera, no storage, no contacts, no location${extra}. ${how}`,
});
const strapPerms = (n, during, vib) => ({
  intro: `${n} needs a few permissions to talk to your strap and to keep going with the screen off. Android asks you before allowing the ones in the first list; the rest it grants on its own.`,
  ask: [
    ['Nearby devices (Bluetooth)', `To find and connect to your heart-rate strap. It’s declared as “never for location”, so Android doesn’t let the app use Bluetooth to work out where you are.`],
    ['Notifications (Android 13 and newer)', `Android requires a visible notification while ${during} keeps going with the screen off; this permission lets the app show it. It’s used for nothing else.`],
    ['Location (Android 11 and older only)', `Older Android versions let an app scan for Bluetooth devices only if it has location permission. ${n} never reads your location, and on Android 12 and newer it doesn’t ask for it at all.`],
  ],
  silent: [
    ['Run in the foreground and keep the phone awake', `So ${during} doesn’t stop when the screen turns off.`],
    ['Vibrate', vib],
    ['Bluetooth (Android 11 and older only)', 'The older name for the Bluetooth access above.'],
  ],
  not: `No internet: it’s removed from the app on purpose, and every release is checked for it. No camera, microphone, contacts, storage or phone access.`,
});
function permsHtml(a) {
  const P = a.perms, li = l => `<ul class="needlist">${l.map(([h, t]) => `<li><b>${h}:</b> ${t}</li>`).join('')}</ul>`;
  return `<p>${P.intro}</p>`
    + (P.ask ? `<h3 class="ph">Asked the first time it’s needed</h3>${li(P.ask)}` : '')
    + (P.silent ? `<h3 class="ph">Granted by Android without asking</h3>${li(P.silent)}` : '')
    + (P.not ? `<h3 class="ph">Not allowed</h3><p>${P.not}</p>` : '')
    + `<p class="needs">${CHECK_NOTE(esc(a.name))} ${RECEIVER_NOTE}</p>`;
}
const RN_V = '1.0.0', RN_SHA = '12c715866e3eac31cbca3902e88d24ce527c1f7d984f341ce37859f812546522';
const RN_APK = `https://github.com/Anonaconda-CodeLab/renew/releases/download/v${RN_V}/Renew-${RN_V}.apk`;
const STUDIO_CERT = '4D:6C:EA:58:94:C0:D7:D8:E9:AB:74:BC:3A:1E:9C:A5:47:BD:40:A2:02:B6:70:99:AF:66:5B:29:7F:7A:8F:47';
const RN = {
  name: 'Renew', path: '/renew/', appUrl: SITE + '/renew/', icon: '/icons/renew.svg', image: '/social/og-renew.jpg',
  ldType: 'MobileApplication', category: 'UtilitiesApplication', os: 'Android 7 and newer',
  browserReq: 'Android app (no web version)',
  openUrl: '/renew/#install', openLabel: 'Get the Android app',
  title: 'Renew: passport, visa and licence expiry reminders, kept private on your phone',
  desc: 'Renew keeps your passport, visa, driving licence, insurance and other renewals in one private place on your phone, reads expiry dates from a photo, and reminds you well ahead. Free, open source, no internet access.',
  manualDesc: 'adding a card, reading the date from a photo, the timeline, reminders, backups, the passphrase and fingerprint unlock.',
  lede: 'One private place for the documents you mustn’t let expire: passport, visa or permit, driving licence, ID card, insurance, car tax and other renewals. Take a photo and Renew suggests the expiry date for you to confirm, and your phone reminds you well ahead.',
  needs: 'Free. An Android app, for Android 7 and newer. No account and no internet access: nothing leaves your phone.',
  isNew: 'Just released: <b>Renew 1.0</b>, with optional encryption and fingerprint unlock.',
  links: [['/renew/manual/', 'User manual'], ['https://github.com/Anonaconda-CodeLab/renew', 'Source code']],
  shots: [
    ['/screens/renew/1-home.webp', 'Every document by date: expired first, then due soon, then later', 780, 1688],
    ['/screens/renew/2-read.webp', 'Take a photo: Renew finds the expiry date and marks it for you to check', 780, 1688],
    ['/screens/renew/3-card.webp', 'Each card shows its dates and reminder days', 780, 1688],
    ['/screens/renew/4-locked.webp', 'With a passphrase, Renew opens only with it, your fingerprint or your phone’s PIN', 780, 1688]
  ],
  features: [
    ['Reads the date for you', 'Photograph the page and Renew finds the expiry date, on your phone: passports from their machine-readable lines, and labelled dates in English and Thai, Buddhist-era years included. It marks what it found for you to check, and asks when a date could be read two ways.'],
    ['Reminders well ahead', 'By default 60, 30, 14, 7, 2 and 1 day before, plus 9 months before for passports, as many countries want six months left. One notification, “Renew: 1 reminder”, that never shows a document’s name, not even on the lock screen.'],
    ['Keeps reminding after it expires', 'An expired card stays at the top and reminds you after 1, 3 and 7 days, then weekly, until you mark it renewed, or “Not renewing” for things you’re letting go.'],
    ['Encrypted if you want', 'Add a passphrase and your document numbers, notes, photos and backups are encrypted on your phone (AES-256). Names and dates stay readable so reminders keep working. Then unlock with your fingerprint or phone PIN if you like.'],
    ['Hard to snoop on', 'Renew blocks screenshots, hides its screen in the recent-apps view, and locks a minute after you leave it. Every kept photo carries “RENEW · NOT A VALID COPY” across it, and loses the camera’s hidden data.'],
    ['Renewals and repeats', 'Tap Renewed… and enter the new date; the old one goes into the card’s history. For things renewed on a schedule, such as road tax, Thailand’s 90-day report or a membership, Renew suggests the next date.'],
    ['Backups and calendars', 'Save everything in one backup file to move to a new phone, encrypted with your passphrase. Or send the dates to Proton Calendar or another calendar app.'],
    ['Private by design', 'No account, no server, no analytics. The app has no internet permission, and Android’s own cloud backup is switched off for it.']
  ],
  need: ['An Android phone or tablet with Android 7 or newer.', 'There’s no web version: Renew needs Android for its reminders, its fingerprint unlock and its screenshot blocking.'],
  install: `<ol class="needlist">
      <li><a href="${RN_APK}"><b>Download Renew ${RN_V}</b></a> (<code translate="no">Renew-${RN_V}.apk</code>, 7.6 MB) from its <a href="https://github.com/Anonaconda-CodeLab/renew/releases/tag/v${RN_V}">release page</a>.</li>
      <li>Open it. Android asks you to allow your browser or file manager to <b>install unknown apps</b>: allow it for this one install.</li>
      <li>Open Renew. The first time you save a card with reminders, Android asks whether Renew may show notifications: choose <b>Allow</b>.</li>
    </ol>
    <p>Or install it from a computer with our <a href="https://install.anonacondacodelab.com">Installer</a>, which checks it’s the official build first. Updates install over the old version; the free app <a href="https://obtainium.imranr.dev">Obtainium</a> can watch <code translate="no">github.com/Anonaconda-CodeLab/renew</code> for them.</p>
    <h3 class="ph">Check that it’s the official build</h3>
    <p>Copies elsewhere are allowed by the licence, so check any APK before you install it. Its SHA-256 checksum must be <code translate="no" class="hash">${RN_SHA}</code> (on a computer: <code translate="no">sha256sum Renew-${RN_V}.apk</code>, or <code translate="no">certutil -hashfile Renew-${RN_V}.apk SHA256</code> on Windows). Every official build is signed with the studio’s key, whose certificate SHA-256 is <code translate="no" class="hash">${STUDIO_CERT}</code>; apps such as AppVerifier show it for an installed app.</p>`,
  perms: {
    intro: 'Renew asks for one permission and is granted three more by Android without asking. It has no internet access.',
    ask: [
      ['Notifications (Android 13 and newer)', 'To show “Renew: 1 reminder” on a reminder day. Asked the first time you save a card with reminders; Settings says if it’s off.']
    ],
    silent: [
      ['Run at start-up', 'So the daily reminder check is set up again after the phone restarts. Renew runs nothing else at start-up.'],
      ['Use biometric hardware, and the older “use fingerprint hardware”', 'Only so Renew can ask Android’s own fingerprint prompt to check it’s you, if you turn on fingerprint unlock. Renew never sees your fingerprint: Android only tells it yes or no.']
    ],
    not: 'No internet: the app has none, and every release is checked for it. No camera (photos come from your phone’s own camera app), no storage, contacts, location or phone access.'
  },
  faq: [
    ['Is Renew really free?', 'Yes. No subscription, no account and no ads. If you find it useful, you can support it on <a href="https://ko-fi.com/anonacondacodelab">Ko-fi</a>.'],
    ['Are my documents uploaded anywhere?', 'No. Renew has no internet permission, so it can’t send anything anywhere. Your cards and photos stay in Renew’s own storage on your phone; use Settings → Backup to keep a copy.'],
    ['Why is there no web version or iPhone app?', 'Renew’s reminders, fingerprint unlock and screenshot blocking need Android. A web page can’t remind you reliably when it’s closed, and we’d rather not offer a weaker version of an app that guards your documents.'],
    ['What if I forget my passphrase?', 'Then nothing can bring your numbers, notes and photos back: not Renew, not us, no one. That is what makes the encryption real. Write it down and keep it somewhere safe. The passphrase is optional: without one, nothing is encrypted and there is nothing to forget.'],
    ['Can someone read my documents from a lost phone?', 'With a passphrase set, your numbers, notes and photos are encrypted, and Renew locks itself a minute after you leave it. Without one, anyone who can unlock your phone can open Renew.'],
    ['Why isn’t it on Google Play?', 'Publishing there means registering with Google and handing over government ID, and Google is extending that check to apps installed from elsewhere. We think you should be able to install software you choose on a phone you own, so we support <a href="https://keepandroidopen.org">Keep Android Open</a> and offer the app directly (<a href="/why/">more on why</a>).'],
    ['Is the code open?', 'Renew is free software under the GNU GPL v3. The <a href="https://github.com/Anonaconda-CodeLab/renew">source code is on GitHub</a>, and every release is built from it automatically, with a checksum to verify the download.']
  ],
  disclaimer: 'Renew is provided as it is, without any warranty. Always check a date Renew read against the paper, and keep track of anything critical in more than one place.'
};
const RM = {
  name: 'Remark', path: '/remark/', appUrl: 'https://remark.anonacondacodelab.com', icon: '/icons/remark.svg', image: '/social/og-remark.jpg',
  category: 'MultimediaApplication', os: 'Android app; any modern browser on Android, iPhone, iPad, Windows, macOS, ChromeOS, Linux',
  browserReq: 'Any modern browser',
  title: 'Remark: add notes, arrows and shapes to photos and screenshots, privately',
  desc: 'Remark lets you write and draw on a photo or a screenshot, then save or share a clean copy: text that reads on any background, arrows, circles, numbers, highlights and covers. Free, open source, and nothing leaves your device.',
  manualDesc: 'marking up a picture, the tools, text that reads anywhere, covers, saving and the settings.',
  lede: 'Add a name or a note to a receipt or a screenshot in seconds, with text that stays readable on any background. Point things out with callouts, arrows, circles, boxes and numbered markers, highlight or draw freehand, and cover a stray detail. Remark saves a fresh copy with the location and phone details removed.',
  needs: 'Free. Works in any modern browser on a phone, tablet or computer. No account, no upload: your pictures never leave your device.',
  isNew: 'Also as an <a href="https://remark.anonacondacodelab.com/android.html">Android app</a>: share pictures to Remark from your gallery or a chat, and it has no internet access at all.',
  links: [['https://remark.anonacondacodelab.com/android.html', 'Android app'], ['/remark/manual/', 'User manual'], ['https://github.com/Anonaconda-CodeLab/remark', 'Source code']],
  shots: [
    ['/screens/remark/1-home.webp', 'Open photos or screenshots: everything stays on your device', 780, 1688],
    ['/screens/remark/2-text.webp', 'Tap where the words go and type: text sits on a label that reads anywhere', 780, 1688],
    ['/screens/remark/3-marked.webp', 'Highlight, circle, an arrow and a cover over the card number', 780, 1688],
    ['/screens/remark/4-ready.webp', 'A brand-new picture, checked and cleaned: ready to save or share', 780, 1688]
  ],
  features: [
    ['Text that reads anywhere', 'Words sit on a label in your colour, with black or white letters, whichever reads better: on a busy photo, a white receipt or a dark screen. English and Thai text look the same on every device.'],
    ['Point things out', 'Callouts, arrows, lines, circles, boxes and numbered markers 1, 2, 3. Delete one and the others count again.'],
    ['Highlight and draw', 'A highlighter that keeps the text underneath readable, and a pen for a tick, an underline or a signature.'],
    ['Cover a stray detail', 'Black, white or the colour around it, so a cover on a receipt barely shows. A cover replaces the pixels underneath and is drawn on top of everything. For faces and card numbers found for you, use Redact.'],
    ['Quick for repeat notes', 'The last few things you typed are offered above the text box, so a name you write on every receipt is one tap. Crop to keep only what matters.'],
    ['A clean copy', 'Your marks are drawn into a brand-new picture, checked pixel by pixel, and cleaned of where the photo was taken and which phone took it. No layers anyone could peel off.'],
    ['Many pictures at once', 'Up to 20 photos or screenshots. In the Android app, share them to Remark from your gallery or a chat; on a computer, paste a screenshot with Ctrl+V.'],
    ['Private by design', 'No account, no server, no analytics. The web app blocks every network connection and the Android app has no internet permission.']
  ],
  need: ['Any modern browser on a phone, tablet or computer: Chrome, Edge, Brave, Firefox or Safari.', 'Or the <a href="https://remark.anonacondacodelab.com/android.html"><b>Android app</b></a>, which adds <b>Share → Remark</b>.', 'Pictures in JPEG, PNG or WebP. HEIC photos need converting to JPEG first.'],
  perms: noPerms('Remark', 'Pictures reach it only when you choose them in Android’s own picker or share them to it, which gives the app that one picture and nothing else.'),
  faq: [
    ['Is Remark really free?', 'Yes. No subscription, no account and no ads. If you find it useful, you can support it on <a href="https://ko-fi.com/anonacondacodelab">Ko-fi</a>.'],
    ['Are my pictures uploaded anywhere?', 'No. Everything happens on your own device. The web app blocks every network connection, and the Android app has no internet permission.'],
    ['Does a highlight or a box hide what’s under it?', 'No: only a cover hides anything. A highlighter, a box, a line or a label still lets things show through. A cover replaces the pixels underneath.'],
    ['I opened Remark from a link in LINE and can’t save', 'LINE’s built-in browser can’t save or share files. Remark shows a banner with <b>Open in your browser</b>: tap it, and everything works.'],
    ['Why isn’t the Android app on Google Play?', 'Publishing there means registering with Google and handing over government ID, and Google is extending that check to apps installed from elsewhere. We think you should be able to install software you choose on a phone you own, so we support <a href="https://keepandroidopen.org">Keep Android Open</a> and offer the app directly (<a href="/why/">more on why</a>). The <a href="https://remark.anonacondacodelab.com/android.html">Android page</a> explains how to install it and check it’s the official build.'],
    ['Is the code open?', 'Remark is free software under the GNU GPL v3. The <a href="https://github.com/Anonaconda-CodeLab/remark">source code is on GitHub</a>, and every Android release is built from it automatically, with a checksum to verify the download.']
  ],
  disclaimer: 'Remark is provided as it is, without any warranty. Check every picture before you share it.'
};
const RX = {
  name: 'Redact', path: '/redact/', appUrl: 'https://redact.anonacondacodelab.com', icon: '/icons/redact.svg', image: '/social/og-redact.jpg',
  category: 'MultimediaApplication', os: 'Android app; any modern browser on Android, iPhone, iPad, Windows, macOS, ChromeOS, Linux',
  browserReq: 'Any modern browser',
  title: 'Redact: cover faces, numbers and names in photos and screenshots, privately',
  desc: 'Redact finds faces, card and phone numbers, email addresses, QR codes and text in your photos and screenshots, and covers them for real before you share. Free, open source, and nothing leaves your device.',
  manualDesc: 'covering a picture, what Redact looks for, the editor, Find words, checking and saving, and what it can’t find for you.',
  lede: 'Before you share a photo or a screenshot, Redact finds the faces, card and phone numbers, email addresses, QR codes and other text in it. You check and add to what it found, and the covers replace the pixels themselves, so they can’t be lifted off.',
  needs: 'Free. Works in any modern browser on a phone, tablet or computer. No account, no upload: your pictures never leave your device, and even the detection runs offline.',
  isNew: 'Also as an <a href="https://redact.anonacondacodelab.com/android.html">Android app</a>: share pictures to Redact from your gallery, and it has no internet access at all.',
  links: [['https://redact.anonacondacodelab.com/android.html', 'Android app'], ['/redact/manual/', 'User manual'], ['https://github.com/Anonaconda-CodeLab/redact', 'Source code']],
  shots: [
    ['/screens/redact/1-home.webp', 'Open photos or screenshots: everything stays on your device', 780, 1688],
    ['/screens/redact/2-found.webp', 'Numbers, emails and codes found and covered; everything else outlined', 780, 1688],
    ['/screens/redact/3-covered.webp', 'Tap an outline to cover it: here the name and address', 780, 1688],
    ['/screens/redact/4-ready.webp', 'Checked pixel by pixel, read again, no hidden data: ready to save', 780, 1688]
  ],
  features: [
    ['Finds what you might miss', 'Faces, card and bank numbers, ID numbers, email addresses, phone numbers, QR codes and barcodes, web addresses, long numbers, and every other piece of text.'],
    ['You stay in charge', 'Choose which kinds are covered straight away; the rest get a dashed outline you cover with a tap. Draw boxes or brush over anything else.'],
    ['Find words', 'Names and addresses can’t be recognised as such, so type them once and Redact finds them in every picture, even when a letter is misread.'],
    ['Covers for real', 'The covers replace the pixels underneath, and a new picture is made only from what you see. Nothing can be lifted off afterwards.'],
    ['Checked before you save', 'The new picture is checked pixel by pixel under every cover, read again for anything new, and checked for hidden data, before Save appears.'],
    ['No hidden details', 'No location, phone model or dates go with the picture: it passes through the same cleaner as Unmarked. Nothing to cover? The original picture is kept byte for byte and only the hidden data is removed.'],
    ['Many pictures at once', 'Up to 20 photos or screenshots at a time. In the Android app, share them to Redact straight from your gallery.'],
    ['Private by design', 'No account, no server, no analytics. The detectors run on your device; the web app blocks every network connection and the Android app has no internet permission.']
  ],
  need: ['Any modern browser on a phone, tablet or computer: Chrome, Edge, Brave, Firefox or Safari.', 'Or the <a href="https://redact.anonacondacodelab.com/android.html"><b>Android app</b></a>, which adds <b>Share → Redact</b>.', 'Pictures in JPEG, PNG or WebP. HEIC photos need converting to JPEG first.'],
  perms: noPerms('Redact', 'Pictures reach it only when you choose them in Android’s own picker or share them to it, which gives the app that one picture and nothing else. The face and text detectors are built into the app and run offline.'),
  faq: [
    ['Is Redact really free?', 'Yes. No subscription, no account and no ads. If you find it useful, you can support it on <a href="https://ko-fi.com/anonacondacodelab">Ko-fi</a>.'],
    ['Are my pictures uploaded anywhere?', 'No. Everything happens on your own device, including finding faces and reading text. The web app blocks every network connection, and the Android app has no internet permission.'],
    ['Does it find everything?', 'No tool does. Faces that are turned away, cut off or partly hidden, handwriting, reflections and things that give away a place without any text can be missed. Check every picture yourself, and cover anything by hand.'],
    ['Why not just draw a black box in any editor?', 'Some editors and file types keep the original underneath, or let a box be moved or removed again. Redact paints the covers into a brand-new picture and checks the result pixel by pixel.'],
    ['Can a mosaic be undone?', 'Software can sometimes recognise faces through a mosaic. Solid covers are the default; use them whenever someone must not be recognised.'],
    ['Why isn’t the Android app on Google Play?', 'Publishing there means registering with Google and handing over government ID, and Google is extending that check to apps installed from elsewhere. We think you should be able to install software you choose on a phone you own, so we support <a href="https://keepandroidopen.org">Keep Android Open</a> and offer the app directly (<a href="/why/">more on why</a>). The <a href="https://redact.anonacondacodelab.com/android.html">Android page</a> explains how to install it and check it’s the official build.'],
    ['Is the code open?', 'Redact is free software under the GNU GPL v3. The <a href="https://github.com/Anonaconda-CodeLab/redact">source code is on GitHub</a>, and every Android release is built from it automatically, with a checksum to verify the download.']
  ],
  disclaimer: 'Redact is provided as it is, without any warranty. It finds a lot, but not everything: check every picture before you share it.'
};
const FB = {
  name: 'Flatbed', path: '/flatbed/', appUrl: 'https://flatbed.anonacondacodelab.com', icon: '/icons/flatbed.svg', image: '/social/og-flatbed.jpg',
  category: 'BusinessApplication', os: 'Android app; any modern browser on Android, iPhone, iPad, Windows, macOS, ChromeOS, Linux',
  browserReq: 'Any modern browser',
  title: 'Flatbed: a free, private document scanner that makes searchable PDFs',
  desc: 'Scan documents with your phone: Flatbed finds the page, flattens and cleans it, reads the text offline and makes a searchable PDF with no hidden details. Free, open source, and nothing leaves your device.',
  manualDesc: 'taking good photos, adjusting pages, making the PDF, reading text, and what it keeps private.',
  lede: 'Photograph a letter, form, receipt or ID. Flatbed finds the page, flattens and straightens it, cleans up shadows, reads the text and makes a PDF you can search and copy from, with no hidden details about you or your phone.',
  needs: 'Free. Works in any modern browser on a phone, tablet or computer. No account, no upload: your pages never leave your device, and even the text is read offline.',
  isNew: 'Also as an <a href="https://flatbed.anonacondacodelab.com/android.html">Android app</a>, with no internet permission and no camera permission: it uses your phone’s own camera app.',
  links: [['https://flatbed.anonacondacodelab.com/android.html', 'Android app'], ['/flatbed/manual/', 'User manual'], ['https://github.com/Anonaconda-CodeLab/flatbed', 'Source code']],
  shots: [
    ['/screens/flatbed/1-home.webp', 'Take a photo or import one, and see why private scanning matters', 780, 1688],
    ['/screens/flatbed/2-crop.webp', 'The page is found for you; drag the corners if needed', 780, 1688],
    ['/screens/flatbed/3-adjust.webp', 'Flattened, straightened and cleaned: shadows and uneven light removed', 780, 1688],
    ['/screens/flatbed/4-private.webp', 'Private by default: what the PDF leaves out, in plain words', 780, 1688],
    ['/screens/flatbed/5-ready.webp', 'A searchable PDF, checked: no hidden data inside', 780, 1688]
  ],
  features: [
    ['Camera or import', 'Take a photo with a live view that outlines the page, or import photos from your gallery. In the Android app, Share → Flatbed works from any app.'],
    ['Finds and flattens the page', 'The corners are found automatically (drag them if needed, with a magnifier), and the page is flattened as if it had been on a scanner’s glass. Slightly tilted lines of text are levelled.'],
    ['Clean pages', 'Enhanced removes shadows and uneven light and makes the paper white; Grey and Black & white for plain text; a contrast slider and 90° turns.'],
    ['Searchable PDFs', 'The text is read and added as an invisible layer, so you can search the PDF and copy its text. Copy or save the text on its own, too.'],
    ['Reads text offline', 'Text recognition runs on your device, with English, French, Spanish, German and Thai built in. Nothing is sent anywhere to be read.'],
    ['Several pages', 'Add as many pages as you need and put them in order. A4, Letter, or the shape of what you scanned, such as a receipt or a card.'],
    ['No hidden details', 'Pages are redrawn from the picture alone, so no location, phone model or time from your photos reaches the PDF. The PDF has no author, app name, dates or document ID.'],
    ['Checked before you save', 'Every PDF goes through the same cleaner as Unmarked and is checked before it’s offered: “Checked: no hidden data in the PDF”.'],
    ['Image-only option', 'Prefer the text not to be copyable, for example on an ID copy? Make a PDF with no text layer at all.'],
    ['Password protection', 'Protect a PDF with a password to open it (AES-256, which every modern PDF reader understands). The password is never stored, so keep it safe: without it nobody can open the PDF, including you.'],
    ['Private by design', 'No account, no server, no analytics. The web app blocks every network connection; the Android app has no internet permission and no camera permission.']
  ],
  need: ['Any modern browser on a phone, tablet or computer: Chrome, Edge, Brave, Firefox or Safari.', 'Or the <a href="https://flatbed.anonacondacodelab.com/android.html"><b>Android app</b></a>, which uses your phone’s own camera app and adds <b>Share → Flatbed</b>.', 'Photos in JPEG, PNG or WebP. HEIC photos need converting to JPEG first.'],
  perms: noPerms('Flatbed', 'To take a photo it asks your phone’s own camera app and gets back only the picture, so it needs no camera permission. Photos you choose come through Android’s own picker, which gives the app that one picture and nothing else.'),
  faq: [
    ['Is Flatbed really free?', 'Yes. No subscription, no account and no ads. If you find it useful, you can support it on <a href="https://ko-fi.com/anonacondacodelab">Ko-fi</a>.'],
    ['Are my documents uploaded anywhere?', 'No. Everything happens on your own device, including reading the text. The web app blocks every network connection, and the Android app has no internet permission, so your pages can’t be sent anywhere.'],
    ['How good is the text recognition?', 'Clear, printed text on a flat, well-lit page is usually read almost perfectly. Small print, creased pages, low light, unusual fonts and tables are harder, and handwriting isn’t read. Check important figures.'],
    ['Which languages can it read?', 'English, French, Spanish, German and Thai, up to two at a time. More may follow.'],
    ['Why doesn’t the Android app need camera permission?', 'It asks your phone’s own camera app to take the photo and hand it over, so Flatbed never controls the camera itself.'],
    ['What can’t it remove?', 'What’s on the page itself: names, numbers, signatures and photos on the document. Cover anything you don’t want to send before you take the photo.'],
    ['Why isn’t the Android app on Google Play?', 'Publishing there means registering with Google and handing over government ID, and Google is extending that check to apps installed from elsewhere. We think you should be able to install software you choose on a phone you own, so we support <a href="https://keepandroidopen.org">Keep Android Open</a> and offer the app directly (<a href="/why/">more on why</a>). The <a href="https://flatbed.anonacondacodelab.com/android.html">Android page</a> explains how to install it and check it’s the official build.'],
    ['Is the code open?', 'Flatbed is free software under the GNU GPL v3. The <a href="https://github.com/Anonaconda-CodeLab/flatbed">source code is on GitHub</a>, and every Android release is built from it automatically, with a checksum to verify the download.']
  ],
  disclaimer: 'Flatbed is provided as it is, without any warranty. Check the PDF, and the recognised text, before you send anything important.'
};
const UN = {
  name: 'Unmarked', path: '/unmarked/', appUrl: 'https://unmarked.anonacondacodelab.com', icon: '/icons/unmarked.svg', image: '/social/og-unmarked.jpg',
  category: 'SecurityApplication', os: 'Android app; any modern browser on Android, iPhone, iPad, Windows, macOS, ChromeOS, Linux',
  browserReq: 'Any modern browser',
  title: 'Unmarked: free, private removal of hidden data from photos and PDFs',
  desc: 'See and remove the hidden data in your photos and PDFs: location, phone model, names, serial numbers, comments and earlier versions. Free, open source, and your files never leave your device.',
  manualDesc: 'what it finds and removes in photos and PDFs, the options, and what it can’t remove.',
  lede: 'Photos and documents carry details you can’t see: where a photo was taken, which phone took it, who wrote a document and what was deleted from it. Unmarked shows you what’s there and makes a clean copy without it.',
  needs: 'Free. Works in any modern browser on a phone, tablet or computer, and offline. No account, no upload: your files never leave your device.',
  isNew: 'The <a href="https://unmarked.anonacondacodelab.com/android.html">Android app</a>: share photos and PDFs to Unmarked straight from your gallery or any other app. It has no internet access at all.',
  links: [['https://unmarked.anonacondacodelab.com/android.html', 'Android app'], ['/unmarked/manual/', 'User manual'], ['https://github.com/Anonaconda-CodeLab/unmarked', 'Source code']],
  shots: [
    ['/screens/unmarked/1-home.webp', 'Choose photos or PDFs, as many as you like at once', 780, 1688],
    ['/screens/unmarked/2-found.webp', 'What’s inside, most revealing first: here the location, names and a serial number', 780, 1688],
    ['/screens/unmarked/3-pdf.webp', 'PDFs: earlier versions, authors and more, with a choice for attachments, scripts and comments', 780, 1688],
    ['/screens/unmarked/4-clean.webp', 'Clean copies, each checked again, ready to save one by one or as a zip', 780, 1688],
    ['/screens/unmarked/5-uses.webp', 'Why it matters, and what no tool can remove for you', 780, 1688]
  ],
  features: [
    ['See what’s hidden', 'Each file is checked and its hidden data listed in plain words, most revealing first: location, names, phone or camera, serial numbers, dates, comments and more.'],
    ['Photos: lossless', 'JPEG, PNG and WebP. The hidden data is cut out and the picture itself is copied unchanged, so there is no loss of quality. Only the rotation and colour profile stay, so the photo still looks right.'],
    ['Location and more', 'GPS position and place names, owner and author names, phone model and serial numbers, dates and time zone, edit history, and the embedded thumbnail that can still show what you cropped out.'],
    ['Motion photos', 'The short video clip some phones attach to a photo is removed too.'],
    ['PDFs', 'Author and app details, earlier saved versions that can hold deleted text, private editing data, page thumbnails and camera data in placed photos. You choose whether attachments, scripts and comments go.'],
    ['Checked twice', 'Every clean copy is inspected again before it’s offered, and anything left is reported.'],
    ['Many files at once', 'Clean a whole batch in one go, mixing photos and PDFs, and save each file or all of them in one zip.'],
    ['Your choice', 'Keep the date taken or a copyright notice if you want them, and give files plain names: a name like IMG_20261024_143512.jpg reveals the date too.'],
    ['Private by design', 'No account, no server, no analytics. The web app blocks every network connection, and the Android app has no internet permission. Your original files are never changed.']
  ],
  need: ['Any modern browser on a phone, tablet or computer: Chrome, Edge, Brave, Firefox or Safari.', 'Or the <a href="https://unmarked.anonacondacodelab.com/android.html"><b>Android app</b></a>, which adds <b>Share → Unmarked</b> from any app.', 'Photos in JPEG, PNG or WebP, or PDF documents. HEIC photos, encrypted PDFs and videos aren’t supported yet.'],
  perms: noPerms('Unmarked', 'Files reach it only when you choose them in Android’s own picker or share them to it, which gives the app that one file and nothing else.'),
  faq: [
    ['Is Unmarked really free?', 'Yes. No subscription, no account and no ads. If you find it useful, you can support it on <a href="https://ko-fi.com/anonacondacodelab">Ko-fi</a>.'],
    ['Are my files uploaded anywhere?', 'No. Everything happens on your own device. The web app blocks every network connection, and the Android app has no internet permission, so your files can’t be sent anywhere.'],
    ['Doesn’t social media remove this anyway?', 'The big social networks usually do. Email, cloud links, “send as file” in chat apps, and many forums and marketplaces pass it on untouched.'],
    ['Does it change my original file?', 'No. Unmarked always makes a clean copy. Your original, your gallery and your cloud backups keep their data, so share the clean copy.'],
    ['Will the photo look worse?', 'No. Photos are cleaned without recompressing them: the picture data is copied exactly as it was.'],
    ['What can’t it remove?', 'Anything you can see: faces, street signs, house numbers, number plates or text on a page. Crop or cover those first. It also can’t change copies already shared.'],
    ['Why isn’t the Android app on Google Play?', 'Publishing there means registering with Google and handing over government ID, and Google is extending that check to apps installed from elsewhere. We think you should be able to install software you choose on a phone you own, so we support <a href="https://keepandroidopen.org">Keep Android Open</a> and offer the app directly (<a href="/why/">more on why</a>). The <a href="https://unmarked.anonacondacodelab.com/android.html">Android page</a> explains how to install it and check it’s the official build.'],
    ['Is the code open?', 'Unmarked is free software under the GNU GPL v3. The <a href="https://github.com/Anonaconda-CodeLab/unmarked">source code is on GitHub</a>, and every Android release is built from it automatically, with a checksum to verify the download.']
  ],
  disclaimer: 'Unmarked is provided as it is, without any warranty. It removes the hidden data it knows about, but no tool can promise to find everything. Check the clean copy before you share anything sensitive.'
};
const SP = {
  name: 'Still Point', path: '/still-point/', appUrl: 'https://stillpoint.anonacondacodelab.com', icon: '/icons/still-point.svg', image: '/social/og-still-point.jpg',
  os: 'Android app; Android (Chrome or Chromium), Windows, macOS, ChromeOS, Linux',
  browserReq: 'Requires Web Bluetooth (Google Chrome or Chromium) and a Polar H10 or standard Bluetooth chest strap',
  title: 'Still Point: free HRV and breathing app for the Polar H10 and other chest straps',
  desc: 'A free, private morning HRV reading, standing test and calm breathing guide for the Polar H10 or any standard Bluetooth chest strap. Compares you with your own baseline. No account; your data stays on your phone.',
  manualDesc: 'morning HRV readings, the standing test, breathing, trends and importing from Elite HRV.',
  lede: 'A calm morning check-in with your Polar H10 or any standard Bluetooth chest strap. Take a two-minute heart rate variability reading, see how it compares with your own usual range, and breathe slowly with a soothing guide.',
  needs: 'Free. Runs in Google Chrome or Chromium on Android, or Chrome and Edge on a computer. No account, nothing uploaded. For general wellness only; not a medical device.',
  isNew: 'The <a href="https://stillpoint.anonacondacodelab.com/android.html">Android app</a>: readings, breathing sessions and chimes keep going with the screen off, and it has no internet access at all.',
  links: [['https://stillpoint.anonacondacodelab.com/android.html', 'Android app'], ['/still-point/manual/', 'User manual'], ['https://github.com/Anonaconda-CodeLab/still-point', 'Source code']],
  shots: [
    ['/screens/still-point/1-home.webp', 'Choose a morning reading, a standing test, a spot check or breathing', 780, 1688],
    ['/screens/still-point/2-reading.webp', 'Live heart rate during a reading: each breath shows as a wave', 780, 1688],
    ['/screens/still-point/3-result.webp', 'Your score against your own usual range, with training guidance', 780, 1688],
    ['/screens/still-point/4-beat-by-beat.webp', 'The whole reading beat by beat, the standing test and the beat-to-beat pattern', 780, 1688],
    ['/screens/still-point/5-breathe.webp', 'A soothing breathing guide, here at 5.5 breaths a minute', 780, 1688],
    ['/screens/still-point/6-trends.webp', 'Trends in plain language, your week, and what affects your HRV', 780, 1688]
  ],
  features: [
    ['Morning HRV reading', '1 to 5 minutes, lying, sitting or standing, from the strap’s beat-to-beat intervals. You get lnRMSSD, RMSSD, resting heart rate, breathing rate and a 0–100 score, with glitches and skipped beats left out.'],
    ['Compared with you, not with others', 'After 7 mornings, your 7-day average is compared with your own 60-day usual range: lower than usual, in your usual range or higher than usual, explained in plain words. HRV varies too much between healthy people for population grades to mean much.'],
    ['Standing test', 'An optional orthostatic test after the morning reading: your heart-rate jump on standing, where it settles, and the 30:15 ratio, tracked over time.'],
    ['Your nervous system', 'Once your baseline is ready, each clean morning reading shows both sides of your nervous system, rest-and-recover and fight-or-flight, compared with your own usual.'],
    ['Control pause', 'An optional short, gentle breath hold from the Buteyko method, off unless you switch it on: after the morning reading, any time from the home screen, or before and after a breathing session. Only morning results count towards your usual value; Trends charts them beside your HRV and resting heart rate.'],
    ['Breathing guide', 'A calm, glowing pacer from 3 to 7 breaths a minute in half steps, box breathing, 4-7-8 or your own timings, with soft chimes. With the strap on, watch your heart rate rise and fall with each breath.'],
    ['Resonance pace test', 'Guides you through five paces for two minutes each and finds the pace at which your heart rate swings most with your breath.'],
    ['Open sessions', 'Meditate with no guide at all while your heart rate and HRV are tracked quietly, with a start-versus-end summary.'],
    ['Trends that talk', 'Charts of your score, usual range and resting heart rate, a weekly summary, and comments such as “lower than usual for 5 days” or “heart rate up, HRV down”.'],
    ['What affects you', 'Optional tags (alcohol, poor sleep, hard training, stress…), sleep score and hours slept. After a few weeks the app shows how each relates to your HRV.'],
    ['Training guidance', 'A daily suggestion based on published HRV-guided training research: go as planned, keep it easy, or rest.'],
    ['Import from Elite HRV', 'Bring your Elite HRV history across from its export. Every reading is recalculated with Still Point’s own method, so your baseline is ready on day one.'],
    ['Private by design', 'No account, no server, no analytics. Everything stays in your browser on your phone; export a backup or a spreadsheet whenever you like.'],
    ['Works with most chest straps', 'A Polar H10 or any strap that sends the standard Bluetooth heart-rate signal with beat-to-beat intervals. Each reading notes the strap, and Trends tells you if your baseline mixes straps.'],
    ['Try it without a strap', 'A simulated strap lets you explore every screen before you buy a strap.']
  ],
  need: ['A <b>Polar H10</b> or <b>any standard Bluetooth chest strap</b> that sends beat-to-beat intervals, such as a Garmin HRM-Dual or HRM-Pro, Wahoo TICKR, Coospo, Magene or Decathlon strap (a Polar H9 also works).', '<b>Google Chrome or Chromium on Android</b>, or Chrome or Edge on Windows, macOS, ChromeOS or Linux.', 'Or the <a href="https://stillpoint.anonacondacodelab.com/android.html"><b>Android app</b></a>, which needs no browser at all.', 'iPhone and iPad aren’t supported: Apple doesn’t allow websites to use Bluetooth.'],
  perms: strapPerms('Still Point', 'a reading, breathing session or meditation', 'For the optional gentle buzz with each breath, and the cue to stand up in the standing test.'),
  faq: [
    ['Which heart-rate straps work?', 'The Polar H10, and any chest strap that sends the standard Bluetooth heart-rate signal with beat-to-beat intervals: for example Garmin HRM-Dual and HRM-Pro, Wahoo TICKR, and straps from Coospo, Magene and Decathlon. Many watches that broadcast heart rate send heart rate only, without the beat-to-beat data HRV needs; Still Point tells you if a device can’t be used for readings.'],
    ['Is Still Point really free?', 'Yes. There is no subscription, no account and no ads. If you find it useful, you can support it on <a href="https://ko-fi.com/anonacondacodelab">Ko-fi</a>.'],
    ['Where is my data stored?', 'Only in your browser on your own device. Nothing is uploaded anywhere. Use <i>Save all to file</i> to keep a backup or move to another phone.'],
    ['How is the HRV score calculated?', 'It is lnRMSSD, the standard measure for short readings, on a 0–100 scale (lnRMSSD × 100 / 6.5). On clean readings it matches the HRV number in Elite HRV.'],
    ['Can I move from Elite HRV?', 'Yes. Request your data export in Elite HRV, then choose the downloaded .zip in Still Point’s settings. Your readings are recalculated and your baseline is ready immediately.'],
    ['Does it work on iPhone?', 'Not at the moment. Safari and every other iPhone browser block Bluetooth for websites.'],
    ['Can I install it like an app?', 'Yes: install the <a href="https://stillpoint.anonacondacodelab.com/android.html">Android app</a>, which keeps going with the screen off, or in Chrome on Android tap <i>Install</i> in the web app. Either way it gets its own icon and works offline.'],
['Why isn’t the Android app on Google Play?', 'Publishing there means registering with Google and handing over government ID, and Google is extending that check to apps installed from elsewhere. We think you should be able to install software you choose on a phone you own, so we support <a href="https://keepandroidopen.org">Keep Android Open</a> and offer the app directly (<a href="/why/">more on why</a>). The <a href="https://stillpoint.anonacondacodelab.com/android.html">Android page</a> explains how to install it and check it’s the official build.'],
    ['Is the code open?', 'Still Point is free software under the GNU GPL v3. The <a href="https://github.com/Anonaconda-CodeLab/still-point">source code is on GitHub</a>, and every Android release is built from it automatically, with a checksum to verify the download.'],
    ['Is it a medical device?', 'No. Still Point is for general wellness, relaxation and training. It cannot diagnose or rule out any condition. If you feel unwell, see a doctor.']
  ],
  disclaimer: 'Still Point is for general wellness only and is not a medical device. Slow breathing can make some people light-headed; stop and breathe normally if it does.'
};
const RD = {
  name: 'Rounds', path: '/rounds/', appUrl: 'https://rounds.anonacondacodelab.com', icon: '/icons/rounds.svg', image: '/social/og-rounds.jpg',
  category: 'SportsApplication', os: 'Android app; any modern browser on Android, iPhone, iPad, Windows, macOS, ChromeOS, Linux',
  browserReq: 'Any modern browser. Optional heart rate needs Web Bluetooth (Chrome or Chromium, or Bluefy on iPhone)',
  title: 'Rounds: a free, loud interval timer for HIIT, Tabata and boxing',
  desc: 'A loud, clear interval timer with 16 presets (Tabata, EMOM, 4 × 4, boxing rounds and more) or your own timers, and optional heart-rate zones. Free, no account, no ads, works offline.',
  manualDesc: 'presets, building your own timers, the beeps, spoken cues, heart rate and zones, and backing up your timers.',
  lede: 'A loud, clear interval timer. Pick one of 16 presets or build your own, press play, and follow the beeps. The whole screen changes colour with each round, so you can read it from across the room.',
  needs: 'Free. Works in any modern browser on a phone, tablet or computer, and offline once added to your home screen. No account, no ads, no tracking.',
  isNew: 'The <a href="https://rounds.anonacondacodelab.com/android.html">Android app</a>: beeps and voice cues keep going with the screen off, and it has no internet access at all.',
  links: [['https://rounds.anonacondacodelab.com/android.html', 'Android app'], ['/rounds/manual/', 'User manual'], ['https://github.com/Anonaconda-CodeLab/rounds', 'Source code']],
  shots: [
    ['/screens/rounds/1-home.webp', 'Favourites, your own timers and 16 presets, sorted by goal or hardest first', 780, 1688],
    ['/screens/rounds/2-about.webp', 'Every preset explains what it is, how to do it, why it works and where it comes from', 780, 1688],
    ['/screens/rounds/3-work.webp', 'Work: the whole screen turns orange; with a strap, the ring around it shows your heart-rate zone', 780, 1688],
    ['/screens/rounds/4-rest.webp', 'Rest: green, with what comes next, and your zone as you recover', 780, 1688],
    ['/screens/rounds/5-editor.webp', 'Build your own: work, rest, rounds, sets, warm-up, cool-down and exercise names', 780, 1688],
    ['/screens/rounds/6-finish.webp', 'Done: work rounds and time, your heart rate and the time you spent in each zone', 780, 1688]
  ],
  features: [
    ['Beeps you can’t miss', 'Three short beeps count you into and out of every work round, then a long high beep for go and a long low beep for stop. They are scheduled on the audio clock, so they stay on time.'],
    ['16 presets', 'Tabata, the One-Minute Workout, Gibala intervals, the Little method, 10-20-30, 4 × 4 Norwegian, tempo intervals, a pyramid, fartlek, 30 / 30, EMOM, AMRAP, HIIT 40 / 20, boxing rounds and a core circuit.'],
    ['Sorted for you', 'Filter the presets by goal: short on time, heart and endurance, fitness and VO₂max, speed and power, or circuits and strength. Or sort them from hardest to easiest.'],
    ['Explained, with sources', 'Each preset says what it is, how to do it and why it works, with the research it comes from.'],
    ['Build your own', 'Work, rest, rounds, sets with a longer break between them, warm-up and cool-down. Custom steps handle patterns like 10-20-30 or a pyramid, and exercise names are shown in each work round.'],
    ['Readable from across the room', 'Big numbers, a ring that empties as the time runs down, and a full-screen colour for each phase: work, rest, set break, warm-up and cool-down.'],
    ['Spoken cues and vibration', 'Optional voice cues (“Work”, “Rest”, “Round 3 of 8” and exercise names), a buzz at each change, and a halfway beep in long work rounds.'],
    ['Heart rate and zones (optional)', 'Connect any standard Bluetooth heart-rate strap or watch: Polar, Garmin, Wahoo, Coospo and most others. See your heart rate live and, with your max heart rate set (or estimated from your age), your training zone in a ring around the timer. Afterwards: your average, peak and time in each zone. Shown only, never saved or sent.'],
    ['Favourites and backup', 'Star the timers you use most to keep them at the top. Save all your timers to a file and import them on another phone or browser.'],
    ['Private and offline', 'No account, no server, no analytics. Your timers stay on your device, and it works without a connection once added to your home screen.']
  ],
  need: ['Any modern browser on a phone, tablet or computer, or the <a href="https://rounds.anonacondacodelab.com/android.html"><b>Android app</b></a>.', 'For heart rate (optional): a Bluetooth heart-rate strap or watch, and <b>Chrome or Chromium on Android</b> or a computer, or the free <b>Bluefy</b> browser on iPhone and iPad.'],
  perms: strapPerms('Rounds', 'a workout', 'For the buzz at each change of interval, if you turn it on.'),
  faq: [
    ['Is Rounds really free?', 'Yes. No subscription, no account and no ads. If you find it useful, you can support it on <a href="https://ko-fi.com/anonacondacodelab">Ko-fi</a>.'],
    ['Why can’t I hear the beeps?', 'Turn up the phone’s <i>media</i> volume (not the ringer), and check the phone isn’t muting media. <i>Test the beeps</i> in Settings plays them all.'],
    ['Does it keep going when the screen is off?', 'In a browser, keep the screen on: Rounds does this for you while a timer runs, because browsers pause pages in the background. The <a href="https://rounds.anonacondacodelab.com/android.html">Android app</a> keeps the beeps and voice cues going with the screen off.'],
    ['Where are my timers stored?', 'Only in your browser on your own device. Use <i>Save timers to file</i> in Settings to keep a backup or move them to another phone.'],
    ['Does it work on iPhone?', 'Yes, the timer works in Safari and any other browser. For heart rate, use the free Bluefy browser, because Safari can’t use Bluetooth.'],
    ['Can I install it like an app?', 'Yes: install the <a href="https://rounds.anonacondacodelab.com/android.html">Android app</a>, or use <i>Add to home screen</i> or <i>Install app</i> in your browser’s menu. It gets its own icon, opens full screen and works offline.'],
    ['Why isn’t the Android app on Google Play?', 'Publishing there means registering with Google and handing over government ID, and Google is extending that check to apps installed from elsewhere. We think you should be able to install software you choose on a phone you own, so we support <a href="https://keepandroidopen.org">Keep Android Open</a> and offer the app directly (<a href="/why/">more on why</a>). The <a href="https://rounds.anonacondacodelab.com/android.html">Android page</a> explains how to install it and check it’s the official build.'],
    ['Is the code open?', 'Rounds is free software under the GNU GPL v3. The <a href="https://github.com/Anonaconda-CodeLab/rounds">source code is on GitHub</a>, and every Android release is built from it automatically, with a checksum to verify the download.']
  ],
  disclaimer: 'High-intensity intervals are very demanding. If you are new to hard exercise or have a heart condition, check with a doctor first, and build up gradually. Stop if you feel unwell.'
};
const LO = {
  name: 'Lead One ECG', path: '/lead-one/', appUrl: 'https://leadone.anonacondacodelab.com', icon: '/icons/lead-one.svg', image: '/social/og-lead-one.jpg', wide: true,
  title: 'Lead One ECG: free ECG and HRV reports from a Polar H10',
  desc: 'Record a single-lead ECG with a Polar H10 chest strap and get a clear, graded A4 report with rhythm, HRV, breathing and recovery. Free, no account, runs in your browser.',
  manualDesc: 'recording an ECG, training tests, reading your report and keeping your data safe.',
  lede: 'Turn a Polar H10 chest strap into a single-lead ECG recorder. Record for a few minutes or all night, then get a clear, multi-page report you can save as a PDF.',
  needs: 'Free. Runs in Google Chrome or Chromium on Android, Chrome and Edge on a computer, or Bluefy on iPhone and iPad. No account, nothing uploaded. For wellness and education only; not a medical device.',
  isNew: 'The <a href="https://leadone.anonacondacodelab.com/android.html">Android app</a>: keeps recording with the screen off, and has no internet access at all.',
  links: [['https://leadone.anonacondacodelab.com/android.html', 'Android app'], ['/lead-one/manual/', 'User manual'], ['https://github.com/Anonaconda-CodeLab/lead-one-ecg', 'Source code']],
  shots: [
    ['/screens/lead-one/app-home.webp', 'Set the context and position, then start recording', 780, 1688],
    ['/screens/lead-one/app-recording.webp', 'Live ECG, heart rate, signal quality and breathing while recording', 780, 1688],
    ['/screens/lead-one/report-summary.webp', 'The report’s summary page, graded against norms for your age and sex', 909, 1287],
    ['/screens/lead-one/report-plain-language.webp', 'What this means for you, in plain language', 909, 1287],
    ['/screens/lead-one/report-strips.webp', 'ECG strips on standard 25 mm/s paper', 909, 1287]
  ],
  features: [
    ['Record from your strap', 'ECG at 130 Hz, the strap’s beat-to-beat intervals and its accelerometer, all at once. Auto-stop from 1 minute to 8 hours, pause and resume, automatic reconnection and crash-safe storage.'],
    ['A report people can read', 'A printable A4 report with a plain-language page, four-level grading against age-, sex- and position-specific norms, detail pages for clinicians and ECG strips on standard paper.'],
    ['Many measurements', 'Heart rate and rhythm, ectopic beats and pauses, RMSSD, SDNN, pNN50, SD1/SD2, LF/HF, breathing rate from chest movement, QRS width, QT/QTc, T-wave shape and heart-rate recovery.'],
    ['Context-aware', 'Tag each recording as a morning baseline, training, evening, meditation, sleep or rest, with a body position and notes; reference ranges and interpretation adapt.'],
    ['Interval timer', 'Plan your work rounds and rests, then Start intervals: a 3-2-1 count, beeps and vibrations for every round and rest, and recovery starts by itself. The report shows exactly where each round fell.'],
    ['Training tests', 'Maximum heart rate from your own data, a Max HR ramp test and an LTHR test with step cues, training zones, and heart-rate recovery after exercise.'],
    ['Your own baseline', 'After five readings of the same kind, each new one is compared with your usual range, with trend charts and commentary.'],
    ['Private by design', 'No account, no server, no analytics. Recordings live in your browser; export them for backups or to move to another device.'],
    ['Sample reports', 'Open synthetic sample reports to see exactly what you’ll get before you record.']
  ],
  need: ['A <b>Polar H10</b> chest strap.', '<b>Google Chrome or Chromium on Android</b>, or Chrome or Edge on Windows, macOS, ChromeOS or Linux.', 'On <b>iPhone and iPad</b>, the free <b>Bluefy</b> browser from the App Store (Safari can’t use Bluetooth).', 'Or the <a href="https://leadone.anonacondacodelab.com/android.html"><b>Android app</b></a>, which needs no browser at all.'],
  perms: strapPerms('Lead One', 'a recording', 'For the buzzes that guide the timed tests, such as the stand-up test and the ramp test.'),
  faq: [
    ['Is Lead One ECG free?', 'Yes. No subscription, no account and no ads. If you find it useful, you can support it on <a href="https://ko-fi.com/anonacondacodelab">Ko-fi</a>.'],
    ['How long can I record?', 'From one minute up to 8 hours, so overnight recordings work. Keep the phone on charge with the page open.'],
    ['Can I save the report as a PDF?', 'Yes. Tap <i>Save as PDF</i> and choose “Save as PDF” as the printer.'],
    ['Where are my recordings stored?', 'Only in your browser on your own device. Nothing is uploaded. Export your history to keep a backup.'],
    ['Does it work on iPhone?', 'Yes, in the free Bluefy browser from the App Store. Safari and the other iPhone browsers block Bluetooth for websites, so they can’t connect to the strap.'],
    ['Why isn’t the Android app on Google Play?', 'Publishing there means registering with Google and handing over government ID, and Google is extending that check to apps installed from elsewhere. We think you should be able to install software you choose on a phone you own, so we support <a href="https://keepandroidopen.org">Keep Android Open</a> and offer the app directly (<a href="/why/">more on why</a>). The <a href="https://leadone.anonacondacodelab.com/android.html">Android page</a> explains how to install it and check it’s the official build.'],
    ['Is the code open?', 'Yes. Lead One ECG is free software under the GNU GPL v3. The <a href="https://github.com/Anonaconda-CodeLab/lead-one-ecg">source code is on GitHub</a>, and every Android release is built from it automatically, with a checksum to verify the download.'],
    ['Is it a medical device?', 'No. Lead One ECG is for general wellness, training and education. A chest strap records one ECG lead and cannot diagnose or rule out heart conditions. If you feel unwell, call your local emergency number.']
  ],
  disclaimer: 'Lead One ECG is for general wellness and education only and is not a medical device. It cannot diagnose or rule out any condition. If you have chest pain, fainting, severe breathlessness or a racing or very irregular heartbeat, seek medical care immediately.'
};

out('renew/index.html', appPage(RN));
out('remark/index.html', appPage(RM));
out('redact/index.html', appPage(RX));
out('flatbed/index.html', appPage(FB));
out('unmarked/index.html', appPage(UN));
out('rounds/index.html', appPage(RD));
out('still-point/index.html', appPage(SP));
out('lead-one/index.html', appPage(LO));
for (const [a, f, dir] of [[RN, rnManual, 'renew'], [RM, rmManual, 'remark'], [RX, rxManual, 'redact'], [FB, fbManual, 'flatbed'], [UN, unManual, 'unmarked'], [RD, rdManual, 'rounds'], [SP, spManual, 'still-point'], [LO, loManual, 'lead-one']]) {
  if (f && existsSync(f)) out(dir + '/manual/index.html', manualPage(a, readFileSync(f, 'utf8')));
  else if (f) console.warn(`skipped ${dir}/manual: ${f} not found`);
}
const urls = ['/', '/why/', '/blog/', '/blog/how-our-apps-are-made/', '/renew/', '/renew/manual/', '/remark/', '/remark/manual/', '/redact/', '/redact/manual/', '/flatbed/', '/flatbed/manual/', '/unmarked/', '/unmarked/manual/', '/rounds/', '/rounds/manual/', '/still-point/', '/still-point/manual/', '/lead-one/', '/lead-one/manual/'];
const today = new Date().toISOString().slice(0, 10);
out('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `  <url><loc>${SITE}${u}</loc><lastmod>${today}</lastmod></url>`).join('\n')}\n</urlset>\n`);
out('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
console.log('wrote', urls.length, 'pages, sitemap.xml and robots.txt');
