/* =========================================================
   Dole Open 2026 — moteur de classement live
   Lit data.json, calcule points + Bucholz, affiche
   classement et appariements. Aucun backend requis :
   pour mettre à jour, il suffit d'éditer data.json.
   ========================================================= */

const SCORE = { '1-0': [1, 0], '0-1': [0, 1], '1/2-1/2': [0.5, 0.5], '½-½': [0.5, 0.5] };
const FEDNAME = {}; // optionnel : codes -> noms

let DATA = null;
let activeTournament = 0;
let activeRound = null;

// fallback if i18n.js absent
const T = (k) => (typeof window.t === 'function' ? window.t(k) : k);

document.addEventListener('DOMContentLoaded', init);
// re-render dynamic content when the language is toggled
window.addEventListener('langchange', () => { if (DATA) render(); });

async function init() {
  try {
    const res = await fetch('data.json', { cache: 'no-store' });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    DATA = await res.json();
  } catch (err) {
    showError(err);
    return;
  }
  if (DATA.demo) document.getElementById('demoNotice').style.display = 'block';
  buildTournamentSelector();
  render();
}

function showError(err) {
  const body = document.getElementById('standingsBody');
  body.innerHTML = `<tr><td colspan="7" class="muted" style="padding:24px">
    ${escapeHtml(T('cl.err').replace('{m}', err.message))}
  </td></tr>`;
}

function buildTournamentSelector() {
  const seg = document.getElementById('tournamentSeg');
  seg.innerHTML = '';
  DATA.tournaments.forEach((t, i) => {
    const b = document.createElement('button');
    b.textContent = t.name;
    b.className = i === activeTournament ? 'active' : '';
    b.onclick = () => { activeTournament = i; activeRound = null; render(); };
    seg.appendChild(b);
  });
}

function render() {
  // refresh selector active state
  [...document.getElementById('tournamentSeg').children].forEach((b, i) =>
    b.className = i === activeTournament ? 'active' : '');

  const t = DATA.tournaments[activeTournament];
  const standings = computeStandings(t);
  renderStandings(standings, t);
  renderRoundTabs(t);
  renderPairings(t);

  const lu = document.getElementById('lastUpdate');
  lu.textContent = DATA.lastUpdate ? T('cl.lastupdate') + DATA.lastUpdate : '';
}

/* ---------- Calcul du classement ---------- */
function computeStandings(t) {
  const players = {};
  t.players.forEach(p => {
    players[p.id] = { ...p, points: 0, played: 0, opponents: [] };
  });

  (t.rounds || []).forEach(round => {
    (round.games || []).forEach(g => {
      // bye / forfait sans adversaire
      if (g.black == null || g.white == null) {
        const pid = g.white == null ? g.black : g.white;
        if (players[pid] && g.result) {
          if (g.result === 'bye' || g.result === '1F' || g.result === '+') players[pid].points += 1;
          else if (g.result === 'half-bye' || g.result === '½') players[pid].points += 0.5;
          // un bye ne compte pas comme partie jouée contre adversaire
        }
        return;
      }
      const sc = SCORE[g.result];
      const w = players[g.white], b = players[g.black];
      if (!w || !b) return;
      if (sc) {
        w.points += sc[0]; b.points += sc[1];
        w.played++; b.played++;
        w.opponents.push(g.black); b.opponents.push(g.white);
      }
      // résultat vide => partie non jouée, rien à compter
    });
  });

  // Bucholz = somme des points des adversaires rencontrés
  const arr = Object.values(players);
  arr.forEach(p => {
    p.buchholz = p.opponents.reduce((s, oid) => s + (players[oid] ? players[oid].points : 0), 0);
  });

  arr.sort((a, b) =>
    b.points - a.points ||
    b.buchholz - a.buchholz ||
    (b.elo || 0) - (a.elo || 0) ||
    a.name.localeCompare(b.name, 'fr')
  );
  return arr;
}

