/* =========================================================
   Dole Open 2026 — page Joueurs (Masters +2100)
   Charge players.json, affiche stats, têtes d'affiche,
   et une liste filtrable / cherchable.
   ========================================================= */

const T = (k) => (typeof window.t === 'function' ? window.t(k) : k);

let TOURNAMENTS = [];
let activeTournament = 0;
let PLAYERS = [];          // players of the active tournament
let filterTitle = 'all';
let query = '';

document.addEventListener('DOMContentLoaded', boot);
window.addEventListener('langchange', () => { if (PLAYERS.length) { renderStats(); renderSeeds(); renderTable(); } });

async function boot() {
  try {
    const res = await fetch('players.json', { cache: 'no-store' });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const data = await res.json();
    // supports both the multi-tournament shape and a legacy single list
    TOURNAMENTS = data.tournaments || [{ id: 'main', name: '', players: data.players || [] }];
  } catch (err) {
    document.getElementById('playersBody').innerHTML =
      `<tr><td colspan="6" class="muted" style="padding:24px">${escapeHtml(T('cl.err').replace('{m}', err.message))}</td></tr>`;
    return;
  }
  buildSelector();
  wireControls();
  selectTournament(0);
}

function buildSelector() {
  const seg = document.getElementById('tournamentSeg');
  if (!seg || TOURNAMENTS.length < 2) return;
  seg.innerHTML = '';
  TOURNAMENTS.forEach((t, i) => {
    const b = document.createElement('button');
    b.textContent = t.name;
    b.className = i === activeTournament ? 'active' : '';
    b.onclick = () => selectTournament(i);
    seg.appendChild(b);
  });
}

function selectTournament(i) {
  activeTournament = i;
  PLAYERS = TOURNAMENTS[i].players || [];
  // reset filters when switching
  filterTitle = 'all'; query = '';
  const search = document.getElementById('playerSearch'); if (search) search.value = '';
  document.querySelectorAll('#titleFilter button').forEach(b => b.classList.toggle('active', b.dataset.f === 'all'));
  [...document.getElementById('tournamentSeg').children].forEach((b, j) => b.classList.toggle('active', j === i));
  renderStats();
  renderSeeds();
  renderTable();
}

function renderStats() {
  const gm = PLAYERS.filter(p => p.title === 'GM').length;
  const top = PLAYERS.reduce((m, p) => Math.max(m, p.elo || 0), 0);
  const feds = new Set(PLAYERS.map(p => p.fed).filter(Boolean)).size;
  document.getElementById('statPlayers').textContent = PLAYERS.length;
  document.getElementById('statGm').textContent = gm;
  document.getElementById('statTop').textContent = top || '—';
  document.getElementById('statFeds').textContent = feds;

  // GM stat only shown when there are grandmasters (i.e. the Masters)
  const gmBlock = document.getElementById('statGmBlock');
  const statsWrap = gmBlock.closest('.wrap');
  if (gm > 0) {
    gmBlock.style.display = '';
    statsWrap.classList.remove('three');
  } else {
    gmBlock.style.display = 'none';
    statsWrap.classList.add('three');
  }
}

function isMasters() {
  return (TOURNAMENTS[activeTournament] || {}).id === 'masters';
}

function renderSeeds() {
  // top seeds (Têtes d'affiche) shown for the Masters only
  const section = document.getElementById('seedsSection');
  if (section) section.style.display = isMasters() ? '' : 'none';
  if (!isMasters()) return;

  const wrap = document.getElementById('topSeeds');
  const seeds = [...PLAYERS].sort((a, b) => (b.elo || 0) - (a.elo || 0)).slice(0, 3);
  wrap.innerHTML = seeds.map((p, i) => `
    <div class="card seed">
      <div class="seed-rank">${i + 1}</div>
      <div class="seed-flag">${flag(p.fed)}</div>
      <h3>${prettyName(p.name)}</h3>
      <p class="muted mt-0">${p.title ? `<span class="title-badge">${p.title}</span>` : ''}${p.fed || ''}</p>
      <p class="seed-elo">${p.elo || '—'}<span class="muted" style="font-size:.7rem; letter-spacing:.1em"> ELO</span></p>
    </div>`).join('');
}