function renderStandings(standings, t) {
  const body = document.getElementById('standingsBody');
  const sub = document.getElementById('liveSub');
  const playedRounds = (t.rounds || []).filter(r => (r.games || []).some(g => g.result)).length;
  sub.innerHTML = playedRounds
    ? `<b style="color:var(--ink)">${escapeHtml(t.name)}</b> — ${playedRounds} ${T(playedRounds > 1 ? 'cl.played.many' : 'cl.played.one')}`
    : `<b style="color:var(--ink)">${escapeHtml(t.name)}</b> — ${T('cl.notstarted')}`;

  if (!standings.length) {
    body.innerHTML = `<tr><td colspan="7" class="muted" style="padding:24px">${T('cl.noplayers')}</td></tr>`;
    return;
  }

  body.innerHTML = standings.map((p, i) => {
    const rank = i + 1;
    const title = p.title ? `<span class="title-badge">${p.title}</span>` : '';
    return `<tr class="rank-${rank}">
      <td class="num rank">${rank}</td>
      <td class="name">${title}${escapeHtml(p.name)}</td>
      <td class="num">${p.elo || '—'}</td>
      <td class="num">${p.federation || '—'}</td>
      <td class="num pts">${fmt(p.points)}</td>
      <td class="num">${fmt(p.buchholz)}</td>
      <td class="num">${p.played}</td>
    </tr>`;
  }).join('');
}

/* ---------- Appariements ---------- */
function renderRoundTabs(t) {
  const tabs = document.getElementById('roundTabs');
  const rounds = t.rounds || [];
  if (activeRound == null) {
    // dernière ronde ayant au moins un appariement
    const withGames = rounds.filter(r => (r.games || []).length);
    activeRound = withGames.length ? withGames[withGames.length - 1].number : (rounds[0] ? rounds[0].number : 1);
  }
  tabs.innerHTML = rounds.map(r => {
    const has = (r.games || []).length;
    return `<button class="${r.number === activeRound ? 'active' : ''}" ${has ? '' : 'disabled style="opacity:.4;cursor:default"'} data-r="${r.number}">${T('cl.round')} ${r.number}</button>`;
  }).join('');
  [...tabs.children].forEach(btn => {
    if (!btn.disabled) btn.onclick = () => { activeRound = +btn.dataset.r; renderPairings(t); refreshTabActive(t); };
  });
}
function refreshTabActive(t) {
  [...document.getElementById('roundTabs').children].forEach(b =>
    b.classList.toggle('active', +b.dataset.r === activeRound));
}

function renderPairings(t) {
  const board = document.getElementById('pairingBoard');
  const pmap = {};
  t.players.forEach(p => pmap[p.id] = p);
  const round = (t.rounds || []).find(r => r.number === activeRound);

  if (!round || !(round.games || []).length) {
    board.innerHTML = `<p class="muted">${escapeHtml(T('cl.pending').replace('{r}', activeRound || ''))}</p>`;
    return;
  }

  board.innerHTML = round.games.map((g, i) => {
    const w = pmap[g.white], b = pmap[g.black];
    // bye
    if (!b || !w) {
      const solo = w || b;
      return `<div class="pairing">
        <div class="bd">${i + 1}</div>
        <div class="w">${playerCell(solo)}</div>
        <div class="score pend">bye</div>
        <div class="b muted">—</div>
      </div>`;
    }
    return `<div class="pairing">
      <div class="bd">${i + 1}</div>
      <div class="w">${playerCell(w)}</div>
      <div class="score">${resultCell(g.result)}</div>
      <div class="b">${playerCell(b, true)}</div>
    </div>`;
  }).join('');
}

function playerCell(p, right) {
  if (!p) return '<span class="muted">—</span>';
  const title = p.title ? `<span class="title-badge">${p.title}</span>` : '';
  const elo = p.elo ? `<span class="muted" style="font-size:.82rem">${p.elo}</span>` : '';
  return right
    ? `<span>${escapeHtml(p.name)} ${title}</span>${elo}`
    : `<span>${title}${escapeHtml(p.name)}</span>${elo}`;
}

function resultCell(r) {
  if (!r) return '<span class="pend">vs</span>';
  if (r === '1-0') return '<span>1 – 0</span>';
  if (r === '0-1') return '<span>0 – 1</span>';
  if (r === '1/2-1/2' || r === '½-½') return '<span>½ – ½</span>';
  return `<span>${escapeHtml(r)}</span>`;
}

/* ---------- utilitaires ---------- */
function fmt(n) { return Number.isInteger(n) ? String(n) : n.toFixed(1).replace('.', ','); }
function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