function wireControls() {
  const search = document.getElementById('playerSearch');
  search.addEventListener('input', () => { query = search.value.trim().toLowerCase(); renderTable(); });
  document.getElementById('titleFilter').addEventListener('click', e => {
    const btn = e.target.closest('button'); if (!btn) return;
    filterTitle = btn.dataset.f;
    [...e.currentTarget.children].forEach(b => b.classList.toggle('active', b === btn));
    renderTable();
  });
}

function matches(p) {
  if (filterTitle === 'GM' && p.title !== 'GM') return false;
  if (filterTitle === 'titled' && !p.title) return false;
  if (query) {
    const hay = (p.name + ' ' + (p.fed || '') + ' ' + (p.title || '')).toLowerCase();
    if (!hay.includes(query)) return false;
  }
  return true;
}

function renderTable() {
  const body = document.getElementById('playersBody');
  const rows = PLAYERS.filter(matches);
  const count = document.getElementById('resultCount');
  count.textContent = `${rows.length} ${T('jo.showing')}`;

  if (!rows.length) {
    body.innerHTML = `<tr><td colspan="6" class="muted" style="padding:24px">${T('jo.none')}</td></tr>`;
    return;
  }
  body.innerHTML = rows.map(p => `
    <tr>
      <td class="num muted">${p.rank}</td>
      <td class="num">${p.title ? `<span class="title-badge">${p.title}</span>` : ''}</td>
      <td class="name">${prettyName(p.name)}</td>
      <td class="num pts">${p.elo || '—'}</td>
      <td class="num">${flag(p.fed)} ${p.fed || ''}</td>
      <td class="num muted" style="font-size:.82rem">${p.cat || ''}</td>
    </tr>`).join('');
}

/* ---------- helpers ---------- */
// "NEPOMNIACHTCHI Ian" -> "Nepomniachtchi Ian" (capitalise the SURNAME nicely)
function prettyName(name) {
  return escapeHtml(name).replace(/\b([A-ZÀ-Ý][A-ZÀ-Ý'’.-]{1,})\b/g, w =>
    w.charAt(0) + w.slice(1).toLowerCase());
}

// IOC/FIDE 3-letter code -> flag emoji (best effort; falls back to nothing)
const IOC2ISO = {
  RUS:'RU',IRI:'IR',UKR:'UA',ARM:'AM',IND:'IN',USA:'US',FRA:'FR',POL:'PL',MGL:'MN',
  UZB:'UZ',ITA:'IT',ISR:'IL',GER:'DE',ESP:'ES',ENG:'GB',NED:'NL',SVK:'SK',CZE:'CZ',
  ROU:'RO',HUN:'HU',TUR:'TR',NOR:'NO',SWE:'SE',DEN:'DK',BEL:'BE',SUI:'CH',AUT:'AT',
  POR:'PT',GRE:'GR',GEO:'GE',AZE:'AZ',KAZ:'KZ',CHN:'CN',VIE:'VN',MAS:'MY',PHI:'PH',
  INA:'ID',SGP:'SG',EGY:'EG',MAR:'MA',ALG:'DZ',TUN:'TN',RSA:'ZA',BRA:'BR',ARG:'AR',
  PER:'PE',CHI:'CL',COL:'CO',MEX:'MX',CAN:'CA',CUB:'CU',CRO:'HR',SRB:'RS',SLO:'SI',
  BUL:'BG',LTU:'LT',LAT:'LV',EST:'EE',FIN:'FI',ISL:'IS',IRL:'IE',SCO:'GB',WLS:'GB',
  BAN:'BD',SRI:'LK',UAE:'AE',KSA:'SA',QAT:'QA',JOR:'JO',LIB:'LB',SYR:'SY',IRQ:'IQ',
  BIH:'BA',MKD:'MK',MNE:'ME',KOS:'XK',MDA:'MD',BLR:'BY',TKM:'TM',KGZ:'KG',TJK:'TJ',
  AND:'AD',LUX:'LU',MLT:'MT',MNC:'MC',NGR:'NG',ANG:'AO',ZAM:'ZM',KEN:'KE',UGA:'UG',
  AUS:'AU',NZL:'NZ',JPN:'JP',KOR:'KR'
};
function flag(code) {
  const iso = IOC2ISO[code];
  if (!iso) return '';
  return iso.replace(/./g, c => String.fromCodePoint(127397 + c.charCodeAt(0)));
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
}
