/**
 * Foundation XI Frontend
 * Vanilla JS SPA with Chart.js
 */

const API = '/api';
function roleCanCoachTools(r) {
  return r === 'coach' || r === 'admin' || r === 'org_admin';
}
function isSystemAdmin(u) {
  if (!u) return false;
  if (u.id === 'admin') return true;
  if (u.role === 'admin') return true;
  return (u.roles || []).indexOf('admin') >= 0;
}
function userHasTeamFlag(field) {
  const u = state.user;
  if (!u) return false;
  const ids = u[field] || [];
  const tid = typeof resolveUserTeamId === 'function' ? resolveUserTeamId() : u.teamId;
  return !!(tid && ids.indexOf(tid) >= 0);
}
function canEditRoster() {
  return !!(state.user && (roleCanCoachTools(state.user.role) || userHasTeamFlag('rosterEditorTeamIds')));
}
function canEditFormation() {
  return !!(state.user && (roleCanCoachTools(state.user.role) || userHasTeamFlag('formationEditorTeamIds')));
}
function viewingSport() {
  try {
    if (typeof FXISports === 'undefined') return 'soccer';
    if (state && state._sport) return FXISports.normalizeSport(state._sport);
    const tid = (typeof resolveUserTeamId === 'function' ? resolveUserTeamId() : null) || (state && state.user && state.user.teamId);
    const list = (state && state.teams) || [];
    const t = list.find((x) => x.id === tid);
    if (t) return FXISports.normalizeSport(t);
  } catch (_) {}
  return 'soccer';
}
function activeAttrKeys() {
  if (typeof FXISports !== 'undefined') return FXISports.attrKeys(viewingSport());
  return ATTRS;
}
function attrLabel(key) {
  if (ATTR_LABELS[key]) return ATTR_LABELS[key];
  if (typeof FXISports !== 'undefined') return FXISports.attrLabel(key);
  return key;
}
function roleCanMatchDayStats(r, teamId) {
  if (roleCanCoachTools(r) || r === 'team_manager') return true;
  const ids = (state.user && state.user.scorekeeperTeamIds) || [];
  if (!ids.length || r !== 'parent') return false;
  if (!teamId) return true;
  return ids.includes(teamId);
}
function roleIsPlayerLike(r) {
  return r === 'player' || r === 'parent' || r === 'team_manager';
}
function roleCanLiveCall(r) {
  return roleCanCoachTools(r) || r === 'team_manager';
}

const PLAYER_ROSTER_SORTS = ['name', 'number', 'position', 'age', 'rating', 'overall', 'attack', 'midfield', 'defense', 'games', 'goals', 'ga'];
const UNIT_SCORE_SORTS = ['overall', 'attack', 'midfield', 'defense'];
function sentenceCase(s) {
  const t = String(s == null ? '' : s).replace(/\s+/g, ' ').trim();
  if (!t) return '';
  return t.charAt(0).toUpperCase() + t.slice(1);
}

function roleLabel(r) {
  const key = String(r || '').trim();
  if (key === 'org_admin') return 'Club / Facility';
  if (key === 'team_manager') return 'Team manager';
  if (key === 'admin') return 'System admin';
  if (key === 'coach') return 'Coach';
  if (key === 'parent') return 'Parent';
  if (key === 'player') return 'Player';
  if (!key) return '';
  return sentenceCase(key.replace(/_/g, ' '));
}

const CUSTOM_POS_LABELS = ['GK', 'LB', 'LCB', 'CB', 'RCB', 'RB', 'LWB', 'RWB', 'CDM', 'CM', 'CAM', 'LM', 'RM', 'LW', 'RW', 'ST'];

function playerIsGK(player) {
  return (typeof FXIPositions !== 'undefined' ? FXIPositions.playerIsGK : function (p) {
    if (!p) return false;
    const pos = [p.position, ...(p.positions || [])].filter(Boolean).map((x) => String(x).toLowerCase());
    return pos.some((x) => x.includes('goal') || x === 'gk' || x === 'g.k.');
  })(player);
}
function playerIsOutfield(player) {
  return (typeof FXIPositions !== 'undefined' ? FXIPositions.playerIsOutfield : function (p) {
    if (!p) return true;
    const pos = [p.position, ...(p.positions || [])].filter(Boolean).map((x) => String(x).toLowerCase());
    if (!pos.length) return true;
    return pos.some((x) => !(x.includes('goal') || x === 'gk' || x === 'g.k.'));
  })(player);
}
function ageFromBirthdate(iso) {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  const n = new Date();
  let a = n.getFullYear() - d.getFullYear();
  const m = n.getMonth() - d.getMonth();
  if (m < 0 || (m === 0 && n.getDate() < d.getDate())) a--;
  return a >= 0 && a < 80 ? a : null;
}

function ssIcon(name) {
  const paths = {
    activity: '<path d="M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2"/>',
    goal: '<circle cx="12" cy="13" r="2"/><path d="M20 20a8 8 0 1 0-16 0"/><path d="M12 13V2"/>',
    handshake: '<path d="m11 17 2 2a1 1 0 1 0 3-3"/><path d="m14 14 2.5 2.5a1 1 0 1 0 3-3l-3.88-3.88a3 3 0 0 0-4.24 0l-.88.88a1 1 0 1 1-3-3l2.81-2.81a5.79 5.79 0 0 1 8.53.54l1.29 1.67"/><path d="m7 11 2 2"/><path d="m16 16 1.5 1.5"/><path d="M5 8a3 3 0 0 1 5.12-2.12L11.5 7"/><path d="M2 13.5 6 9.5"/>',
    crosshair: '<circle cx="12" cy="12" r="10"/><line x1="22" x2="18" y1="12" y2="12"/><line x1="6" x2="2" y1="12" y2="12"/><line x1="12" x2="12" y1="6" y2="2"/><line x1="12" x2="12" y1="22" y2="18"/>',
    shield: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/>',
    save: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10"/><path d="m9 12 2 2 4-4"/>',
    ga: '<circle cx="12" cy="12" r="10"/><path d="M8 12h8"/><path d="M12 8v8"/>',
    download: '<path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 21h14"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    calendar: '<path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    pin: '<path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>',
    login: '<path d="m10 17 5-5-5-5"/><path d="M15 12H3"/><path d="M21 3v18"/>',
    userplus: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="19" x2="19" y1="8" y2="14"/><line x1="22" x2="16" y1="11" y2="11"/>',
    building: '<rect width="16" height="20" x="4" y="2" rx="2"/><path d="M9 22v-4h6v4"/><path d="M8 6h.01"/><path d="M16 6h.01"/><path d="M12 6h.01"/><path d="M12 10h.01"/><path d="M12 14h.01"/><path d="M16 10h.01"/><path d="M16 14h.01"/><path d="M8 10h.01"/><path d="M8 14h.01"/>',
    eye: '<path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/>',
    eyeoff: '<path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49"/><path d="M14.084 14.158a3 3 0 0 1-4.242-4.242"/><path d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143"/><path d="m2 2 20 20"/>',
    home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 10v10h14V10"/>',
    layout: '<rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/>',
    message: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
    apple: '<path d="M12 11c0-3 2-5 4-6-1 3 1 5 1 8a5 5 0 1 1-10 0c0-2 1-4 2-5 1 1 3 2 3 3z"/>',
    card: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/>',
    invoice: '<path d="M14 2H6a2 2 0 0 0-2 2v16l4-2 4 2 4-2 4 2V8z"/><path d="M14 2v6h6"/>',
    trophy: '<path d="M8 21h8"/><path d="M12 17v4"/><path d="M7 4h10v4a5 5 0 0 1-10 0V4z"/><path d="M17 6h2a2 2 0 0 1 0 4h-2"/><path d="M7 6H5a2 2 0 0 0 0 4h2"/>',
    star: '<polygon points="12 2 15 9 22 9 17 14 19 21 12 17 5 21 7 14 2 9 9 9"/>',
    bug: '<path d="M8 9v6"/><path d="M16 9v6"/><path d="M12 3v3"/><path d="M7 13H3"/><path d="M21 13h-4"/><rect x="7" y="6" width="10" height="14" rx="5"/>',
    git: '<circle cx="12" cy="12" r="3"/><path d="M12 9V3"/><path d="M12 15v6"/><path d="m16 8 4-2"/><path d="m8 8-4-2"/>',
    chart: '<path d="M4 19V5"/><path d="M4 19h16"/><path d="M8 16v-5"/><path d="M12 16V8"/><path d="M16 16v-3"/>',
    cog: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9c.3.6.9 1 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-7 8-7s8 3 8 7"/>',
    whistle: '<circle cx="9" cy="12" r="3"/><path d="M12 12h8v3a3 3 0 0 1-3 3h-2"/>',
    film: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 4v16"/><path d="M17 4v16"/><path d="M3 9h4"/><path d="M3 15h4"/><path d="M17 9h4"/><path d="M17 15h4"/>',
  };
  return `<svg class="ss-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || paths.activity}</svg>`;
}

function playerSeasonStatTiles(player, gk) {
  const sport = viewingSport();
  const ms = (player && player.matchStats) || {};
  if (sport === 'basketball' && typeof FXISports !== 'undefined') {
    const fg = FXISports.formatDerived('basketball', 'fgPct', ms);
    const tp = FXISports.formatDerived('basketball', 'threePct', ms);
    const ft = FXISports.formatDerived('basketball', 'ftPct', ms);
    return [
      statTile('Points', FXISports.basketballPoints(ms), 'goal'),
      fg ? statTile('FG%', fg, 'crosshair') : '',
      tp ? statTile('3P%', tp, 'crosshair') : '',
      ft ? statTile('FT%', ft, 'crosshair') : '',
      statTile('Rebounds', ms.rebounds || 0, 'activity'),
      statTile('Assists', ms.assists || 0, 'handshake'),
      statTile('Steals', ms.steals || 0, 'activity'),
      statTile('Blocks', ms.blocks || 0, 'shield')
    ].join('');
  }
  if (sport === 'volleyball' && typeof FXISports !== 'undefined') {
    const kill = FXISports.formatDerived('volleyball', 'killPct', ms);
    const ace = FXISports.formatDerived('volleyball', 'acePct', ms);
    return [
      statTile('Kills', ms.kills || 0, 'goal'),
      kill ? statTile('Kill %', kill, 'crosshair') : '',
      statTile('Blocks', ms.blocks || 0, 'shield'),
      statTile('Digs', ms.digs || 0, 'activity'),
      statTile('Aces', ms.aces || 0, 'goal'),
      ace ? statTile('Ace %', ace, 'crosshair') : '',
      statTile('Assists', ms.assists || 0, 'handshake')
    ].join('');
  }
  return [
    statTile('Appearances', ms.matches || 0, 'activity'),
    statTile('Goals', ms.goals || 0, 'goal'),
    statTile('Assists', ms.assists || 0, 'handshake'),
    statTile('Shots', ms.shots || 0, 'crosshair'),
    gk ? statTile('Clean sheets', ms.cleanSheets || 0, 'shield') : '',
    gk ? statTile('Saves', ms.saves || 0, 'save') : '',
    gk ? statTile('Goals against', ms.goalsAgainst || 0, 'ga') : ''
  ].join('');
}
function statTile(label, value, icon, team) {
  return `<div class="stat-tile tile-hover${team ? ' team' : ''}">
    ${ssIcon(icon)}
    <span class="font-display text-2xl font-bold tabular-nums">${value}</span>
    <span class="text-xs" style="color:#94a3b8">${label}</span>
  </div>`;
}
const ATTRS = ['pace', 'shooting', 'passing', 'dribbling', 'defending', 'physical', 'vision', 'stamina'];
const ATTR_LABELS = {
  pace: 'Pace', shooting: 'Shooting', passing: 'Passing', dribbling: 'Dribbling',
  defending: 'Defending', physical: 'Physical', vision: 'Vision', stamina: 'Stamina'
};
const ATTR_RATE_HINTS = {
  pace: 'speed, acceleration, sprints, etc.',
  shooting: 'Goals, shots on goal, shots, etc.',
  passing: 'completed passes, incomplete passes, assists, etc.',
  dribbling: 'close control, 1v1s, beating a marker, etc.',
  defending: 'marking, tackles, recoveries, etc.',
  physical: 'strength, duels, aerial, hold-up, etc.',
  vision: 'awareness, seeing runs, through balls, etc.',
  stamina: 'lasts the game, work rate, does not fade, etc.'
};

/** Attributes at or below this score get automated drill recommendations */
const DRILL_THRESHOLD = 72;

/** Youth soccer drills mapped to each attribute */
function attrBandColor(v) {
  const n = Number(v) || 0;
  if (n < 65) return '#dc2626';
  if (n > 80) return '#16a34a';
  return '#ca8a04';
}

const ATTR_COLORS = {
  pace: '#22c55e', shooting: '#ef4444', passing: '#3b82f6', dribbling: '#a855f7',
  defending: '#f59e0b', physical: '#64748b', vision: '#06b6d4', stamina: '#ec4899'
};

function ytSearch(q) {
  return 'https://www.youtube.com/results?search_query=' + encodeURIComponent(q);
}

const DRILLS = {
  pace: [
    { name: 'Sprint ladders', detail: '5–8 short 10–20m sprints with full recovery. Focus on first-step explosion.', youtube: ytSearch('youth soccer sprint ladder drills') },
    { name: 'Cone zig-zag races', detail: 'Set 6 cones in a zigzag. Race through, rest, repeat 6–8 times.', youtube: ytSearch('soccer cone zigzag agility drill kids') },
    { name: 'Reaction starts', detail: 'Partner claps or points; player explodes 8–12 yards. 10 reps.', youtube: ytSearch('soccer reaction start acceleration drill') }
  ],
  shooting: [
    { name: 'Finish from cutbacks', detail: 'Receive a cutback in the box and finish first-time or with one touch. 20 reps each foot.', youtube: ytSearch('soccer cutback finishing drill youth') },
    { name: 'Far-post curls', detail: 'From the corner of the box, curl toward far post. 15 each side.', youtube: ytSearch('soccer far post curling finish drill') },
    { name: '1v1 to goal', detail: 'Beat a passive defender, then finish. Builds composure under light pressure.', youtube: ytSearch('soccer 1v1 to goal finishing drill') }
  ],
  passing: [
    { name: 'Rondo (4v1 / 5v2)', detail: 'Keep possession in a tight circle. Limit touches to force clean passes.', youtube: ytSearch('soccer rondo 4v1 possession drill') },
    { name: 'Wall-pass patterns', detail: 'Play give-and-go with a partner down a lane. 3 sets of 2 minutes.', youtube: ytSearch('soccer wall pass give and go drill') },
    { name: 'Long-ball target practice', detail: 'Hit a target 25–35 yards away. 20 driven, 20 lofted.', youtube: ytSearch('soccer long passing accuracy drill') }
  ],
  dribbling: [
    { name: 'Cone gates', detail: 'Dribble through tight gates using both feet. Time yourself; beat your best.', youtube: ytSearch('soccer cone dribbling gates drill kids') },
    { name: '1v1 take-ons', detail: 'Attack a defender in a small channel. Use a body feint or step-over, then accelerate.', youtube: ytSearch('soccer 1v1 take on skills drill youth') },
    { name: 'Figure-8 sole rolls', detail: 'Use sole of the foot to roll around two cones in a figure-8. Builds close control.', youtube: ytSearch('soccer sole roll figure 8 ball mastery') }
  ],
  defending: [
    { name: 'Jockey & delay', detail: 'Stay goalside, force attacker wide. No tackle for first 5 seconds. 10 reps.', youtube: ytSearch('soccer defending jockey delay 1v1 drill') },
    { name: '1v1 recovery runs', detail: 'Start even with attacker; recover and block the shot path.', youtube: ytSearch('soccer recovery run defending drill') },
    { name: 'Clearance under pressure', detail: 'Partner tosses high balls; clear with direction and height. 15 reps.', youtube: ytSearch('soccer clearing under pressure drill') }
  ],
  physical: [
    { name: 'Body-shield holds', detail: 'Hold off a partner for 8–10 seconds while protecting the ball. Switch roles.', youtube: ytSearch('soccer shielding the ball drill youth') },
    { name: 'Box jumps / broad jumps', detail: '3 sets of 6 for power. Land soft, reset fully between reps.', youtube: ytSearch('youth athlete box jump power training') },
    { name: 'Core circuit', detail: 'Planks, side planks, dead bugs — 3 rounds. Helps balance in duels.', youtube: ytSearch('soccer core strength exercises for kids') }
  ],
  vision: [
    { name: 'Head-up dribbling', detail: 'Dribble while coach holds up numbers/colors; call them out without looking down.', youtube: ytSearch('soccer head up dribbling awareness drill') },
    { name: 'Third-man runs', detail: 'In a triangle, play the “blind” side pass to the free runner. 5 minutes continuous.', youtube: ytSearch('soccer third man run combination drill') },
    { name: 'Scan before receive', detail: 'Before every touch, check over both shoulders. Partner counts scans.', youtube: ytSearch('soccer scanning before receive drill') }
  ],
  stamina: [
    { name: 'Interval box runs', detail: '30s hard around the box, 30s walk. 8–10 rounds.', youtube: ytSearch('soccer interval fitness box runs') },
    { name: 'Small-sided games', detail: '3v3 or 4v4 continuous. High work rate, short rests.', youtube: ytSearch('soccer small sided games 3v3 training') },
    { name: 'Shuttle runs', detail: '5–10–15–20 yard shuttles. 6 sets with 60–90s rest.', youtube: ytSearch('soccer shuttle run fitness drill') }
  ]
};

function getLowAttributes(attrs, threshold = DRILL_THRESHOLD) {
  if (!attrs) return [];
  return activeAttrKeys()
    .map(key => ({ key, val: attrs[key] ?? 0 }))
    .filter(a => a.val <= threshold)
    .sort((a, b) => a.val - b.val);
}

function ytLink(url) {
  if (!url) return '';
  return ` <a class="ss-yt" href="${url}" target="_blank" rel="noopener">▶ YouTube</a>`;
}

function renderDrillRecommendations(attrs, options = {}) {
  const low = getLowAttributes(attrs, options.threshold);
  const title = options.title || 'Recommended drills';
  if (!low.length) {
    return `
      <div class="card team-panel p-5">
        <div class="font-display text-sm font-semibold uppercase tracking-widest" style="color:#22d3ee">${options.emptyTitle || 'Training focus'}</div>
        <p class="text-sm mt-2 m-0" style="color:#cbd5e1">All tracked attributes are above ${DRILL_THRESHOLD}. Keep maintaining with balanced sessions.</p>
      </div>`;
  }
  return `
    <div class="card team-panel p-5">
      <div class="font-display text-sm font-semibold uppercase tracking-widest" style="color:#22d3ee">${title}</div>
      <p class="text-sm mt-2 mb-4" style="color:#94a3b8">${options.subtitle || `Attributes at or below ${DRILL_THRESHOLD} get automatic drill suggestions for practice or home.`}</p>
      <div class="drill-rec-list">
        ${low.map(({ key, val }) => `
          <div class="focus-tile">
            <div class="flex items-center justify-between mb-2">
              <span class="lab">${attrLabel(key)}</span>
              <span class="val text-xl">${val}</span>
            </div>
            <div class="space-y-2">
              ${(DRILLS[key] || []).map(d => `
                <div class="text-sm pl-3" style="border-left:2px solid rgba(34,197,94,0.55)">
                  <div class="font-semibold" style="color:#f1f5f9">${d.name}</div>
                  <div class="text-xs" style="color:#94a3b8">${d.detail}${ytLink(d.youtube)}</div>
                </div>
              `).join('')}
            </div>
          </div>
        `).join('')}
      </div>
    </div>`;
}



const SOCIAL_DEFS = [
  { id: 'instagram', label: 'Instagram', short: 'IG', ph: '@handle or profile URL' },
  { id: 'tiktok', label: 'TikTok', short: 'TikTok', ph: '@handle or profile URL' },
  { id: 'snapchat', label: 'Snapchat', short: 'Snap', ph: 'username or snapchat.com/add/…' },
  { id: 'youtube', label: 'YouTube', short: 'YouTube', ph: '@channel or video URL' },
  { id: 'x', label: 'X', short: 'X', ph: '@handle or x.com/…' },
  { id: 'discord', label: 'Discord', short: 'Discord', ph: 'invite or discord.gg/…' },
  { id: 'twitch', label: 'Twitch', short: 'Twitch', ph: 'username or twitch.tv/…' }
];

function playerSocialsMap(player) {
  const a = (player && player.socials) || {};
  const b = (state.user && player && state.user.playerId === player.id) ? (state.user.socials || {}) : {};
  return Object.assign({}, a, b);
}

function socialIconSvg(id) {
  const box = 'class="social-ico" viewBox="0 0 24 24" aria-hidden="true"';
  switch (id) {
    case 'instagram':
      return `<svg ${box} fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.4" cy="6.6" r="1.1" fill="currentColor" stroke="none"/></svg>`;
    case 'tiktok':
      return `<svg ${box} fill="currentColor"><path d="M14.2 3v10.1a3.7 3.7 0 1 1-2.6-3.5V7.3c1.9 1.1 3.7 1.8 5.6 2.1V6.6c-1.2-.3-2.3-1-3-2.2V3h0z"/></svg>`;
    case 'snapchat':
      return `<svg ${box} fill="currentColor"><path d="M12 3.2c2.6 0 4.6 1.9 4.6 4.8 0 1.6.1 2.7.6 3.4.3.4.7.5 1.1.4.3 0 .6-.2.7-.3l.6.8c-.3.3-.8.6-1.4.7-.1 1.2.6 2.1 1.4 2.6l-.5.9c-1-.5-1.7-1.4-2.3-1.4-.5 0-1 .7-2.1 1.1-.5.2-1 .3-1.7.5v.9h-1.8v-.9c-.7-.2-1.2-.3-1.7-.5-1.1-.4-1.6-1.1-2.1-1.1-.6 0-1.3.9-2.3 1.4l-.5-.9c.8-.5 1.5-1.4 1.4-2.6-.6-.1-1.1-.4-1.4-.7l.6-.8c.1.1.4.3.7.3.4.1.8 0 1.1-.4.5-.7.6-1.8.6-3.4 0-2.9 2-4.8 4.6-4.8z"/></svg>`;
    case 'youtube':
      return `<svg ${box} fill="currentColor"><path d="M23 12.2s0-3.2-.4-4.6c-.2-.9-.9-1.6-1.8-1.8C19.2 5.4 12 5.4 12 5.4s-7.2 0-8.8.4c-.9.2-1.6.9-1.8 1.8C1 9 1 12.2 1 12.2s0 3.2.4 4.6c.2.9.9 1.6 1.8 1.8 1.6.4 8.8.4 8.8.4s7.2 0 8.8-.4c.9-.2 1.6-.9 1.8-1.8.4-1.4.4-4.6.4-4.6z"/><path fill="#fff" d="M10 15.5v-6.6l6 3.3-6 3.3z"/></svg>`;
    case 'x':
      return `<svg ${box} fill="currentColor"><path d="M14.7 3h2.7l-5.9 6.7L18.7 21h-4.1l-3.2-4.8L7.5 21H4.8l6.3-7.2L5.3 3h4.2l2.9 4.4L14.7 3zm-.9 16.2h1.5L8.3 4.7H6.7l7.1 14.5z"/></svg>`;
    case 'discord':
      return `<svg ${box} fill="currentColor"><path d="M19.3 5.2A17 17 0 0 0 14.9 4l-.2.4c1.8.5 3.3 1.3 4.6 2.3-2-.9-4-1.5-6.2-1.5s-4.2.5-6.2 1.5A14 14 0 0 1 9.3 4.4L9.1 4a17 17 0 0 0-4.4 1.2C2.3 8.4 1.6 12.4 1.8 16.3A17 17 0 0 0 7 18.8l.6-.9a11 11 0 0 1-1.8-1.1l.4-.3c3.5 1.6 7.3 1.6 10.7 0l.4.3c-.6.4-1.2.8-1.8 1.1l.6.9a17 17 0 0 0 5.2-2.5c.4-4.2-.5-8.1-2-11.1zM9.1 14.4c-.8 0-1.5-.8-1.5-1.7s.7-1.7 1.5-1.7 1.5.8 1.5 1.7-.7 1.7-1.5 1.7zm5.8 0c-.8 0-1.5-.8-1.5-1.7s.7-1.7 1.5-1.7 1.5.8 1.5 1.7-.7 1.7-1.5 1.7z"/></svg>`;
    case 'twitch':
      return `<svg ${box} fill="currentColor"><path d="M4.3 3 3 6.5v12.3h4.2V21h2.3l2.2-2.2h3.4L19.8 15V3H4.3zm13.4 11.2-2.2 2.2h-3.5L9.8 18.6v-2.2H5.5V4.6h12.2v9.6z"/><path d="M14.4 7.2h1.7v5h-1.7v-5zm-4.5 0h1.7v5H9.9v-5z"/></svg>`;
    default:
      return '';
  }
}

function socialShareButtonsHtml(socials) {
  const s = socials || {};
  const bits = SOCIAL_DEFS.filter((d) => s[d.id]);
  if (!bits.length) return '';
  return `<div class="social-share-row">${bits.map((d) =>
    `<a class="social-share-btn social-${d.id}" href="${htmlEsc(s[d.id])}" target="_blank" rel="noopener noreferrer" title="${htmlEsc(d.label)}" aria-label="${htmlEsc(d.label)}">${socialIconSvg(d.id)}</a>`
  ).join('')}</div>`;
}

const APP_CHANGELOG = [
  { v: '177', at: '2026-10-23', title: 'Indoor and small-sided formations', items: [
    'Formation adds Indoor/Outdoor and 3v3 through 11v11. 5v5 puts five chips on the field with 2-1-1, 1-2-1, 1-1-2, 2-2, and Custom'
  ]},
  { v: '176', at: '2026-10-23', title: 'Girls form pins and Formation nav', items: [
    'W-D-L form chips use club names, not league labels, so U14 Girls scores count like Vega Boys. Formation is back in the coach sidebar and on the dashboard'
  ]},
  { v: '175', at: '2026-10-07', title: 'Roster photo opens PDF card', items: [
    'Roster photos open the PDF stat dashboard. Player names open the full profile. Share buttons use social icons, and the light PDF uses the light wordmark'
  ]},
  { v: '174', at: '2026-10-07', title: 'Stat card dashboard and socials', items: [
    'The PDF stat card is a landscape dark or light dashboard (rounded tiles, radar, weekly strip, share chips). Players add Instagram, TikTok, Snapchat, YouTube, X, Discord, and Twitch in the profile menu'
  ]},
  { v: '173', at: '2026-10-07', title: 'Message replies and staff sends', items: [
    'Replies to club emails land on the Messages board for club admins. Sends can include families, coaches, and/or team managers. Player pick lists are searchable'
  ]},
  { v: '172', at: '2026-10-07', title: 'Sidebar order and email crest', items: [
    'Sidebar lists every page with a Reorder button saved on the user profile. Club message signatures use line breaks and the team logo'
  ]},
  { v: '171', at: '2026-10-07', title: 'Club email messages', items: [
    'Messages in the sidebar emails everyone in the club, one team, or one player. Club admins set a signature, from name, and reply-to'
  ]},
  { v: '170', at: '2026-09-19', title: 'Landing compare and app soon', items: [
    'Public landing adds a crawlable comparison table and a coming-soon mobile app section'
  ]},
  { v: '169', at: '2026-09-19', title: 'Schedule grid and ICS merge', items: [
    'Games table drops Source, sorts by kickoff, infers Home/Away from the ICS vs line, and keeps coach location and scores across re-import'
  ]},
  { v: '168', at: '2026-09-17', title: 'Schedule file upload', items: [
    'Classic and tournament games upload as .ics or Excel / CSV. Import uses the live schedule import route so it works without a new API path.'
  ]},
  { v: '150', at: '2026-09-12', title: 'Messages off the website', items: [
    'Messages stays on iOS and Android only; the website nav no longer opens chat'
  ]},
  { v: '149', at: '2026-09-12', title: 'Coach invoicing access', items: [
    'Coaches can open Invoicing for their own teams instead of seeing Forbidden'
  ]},
  { v: '148', at: '2026-09-12', title: 'Club OS chrome', items: [
    'Logged-in app uses a Monarch-style left rail and top bar, with Light / Hybrid / Dark per user and a collapsible nav',
    'Player, coach, club admin, and system admin each get a different home dashboard — soccer widgets only'
  ]},
  { v: '147', at: '2026-09-12', title: 'Full pitch and lists', items: [
    'The full formation field is visible again. Substitutes and notes sit below it, and the page scrolls instead of clipping the pitch'
  ]},
  { v: '146', at: '2026-09-12', title: 'Pitch above subs', items: [
    'The formation pitch stays in the space above substitutes and notes so the field no longer overlaps those lists'
  ]},
  { v: '145', at: '2026-09-12', title: 'Pitch first-load size', items: [
    'Formation pitch sizes from the viewport on first open instead of collapsing until the handles are toggled'
  ]},
  { v: '144', at: '2026-09-12', title: 'Custom XI cap and pitch fit', items: [
    'Custom formations stop at 11 on the field, dragging a ring no longer jumps, and the pitch sizes correctly the first time Formation opens'
  ]},
  { v: '143', at: '2026-09-12', title: 'Pitch fits the screen', items: [
    'The formation pitch scales to the viewport so the full field stays on screen with handles open or closed'
  ]},
  { v: '142', at: '2026-09-12', title: 'Pitch edge handles', items: [
    'Left handle holds draw and markers, right handle holds Starting XI, the pitch resizes on desktop when drawers open, and arrows are gold tactics strokes'
  ]},
  { v: '141', at: '2026-09-12', title: 'Move slotted player', items: [
    'Picking a player already in the formation asks to move them from their current position instead of blocking the choice'
  ]},
  { v: '140', at: '2026-09-11', title: 'Formation layout', items: [
    'Larger pitch, formation chooser at the top of the board, draw and markers under the field, lineup name and game link under those controls'
  ]},
  { v: '139', at: '2026-09-11', title: 'Formation poster pitch', items: [
    'Formation uses an angled pitch: gold rings fill with jersey numbers, the sheet lists number / name / position plus subs and notes, and the formation picker sits on the bottom bar'
  ]},
  { v: '138', at: '2026-09-07', title: 'Legal pages and invoice refunds', items: [
    'Public Privacy, Terms, and Refunds pages. Organization admins can refund paid parent invoices through the club Connect account'
  ]},
  { v: '137', at: '2026-09-07', title: 'Connect payouts create', items: [
    'Club payouts create Express accounts with card_payments and transfers. Accounts v2 no longer requests merchant transfers; recipient stripe_transfers is used if v1 is unavailable'
  ]},
  { v: '136', at: '2026-09-07', title: 'Club Stripe payouts', items: [
    'Invoicing shows Stripe connected only when a real Connect account (acct_) retrieves. Disconnect clears club payouts without touching the $95/$295 subscription. Parent Pay is blocked until transfers is active'
  ]},
  { v: '135', at: '2026-09-06', title: 'Invoice email copy', items: [
    'Fee emails use an invoice template (not the parent invite). Clubs set from name and reply-to; cards still go through Stripe Connect'
  ]},
  { v: '134', at: '2026-09-06', title: 'Club invoicing', items: [
    'Organization admins send club-fee and tournament invoices by email; families pay on the website and the card goes to the club'
  ]},
  { v: '133', at: '2026-09-06', title: 'Founding counter on landing', items: [
    'Public site hides remaining founding seats until at least three clubs have taken Founding'
  ]},
  { v: '132', at: '2026-09-06', title: 'Stripe test mode hint', items: [
    'System admin Billing warns when the server is on Stripe test mode, and customer links open the test dashboard'
  ]},
  { v: '131', at: '2026-09-06', title: 'Stripe plan checkboxes', items: [
    'System admin plan checkboxes replace the old per-player Stripe line with Core / Founding and add-ons on the next invoice'
  ]},
  { v: '130', at: '2026-09-05', title: 'Club plan caps', items: [
    'Club plan includes up to 25 teams or 400 rostered players (same caps on Founding). Warn at 80%, block new teams and players at the cap',
    'Scale blocks are $150/mo each (+15 teams or +200 players). System admin can set overrides, Enterprise, and Stripe syncs the extra item'
  ]},
  { v: '129', at: '2026-09-05', title: 'Founding seats remaining', items: [
    'Landing and system admin dashboard show how many Founding $95 seats are left, from the live API'
  ]},
  { v: '128', at: '2026-09-05', title: 'Club pricing and add-ons', items: [
    'Core Club $295/mo, Founding $95/mo for the first 10 clubs, add-ons with a $140 bundle',
    'System admin plan checkboxes sync Stripe items; landing founding counter is live from the API'
  ]},
  { v: '127', at: '2026-09-05', title: 'Player submenu alignment', items: [
    'Dashboard tabs stay on one line, including View stat card; Next Game sits beside them'
  ]},
  { v: '126', at: '2026-09-04', title: 'Invite player from roster', items: [
    'Coaches and club admins invite a login from the roster row so it links to that player instead of creating a duplicate'
  ]},
  { v: '125', at: '2026-09-03', title: 'Organization picker', items: [
    'System admin picks one club from a dropdown to rename or delete'
  ]},
  { v: '124', at: '2026-09-03', title: 'Rename and delete organizations', items: [
    'System admin can rename a club or delete it (teams, players, and logins for that club go with it)'
  ]},
  { v: '123', at: '2026-09-03', title: 'Nutrition delete meal', items: [
    'Delete on a logged food item actually removes it'
  ]},
  { v: '122', at: '2026-09-03', title: 'Org admin on existing clubs', items: [
    'System admin Users tab: pick an existing organization and invite (or attach) a club admin'
  ]},
  { v: '121', at: '2026-09-03', title: 'Grant club admin', items: [
    'System admin can invite a club admin for an organization, or add club admin on an existing email'
  ]},
  { v: '120', at: '2026-09-03', title: 'Nutrition day chips', items: [
    'Calendar day buttons actually open the selected date'
  ]},
  { v: '119', at: '2026-09-03', title: 'Nutrition day history', items: [
    'Tap a day, Prev/Next, or a 7-day / 30-day chart point to see that day’s food log'
  ]},
  { v: '118', at: '2026-09-02', title: 'Schedule add dropdown', items: [
    'Coaches pick GotSport link, ECNL, or Manual from one dropdown instead of three separate add forms'
  ]},
  { v: '117', at: '2026-09-02', title: 'Nutrition tracker', items: [
    'Players and linked parents log food, scan barcodes, and see personal rings plus a team rank column',
    'Coach dashboard shows roster nutrition health bars sorted best to worst'
  ]},
  { v: '116', at: '2026-09-02', title: 'Edit manual game scores', items: [
    'Coaches can enter or change the score on a manually added game after it is created'
  ]},
  { v: '115', at: '2026-09-02', title: 'Correct selected wordmark', items: [
    'Header and landing load wordmark-from-selected-transparent.png'
  ]},
  { v: '114', at: '2026-09-02', title: 'Header wordmark', items: [
    'Site header and landing use the new FOUNDATION XI wordmark'
  ]},
  { v: '113', at: '2026-08-31', title: 'Teams list view and age chips', items: [
    'Age group pills on team cards stay light so U12 / U13 stay readable',
    'Teams page has Tiles and List like Roster'
  ]},
  { v: '111', at: '2026-08-31', title: 'Mobile toolbars and Login Access', items: [
    'Phone layouts stack page headers under titles so action buttons do not cover the team name',
    'Player photo and Next Game keep inner padding; coach button is labeled Login Access'
  ]},
  { v: '110', at: '2026-08-31', title: 'Mobile card spacing and live call', items: [
    'Cards on phones have space between them and more top padding so photos are not flush to the card edge',
    'Live call Keep mic on, Undo, and Parse stay inside their cards'
  ]},
  { v: '109', at: '2026-08-31', title: 'Peer bar card and mobile padding', items: [
    'Age-group comparison sits in its own panel under Squad Unit Power',
    'More inner padding on phones so copy is not flush to card edges'
  ]},
  { v: '107', at: '2026-08-30', title: 'Landing $5 seat pricing', items: [
    'Landing pricing: $5 per player / month, minimum 8 seats; volume table and annual quote removed'
  ]},
  { v: '106', at: '2026-08-30', title: 'Roster snapshot billing', items: [
    'Checkout is $5 per player (min 8 seats); quantity updates on invoice.upcoming or invoice.created'
  ]},
  { v: '105', at: '2026-08-30', title: 'Club admin Billing', items: [
    'Organization admins have a Billing page: Pay with card and billing portal'
  ]},
  { v: '104', at: '2026-08-30', title: 'IT inbox, brand, game stats views', items: [
    'Issues and Feature Request is one IT page with two columns',
    'Logo opens foundationxi.com; Guide is in the footer only after sign-in',
    'Age-group power comparison on player and coach dashboards; Game stats tiles or list',
    'Invite modal hides Link to player for Player and Team manager; popup buttons use site styles'
  ]},
  { v: '103', at: '2026-08-30', title: 'Roles, named lineups, peer power', items: [
    'System admin can add parent or system-admin on an existing email; switch roles in the profile menu',
    'Named lineups per game, apply a saved lineup, one active lineup for Appearances',
    'Tighter formation discs on phones; drag no longer jumps; location search via OpenStreetMap',
    'Age-group squad power bar vs other Foundation XI teams (anonymous, 5+ other teams)'
  ]},
  { v: '102', at: '2026-08-30', title: 'Role guides and admin account', items: [
    'Guide shows only the sections for your role; system admin still sees every section',
    'System admin Account page under Administration: email on file plus password'
  ]},
  { v: '101', at: '2026-08-30', title: 'System admin password', items: [
    'System admin can change their login password from Account and the profile menu'
  ]},
  { v: '100', at: '2026-08-30', title: 'Contact Us and admin nav', items: [
    'Footer Contact Us form: report an issue or request a feature',
    'System admin nav grouped: Organization, Administration, IT; inbox page for issues and requests'
  ]},
  { v: '98', at: '2026-08-30', title: 'Billing, org switcher, guide', items: [
    'System admin organization filter, org trial/suspend/Stripe Checkout',
    'Light theme remembered per user; in-app Guide from the footer'
  ]},
  { v: '87', at: '2026-08-29', title: 'Click-outside dismiss', items: [
    'Profile menu and player stat card close when you click outside (Escape also works)'
  ]},
  { v: '86', at: '2026-08-29', title: 'Squad power layout & landing card', items: [
    'Squad Unit Power stays inside page margins on narrow and wide layouts',
    'Landing hero shows a Foundation XI player card'
  ]},
  { v: '85', at: '2026-08-29', title: 'Foundation XI rebrand', items: [
    'Brand assets, wordmark, and foundationxi.com domain',
    'Landing light/dark toggle (defaults to light)'
  ]},
  { v: '84', at: '2026-08-29', title: 'Light mode contrast', items: [
    'Cards, dropdowns, table headers, and stat tiles use light surfaces in light mode',
    'Hardcoded white headings and dark panel fills follow the active theme'
  ]},
  { v: '83', at: '2026-08-29', title: 'Landing hover shots & headshot size', items: [
    'What you get tiles preview a screenshot on hover (tap on phones)',
    'Player dashboard photo locked at 8rem so it cannot fill the phone in landscape'
  ]},
  { v: '82', at: '2026-08-29', title: 'Appearance & chart preferences', items: [
    'Profile menu: dark, light, and hybrid-color themes',
    'Toggle to hide or show dashboard charts (on by default)'
  ]},
  { v: '80', at: '2026-08-29', title: 'Public landing & org billing', items: [
    'Logged-out marketing page, Start club signup, system admin Billing',
    'Per-player volume pricing; Stripe Checkout when keys are set, trial test-mode when not'
  ]},
  { v: '54', at: '2026-08-28 14:10 CDT', title: 'Live call match-day mic', items: [
    'Coach Live call: latch or hold-to-talk, on-device voice enroll, confirm chips into game stats',
    'Shot on target vs goal vs assist from roster language; voiceprints never leave the phone'
  ]},
  { v: '53', at: '2026-08-27 19:40 CDT', title: 'v0 visual language on live app', items: [
    'Mid-dark slate chrome, accent #16a34a, 8px radius, Oswald display type',
    'Login: dark card + cream demo box with dark ink (no gray-on-white)',
    'Player dashboard matches v0 layout: photo, gold overall, bars+radar, compare, tiles, seasons, cyan team panel'
  ]},
  { v: '52', at: '2026-08-25 20:05 CDT', title: 'Drills contrast, stat-card popup, version log', items: [
    'Development drill names/details forced dark on white cards',
    'Formation: click starter/sub opens player stat card popup (not full dashboard)',
    'Chart 2 captions match Chart 1; note & create-login helper text fixed',
    'Global border-radius 8px; system admin Version log page'
  ]},
  { v: '51', at: '2026-08-25 19:45 CDT', title: 'Contrast & Formation clicks', items: [
    'Fixed unreadable position checkboxes, fitness/ECNL help, linked sources, chart captions',
    'Coach nav: Lineup renamed to Formation',
    'Player formation: click name opens profile path (later card popup); notes via (i) only'
  ]},
  { v: '50', at: '2026-08-25 13:20 CDT', title: 'Coach power panel & popup text', items: [
    'Coach Squad Unit Power matched player-dashboard style',
    'Account / parent-login popup labels forced light for readability'
  ]},
  { v: '49', at: '2026-08-25 12:20 CDT', title: 'Goalkeeper stats & chart contrast', items: [
    'GK profile tiles: clean sheets, saves, goals against; dual-position shows both sets',
    'Game stats fields for saves/GA; Chart.js light ticks/legend'
  ]},
  { v: '48', at: '2026-08-24 22:15 CDT', title: 'Theme 7/10 & admin bugs', items: [
    'Mid-dark site theme; fixed Apps now label; CS on team column',
    'bugsRes defined for system admin; larger analytics pie'
  ]},
  { v: '47', at: '2026-08-24 18:00 CDT', title: 'Drawings, roster, bugs footer', items: [
    'Saved formation drawings + markers; coach roster tiles/list',
    'Bug report footer → system admin panel; org chart by team count'
  ]},
  { v: '46', at: '2026-08-24 16:20 CDT', title: 'Game stats page', items: [
    'Coach/player Game stats page with per-game shots/goals/assists/cards',
    'Upcoming game alert from schedule; photo under headshot'
  ]},
  { v: '45', at: '2026-08-23', title: 'Formation builder & access', items: [
    'Lineup slots, subs, comments; appearance/clean-sheet credits',
    'Player schedule access fixed (Forbidden)'
  ]}
];

async function renderChangelog() {
  const content = document.getElementById('content');
  if (!state.user || state.user.role !== 'admin') {
    content.innerHTML = `<div class="card p-8 text-center text-red-300">System admin only.</div>`;
    return;
  }
  content.innerHTML = `
    <div class="mb-5">
      <h1 class="text-2xl font-bold" style="color:var(--fg)">Version history</h1>
      <p class="text-sm" style="color:#cbd5e1">Foundation XI release log — newest first. Current package: <strong>v${APP_CHANGELOG[0]?.v || '?'}</strong></p>
    </div>
    <div class="space-y-4">
      ${APP_CHANGELOG.map(entry => `
        <div class="card p-5" style="border:1px solid var(--border)">
          <div class="flex flex-wrap items-baseline justify-between gap-2 mb-2">
            <h2 class="text-lg font-bold" style="color:var(--fg)">v${entry.v} — ${entry.title}</h2>
            <span class="text-xs font-mono px-2 py-1 rounded-lg" style="background:rgba(0,0,0,0.25);color:#94a3b8">${entry.at}</span>
          </div>
          <ul class="list-disc pl-5 space-y-1 text-sm land-muted">
            ${entry.items.map(i => `<li>${i}</li>`).join('')}
          </ul>
        </div>
      `).join('')}
    </div>
  `;
}

function feedbackCardHtml(b) {
  const photo = b.photoUrl
    ? `<button type="button" class="btn btn-secondary text-xs mt-2" onclick='openContactPhoto(${JSON.stringify(b.photoUrl)}, ${JSON.stringify(b.comment || '')})'>View photo</button>`
    : '';
  return `<div class="p-3 rounded-xl border mb-2" style="border-color:var(--border);border-radius:8px">
    <div class="flex flex-wrap justify-between gap-2 text-xs mb-1" style="color:var(--muted)">
      <span><strong style="color:var(--fg)">${(b.name || b.username || '').replace(/</g, '')}</strong> · ${b.role || ''} · ${b.status || 'open'}</span>
      <span>${b.createdAt ? new Date(b.createdAt).toLocaleString() : ''}</span>
    </div>
    <p class="text-sm whitespace-pre-wrap" style="color:var(--fg)">${(b.comment || '').replace(/</g, '&lt;')}</p>
    ${photo}
  </div>`;
}

async function openContactPhoto(url, comment) {
  if (!url) return;
  const existing = document.getElementById('contact-photo-modal');
  if (existing) existing.remove();
  const modal = document.createElement('div');
  modal.id = 'contact-photo-modal';
  modal.className = 'fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4';
  modal.onclick = (e) => { if (e.target === modal) modal.remove(); };
  modal.innerHTML = `<div class="card max-w-3xl w-full p-4" style="border-radius:8px">
    <div class="flex items-start justify-between gap-3 mb-3">
      <p class="text-sm whitespace-pre-wrap" style="color:var(--fg)">${String(comment || '').replace(/</g, '&lt;')}</p>
      <button type="button" class="btn btn-secondary text-xs shrink-0" onclick="document.getElementById('contact-photo-modal')?.remove()">Close</button>
    </div>
    <p class="text-sm" style="color:var(--muted)">Loading photo…</p>
  </div>`;
  document.body.appendChild(modal);
  try {
    const res = await fetch(url, { headers: state.token ? { Authorization: 'Bearer ' + state.token } : {} });
    if (!res.ok) throw new Error('Could not open that photo');
    const blob = await res.blob();
    const src = URL.createObjectURL(blob);
    const box = modal.querySelector('.card');
    if (!box) return;
    box.innerHTML = `<div class="flex items-start justify-between gap-3 mb-3">
      <p class="text-sm whitespace-pre-wrap" style="color:var(--fg)">${String(comment || '').replace(/</g, '&lt;')}</p>
      <button type="button" class="btn btn-secondary text-xs shrink-0" onclick="document.getElementById('contact-photo-modal')?.remove()">Close</button>
    </div>
    <img src="${src}" alt="Attached screenshot" class="w-full max-h-[70vh] object-contain rounded-lg" />`;
  } catch (e) {
    toast(e.message || 'Could not open that photo', 'error');
    modal.remove();
  }
}

async function renderFeedback() {
  const content = document.getElementById('content');
  if (!state.user || state.user.role !== 'admin') {
    content.innerHTML = `<div class="card p-8 text-center">System admin only.</div>`;
    return;
  }
  content.innerHTML = `<div class="text-center py-12"><div class="inline-block w-8 h-8 border-4 border-pitch-500 border-t-transparent rounded-full animate-spin"></div></div>`;
  try {
    const oid = adminOrgFilterId();
    const q = oid ? '?orgId=' + encodeURIComponent(oid) : '';
    const data = await api('/bugs' + q).catch(() => ({ bugs: [] }));
    const all = data.bugs || [];
    const issues = all.filter(b => (b.kind || 'issue') !== 'feature');
    const features = all.filter(b => b.kind === 'feature');
    content.innerHTML = `
      <div class="mb-5">
        <h1 class="font-display text-2xl font-bold">Contact inbox</h1>
        <p class="text-sm mt-1" style="color:var(--muted)">Reports and feature requests from the footer Contact Us form${oid ? ' · this organization' : ''}.</p>
      </div>
      <div class="grid gap-4 lg:grid-cols-2">
        <div id="feedback-issues" class="card p-5 min-w-0" style="border-radius:8px">
          <h2 class="font-display text-sm font-bold uppercase tracking-wide mb-3">Issues (${issues.length})</h2>
          <div class="max-h-[32rem] overflow-y-auto">
            ${issues.map(feedbackCardHtml).join('') || '<p class="text-sm" style="color:var(--muted)">No issues yet.</p>'}
          </div>
        </div>
        <div id="feedback-features" class="card p-5 min-w-0" style="border-radius:8px">
          <h2 class="font-display text-sm font-bold uppercase tracking-wide mb-3">Feature requests (${features.length})</h2>
          <div class="max-h-[32rem] overflow-y-auto">
            ${features.map(feedbackCardHtml).join('') || '<p class="text-sm" style="color:var(--muted)">No feature requests yet.</p>'}
          </div>
        </div>
      </div>`;
  } catch (e) {
    content.innerHTML = `<div class="card p-8 text-red-500">${e.message}</div>`;
  }
}

function adminEmailOnFile(u) {
  const e = String((u && u.email) || '').trim();
  if (!e || !e.includes('@')) return '';
  if (/@(squadstats|foundationxi)\.local$/i.test(e)) return '';
  return e;
}

async function renderAdminPassword() {
  const content = document.getElementById('content');
  if (!state.user || state.user.role !== 'admin') {
    content.innerHTML = `<div class="card p-8 text-center">System admin only.</div>`;
    return;
  }
  document.body.classList.remove('auth-screen');
  const login = state.user.username || 'admin';
  const email = adminEmailOnFile(state.user);
  content.innerHTML = `
    <div class="mb-5">
      <h1 class="font-display text-2xl font-bold">Account</h1>
      <p class="text-sm mt-1" style="color:var(--muted)">Login username stays <strong>${login.replace(/</g, '')}</strong>. Add a real email for password reset. Change the password here.</p>
    </div>
    <div class="card p-5 max-w-md" style="border-radius:8px">
      <label class="label" for="admin-acct-email">Email on file</label>
      <input id="admin-acct-email" class="input mb-1" type="email" autocomplete="email" value="${email.replace(/"/g, '&quot;')}" placeholder="you@foundationxi.com" />
      <p class="text-xs mb-3" style="color:var(--muted)">${email ? 'Used for Forgot password.' : 'None on file yet. Placeholder .local addresses do not count.'}</p>
      <label class="label" for="admin-pass-current">Current password</label>
      <input id="admin-pass-current" class="input mb-3" type="password" autocomplete="current-password" />
      <label class="label" for="admin-pass-new">New password (optional)</label>
      <input id="admin-pass-new" class="input mb-3" type="password" minlength="6" autocomplete="new-password" placeholder="Leave blank to keep current" />
      <label class="label" for="admin-pass-confirm">Confirm new password</label>
      <input id="admin-pass-confirm" class="input mb-4" type="password" minlength="6" autocomplete="new-password" />
      <button type="button" class="btn btn-primary" onclick="saveAdminPassword()">Save account</button>
    </div>
    <div class="card p-5 max-w-md mt-4" style="border-radius:8px">
      <h2 class="font-display text-sm font-bold uppercase tracking-wide mb-2">Roles</h2>
      <p class="text-xs mb-3" style="color:var(--muted)">Pick a login under Users and check the roles they should have. System admin can set every role, including system admin.</p>
      <button type="button" class="btn btn-secondary" onclick="navigate('admin', { tab: 'users' })">Open Users</button>
    </div>`;
}

function onGrantRoleChange() {
  const v = document.getElementById('grant-role')?.value;
  document.getElementById('grant-player-wrap')?.classList.toggle('hidden', v !== 'parent');
  document.getElementById('grant-org-wrap')?.classList.toggle('hidden', v !== 'org_admin');
  document.getElementById('grant-team-wrap')?.classList.toggle('hidden', v !== 'coach');
}

async function grantExtraRole() {
  const email = document.getElementById('grant-email')?.value?.trim() || '';
  const add = document.getElementById('grant-role')?.value || 'admin';
  const playerId = document.getElementById('grant-player')?.value?.trim() || '';
  const orgId = document.getElementById('grant-org')?.value || '';
  const teamId = document.getElementById('grant-team')?.value?.trim() || document.getElementById('grant-team')?.value || '';
  if (!email) { toast('Enter the account email', 'error'); return; }
  if (add === 'org_admin' && !orgId && state.user?.role !== 'org_admin') { toast('Pick the organization', 'error'); return; }
  if (add === 'coach' && !teamId) { toast('Pick a team for coach access', 'error'); return; }
  try {
    const body = { email, add };
    if (add === 'parent') body.playerId = playerId;
    if (add === 'org_admin') body.orgId = orgId || state.user?.orgId;
    if (add === 'coach') body.teamId = teamId;
    await api('/admin/roles', { method: 'POST', body: JSON.stringify(body) });
    toast('Role added. They switch in the profile menu after next login (or now if it is this account).');
    if (state.user && (state.user.email || '').toLowerCase() === email.toLowerCase()) {
      const me = await api('/me');
      if (me.user) state.user = { ...state.user, ...me.user, roles: me.user.roles };
      updateAuthUI();
    }
  } catch (e) { toast(e.message, 'error'); }
}

function assignableRoleOptions() {
  if (state.user?.role === 'admin') {
    return [
      ['admin', 'System admin'],
      ['org_admin', 'Club / Facility'],
      ['coach', 'Coach'],
      ['team_manager', 'Team manager'],
      ['parent', 'Parent'],
      ['player', 'Player']
    ];
  }
  return [
    ['org_admin', 'Club / Facility'],
    ['coach', 'Coach'],
    ['team_manager', 'Team manager'],
    ['parent', 'Parent'],
    ['player', 'Player']
  ];
}

function roleAssignCardHtml(users) {
  const isSys = state.user?.role === 'admin';
  const opts = (users || []).slice().sort((a, b) => String(a.name || a.username || '').localeCompare(String(b.name || b.username || ''))).map(u => {
    const who = u.name || u.username || u.email || 'User';
    const mail = u.email && u.email !== who ? ' · ' + u.email : '';
    const org = isSys && u.orgName ? ' · ' + u.orgName : '';
    return `<option value="${htmlEsc(u.id)}">${htmlEsc(who + mail + org)}</option>`;
  }).join('');
  return `<div class="card p-5 mb-6">
    <h2 class="font-bold mb-1 text-slate-900">Roles</h2>
    <p class="text-sm mb-3" style="color:var(--muted)">${isSys ? 'Select a login and check every role they should have, including system admin.' : 'Select a login in this club and check the roles they should have here.'}${isSys && adminOrgFilterId() ? ' This list follows the organization filter above. Clear it to see every login.' : ''}</p>
    <label class="label" for="role-user">User</label>
    <select id="role-user" class="input mb-3" onchange="paintUserRoleChecks()"><option value="">Select a user…</option>${opts}</select>
    <div id="role-check-host"></div>
  </div>`;
}

function paintUserRoleChecks(hostId, userId, presetPlayers) {
  const host = document.getElementById(hostId || 'role-check-host');
  if (!host) return;
  const id = userId || document.getElementById('role-user')?.value || '';
  if (!id) { host.innerHTML = ''; return; }
  const u = (state._adminUsers || []).find(x => x.id === id);
  if (!u) { host.innerHTML = '<p class="text-sm">User not found.</p>'; return; }
  const have = new Set(Array.isArray(u.roles) && u.roles.length ? u.roles : [u.role].filter(Boolean));
  const isSys = state.user?.role === 'admin';
  const hid = host.id;
  host.dataset.userId = id;
  const scopeOrg = adminOrgFilterId();
  const teams = (state._adminTeams || []).filter(t => {
    if (scopeOrg) return t.orgId === scopeOrg;
    if (isSys) return true;
    return t.orgId === state.user?.orgId;
  });
  const userTeams = new Set([u.teamId, ...(u.teamIds || []), ...(u.coachTeamIds || [])].filter(Boolean));
  const orgs = state._adminOrgs || [];
  const showOrg = have.has('org_admin') && isSys;
  const showTeam = have.has('coach') || have.has('team_manager');
  const showPlayer = have.has('parent') || have.has('player');
  host.innerHTML = `
    <div class="space-y-2 mb-3">
      ${assignableRoleOptions().map(([key, lab]) => `<label class="flex items-center gap-2 text-sm"><input type="checkbox" data-role="${key}" ${have.has(key) ? 'checked' : ''} onchange="toggleRoleExtras('${hid}')" /> ${lab}</label>`).join('')}
    </div>
    ${!isSys && have.has('admin') ? '<p class="text-xs mb-3" style="color:var(--muted)">This login is also a system admin. That role stays with the system admin.</p>' : ''}
    <div data-role-extra="org" class="mb-3 ${showOrg ? '' : 'hidden'}">
      <label class="label">Organization for club admin</label>
      <select data-role-org class="input">${orgs.map(o => `<option value="${htmlEsc(o.id)}" ${o.id === u.orgId ? 'selected' : ''}>${htmlEsc(o.name || 'Club')}</option>`).join('') || '<option value="">No organizations yet</option>'}</select>
    </div>
    <div data-role-extra="team" class="mb-3 ${showTeam ? '' : 'hidden'}">
      <label class="label">Teams for coach or team manager</label>
      <div class="max-h-40 overflow-auto border rounded p-2" style="border-color:var(--border)">
        ${teams.map(t => {
          const orgName = isSys ? ((state._adminOrgs || []).find(o => o.id === t.orgId)?.name || t.orgName || '') : '';
          return `<label class="flex items-center gap-2 text-sm py-0.5"><input type="checkbox" data-role-team="${htmlEsc(t.id)}" ${userTeams.has(t.id) ? 'checked' : ''}/> ${htmlEsc(t.name || 'Team')}${t.ageGroup ? ' · ' + htmlEsc(t.ageGroup) : ''}${orgName ? ' · ' + htmlEsc(orgName) : ''}</label>`;
        }).join('') || '<p class="text-sm">No teams yet.</p>'}
      </div>
    </div>
    <div data-role-extra="player" class="mb-3 ${showPlayer ? '' : 'hidden'}">
      <label class="label">Linked player (only for a parent or player role)</label>
      <select data-role-player class="input"><option value="">Loading players…</option></select>
    </div>
    <button type="button" class="btn btn-primary" onclick="saveUserRoleChecks('${htmlEsc(id)}','${htmlEsc(hid)}')">Save roles</button>
  `;
  if (showPlayer) fillRolePlayerSelect(host, u, presetPlayers);
}

function toggleRoleExtras(hostId) {
  const host = document.getElementById(hostId || 'role-check-host');
  if (!host) return;
  const on = (key) => !!host.querySelector('[data-role="' + key + '"]')?.checked;
  host.querySelector('[data-role-extra="org"]')?.classList.toggle('hidden', !(on('org_admin') && state.user?.role === 'admin'));
  const showTeam = on('coach') || on('team_manager');
  host.querySelector('[data-role-extra="team"]')?.classList.toggle('hidden', !showTeam);
  const showPlayer = on('parent') || on('player');
  const playerWrap = host.querySelector('[data-role-extra="player"]');
  if (playerWrap) {
    playerWrap.classList.toggle('hidden', !showPlayer);
    const sel = host.querySelector('[data-role-player]');
    if (showPlayer && sel && sel.options.length < 2) {
      const u = (state._adminUsers || []).find(x => x.id === host.dataset.userId);
      if (u) fillRolePlayerSelect(host, u);
    }
  }
}

async function fillRolePlayerSelect(host, user, preset) {
  const sel = host?.querySelector('[data-role-player]');
  if (!sel) return;
  let players = preset;
  if (!players) {
    try { players = await loadPlayers(); } catch (_) { players = []; }
  }
  const cur = user?.playerId || '';
  sel.innerHTML = `<option value="">Select a player…</option>` + (players || []).map(p => `<option value="${htmlEsc(p.id)}" ${p.id === cur ? 'selected' : ''}>${htmlEsc(p.name || 'Player')}${p.number != null && p.number !== '' ? ' #' + htmlEsc(p.number) : ''}</option>`).join('');
}

async function saveUserRoleChecks(userId, hostId) {
  const host = document.getElementById(hostId || 'role-check-host');
  const id = userId || document.getElementById('role-user')?.value;
  if (!host || !id) { toast('Select a user', 'error'); return; }
  const roles = [...host.querySelectorAll('[data-role]')].filter(el => el.checked).map(el => el.getAttribute('data-role'));
  if (!roles.length) { toast('Pick at least one role', 'error'); return; }
  const body = { userId: id, roles };
  if (roles.includes('org_admin') && state.user?.role === 'admin') {
    body.orgId = host.querySelector('[data-role-org]')?.value || '';
  }
  if (roles.includes('coach') || roles.includes('team_manager')) {
    const boxes = [...host.querySelectorAll('[data-role-team]')];
    const visible = new Set(boxes.map(el => el.getAttribute('data-role-team')));
    const checked = boxes.filter(el => el.checked).map(el => el.getAttribute('data-role-team'));
    const u = (state._adminUsers || []).find(x => x.id === id);
    const kept = [u?.teamId, ...(u?.teamIds || [])].filter(tid => tid && !visible.has(tid));
    body.teamIds = [...new Set([...checked, ...kept])];
    if (!body.teamIds.length) { toast('Pick at least one team for coach or team manager', 'error'); return; }
  }
  if (roles.includes('parent') || roles.includes('player')) {
    body.playerId = host.querySelector('[data-role-player]')?.value || '';
    const u = (state._adminUsers || []).find(x => x.id === id);
    if (!body.playerId && !(u && u.playerId)) { toast('Pick the player to link', 'error'); return; }
  }
  const btn = host.querySelector('button');
  if (btn) btn.disabled = true;
  try {
    await api('/admin/roles', { method: 'POST', body: JSON.stringify(body) });
    toast('Roles saved. They can switch roles in the profile menu.');
    if (state.user && state.user.id === id) {
      const me = await api('/me');
      if (me.user) state.user = { ...state.user, ...me.user, roles: me.user.roles };
      updateAuthUI();
    }
    if (hostId === 'ue-role-host') document.getElementById('user-edit-modal')?.remove();
    reloadAdmin();
  } catch (e) {
    if (btn) btn.disabled = false;
    toast(e.message, 'error');
  }
}

async function grantExtraRoleOnUser(email, add) {
  if (!email) { toast('This account has no email', 'error'); return; }
  const body = { email, add: add || 'admin' };
  if (add === 'org_admin') {
    const orgId = document.getElementById('ue-org-admin')?.value || state.user?.orgId || '';
    if (!orgId) { toast('Pick the organization', 'error'); return; }
    body.orgId = orgId;
  }
  if (add === 'coach') {
    const teamId = document.getElementById('ue-coach-team')?.value || '';
    if (!teamId) { toast('Pick a team for coach access', 'error'); return; }
    body.teamId = teamId;
  }
  if (add === 'parent') {
    const playerId = document.getElementById('ue-grant-player')?.value || document.getElementById('ue-player')?.value || '';
    if (!playerId) { toast('Pick the child for the parent role', 'error'); return; }
    body.playerId = playerId;
  }
  try {
    await api('/admin/roles', { method: 'POST', body: JSON.stringify(body) });
    toast('Role added on that email. They keep one password and switch in the profile menu.');
    document.getElementById('user-edit-modal')?.remove();
    reloadAdmin();
  } catch (e) { toast(e.message, 'error'); }
}

function userHasRole(u, role) {
  if (!u) return false;
  return (u.roles || [u.role]).includes(role);
}

async function inviteOrgAdminToOrg() {
  const orgId = document.getElementById('oa-org')?.value || '';
  const email = document.getElementById('oa-email')?.value?.trim() || '';
  const name = document.getElementById('oa-name')?.value?.trim() || '';
  if (!orgId) { toast('Pick the organization', 'error'); return; }
  if (!email || email.indexOf('@') < 0) { toast('Email is required', 'error'); return; }
  try {
    const res = await api('/accounts', {
      method: 'POST',
      body: JSON.stringify({ accountType: 'org_admin', orgId, email, username: email, name })
    });
    toast(res.message || 'Invite sent');
    reloadAdmin();
  } catch (e) {
    if (/already registered/i.test(e.message || '')) {
      try {
        await api('/admin/roles', { method: 'POST', body: JSON.stringify({ email, add: 'org_admin', orgId }) });
        toast('That email already had a login — club admin added for this organization. They switch with Use as.');
        reloadAdmin();
      } catch (e2) { toast(e2.message, 'error'); }
      return;
    }
    toast(e.message, 'error');
  }
}

async function saveOrgName(orgId) {
  const id = orgId || document.getElementById('org-manage-pick')?.value || '';
  const name = document.getElementById('org-rename')?.value?.trim() || '';
  const shortName = document.getElementById('org-short-edit')?.value?.trim() || '';
  if (!id) { toast('Pick an organization', 'error'); return; }
  if (!name) { toast('Name required', 'error'); return; }
  try {
    await api('/orgs/' + id, { method: 'PATCH', body: JSON.stringify({ name, shortName }) });
    toast('Organization renamed');
    reloadAdmin();
  } catch (e) { toast(e.message, 'error'); }
}

async function deleteOrganization(orgId) {
  const id = orgId || document.getElementById('org-manage-pick')?.value || '';
  const name = document.getElementById('org-rename')?.value?.trim()
    || (state._adminOrgs || []).find(o => o.id === id)?.name
    || 'this organization';
  if (!id) { toast('Pick an organization', 'error'); return; }
  if (!confirm('Delete ' + name + '? This removes its teams, players, and logins and cannot be undone.')) return;
  try {
    await api('/orgs/' + id, { method: 'DELETE' });
    toast('Organization deleted');
    if (adminOrgFilterId() === id) setAdminOrgFilter('');
    else reloadAdmin();
  } catch (e) { toast(e.message, 'error'); }
}

function onOrgManageChange() {
  const id = document.getElementById('org-manage-pick')?.value || '';
  const panel = document.getElementById('org-manage-panel');
  const org = (state._adminOrgs || []).find(o => o.id === id);
  if (!panel) return;
  if (!org) {
    panel.classList.add('hidden');
    return;
  }
  panel.classList.remove('hidden');
  const nameEl = document.getElementById('org-rename');
  const shortEl = document.getElementById('org-short-edit');
  const meta = document.getElementById('org-manage-meta');
  if (nameEl) nameEl.value = org.name || '';
  if (shortEl) shortEl.value = org.shortName || '';
  if (meta) meta.textContent = (org.teamCount || 0) + ' teams';
}

async function switchActiveRole(role) {
  try {
    const res = await api('/me', { method: 'PUT', body: JSON.stringify({ activeRole: role }) });
    if (res.user) state.user = { ...state.user, ...res.user };
    state._clubTeamId = null;
    if (role === 'org_admin' && userRoleList(state.user).includes('admin')) {
      try { sessionStorage.removeItem('ss_admin_org'); } catch (_) {}
    }
    updateAuthUI();
    await refreshChromeTeams();
    goHomeDashboard();
  } catch (e) { toast(e.message, 'error'); }
}

async function saveAdminPassword() {
  const currentPassword = document.getElementById('admin-pass-current')?.value || '';
  const email = document.getElementById('admin-acct-email')?.value?.trim() || '';
  const password = document.getElementById('admin-pass-new')?.value || '';
  const passwordConfirm = document.getElementById('admin-pass-confirm')?.value || '';
  if (!currentPassword) { toast('Enter your current password', 'error'); return; }
  if (!email || !email.includes('@')) { toast('Enter a real email for this admin account', 'error'); return; }
  if (password && password.length < 6) { toast('New password must be at least 6 characters', 'error'); return; }
  if (password && password !== passwordConfirm) { toast('Passwords do not match', 'error'); return; }
  const payload = { currentPassword, email };
  if (password) {
    payload.password = password;
    payload.passwordConfirm = passwordConfirm;
  }
  try {
    const res = await api('/me', { method: 'PUT', body: JSON.stringify(payload) });
    if (res.user) state.user = { ...state.user, ...res.user };
    toast(password ? 'Email and password updated' : 'Email saved');
    updateAuthUI();
    renderAdminPassword();
  } catch (e) { toast(e.message, 'error'); }
}

let state = {
  user: null,
  token: localStorage.getItem('ss_token') || null,
  teams: [],
  players: [],
  settings: null,
  currentView: 'home',
  navParams: {},
  charts: {},
  _adminTab: 'dashboard'
};

// ---------- Utils ----------
function toast(msg, type = 'success', ms) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.className = `fixed bottom-6 right-6 z-50 px-4 py-3 rounded-xl shadow-lg text-sm font-medium text-white ${type === 'error' ? 'bg-red-500' : 'bg-pitch-600'}`;
  el.classList.remove('hidden');
  setTimeout(() => el.classList.add('hidden'), ms || (type === 'error' ? 5200 : 3200));
}

function toastApiError(err, fallback) {
  const d = err && err.data;
  if (d && d.code === 'PLAN_CAP') {
    toast(d.error || 'This club is at the Club plan cap. Existing data is kept.', 'error', 8000);
    return;
  }
  toast((err && err.message) || fallback || 'Request failed', 'error');
}

function clubPlanBannerHtml(plan) {
  const p = plan || (state.billing && state.billing.clubPlan);
  if (!p || (!p.warn && !p.atCap)) return '';
  const at = !!p.atCap;
  const body = at
    ? `Club plan cap reached: ${p.teams} / ${p.capTeams} teams, ${p.players} / ${p.capPlayers} players. You cannot add a new team or player. Add a $150/mo scale block (+15 teams or +200 players) or contact Foundation XI for Enterprise.`
    : `Approaching Club plan cap: ${p.teams} / ${p.capTeams} teams, ${p.players} / ${p.capPlayers} players (80% warning).`;
  const billLink = (state.user && (state.user.role === 'org_admin' || state.user.role === 'admin'))
    ? ` <button type="button" class="underline" onclick="navigate('billing')">Billing</button>`
    : '';
  return `<div class="card p-3 mb-4" style="border-color:${at ? '#dc2626' : '#f97316'};border-radius:8px"><p class="text-sm">${body}${billLink}</p></div>`;
}

async function api(path, opts = {}) {
  const headers = { 'Content-Type': 'application/json', ...(opts.headers || {}) };
  if (state.token) headers['Authorization'] = `Bearer ${state.token}`;
  const res = await fetch(API + path, { ...opts, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 402 && data.parentPay && typeof showParentPayModal === 'function') showParentPayModal(data.error);
    const err = new Error(data.error || `HTTP ${res.status}`);
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}

function destroyCharts() {
  Object.values(state.charts).forEach(c => { try { c.destroy(); } catch {} });
  state.charts = {};
}

function prefsStorageKey() {
  return 'ss_prefs_' + ((state.user && state.user.id) || 'anon');
}

function loadPrefs() {
  try {
    const raw = localStorage.getItem(prefsStorageKey());
    const p = raw ? JSON.parse(raw) : {};
    const loggedIn = !!(state.user && state.user.id);
    let theme = (p.theme === 'light' || p.theme === 'hybrid' || p.theme === 'dark') ? p.theme : 'light';
    if (theme === 'hybrid') theme = 'dark';
    if (!loggedIn && theme !== 'light' && theme !== 'dark') theme = 'light';
    return {
      theme,
      showCharts: p.showCharts !== false,
      navCollapsed: !!p.navCollapsed,
      rosterView: p.rosterView === 'list' ? 'list' : 'tiles',
      rosterSort: PLAYER_ROSTER_SORTS.includes(p.rosterSort) ? p.rosterSort : '',
      unitScoreSort: UNIT_SCORE_SORTS.includes(p.unitScoreSort) ? p.unitScoreSort : '',
      gsView: p.gsView === 'list' ? 'list' : 'tiles',
      teamsView: p.teamsView === 'list' ? 'list' : 'tiles',
      rateView: p.rateView === 'list' ? 'list' : 'tiles',
      devView: p.devView === 'list' ? 'list' : 'tiles',
      dashOrder: Array.isArray(p.dashOrder) ? p.dashOrder.map(String) : undefined,
      dashCollapsed: (p.dashCollapsed && typeof p.dashCollapsed === 'object') ? p.dashCollapsed : {},
      navOrder: Array.isArray(p.navOrder) ? p.navOrder.map(String) : undefined
    };
  } catch (_) {
    return { theme: 'light', showCharts: true, navCollapsed: false, rosterView: 'tiles', rosterSort: '', unitScoreSort: '', gsView: 'tiles', teamsView: 'tiles', rateView: 'tiles', devView: 'tiles', dashCollapsed: {}, navOrder: undefined };
  }
}

function savePrefs(partial) {
  const next = Object.assign({}, loadPrefs(), partial);
  localStorage.setItem(prefsStorageKey(), JSON.stringify(next));
  try { localStorage.setItem('ss_theme_last', next.theme); } catch (_) {}
  applyPrefs();
  return next;
}

function applyLayoutViewsFromUser(user) {
  const views = (user && user.uiViews) || {};
  const rosterView = views.rosterView === 'list' ? 'list' : (views.rosterView === 'tiles' ? 'tiles' : loadPrefs().rosterView);
  const rosterSort = PLAYER_ROSTER_SORTS.includes(views.rosterSort) ? views.rosterSort : loadPrefs().rosterSort;
  const gsView = views.gsView === 'list' ? 'list' : (views.gsView === 'tiles' ? 'tiles' : loadPrefs().gsView);
  const teamsView = views.teamsView === 'list' ? 'list' : (views.teamsView === 'tiles' ? 'tiles' : loadPrefs().teamsView);
  const rateView = views.rateView === 'list' ? 'list' : (views.rateView === 'tiles' ? 'tiles' : loadPrefs().rateView);
  const devView = views.devView === 'list' ? 'list' : (views.devView === 'tiles' ? 'tiles' : loadPrefs().devView);
  const extra = {};
  if (Array.isArray(views.dashOrder)) extra.dashOrder = views.dashOrder.map(String);
  if (views.dashCollapsed && typeof views.dashCollapsed === 'object') extra.dashCollapsed = views.dashCollapsed;
  if (Array.isArray(views.navOrder)) extra.navOrder = views.navOrder.map(String);
  savePrefs(Object.assign({ rosterView, rosterSort, gsView, teamsView, rateView, devView }, extra));
  state._rosterView = rosterView;
  state._rosterSort = PLAYER_ROSTER_SORTS.includes(rosterSort) ? rosterSort : '';
  state._gsView = gsView;
  state._teamsView = teamsView;
  state._rateView = rateView;
  state._devView = devView;
}

function persistUiViews() {
  if (!state.user) return;
  const p = loadPrefs();
  api('/me', {
    method: 'PUT',
    body: JSON.stringify({
      uiViews: {
        rosterView: p.rosterView === 'list' ? 'list' : 'tiles',
        rosterSort: PLAYER_ROSTER_SORTS.includes(p.rosterSort) ? p.rosterSort : undefined,
        gsView: p.gsView === 'list' ? 'list' : 'tiles',
        teamsView: p.teamsView === 'list' ? 'list' : 'tiles',
        rateView: p.rateView === 'list' ? 'list' : 'tiles',
        devView: p.devView === 'list' ? 'list' : 'tiles',
        dashOrder: Array.isArray(p.dashOrder) ? p.dashOrder : undefined,
        dashCollapsed: p.dashCollapsed && typeof p.dashCollapsed === 'object' ? p.dashCollapsed : {},
        navOrder: Array.isArray(p.navOrder) ? p.navOrder : undefined
      }
    })
  }).catch(() => {});
}

function setLayoutView(key, view) {
  const next = view === 'list' ? 'list' : 'tiles';
  if (key === 'rosterView') state._rosterView = next;
  else if (key === 'gsView') state._gsView = next;
  else if (key === 'teamsView') state._teamsView = next;
  else if (key === 'rateView') state._rateView = next;
  else if (key === 'devView') state._devView = next;
  savePrefs({ [key]: next });
  persistUiViews();
  if (key === 'rosterView') renderRoster();
  else if (key === 'gsView') renderGameStats();
  else if (key === 'teamsView') renderTeams();
  else if (key === 'rateView') {
    if (state.currentView === 'ratings') renderRatingReview();
    else renderRate();
  } else if (key === 'devView' && typeof window.renderDevReview === 'function') {
    window.renderDevReview();
  }
}
window.setLayoutView = setLayoutView;

function rosterHasJerseyNumbers(players) {
  return (players || []).some((p) => p.number != null && p.number !== '');
}

function defaultPlayerRosterSort(players) {
  return rosterHasJerseyNumbers(players) ? 'number' : 'name';
}

function rosterNameKey(p) {
  const parts = String(p && p.name || '').trim().split(/\s+/).filter(Boolean);
  const first = (parts[0] || '').toLowerCase();
  const last = parts.slice(1).join(' ').toLowerCase();
  return first + '\t' + last;
}

function rosterAgeYears(p) {
  const fromBio = ageFromBirthdate(p && p.bio && p.bio.birthdate);
  if (fromBio != null) return fromBio;
  const n = Number(p && p.age);
  return Number.isFinite(n) ? n : 999;
}

function rosterPosRank(p) {
  const primary = (typeof playerPositionList === 'function' ? playerPositionList(p)[0] : '') || (p && p.position) || '';
  const line = positionLine(primary);
  if (line === 'gk') return 0;
  if (line === 'defense') return 1;
  if (line === 'midfield') return 2;
  if (line === 'attack') return 3;
  return 4;
}

function sortRosterPlayers(players, sortKey) {
  const arr = (players || []).slice();
  const nameCmp = (a, b) => rosterNameKey(a).localeCompare(rosterNameKey(b), undefined, { sensitivity: 'base' });
  const jersey = (p) => {
    const n = Number(p.number);
    return Number.isFinite(n) ? n : 9999;
  };
  const contrib = (p) => (Number(p.matchStats && p.matchStats.goals) || 0) + (Number(p.matchStats && p.matchStats.assists) || 0);
  arr.sort((a, b) => {
    switch (sortKey) {
      case 'number': {
        const d = jersey(a) - jersey(b);
        return d || nameCmp(a, b);
      }
      case 'position': {
        const d = rosterPosRank(a) - rosterPosRank(b);
        return d || nameCmp(a, b);
      }
      case 'age': {
        const d = rosterAgeYears(a) - rosterAgeYears(b);
        return d || nameCmp(a, b);
      }
      case 'rating':
      case 'overall': {
        const d = (Number(b.overallRating) || 0) - (Number(a.overallRating) || 0);
        return d || nameCmp(a, b);
      }
      case 'attack':
      case 'midfield':
      case 'defense': {
        const ua = playerUnitScores(a);
        const ub = playerUnitScores(b);
        const d = (Number(ub[sortKey]) || 0) - (Number(ua[sortKey]) || 0);
        return d || nameCmp(a, b);
      }
      case 'games': {
        const d = (Number(b.matchStats && b.matchStats.matches) || 0) - (Number(a.matchStats && a.matchStats.matches) || 0);
        return d || nameCmp(a, b);
      }
      case 'goals': {
        const d = (Number(b.matchStats && b.matchStats.goals) || 0) - (Number(a.matchStats && a.matchStats.goals) || 0);
        return d || nameCmp(a, b);
      }
      case 'ga': {
        const d = contrib(b) - contrib(a);
        return d || nameCmp(a, b);
      }
      case 'name':
      default:
        return nameCmp(a, b);
    }
  });
  return arr;
}

function resolvePlayerRosterSort(players) {
  const saved = state._rosterSort || loadPrefs().rosterSort;
  if (PLAYER_ROSTER_SORTS.includes(saved)) return saved;
  return defaultPlayerRosterSort(players);
}

function setPlayerRosterSort(key) {
  const next = PLAYER_ROSTER_SORTS.includes(key) ? key : 'name';
  state._rosterSort = next;
  const prefs = { rosterSort: next };
  if (next === 'rating' || UNIT_SCORE_SORTS.includes(next)) {
    const unit = next === 'rating' ? 'overall' : next;
    state._unitScoreSort = unit;
    prefs.unitScoreSort = unit;
  }
  savePrefs(prefs);
  persistUiViews();
  renderRoster();
}
window.setPlayerRosterSort = setPlayerRosterSort;

function resolveUnitScoreSort() {
  const saved = state._unitScoreSort || loadPrefs().unitScoreSort;
  if (UNIT_SCORE_SORTS.includes(saved)) return saved;
  const roster = state._rosterSort || loadPrefs().rosterSort;
  if (roster === 'rating' || roster === 'overall') return 'overall';
  if (UNIT_SCORE_SORTS.includes(roster)) return roster;
  return 'overall';
}

function sortPlayersByUnitScore(players, sortKey) {
  const key = UNIT_SCORE_SORTS.includes(sortKey) ? sortKey : 'overall';
  return (players || []).slice().sort((a, b) => {
    const nameCmp = (x, y) => rosterNameKey(x).localeCompare(rosterNameKey(y), undefined, { sensitivity: 'base' });
    if (key === 'overall') {
      const d = (Number(b.overallRating) || 0) - (Number(a.overallRating) || 0);
      return d || nameCmp(a, b);
    }
    const ua = playerUnitScores(a);
    const ub = playerUnitScores(b);
    const d = (Number(ub[key]) || 0) - (Number(ua[key]) || 0);
    return d || nameCmp(a, b);
  });
}

function playerUnitScoreRowsHtml(players, sortKey) {
  const rows = sortPlayersByUnitScore(players, sortKey);
  return rows.map((p) => {
    const u = playerUnitScores(p);
    const ovr = p.overallRating != null ? Number(p.overallRating).toFixed(1) : '—';
    const first = String(p.name || '').split(' ')[0];
    return `<button type="button" class="player-power-row" onclick="openPlayerStatCard('${p.id}')">
      ${playerPhotoHtml(p, 'w-9 h-9 rounded-full object-cover shrink-0')}
      <span class="min-w-0 flex-1">
        <span class="flex items-baseline justify-between gap-2">
          <span class="font-display text-sm font-semibold truncate">${first}</span>
          <span class="font-display text-xs" style="color:#22d3ee">Overall ${ovr}</span>
        </span>
        <span class="flex gap-1.5 mt-1.5">
          <span class="unit-chip"><em>ATT</em><b>${u.attack}</b></span>
          <span class="unit-chip"><em>MID</em><b>${u.midfield}</b></span>
          <span class="unit-chip"><em>DEF</em><b>${u.defense}</b></span>
        </span>
      </span>
    </button>`;
  }).join('') || '<p class="text-sm" style="color:#94a3b8">No players yet.</p>';
}

function setPlayerUnitScoreSort(key) {
  const next = UNIT_SCORE_SORTS.includes(key) ? key : 'overall';
  state._unitScoreSort = next;
  savePrefs({ unitScoreSort: next });
  const host = document.getElementById('player-unit-list');
  if (host) host.innerHTML = playerUnitScoreRowsHtml(window._inlineCmpRoster || [], next);
  const sel = document.getElementById('player-unit-sort');
  if (sel && sel.value !== next) sel.value = next;
}
window.setPlayerUnitScoreSort = setPlayerUnitScoreSort;

function applyPrefs() {
  const p = loadPrefs();
  document.documentElement.setAttribute('data-theme', p.theme);
  document.documentElement.setAttribute('data-charts', p.showCharts ? 'on' : 'off');
  document.documentElement.setAttribute('data-nav', p.navCollapsed ? 'collapsed' : 'expanded');
  const pin = document.getElementById('rail-toggle');
  if (pin) pin.setAttribute('aria-label', p.navCollapsed ? 'Expand navigation' : 'Collapse navigation');
  paintTopbarTheme();
}

function chartsOn() {
  return loadPrefs().showCharts;
}

function keepPrefsMenuOpen() {
  const m = document.getElementById('user-menu');
  if (m) m.classList.remove('hidden');
}

function setUiTheme(theme) {
  const loggedIn = !!(state.user && state.user.id);
  if (theme === 'hybrid') theme = 'dark';
  if (theme !== 'light' && theme !== 'dark') theme = loggedIn ? 'dark' : 'light';
  savePrefs({ theme });
  if (loggedIn) {
    api('/me', { method: 'PUT', body: JSON.stringify({ theme }) }).catch(() => {});
  }
  updateAuthUI();
  keepPrefsMenuOpen();
  toast(theme === 'light' ? 'Light mode' : 'Dark mode');
}

function setLandingTheme(theme) {
  theme = theme === 'dark' ? 'dark' : 'light';
  savePrefs({ theme });
  document.querySelectorAll('.land-theme-toggle button').forEach((btn) => {
    const mode = (btn.textContent || '').trim().toLowerCase();
    btn.classList.toggle('on', mode === theme);
  });
}
window.setLandingTheme = setLandingTheme;

function setShowCharts(on) {
  savePrefs({ showCharts: !!on });
  const view = state.currentView;
  if (view && state.user) navigate(view, state.navParams || {});
  updateAuthUI();
  keepPrefsMenuOpen();
  toast(on ? 'Dashboard charts shown' : 'Dashboard charts hidden');
}

function toggleNavCollapsed() {
  savePrefs({ navCollapsed: !loadPrefs().navCollapsed });
  closeMobileRail();
}
function toggleMobileRail() {
  const open = document.documentElement.getAttribute('data-rail-open') === '1';
  document.documentElement.setAttribute('data-rail-open', open ? '0' : '1');
}
function closeMobileRail() {
  document.documentElement.setAttribute('data-rail-open', '0');
}
function setPageCrumb(label) {
  const el = document.getElementById('page-crumb');
  if (el) el.textContent = label || 'Dashboard';
}
function paintTopbarTheme() {
  const host = document.getElementById('topbar-theme');
  if (!host) return;
  if (!state.user) { host.hidden = true; host.innerHTML = ''; return; }
  const t = loadPrefs().theme;
  host.hidden = false;
  host.innerHTML = ['light', 'dark'].map(mode =>
    `<button type="button" class="${t === mode ? 'on' : ''}" onclick="setUiTheme('${mode}')">${mode[0].toUpperCase() + mode.slice(1)}</button>`
  ).join('');
}
window.setUiTheme = setUiTheme;
window.setShowCharts = setShowCharts;
window.toggleNavCollapsed = toggleNavCollapsed;
window.toggleMobileRail = toggleMobileRail;
window.closeMobileRail = closeMobileRail;

function placeFeatPop(tile, ev) {
  const pop = tile && tile.querySelector('.feat-pop');
  if (!pop) return;
  document.querySelectorAll('.feat-tile.feat-on').forEach(n => { if (n !== tile) n.classList.remove('feat-on'); });
  tile.classList.add('feat-on');
  if (window.matchMedia('(max-width: 767px)').matches) {
    pop.classList.remove('is-left', 'is-right');
    return;
  }
  const x = ev && typeof ev.clientX === 'number'
    ? ev.clientX
    : (tile.getBoundingClientRect().left + tile.getBoundingClientRect().width / 2);
  const mouseOnRight = x >= window.innerWidth / 2;
  pop.classList.toggle('is-left', mouseOnRight);
  pop.classList.toggle('is-right', !mouseOnRight);
}

function toggleFeatShot(ev, el) {
  if (!el) return;
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  if (ev) ev.stopPropagation();
  const open = el.classList.contains('is-open');
  document.querySelectorAll('.feat-tile.is-open').forEach(n => n.classList.remove('is-open'));
  if (!open) {
    el.classList.add('is-open');
    placeFeatPop(el, ev);
  }
}

window.placeFeatPop = placeFeatPop;
window.toggleFeatShot = toggleFeatShot;
document.addEventListener('mousemove', (e) => {
  const tile = e.target.closest && e.target.closest('.feat-tile');
  if (tile) placeFeatPop(tile, e);
  else document.querySelectorAll('.feat-tile.feat-on').forEach(n => n.classList.remove('feat-on'));
});
document.addEventListener('click', () => {
  document.querySelectorAll('.feat-tile.is-open').forEach(n => n.classList.remove('is-open'));
});

applyPrefs();

function formatDate(iso) {
  if (!iso) return '';
  return new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}

function formatDateTime(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (!Number.isFinite(d.getTime())) return '';
  return d.toLocaleString(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
}

const SCHEDULE_MONTH_INDEX = {
  jan: 0, january: 0, feb: 1, february: 1, mar: 2, march: 2, apr: 3, april: 3,
  may: 4, jun: 5, june: 5, jul: 6, july: 6, aug: 7, august: 7,
  sep: 8, sept: 8, september: 8, oct: 9, october: 9, nov: 10, november: 10, dec: 11, december: 11
};
const SCHEDULE_MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function tidyScheduleDateTime(raw) {
  let s = String(raw == null ? '' : raw).replace(/\u00a0/g, ' ').trim();
  if (!s) return '';
  s = s.replace(/\s+(Field Change|Time Change|Rescheduled|Re)\b.*$/i, '');
  s = s.replace(
    /\b(Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)(\d)/gi,
    '$1 $2'
  );
  s = s.replace(/(\d),(\d{4})\b/g, '$1, $2');
  s = s.replace(/(\d{4})(\d{1,2}:\d{2})/g, '$1 $2');
  s = s.replace(/(\d{1,2}:\d{2})(?::\d{2})?\s*(A\.?M\.?|P\.?M\.?)\b/gi, (_, clock, ap) =>
    clock + ' ' + (/p/i.test(ap) ? 'PM' : 'AM')
  );
  s = s.replace(/\s+/g, ' ').trim();
  return s;
}

function parseScheduleDateParts(raw) {
  const s = tidyScheduleDateTime(raw);
  if (!s) return null;
  const m = s.match(
    /\b(Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\s+(\d{1,2}),?\s+(\d{4})(?:\s+(\d{1,2}):(\d{2})(?::\d{2})?(?:\s*(AM|PM))?)?(?:\s+(CDT|CST|EDT|EST|MDT|MST|PDT|PST|CT|ET|PT|MT))?\b/i
  );
  if (!m) return null;
  const monthIndex = SCHEDULE_MONTH_INDEX[m[1].toLowerCase()];
  if (monthIndex == null) return null;
  const day = parseInt(m[2], 10);
  const year = parseInt(m[3], 10);
  const parts = { monthIndex, day, year, hour: null, minute: null, ampm: '', tz: m[7] ? m[7].toUpperCase() : '', hasClock: false };
  if (m[4] != null) {
    parts.hasClock = true;
    parts.hour = parseInt(m[4], 10);
    parts.minute = parseInt(m[5], 10);
    parts.ampm = m[6] ? m[6].toUpperCase() : (parts.hour >= 12 ? 'PM' : 'AM');
  }
  return parts;
}

function formatCanonicalScheduleDateTime(raw) {
  const parts = parseScheduleDateParts(raw);
  if (parts) {
    let out = SCHEDULE_MONTH_SHORT[parts.monthIndex] + ' ' + String(parts.day).padStart(2, '0') + ', ' + parts.year;
    if (parts.hasClock) {
      let hour = parts.hour;
      const ampm = parts.ampm || (hour >= 12 ? 'PM' : 'AM');
      let h12 = hour % 12;
      if (h12 === 0) h12 = 12;
      if (ampm === 'PM' && hour > 12) h12 = hour - 12;
      if (ampm === 'PM' && hour < 12 && hour !== 0) h12 = hour;
      out += ' ' + h12 + ':' + String(parts.minute).padStart(2, '0') + ' ' + ampm;
      if (parts.tz) out += ' ' + parts.tz;
    }
    return out;
  }
  const t = parseScheduleInstant(raw);
  if (t == null) return tidyScheduleDateTime(raw);
  const d = new Date(t);
  const hasClock = typeof scheduleRawHasClock === 'function' ? scheduleRawHasClock(raw) : /\d{1,2}:\d{2}/.test(String(raw || ''));
  const opts = hasClock
    ? { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' }
    : { month: 'short', day: 'numeric', year: 'numeric' };
  return d.toLocaleString('en-US', opts).replace(/,(\s+\d{1,2}:)/, '$1');
}

function parseScheduleInstant(raw) {
  if (raw == null || raw === '') return null;
  const parts = typeof parseScheduleDateParts === 'function' ? parseScheduleDateParts(raw) : null;
  if (parts) {
    let hour = 0;
    let minute = 0;
    if (parts.hasClock) {
      hour = parts.hour;
      minute = parts.minute;
      if (parts.ampm === 'PM' && hour < 12) hour += 12;
      if (parts.ampm === 'AM' && hour === 12) hour = 0;
    }
    const t = new Date(parts.year, parts.monthIndex, parts.day, hour, minute, 0, 0).getTime();
    if (Number.isFinite(t)) return t;
  }
  let s = typeof tidyScheduleDateTime === 'function' ? tidyScheduleDateTime(raw) : String(raw).trim();
  s = s.replace(/\s+(Field Change|Time Change|Rescheduled|Re)\b.*$/i, '');
  s = s.replace(/\s+(UTC|GMT|[ECMP][DS]?T)\b/gi, '');
  let t = Date.parse(s);
  if (!Number.isFinite(t)) {
    const m = s.match(/([A-Za-z]{3,9})\s+(\d{1,2}),?\s+(\d{4})(?:\s+(\d{1,2}:\d{2}(?::\d{2})?\s*(?:AM|PM)?))?/i);
    if (m) {
      t = Date.parse(m[4] ? `${m[1]} ${m[2]}, ${m[3]} ${m[4]}` : `${m[1]} ${m[2]}, ${m[3]}`);
    }
  }
  if (!Number.isFinite(t)) {
    const iso = s.match(/^(\d{4}-\d{2}-\d{2})(?:[T\s](\d{2}:\d{2}(?::\d{2})?))?/);
    if (iso) t = Date.parse(iso[0]);
  }
  return Number.isFinite(t) ? t : null;
}

function startOfLocalDay(ms) {
  const d = ms == null ? new Date() : new Date(ms);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
}

function scheduleGameLocalDay(g) {
  const raw = String((g && (g.dateTime || g.datetime || g.date || g.gameDate)) || '').trim();
  if (!raw) return null;
  const isoDay = raw.match(/^(\d{4}-\d{2}-\d{2})/);
  const rest = isoDay ? raw.slice(10).trim() : '';
  const noClock = !/\d{1,2}:\d{2}/.test(raw) && !/\d{1,2}\s*(AM|PM)/i.test(raw);
  if (isoDay && (noClock || /^[T\s]?00:00(:00)?(\.\d+)?Z?$/i.test(rest))) {
    const parts = isoDay[1].split('-').map(Number);
    return new Date(parts[0], parts[1] - 1, parts[2]).getTime();
  }
  const t = parseScheduleInstant(raw);
  return t == null ? null : startOfLocalDay(t);
}

const SCHEDULE_MATCH_BUFFER_MS = 2.5 * 60 * 60 * 1000;
const SCHEDULE_RESULT_LOCK_MS = 2 * 60 * 60 * 1000;

function scheduleRawHasClock(raw) {
  const s = String(raw || '');
  return /\d{1,2}:\d{2}/.test(s) || /\d{1,2}\s*(AM|PM)/i.test(s);
}

function scheduleKickoffMs(game) {
  const raw = (game && (game.dateTime || game.datetime || game.date || game.gameDate)) || '';
  return parseScheduleInstant(raw);
}

/** Win/loss/draw only after kickoff + 2 hours. Date-only / midnight rows wait until the next local calendar day. */
function scheduleResultLocked(game) {
  if (!game || typeof game !== 'object') return false;
  const st = String(game.status || '').toLowerCase();
  if (st === 'final' || st === 'complete' || st === 'completed' || st === 'official') return true;
  const raw = game.dateTime || game.datetime || game.date || game.gameDate || '';
  if (scheduleRawHasClock(raw)) {
    const t = parseScheduleInstant(raw);
    if (t == null) return false;
    return Date.now() >= t + SCHEDULE_RESULT_LOCK_MS;
  }
  const day = scheduleGameLocalDay(game);
  if (day == null) return false;
  return startOfLocalDay() > day;
}

function scheduleGameIsCancelled(g) {
  if (!g || typeof g !== 'object') return false;
  if (g.cancelled === true || g.canceled === true) return true;
  const st = String(g.status || '').toLowerCase();
  return st === 'cancelled' || st === 'canceled';
}

function scheduleGameLooksFinal(game) {
  if (!game || typeof game !== 'object') return false;
  if (typeof scheduleGameIsCancelled === 'function' && scheduleGameIsCancelled(game)) return true;
  const raw = game.dateTime || game.datetime || game.date || game.gameDate || '';
  const t = parseScheduleInstant(raw);
  const windowOver = () => {
    if (t == null) return false;
    if (scheduleRawHasClock(raw)) return t + SCHEDULE_MATCH_BUFFER_MS <= Date.now();
    return startOfLocalDay(t) < startOfLocalDay();
  };
  const st = String(game.status || '').toLowerCase();
  if (st === 'final' || st === 'completed') return windowOver();
  const sh = game.scoreHome;
  const sa = game.scoreAway;
  if (sh == null || sa == null || sh === '' || sa === '') return false;
  if (!Number.isFinite(Number(sh)) || !Number.isFinite(Number(sa))) return false;
  return windowOver();
}

function scheduleGameOnOrAfterToday(raw, extra) {
  let game = extra && typeof extra === 'object' ? extra : null;
  if (raw && typeof raw === 'object') {
    game = raw;
    raw = game.dateTime || game.datetime || game.date || game.gameDate || '';
  }
  if (scheduleGameLooksFinal(game)) return false;
  if (typeof scheduleGameIsCancelled === 'function' && scheduleGameIsCancelled(game)) return false;
  const t = parseScheduleInstant(raw);
  if (t == null) return false;
  if (scheduleRawHasClock(raw)) return t + SCHEDULE_MATCH_BUFFER_MS > Date.now();
  return startOfLocalDay(t) >= startOfLocalDay();
}

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    if (!file) return reject(new Error('No file'));
    if (file.size > 2.5 * 1024 * 1024) return reject(new Error('Image max 2.5MB'));
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Could not read file'));
    reader.readAsDataURL(file);
  });
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    if (!src) return resolve(null);
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function positionAbbrev(player) {
  const list = typeof playerPositionList === 'function' ? playerPositionList(player) : [player.position];
  const first = String(list[0] || player.position || '').trim();
  if (!first) return '—';
  const words = first.split(/\s+/);
  if (words.length === 1) return first.slice(0, 3).toUpperCase();
  return words.map(w => w[0]).join('').toUpperCase();
}

function playerNameParts(player) {
  const bits = String(player.name || '').trim().split(/\s+/).filter(Boolean);
  if (!bits.length) return { first: 'Player', last: '' };
  if (bits.length === 1) return { first: bits[0], last: '' };
  return { first: bits[0], last: bits.slice(1).join(' ') };
}

function splitDecimalMinutes(totalMin) {
  const t = Number(totalMin);
  if (!Number.isFinite(t) || t <= 0) return { min: '', sec: '' };
  let min = Math.floor(t);
  let sec = Math.round((t - min) * 60);
  if (sec === 60) { min += 1; sec = 0; }
  return { min: String(min), sec: String(sec) };
}

function formatMinSec(totalMin) {
  if (totalMin == null || totalMin === '') return '—';
  const t = Number(totalMin);
  if (!Number.isFinite(t)) return '—';
  const { min, sec } = splitDecimalMinutes(t);
  if (min === '' && sec === '') return '—';
  return min + ':' + String(sec).padStart(2, '0');
}

function minSecInputHtml(idPrefix, totalMin, label) {
  const { min, sec } = splitDecimalMinutes(totalMin);
  return `<div>
    <label class="label text-xs land-muted">${label}</label>
    <div class="flex gap-1 items-center">
      <input id="${idPrefix}-min" type="number" min="0" step="1" class="input" placeholder="min" value="${min}" />
      <span class="text-xs shrink-0" style="color:var(--muted)">:</span>
      <input id="${idPrefix}-sec" type="number" min="0" max="59" step="1" class="input" placeholder="sec" value="${sec}" />
    </div>
  </div>`;
}

function readMinSecDecimal(idPrefix) {
  const minEl = document.getElementById(idPrefix + '-min');
  const secEl = document.getElementById(idPrefix + '-sec');
  if (!minEl && !secEl) return null;
  const mRaw = minEl ? minEl.value : '';
  const sRaw = secEl ? secEl.value : '';
  if (mRaw === '' && sRaw === '') return null;
  const min = Number(mRaw === '' ? 0 : mRaw);
  const sec = Number(sRaw === '' ? 0 : sRaw);
  if (!Number.isFinite(min) || !Number.isFinite(sec)) return null;
  return min + (Math.max(0, Math.min(59, sec)) / 60);
}

function lineupSlotLabelHtml(player, posLabel) {
  const text = player ? (playerNameParts(player).first || posLabel) : posLabel;
  return `<div class="lu-slot-lab${player ? ' is-name' : ''}">${htmlEsc(text)}</div>`;
}

function overallLabel(player) {
  if (player.overallRating == null || player.overallRating === '') return '—';
  const n = Number(player.overallRating);
  if (!Number.isFinite(n)) return '—';
  return n.toFixed(1);
}

/** HTML FIFA-style player card (modal + landing). options.useBrandMark prefers XI logo over photo. */
function fifaCardHTML(player, options = {}) {
  const useBrandMark = !!options.useBrandMark || !player.photoUrl;
  const { first, last } = playerNameParts(player);
  const positions = (typeof playerPositionList === 'function' ? playerPositionList(player) : [player.position]).filter(Boolean);
  const overall = overallLabel(player);
  const posLabel = (positions.join(' · ') || player.position || 'Player').toUpperCase();
  const media = useBrandMark
    ? `<img class="fifa-xi-mark" src="/brand/logos/xi-mark-green-transparent.png" alt="Foundation XI" />`
    : `<img class="fifa-photo" src="${player.photoUrl}" alt="" />`;
  const attrs = activeAttrKeys().map(key => ssMeter((ATTR_LABELS[key] || key).slice(0, 3), player.attributes?.[key] ?? 0)).join('');
  return `
    <div class="fifa-card">
      <div class="sheen" aria-hidden="true"></div>
      <div class="relative flex items-start justify-between gap-3">
        <div class="flex flex-col items-center leading-none">
          <span class="font-display text-4xl font-bold gold">${overall}</span>
          <span class="mt-1 font-display text-xs font-medium uppercase tracking-widest" style="color:rgba(234,179,8,0.85)">${positionAbbrev(player)}</span>
          <span class="mt-2 h-px w-6" style="background:rgba(234,179,8,0.4)"></span>
          <span class="mt-2 font-display text-sm font-semibold tabular-nums" style="color:rgba(241,245,249,0.7)">${player.number != null && player.number !== '' ? '#' + player.number : ''}</span>
        </div>
        ${media}
      </div>
      <div class="relative mt-3 text-center">
        <p class="font-display text-lg font-bold uppercase tracking-wide">${first} ${last}</p>
        <p class="font-display text-xs uppercase tracking-widest" style="color:#94a3b8">${posLabel}</p>
      </div>
      <div class="relative mt-4 border-t pt-3" style="border-color:#334155">
        ${attrs}
      </div>
    </div>`;
}

function landingHeroPlayerCard() {
  return fifaCardHTML({
    name: 'Marcus Lee',
    number: 9,
    position: 'Striker',
    overallRating: 8,
    attributes: {
      pace: 80, shooting: 85, passing: 98, dribbling: 80,
      defending: 38, physical: 82, vision: 70, stamina: 79
    }
  }, { useBrandMark: true });
}

/** Draw a soccer trading card and download as PNG */
async function buildTradingCardCanvas(player, team) {
  const W = 400, H = 560;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  const gold = '#f5b301';
  const { first, last } = playerNameParts(player);
  const positions = (typeof playerPositionList === 'function' ? playerPositionList(player) : [player.position]).filter(Boolean);
  const overall = overallLabel(player);

  const roundRect = (x, y, w, h, r) => {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  };

  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#2a3552');
  bg.addColorStop(1, '#141c2b');
  roundRect(8, 8, W - 16, H - 16, 16);
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.strokeStyle = 'rgba(245,179,1,0.45)';
  ctx.lineWidth = 3;
  ctx.stroke();

  const sheen = ctx.createLinearGradient(0, 8, 0, 140);
  sheen.addColorStop(0, 'rgba(245,179,1,0.18)');
  sheen.addColorStop(1, 'rgba(245,179,1,0)');
  ctx.fillStyle = sheen;
  ctx.fillRect(10, 10, W - 20, 120);

  ctx.fillStyle = gold;
  ctx.font = 'bold 56px Oswald, Inter, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(overall, 32, 78);
  ctx.font = '600 14px Oswald, Inter, sans-serif';
  ctx.fillStyle = 'rgba(245,179,1,0.85)';
  ctx.fillText(positionAbbrev(player), 36, 102);
  ctx.strokeStyle = 'rgba(245,179,1,0.4)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(36, 114);
  ctx.lineTo(60, 114);
  ctx.stroke();
  ctx.fillStyle = 'rgba(241,245,249,0.7)';
  ctx.font = '600 16px Oswald, Inter, sans-serif';
  ctx.fillText(player.number != null && player.number !== '' ? '#' + player.number : '', 36, 136);

  const cx = W - 96, cy = 96, r = 64;
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.closePath();
  ctx.clip();
  ctx.fillStyle = '#1e2a3d';
  ctx.fill();
  if (player.photoUrl) {
    const photo = await loadImage(player.photoUrl);
    if (photo) {
      const size = r * 2;
      const scale = Math.max(size / photo.width, size / photo.height);
      const dw = photo.width * scale, dh = photo.height * scale;
      ctx.drawImage(photo, cx - dw / 2, cy - dh / 2, dw, dh);
    } else {
      ctx.fillStyle = '#f1f5f9';
      ctx.font = 'bold 36px Oswald, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(String(player.number || '?'), cx, cy + 12);
    }
  } else {
    ctx.fillStyle = '#f1f5f9';
    ctx.font = 'bold 36px Oswald, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(String(player.number || '?'), cx, cy + 12);
  }
  ctx.restore();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(245,179,1,0.55)';
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#f1f5f9';
  ctx.font = 'bold 22px Oswald, Inter, sans-serif';
  ctx.fillText((first + ' ' + last).toUpperCase().slice(0, 28), W / 2, 210);
  ctx.fillStyle = '#94a3b8';
  ctx.font = '600 12px Oswald, Inter, sans-serif';
  ctx.fillText((positions.join(' · ') || '—').toUpperCase(), W / 2, 232);

  ctx.strokeStyle = '#2e3d55';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(36, 252);
  ctx.lineTo(W - 36, 252);
  ctx.stroke();

  const startY = 268;
  activeAttrKeys().forEach((key, i) => {
    const y = startY + i * 28;
    const val = Math.max(0, Math.min(100, Number(player.attributes?.[key]) || 0));
    const lab = (ATTR_LABELS[key] || key).slice(0, 3).toUpperCase();
    ctx.textAlign = 'left';
    ctx.fillStyle = '#22d3ee';
    ctx.font = '600 11px Oswald, Inter, sans-serif';
    ctx.fillText(lab, 36, y + 8);
    const trackX = 82;
    const trackW = W - 82 - 72;
    const trackH = 7;
    roundRect(trackX, y, trackW, trackH, 3);
    ctx.fillStyle = '#0f2229';
    ctx.fill();
    ctx.strokeStyle = 'rgba(34,211,238,0.22)';
    ctx.lineWidth = 1;
    ctx.stroke();
    const fillW = (val / 100) * trackW;
    if (fillW > 1) {
      const grad = ctx.createLinearGradient(trackX, y, trackX + fillW, y);
      grad.addColorStop(0, 'rgba(34,197,94,0.28)');
      grad.addColorStop(1, 'rgba(34,197,94,0.9)');
      ctx.save();
      roundRect(trackX, y, trackW, trackH, 3);
      ctx.clip();
      ctx.fillStyle = grad;
      ctx.fillRect(trackX, y, fillW, trackH);
      ctx.restore();
    }
    ctx.textAlign = 'right';
    ctx.fillStyle = '#86efac';
    ctx.font = 'bold 13px Oswald, Inter, sans-serif';
    ctx.fillText(String(Math.round(val)), W - 36, y + 9);
  });

  return canvas;
}

async function downloadTradingCard(player, team) {
  try {
    const canvas = await buildTradingCardCanvas(player, team);
    canvas.toBlob((blob) => {
      if (!blob) { toast('Could not export card', 'error'); return; }
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${(player.name || 'player').replace(/\s+/g, '_')}_card.png`;
      a.click();
      URL.revokeObjectURL(url);
      toast('Trading card downloaded (PNG)');
    }, 'image/png');
  } catch (e) { toast(e.message || 'Could not build card', 'error'); }
}

async function openPlayerStatCard(playerId) {
  if (!playerId) return;
  openStatCardExportPopup(playerId);
}

async function viewTradingCard(player, team) {
  try {
    player = player || window._viewPlayer;
    team = team || window._viewTeam || {};
    if (!player) throw new Error('No player');
    const existing = document.getElementById('card-view-modal');
    if (existing) existing.remove();

    const modal = document.createElement('div');
    modal.id = 'card-view-modal';
    modal.className = 'fixed inset-0 z-50 flex items-center justify-center p-4';
    modal.style.background = 'rgba(15, 23, 42, 0.72)';
    modal.style.backdropFilter = 'blur(8px)';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    const dismiss = (e) => {
      if (e.target === modal) closeCardViewModal();
    };
    modal.addEventListener('click', dismiss);
    modal.addEventListener('pointerdown', dismiss);
    modal.innerHTML = `
      <div class="relative w-full max-w-xs" data-card-panel onclick="event.stopPropagation()">
        <button type="button" class="fifa-close" aria-label="Close" onclick="closeCardViewModal()">✕</button>
        ${fifaCardHTML(player)}
        <button type="button" class="btn btn-primary btn-download" onclick="downloadTradingCard(window._viewPlayer, window._viewTeam || {})">
          ${ssIcon('download')} Download PNG
        </button>
      </div>`;
    document.body.appendChild(attachModalBackdropClose(modal));
  } catch (e) { toast(e.message || 'Could not show card', 'error'); }
}

async function uploadTeamLogo(teamId, fileInput) {
  try {
    const file = fileInput.files?.[0];
    if (!file) return;
    const image = await fileToDataUrl(file);
    await api(`/teams/${teamId}/logo`, { method: 'POST', body: JSON.stringify({ image }) });
    toast('Team logo updated');
    navigate('myteam');
  } catch (e) { toast(e.message, 'error'); }
}

async function uploadPlayerPhoto(playerId, fileInput) {
  try {
    const file = fileInput.files?.[0];
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) { toast('Image must be under 4MB', 'error'); return; }
    toast('Uploading photo…');
    const image = await fileToDataUrl(file);
    await api(`/players/${playerId}/photo`, { method: 'POST', body: JSON.stringify({ image }) });
    toast('Photo updated');
    navigate('player', { id: playerId });
  } catch (e) { toast(e.message || 'Photo upload failed', 'error'); }
}

// ---------- Auth ----------
async function checkAuth() {
  if (!state.token) return;
  try {
    const me = await api('/me');
    state.user = { ...(me.user || {}), accessTeamIds: me.accessTeamIds || (me.user && me.user.teamIds) || [] };
    if (me.player) state.player = me.player;
    state.billing = me.billing || null;
    state.org = me.org || null;
    state.ocrAvailable = !!me.ocrAvailable;
    if (me.user && me.user.theme) savePrefs({ theme: me.user.theme });
    applyLayoutViewsFromUser(me.user);
    applyPrefs();
  } catch {
    state.token = null;
    localStorage.removeItem('ss_token');
    state.user = null;
  }
  updateAuthUI();
}

function userInitials(u) {
  const n = String((u && (u.name || u.username)) || '?').trim();
  const parts = n.split(/\s+/);
  if (parts.length === 1) return n.slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function togglePwVis() {
  const el = document.getElementById('login-pass');
  if (!el) return;
  el.type = el.type === 'password' ? 'text' : 'password';
  const btn = document.getElementById('pw-toggle');
  if (btn) btn.innerHTML = ssIcon(el.type === 'password' ? 'eye' : 'eyeoff');
}

function toggleUserMenu(e) {
  if (e) e.stopPropagation();
  const m = document.getElementById('user-menu');
  if (m) m.classList.toggle('hidden');
}

function closeUserMenu() {
  const m = document.getElementById('user-menu');
  if (m) m.classList.add('hidden');
}

function closeCardViewModal() {
  document.getElementById('card-view-modal')?.remove();
}

function foundationCopyright() {
  return '© ' + new Date().getFullYear() + ' FXI Sports.';
}

function paintCopyright() {
  const line = foundationCopyright();
  const app = document.getElementById('app-copyright');
  if (app) app.textContent = line;
  document.querySelectorAll('[data-fx-copyright]').forEach((el) => { el.textContent = line; });
}

function updateAuthUI() {
  paintCopyright();
  const loginBtn = document.getElementById('login-btn');
  const logoutBtn = document.getElementById('logout-btn');
  const badge = document.getElementById('user-badge');
  const sub = document.getElementById('brand-sub');
  document.body.classList.toggle('auth-screen', !state.user);
  if (state.user && typeof window.unmountProspectFaq === 'function') {
    try { window.unmountProspectFaq(); } catch (_) {}
  }
  if (state.user) {
    loginBtn.classList.add('hidden');
    if (logoutBtn) logoutBtn.classList.add('hidden');
    badge.classList.remove('hidden');
    const role = roleLabel(state.user.role);
    const prefs = loadPrefs();
    badge.innerHTML = `
      <div class="relative">
        <button type="button" class="user-chip" onclick="toggleUserMenu(event)">
          <span class="ini">${userInitials(state.user)}</span>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg>
        </button>
        <div id="user-menu" class="user-menu hidden absolute right-0 mt-2 w-64 rounded-lg border shadow-xl z-40 p-2">
          <div class="px-2 py-2 border-b mb-1" style="border-color:var(--border)">
            <div class="font-display text-sm font-semibold">${state.user.name || state.user.username}</div>
            <div class="text-xs" style="color:var(--primary)">${role}</div>
            <div class="text-xs truncate" style="color:var(--muted)">${state.user.username || ''}</div>
            <div class="text-xs truncate" style="color:var(--muted)">${state.user.city ? (state.user.city + (state.user.state ? ', ' + state.user.state : '')) : 'No home city yet'}</div>
            ${state.user.playerId ? `<button type="button" class="w-full text-left text-sm px-0 py-1 mt-1 rounded-md pref-btn" onclick="closeUserMenu();openBioFitnessEditor('${state.user.playerId}')">Edit bio and track times</button>` : ''}
            ${state.user.playerId ? `<button type="button" class="w-full text-left text-sm px-0 py-1 rounded-md pref-btn" onclick="closeUserMenu();openSocialsEditor()">Social links</button>` : ''}
            <button type="button" class="w-full text-left text-sm px-0 py-1 rounded-md pref-btn" onclick="closeUserMenu();openAccountEditor()">Home city and state</button>
            <button type="button" class="w-full text-left text-sm px-0 py-1 rounded-md pref-btn" onclick="closeUserMenu();openDeleteAccount()">Delete account</button>
            <button type="button" class="w-full text-left text-sm px-0 py-1 rounded-md pref-btn" onclick="closeUserMenu();toggleNavReorder(true)">Reorder sidebar</button>
          </div>
          <div class="px-2 py-2 border-b mb-1" style="border-color:var(--border)" onclick="event.stopPropagation()">
            <div class="text-[10px] font-semibold uppercase tracking-widest mb-1" style="color:var(--muted)">Preferences</div>
            <div class="text-xs mb-1" style="color:var(--muted)">Appearance</div>
            <button type="button" class="pref-btn ${prefs.theme === 'dark' ? 'on' : ''}" onclick="setUiTheme('dark')">Dark</button>
            <button type="button" class="pref-btn ${prefs.theme === 'light' ? 'on' : ''}" onclick="setUiTheme('light')">Light</button>
            <label class="flex items-center gap-2 text-xs mt-2 px-1" style="color:var(--fg)">
              <input type="checkbox" ${prefs.showCharts ? 'checked' : ''} onchange="setShowCharts(this.checked)" />
              Show dashboard charts
            </label>
          </div>
          ${state.user.role === 'admin' ? `<button type="button" class="w-full text-left text-sm px-2 py-2 rounded-md pref-btn" onclick="navigate('adminpass')">Account (email &amp; password)</button>` : ''}
          ${(rolesForTeam(state.user, getScopedTeamId()).length > 1) ? `
          <div class="px-2 py-2 border-b mb-1" style="border-color:var(--border)">
            <div class="text-[10px] font-semibold uppercase tracking-widest mb-1" style="color:var(--muted)">Use as</div>
            ${rolesForTeam(state.user, getScopedTeamId()).map(r => `<button type="button" class="w-full text-left text-sm px-2 py-1 rounded-md pref-btn ${state.user.role === r ? 'on' : ''}" onclick="switchActiveRole('${r}')">${roleLabel(r)}</button>`).join('')}
          </div>` : ''}
          <button type="button" class="w-full text-left text-sm px-2 py-2 rounded-md pref-btn" onclick="logout()">Log out</button>
        </div>
      </div>`;
    if (sub) sub.textContent = state.user.orgName || state._orgName || 'Club Platform';
    paintTopbarTheme();
  } else {
    loginBtn.classList.remove('hidden');
    badge.classList.add('hidden');
    badge.innerHTML = '';
    if (sub) sub.textContent = 'Club Platform';
    paintTopbarTheme();
  }
  renderNav();
  renderChromeTeam();
  const guideWrap = document.getElementById('footer-guide-wrap');
  if (guideWrap) guideWrap.classList.toggle('hidden', !state.user);
}

function setLoginModalOpen(open) {
  const html = document.documentElement;
  const body = document.body;
  if (open) {
    if (!html.classList.contains('login-modal-open')) {
      html.dataset.scrollLock = String(window.scrollY || 0);
      html.classList.add('login-modal-open');
      body.style.top = '-' + html.dataset.scrollLock + 'px';
    }
    return;
  }
  const y = Number(html.dataset.scrollLock || 0);
  html.classList.remove('login-modal-open');
  body.style.top = '';
  delete html.dataset.scrollLock;
  window.scrollTo(0, y);
}

function showLogin() {
  const modal = document.getElementById('login-modal');
  if (!modal) return;
  const panel = document.getElementById('landing-login-panel');
  if (panel) panel.classList.add('hidden');
  modal.classList.remove('hidden');
  modal.classList.add('flex');
  setLoginModalOpen(true);
  const loginForm = document.getElementById('login-form');
  const modalForgot = document.getElementById('modal-forgot-form');
  if (loginForm) loginForm.classList.remove('hidden');
  if (modalForgot) modalForgot.classList.add('hidden');
  const errModal = document.getElementById('login-error-modal');
  if (errModal) errModal.classList.add('hidden');
  if (typeof mountAuthExtras === 'function') mountAuthExtras();
  const u = document.getElementById('login-user-modal');
  if (u) setTimeout(() => u.focus(), 0);
}
function hideLogin() {
  const panel = document.getElementById('landing-login-panel');
  if (panel) panel.classList.add('hidden');
  const modal = document.getElementById('login-modal');
  if (!modal) return;
  modal.classList.add('hidden');
  modal.classList.remove('flex');
  setLoginModalOpen(false);
}

async function completeLoginSession(res) {
  const token = res && res.token;
  const user = res && res.user;
  if (!token || !user) throw new Error('Sign-in did not return a session');
  state.token = token;
  state.user = user;
  localStorage.setItem('ss_token', token);
  try {
    const me = await api('/me');
    if (me.user) {
      state.user = { ...me.user, accessTeamIds: me.accessTeamIds || me.user.teamIds || [] };
      if (me.player) state.player = me.player;
      state.billing = me.billing || null;
      state.org = me.org || null;
      state.ocrAvailable = !!me.ocrAvailable;
      if (me.user.theme) savePrefs({ theme: me.user.theme });
      applyLayoutViewsFromUser(me.user);
      const kid = kidForTeam(state.user, getScopedTeamId());
      if (kid) state._activePlayerId = kid.id;
    }
  } catch (_) {}
  if (state.user.role === 'coach' || membershipTeamIds(state.user).length > 1) {
    const allowed = membershipTeamIds(state.user);
    const stored = localStorage.getItem('ss_active_team');
    state._activeTeamId = (stored && allowed.includes(stored)) ? stored : (allowed[0] || state.user.teamId || null);
    if (state._activeTeamId) {
      localStorage.setItem('ss_active_team', state._activeTeamId);
      state.user.teamId = state._activeTeamId;
    }
  }
  hideLogin();
  applyPrefs();
  updateAuthUI();
  if (state.user.mustChangePassword) {
    renderMustChangePassword();
    return;
  }
  if (coachNeedsEmailVerify()) {
    renderVerifyEmail();
    return;
  }
  refreshChromeTeams();
  toast(`Welcome, ${state.user.name || state.user.username}!`);
  try {
    if (state.user.role === 'admin' || state.user.role === 'org_admin') navigate('admin');
    else if (roleIsPlayerLike(state.user.role)) {
      const kid = kidForTeam(state.user, getScopedTeamId());
      const id = (kid && kid.id) || state.user.playerId;
      if (id) navigate('player', { id });
      else navigate('parent');
    } else {
      navigate('myteam');
    }
  } catch (navErr) {
    console.error(navErr);
    navigate('parent');
  }
  if (state.user && state.user.parentBilling && state.user.parentBilling.needsPay) {
    showParentPayModal('This independent team needs a payment method before you can use it.');
  }
}

async function doLogin(e) {
  if (e) { e.preventDefault(); e.stopPropagation(); }
  const userEl = document.querySelector('#splash-login-form #login-user')
    || document.getElementById('login-user-modal')
    || document.getElementById('login-user');
  const passEl = document.querySelector('#splash-login-form #login-pass')
    || document.getElementById('login-pass-modal')
    || document.getElementById('login-pass');
  const username = (userEl?.value || '').trim();
  const password = passEl?.value || '';
  const errEl = document.querySelector('#splash-login-form #login-error')
    || document.getElementById('login-error-modal')
    || document.getElementById('login-error');
  try {
    const res = await api('/login', { method: 'POST', body: JSON.stringify({ username, password }) });
    await completeLoginSession(res);
  } catch (err) {
    console.error('login failed', err);
    if (errEl) {
      errEl.textContent = err.message || 'Login failed';
      errEl.classList.remove('hidden');
      errEl.style.display = 'block';
    }
    toast(err.message || 'Login failed', 'error');
  }
}

function showLoginForm() {
  const splash = document.getElementById('splash-login-form');
  const splashForgot = document.getElementById('splash-forgot-form');
  if (splash) splash.classList.remove('hidden');
  if (splashForgot) splashForgot.classList.add('hidden');
  const loginForm = document.getElementById('login-form');
  const modalForgot = document.getElementById('modal-forgot-form');
  if (loginForm) loginForm.classList.remove('hidden');
  if (modalForgot) modalForgot.classList.add('hidden');
}

function showForgotForm() {
  const panel = document.getElementById('landing-login-panel');
  const login = document.getElementById('splash-login-form');
  const forgot = document.getElementById('splash-forgot-form');
  if (panel && forgot) {
    panel.classList.remove('hidden');
    if (login) login.classList.add('hidden');
    forgot.classList.remove('hidden');
    const em = document.getElementById('forgot-email');
    if (em) em.focus();
    panel.scrollIntoView({ behavior: 'smooth', block: 'center' });
    return;
  }
  const loginModal = document.getElementById('login-modal');
  const loginForm = document.getElementById('login-form');
  const modalForgot = document.getElementById('modal-forgot-form');
  if (loginModal && modalForgot) {
    loginModal.classList.remove('hidden');
    loginModal.classList.add('flex');
    if (loginForm) loginForm.classList.add('hidden');
    modalForgot.classList.remove('hidden');
    const em = document.getElementById('forgot-email-modal');
    if (em) em.focus();
    return;
  }
  history.replaceState({}, '', '/forgot-password');
  navigate('forgot');
}

async function submitForgotPassword(e) {
  if (e) { e.preventDefault(); e.stopPropagation(); }
  const emailEl = document.getElementById('forgot-email') || document.getElementById('forgot-email-page') || document.getElementById('forgot-email-modal');
  const email = (emailEl && emailEl.value || '').trim();
  const msgEl = document.getElementById('forgot-msg') || document.getElementById('forgot-msg-page') || document.getElementById('forgot-msg-modal');
  try {
    const res = await api('/auth/forgot', { method: 'POST', body: JSON.stringify({ email }) });
    const text = (res && res.message) || 'If that email has an account, we sent a password reset link.';
    if (msgEl) {
      msgEl.textContent = text;
      msgEl.classList.remove('hidden');
    }
    toast(text);
  } catch (err) {
    const text = 'If that email has an account, we sent a password reset link.';
    if (msgEl) {
      msgEl.textContent = text;
      msgEl.classList.remove('hidden');
    }
    toast(text);
  }
}

async function renderForgotPage() {
  document.body.classList.add('auth-screen');
  const content = document.getElementById('content');
  content.innerHTML = `
    <div class="land-wrap">
      <div class="land-card max-w-md mx-auto mt-12 p-6">
        <h1 class="font-display font-bold uppercase mb-2">Forgot password</h1>
        <p class="text-sm mb-4 land-muted">Enter your email. If it matches an account, we will send a reset link.</p>
        <form onsubmit="submitForgotPassword(event); return false;" class="flex flex-col gap-3">
          <div>
            <label class="label">Email</label>
            <input type="email" id="forgot-email-page" class="land-input" required autocomplete="email" />
          </div>
          <div id="forgot-msg-page" class="text-sm hidden"></div>
          <button type="submit" class="btn btn-primary w-full">Send reset link</button>
        </form>
        <p class="text-sm mt-4"><a href="/" class="underline">Back to sign in</a></p>
      </div>
    </div>`;
}

async function renderResetPage(tokenFromNav) {
  document.body.classList.add('auth-screen');
  const token = tokenFromNav || new URLSearchParams(location.search).get('token') || '';
  const content = document.getElementById('content');
  content.innerHTML = `<div class="land-wrap"><div class="land-card max-w-md mx-auto mt-12 p-6"><p class="text-sm land-muted">Checking link…</p></div></div>`;
  let valid = false;
  try {
    const res = await api('/auth/reset?token=' + encodeURIComponent(token));
    valid = !!(res && res.valid);
  } catch (_) {
    valid = false;
  }
  if (!valid) {
    content.innerHTML = `
      <div class="land-wrap">
        <div class="land-card max-w-md mx-auto mt-12 p-6">
          <h1 class="font-display font-bold uppercase mb-2">This link expired. Request a new one.</h1>
          <p class="text-sm mt-4"><a href="/forgot-password" class="underline" onclick="event.preventDefault(); history.replaceState({}, '', '/forgot-password'); navigate('forgot');">Forgot password</a></p>
        </div>
      </div>`;
    return;
  }
  content.innerHTML = `
    <div class="land-wrap">
      <div class="land-card max-w-md mx-auto mt-12 p-6">
        <h1 class="font-display font-bold uppercase mb-2">Set your password</h1>
        <form onsubmit="submitResetPassword(event); return false;" class="flex flex-col gap-3 mt-4">
          <input type="hidden" id="reset-token" value="${String(token).replace(/"/g, '')}" />
          <div>
            <label class="label">New password</label>
            <input type="password" id="reset-pass" class="land-input" required minlength="6" autocomplete="new-password" />
          </div>
          <div>
            <label class="label">Confirm password</label>
            <input type="password" id="reset-pass2" class="land-input" required minlength="6" autocomplete="new-password" />
          </div>
          <div id="reset-error" class="text-red-500 text-sm hidden"></div>
          <button type="submit" class="btn btn-primary w-full">Save password</button>
        </form>
      </div>
    </div>`;
}

async function submitResetPassword(e) {
  if (e) { e.preventDefault(); }
  const token = (document.getElementById('reset-token') && document.getElementById('reset-token').value) || '';
  const password = document.getElementById('reset-pass')?.value || '';
  const passwordConfirm = document.getElementById('reset-pass2')?.value || '';
  const errEl = document.getElementById('reset-error');
  try {
    const res = await api('/auth/reset', {
      method: 'POST',
      body: JSON.stringify({ token, password, passwordConfirm })
    });
    state.token = res.token;
    state.user = res.user;
    localStorage.setItem('ss_token', res.token);
    try {
      const me = await api('/me');
      if (me.user) {
        state.user = { ...me.user, accessTeamIds: me.accessTeamIds || me.user.teamIds || [] };
        if (me.player) state.player = me.player;
      }
    } catch (_) {}
    history.replaceState({}, '', '/');
    applyPrefs();
    updateAuthUI();
    refreshChromeTeams();
    toast('Password saved');
    goHomeDashboard();
  } catch (err) {
    if (errEl) {
      errEl.textContent = err.message || 'This link expired. Request a new one.';
      errEl.classList.remove('hidden');
    }
    toast(err.message || 'This link expired. Request a new one.', 'error');
  }
}

function coachNeedsEmailVerify() {
  return !!(state.user && state.user.role === 'coach' && state.user.emailVerified === false);
}

function renderVerifyEmail() {
  document.body.classList.remove('auth-screen');
  const content = document.getElementById('content');
  if (!content) return;
  content.innerHTML = `
    <div class="card max-w-md mx-auto p-6" style="border-radius:8px">
      <h1 class="font-display text-2xl font-bold mb-2">Verify your email</h1>
      <p class="text-sm mb-4" style="color:var(--muted)">We sent a 6-digit code to ${String(state.user.email || state.user.username || '').replace(/</g, '')}. Enter it before uploading field maps or sharing community content.</p>
      <label class="label" for="verify-email-code">Verification code</label>
      <input id="verify-email-code" class="input mb-4" inputmode="numeric" maxlength="6" autocomplete="one-time-code" />
      <div class="flex gap-2 mb-3">
        <button type="button" class="btn btn-primary" onclick="submitVerifyEmailCode()">Verify</button>
        <button type="button" class="btn btn-secondary" onclick="resendVerifyEmail()">Resend code</button>
      </div>
      <button type="button" class="text-sm underline" onclick="logout()">Log out</button>
    </div>`;
}

async function submitVerifyEmailCode() {
  const code = (document.getElementById('verify-email-code')?.value || '').replace(/\D/g, '');
  if (code.length !== 6) { toast('Enter the 6-digit code', 'error'); return; }
  try {
    const res = await api('/auth/verify-email', { method: 'POST', body: JSON.stringify({ code }) });
    if (res.user) state.user = { ...state.user, ...res.user, emailVerified: true };
    toast('Email verified');
    goHomeDashboard();
  } catch (e) { toast(e.message || 'Could not verify that code', 'error'); }
}

async function resendVerifyEmail() {
  try {
    await api('/auth/verify-email/resend', { method: 'POST', body: JSON.stringify({}) });
    toast('Code sent');
  } catch (e) { toast(e.message || 'Could not resend the code', 'error'); }
}
window.submitVerifyEmailCode = submitVerifyEmailCode;
window.resendVerifyEmail = resendVerifyEmail;

function renderMustChangePassword() {
  document.body.classList.remove('auth-screen');
  const content = document.getElementById('content');
  if (!content) return;
  content.innerHTML = `
    <div class="card max-w-md mx-auto p-6" style="border-radius:8px">
      <h1 class="font-display text-2xl font-bold mb-2">Change your password</h1>
      <p class="text-sm mb-4" style="color:var(--muted)">This login is using a temporary password. Choose a new one to continue.</p>
      <label class="label" for="tmp-pass-current">Temporary password</label>
      <input id="tmp-pass-current" class="input mb-3" type="password" autocomplete="current-password" />
      <label class="label" for="tmp-pass-new">New password</label>
      <input id="tmp-pass-new" class="input mb-3" type="password" minlength="6" autocomplete="new-password" />
      <label class="label" for="tmp-pass-confirm">Confirm new password</label>
      <input id="tmp-pass-confirm" class="input mb-4" type="password" minlength="6" autocomplete="new-password" />
      <div class="flex gap-2">
        <button type="button" class="btn btn-primary" onclick="saveMustChangePassword()">Save and continue</button>
        <button type="button" class="btn btn-secondary" onclick="logout()">Log out</button>
      </div>
    </div>`;
}

async function saveMustChangePassword() {
  const currentPassword = document.getElementById('tmp-pass-current')?.value || '';
  const password = document.getElementById('tmp-pass-new')?.value || '';
  const passwordConfirm = document.getElementById('tmp-pass-confirm')?.value || '';
  if (!currentPassword) { toast('Enter the temporary password', 'error'); return; }
  if (password.length < 6) { toast('New password must be at least 6 characters', 'error'); return; }
  if (password !== passwordConfirm) { toast('Passwords do not match', 'error'); return; }
  if (password === currentPassword) { toast('Choose a password that is different from the temporary one', 'error'); return; }
  try {
    const res = await api('/me', { method: 'PUT', body: JSON.stringify({ currentPassword, password, passwordConfirm }) });
    if (res.user) state.user = { ...state.user, ...res.user, mustChangePassword: false };
    toast('Password updated');
    goHomeDashboard();
  } catch (e) { toast(e.message || 'Could not update password', 'error'); }
}
window.saveMustChangePassword = saveMustChangePassword;

async function logout() {
  try { await api('/logout', { method: 'POST' }); } catch {}
  state.token = null;
  state.user = null;
  state.org = null;
  state.billing = null;
  state.player = null;
  localStorage.removeItem('ss_token');
  try { sessionStorage.removeItem('ss_app_view'); } catch (_) {}
  applyPrefs();
  updateAuthUI();
  toast('Logged out');
  navigate('home');
}




function renderCoachTeamSwitcher() {
  return '';
}

function switchCoachTeam(teamId) {
  if (!teamId) return;
  toast('Switched team');
  applyScopedTeam(teamId);
}

function getCoachActiveTeamId() {
  const u = state.user;
  if (!u) return null;
  const allowed = [u.teamId, ...(u.teamIds || [])].filter(Boolean);
  if (state._activeTeamId && allowed.includes(state._activeTeamId)) return state._activeTeamId;
  const stored = localStorage.getItem('ss_active_team');
  if (stored && allowed.includes(stored)) {
    state._activeTeamId = stored;
    return stored;
  }
  const id = u.teamId || allowed[0] || null;
  state._activeTeamId = id;
  return id;
}

function setCoachActiveTeamId(teamId) {
  if (!teamId) return;
  state._activeTeamId = teamId;
  localStorage.setItem('ss_active_team', teamId);
  if (state.user) state.user.teamId = teamId;
}

function userRoleList(u) {
  if (!u) return [];
  return (u.roles && u.roles.length) ? u.roles.slice() : (u.role ? [u.role] : []);
}

function childOnTeam(child, teamId) {
  if (!child || !teamId) return false;
  return child.teamId === teamId || (child.teamIds || []).includes(teamId);
}

function kidForTeam(u, teamId) {
  const kids = (u && u.children) || [];
  if (!kids.length) return null;
  if (!teamId) return kids[0];
  return kids.find(c => childOnTeam(c, teamId)) || null;
}

function activeLinkedPlayerId() {
  const u = state.user;
  if (!u) return null;
  const teamId = (u.role === 'admin' || u.role === 'org_admin')
    ? (state._clubTeamId || null)
    : (typeof getScopedTeamId === 'function' ? getScopedTeamId() : null);
  const kid = kidForTeam(u, teamId);
  if (kid && kid.id) return kid.id;
  if (state._activePlayerId) return state._activePlayerId;
  if (u.playerId) return u.playerId;
  const kids = u.children || [];
  return (kids[0] && kids[0].id) || null;
}

function membershipTeamIds(u) {
  if (!u) return [];
  const ids = new Set();
  (u.coachTeamIds || []).forEach(id => { if (id) ids.add(id); });
  ((u.children) || []).forEach(c => {
    if (c.teamId) ids.add(c.teamId);
    (c.teamIds || []).forEach(id => { if (id) ids.add(id); });
  });
  const roles = userRoleList(u);
  if (!(u.coachTeamIds || []).length && (roles.includes('coach') || roles.includes('team_manager'))) {
    [u.teamId, ...(u.teamIds || [])].forEach(id => { if (id) ids.add(id); });
  }
  if (roles.includes('player') && !((u.children) || []).some(c => c.id === u.playerId)) {
    if (u.teamId) ids.add(u.teamId);
    (u.teamIds || []).forEach(id => { if (id) ids.add(id); });
  }
  if ((u.role === 'org_admin' || u.role === 'admin') && !(ids.size)) {
    (window._chromeTeams || []).forEach(t => { if (t && t.id) ids.add(t.id); });
  }
  return [...ids];
}

function assignedCoachTeamIds(u) {
  if (!u) return [];
  const roles = userRoleList(u);
  if (!roles.includes('coach') && !roles.includes('team_manager')) return [];
  return [...new Set([...(u.coachTeamIds || []), u.teamId, ...(u.teamIds || [])].filter(Boolean))];
}

function rolesForTeam(u, teamId) {
  const all = userRoleList(u);
  if (!u || !teamId) return all;
  const out = [];
  if (all.includes('admin')) out.push('admin');
  if (all.includes('org_admin')) out.push('org_admin');
  const coachTeams = assignedCoachTeamIds(u);
  if (all.includes('coach') && coachTeams.includes(teamId)) out.push('coach');
  if (all.includes('team_manager') && coachTeams.includes(teamId)) out.push('team_manager');
  const kids = u.children || [];
  if (all.includes('parent') && kids.some(c => childOnTeam(c, teamId))) out.push('parent');
  if (all.includes('player')) {
    const mine = kids.find(c => c.id === u.playerId);
    if (mine && childOnTeam(mine, teamId)) out.push('player');
    else if (!mine && (u.teamId === teamId || (u.teamIds || []).includes(teamId))) out.push('player');
  }
  return out.length ? out : all;
}

function scopedTeamIdsForActiveRole(u) {
  if (!u) return [];
  if (u.role === 'coach' || u.role === 'team_manager') return assignedCoachTeamIds(u);
  if (u.role === 'parent' || u.role === 'player') {
    const ids = new Set();
    (u.children || []).forEach(c => {
      if (u.role === 'player' && u.playerId && c.id !== u.playerId) return;
      if (c.teamId) ids.add(c.teamId);
      (c.teamIds || []).forEach(id => { if (id) ids.add(id); });
    });
    if (u.role === 'player' && !ids.size) {
      if (u.teamId) ids.add(u.teamId);
      (u.teamIds || []).forEach(id => { if (id) ids.add(id); });
    }
    return [...ids];
  }
  return (window._chromeTeams || []).map(t => t.id).filter(Boolean);
}

function coachScopeOrgId() {
  const teams = window._chromeTeams || [];
  const orgs = [...new Set(teams.map(t => t.orgId).filter(Boolean))];
  if (orgs.length <= 1) return orgs[0] || '';
  let stored = '';
  try { stored = sessionStorage.getItem('ss_scope_org') || ''; } catch (_) {}
  if (stored && orgs.includes(stored)) return stored;
  const active = state._activeTeamId || '';
  const hit = teams.find(t => t.id === active);
  return (hit && hit.orgId) || orgs[0] || '';
}

function getScopedTeamId() {
  const u = state.user;
  if (!u) return null;
  if (u.role === 'admin' || u.role === 'org_admin') return state._clubTeamId || null;
  let ids = scopedTeamIdsForActiveRole(u);
  if (u.role === 'coach' || u.role === 'team_manager') {
    const org = coachScopeOrgId();
    if (org) {
      const inOrg = new Set((window._chromeTeams || []).filter(t => t.orgId === org).map(t => t.id));
      const narrowed = ids.filter(id => inOrg.has(id));
      if (narrowed.length) ids = narrowed;
    }
  }
  if (state._activeTeamId && (!ids.length || ids.includes(state._activeTeamId))) return state._activeTeamId;
  const stored = localStorage.getItem('ss_active_team');
  if (stored && ids.includes(stored)) {
    state._activeTeamId = stored;
    return stored;
  }
  const id = ids[0] || null;
  state._activeTeamId = id;
  return id;
}

function applyScopedTeam(teamId) {
  if (!teamId || !state.user) return;
  setCoachActiveTeamId(teamId);
  const picked = (window._chromeTeams || []).find(t => t.id === teamId);
  state._sport = picked && window.FXISports ? FXISports.normalizeSport(picked.sport) : (picked && picked.sport) || state._sport;
  const kid = kidForTeam(state.user, teamId);
  if (kid) state._activePlayerId = kid.id;
  const allowed = rolesForTeam(state.user, teamId);
  if (allowed.length && !allowed.includes(state.user.role)) {
    switchActiveRole(allowed[0]);
    return;
  }
  renderChromeTeam();
  updateAuthUI();
  renderNav();
  if (roleIsPlayerLike(state.user.role) && kid) navigate('player', { id: kid.id });
  else if (state.user.role === 'coach') navigate(state.currentView || 'myteam');
  else navigate(state.currentView || 'myteam');
}

function resolveUserTeamId() {
  const u = state.user;
  if (!u) return null;
  if (u.role === 'admin' || u.role === 'org_admin') return state._clubTeamId || null;
  if (u.role === 'coach' || u.role === 'team_manager' || u.role === 'parent' || u.role === 'player') return getScopedTeamId();
  if (u.teamId) return u.teamId;
  if (u.teamIds && u.teamIds.length) return u.teamIds[0];
  return null;
}

// ---------- Navigation ----------
function chromeSwitcherButton(opts) {
  const { menuFn, eyebrow, label, icon } = opts;
  return `<button type="button" class="team-switcher" onclick="${menuFn}()">
      ${icon || ssIcon('building')}
      <span class="min-w-0 flex-1">
        <span class="block text-[10px] uppercase tracking-wide" style="color:#94a3b8">${eyebrow}</span>
        <span class="font-display text-sm font-semibold truncate block">${label}</span>
      </span>
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg>
    </button>`;
}

function renderChromeTeam() {
  const host = document.getElementById('chrome-team');
  if (!host) return;
  const u = state.user;
  if (!u) {
    host.classList.add('hidden');
    host.innerHTML = '';
    return;
  }
  const teams = window._chromeTeams || [];
  const pickOrg = u.role === 'admin' || (u.role === 'org_admin' && userRoleList(u).includes('admin'));
  const coachOrgs = (u.role === 'coach' || u.role === 'team_manager')
    ? [...new Map(teams.filter(t => t.orgId).map(t => [t.orgId, t.orgName || 'Organization'])).entries()]
    : [];
  const showOrg = pickOrg || coachOrgs.length > 1;
  const showTeam = u.role === 'admin' || u.role === 'org_admin' || u.role === 'coach' || u.role === 'team_manager' || u.role === 'parent' || u.role === 'player';
  if (!showTeam || (!teams.length && !pickOrg)) {
    host.classList.add('hidden');
    host.innerHTML = '';
    return;
  }
  let orgId = '';
  let orgLabel = '';
  let orgIcon = ssIcon('building');
  let visible = teams;
  if (pickOrg) {
    const orgs = window._chromeOrgs || [];
    orgId = adminOrgFilterId();
    const org = orgs.find(o => o.id === orgId);
    orgLabel = org ? org.name : (orgs[0] ? 'Select organization' : 'Organization');
    orgIcon = org ? orgLogoHtml(org, teams, 'w-8 h-8 rounded-lg object-cover shrink-0') : ssIcon('building');
    visible = orgId ? teams.filter(t => t.orgId === orgId) : [];
    host.classList.remove('hidden');
    const activeId = state._clubTeamId || null;
    const active = visible.find(t => t.id === activeId);
    host.innerHTML = `
      <div class="chrome-switch-row">
        <div class="relative">
          ${chromeSwitcherButton({ menuFn: 'toggleOrgMenu', eyebrow: 'Organization', label: orgLabel, icon: orgIcon })}
          <div id="org-menu" class="team-menu hidden">
            ${u.role === 'admin' ? `<button type="button" class="${!orgId ? 'on' : ''}" onclick="selectChromeOrg('')">
              <span class="font-display text-sm font-semibold">All organizations</span>
            </button>` : ''}
            ${orgs.map(o => `
              <button type="button" class="${o.id === orgId ? 'on' : ''}" onclick="selectChromeOrg('${o.id}')">
                <span class="flex items-center gap-2">
                  ${orgLogoHtml(o, teams, 'w-6 h-6 rounded object-cover shrink-0')}
                  <span class="font-display text-sm font-semibold">${o.name}</span>
                </span>
              </button>`).join('') || '<button type="button" disabled><span class="font-display text-sm">No organizations</span></button>'}
          </div>
        </div>
        ${orgId ? `<div class="relative">
          ${chromeSwitcherButton({ menuFn: 'toggleTeamMenu', eyebrow: 'Team', label: active ? active.name : 'All teams', icon: active ? teamLogoHtml(active, 'w-8 h-8 rounded-lg object-cover shrink-0') : ssIcon('building') })}
          <div id="team-menu" class="team-menu hidden">
            <button type="button" class="${!activeId ? 'on' : ''}" onclick="selectChromeTeam('')">
              <span class="font-display text-sm font-semibold">All teams</span>
            </button>
            ${visible.map(t => `
              <button type="button" class="${t.id === activeId ? 'on' : ''}" onclick="selectChromeTeam('${t.id}')">
                <span class="flex items-center gap-2">
                  ${teamLogoHtml(t, 'w-7 h-7 rounded-md object-cover shrink-0')}
                  <span>
                    <span class="block font-display text-sm font-semibold">${t.name}</span>
                    <span class="block text-xs" style="color:#94a3b8">${sentenceCase(t.sport || 'soccer')}${t.ageGroup ? ' · ' + t.ageGroup : ''}</span>
                  </span>
                </span>
              </button>`).join('')}
          </div>
        </div>` : ''}
      </div>`;
    return;
  }
  if (coachOrgs.length > 1) {
    orgId = coachScopeOrgId();
    orgLabel = (coachOrgs.find(([id]) => id === orgId) || coachOrgs[0] || [])[1] || 'Organization';
    visible = teams.filter(t => t.orgId === orgId);
  }
  const club = u.role === 'org_admin';
  const activeId = club ? (state._clubTeamId || null) : getScopedTeamId();
  const active = visible.find(t => t.id === activeId) || teams.find(t => t.id === activeId);
  const label = active ? active.name : (club ? 'All teams' : ((visible[0] && visible[0].name) || 'Team'));
  host.classList.remove('hidden');
  host.innerHTML = `
    <div class="chrome-switch-row">
      ${coachOrgs.length > 1 ? `<div class="relative">
        ${chromeSwitcherButton({ menuFn: 'toggleOrgMenu', eyebrow: 'Organization', label: orgLabel, icon: ssIcon('building') })}
        <div id="org-menu" class="team-menu hidden">
          ${coachOrgs.map(([id, name]) => `
            <button type="button" class="${id === orgId ? 'on' : ''}" onclick="selectChromeOrg('${id}')">
              <span class="font-display text-sm font-semibold">${name}</span>
            </button>`).join('')}
        </div>
      </div>` : ''}
      <div class="relative">
        ${chromeSwitcherButton({ menuFn: 'toggleTeamMenu', eyebrow: 'Team', label: label, icon: active ? teamLogoHtml(active, 'w-8 h-8 rounded-lg object-cover shrink-0') : ssIcon('building') })}
        <div id="team-menu" class="team-menu hidden">
          ${club ? `<button type="button" class="${!activeId ? 'on' : ''}" onclick="selectChromeTeam('')">
            <span class="font-display text-sm font-semibold">All teams</span>
          </button>` : ''}
          ${visible.map(t => `
            <button type="button" class="${t.id === activeId ? 'on' : ''}" onclick="selectChromeTeam('${t.id}')">
              <span class="flex items-center gap-2">
                ${teamLogoHtml(t, 'w-7 h-7 rounded-md object-cover shrink-0')}
                <span>
                  <span class="block font-display text-sm font-semibold">${t.name}</span>
                  <span class="block text-xs" style="color:#94a3b8">${sentenceCase(t.sport || 'soccer')}${t.ageGroup ? ' · ' + t.ageGroup : ''}</span>
                </span>
              </span>
            </button>`).join('')}
        </div>
      </div>
    </div>`;
}

const SS_CHEVRON = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg>';

function closeAllSsDropdowns(except) {
  document.querySelectorAll('.ss-dd-menu').forEach(el => {
    if (el !== except) el.classList.add('hidden');
  });
  const tm = document.getElementById('team-menu');
  if (tm && except !== tm) tm.classList.add('hidden');
  const om = document.getElementById('org-menu');
  if (om && except !== om) om.classList.add('hidden');
}

function enhanceSelect(sel) {
  if (!sel || sel.dataset.ssEnhanced === '1') return;
  if (sel.multiple || Number(sel.size) > 1) return;
  sel.dataset.ssEnhanced = '1';
  const wrap = document.createElement('div');
  wrap.className = 'ss-dd';
  sel.parentNode.insertBefore(wrap, sel);
  wrap.appendChild(sel);
  sel.classList.add('ss-dd-native');
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'ss-dd-btn';
  const menu = document.createElement('div');
  menu.className = 'ss-dd-menu hidden';
  wrap.appendChild(btn);
  wrap.appendChild(menu);

  function rebuild() {
    const opt = sel.selectedOptions[0] || sel.options[sel.selectedIndex];
    const text = opt ? opt.textContent.trim() : '';
    const empty = !sel.value;
    btn.disabled = sel.disabled;
    btn.replaceChildren();
    const lab = document.createElement('span');
    lab.className = 'ss-dd-label' + (empty ? ' ss-dd-ph' : '');
    lab.textContent = text || 'Select…';
    btn.appendChild(lab);
    btn.insertAdjacentHTML('beforeend', SS_CHEVRON);
    menu.replaceChildren();
    const searchable = sel.dataset.search === '1' || sel.options.length > 12;
    if (searchable) {
      const inp = document.createElement('input');
      inp.type = 'search';
      inp.className = 'input ss-dd-search';
      inp.placeholder = sel.getAttribute('data-search-ph') || 'Search…';
      inp.autocomplete = 'off';
      inp.addEventListener('click', (ev) => ev.stopPropagation());
      inp.addEventListener('keydown', (ev) => ev.stopPropagation());
      inp.addEventListener('input', () => {
        const needle = inp.value.trim().toLowerCase();
        menu.querySelectorAll('button[data-ss-opt]').forEach((b) => {
          const hit = !needle || (b.textContent || '').toLowerCase().includes(needle);
          b.style.display = hit ? '' : 'none';
        });
      });
      menu.appendChild(inp);
    }
    [...sel.options].forEach((o) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.dataset.ssOpt = '1';
      b.textContent = o.textContent;
      b.disabled = o.disabled;
      if (o.selected) b.classList.add('on');
      b.addEventListener('click', () => {
        if (o.disabled) return;
        sel.value = o.value;
        sel.dispatchEvent(new Event('change', { bubbles: true }));
        closeAllSsDropdowns();
        rebuild();
      });
      menu.appendChild(b);
    });
  }

  btn.addEventListener('click', (e) => {
    e.preventDefault();
    if (sel.disabled) return;
    const willOpen = menu.classList.contains('hidden');
    closeAllSsDropdowns();
    if (willOpen) {
      menu.classList.remove('hidden');
      const inp = menu.querySelector('.ss-dd-search');
      if (inp) setTimeout(() => inp.focus(), 0);
    }
  });

  sel.addEventListener('change', rebuild);
  new MutationObserver(rebuild).observe(sel, { childList: true, subtree: true, attributes: true, attributeFilter: ['disabled'] });
  rebuild();
}

function enhanceSelects(root) {
  (root || document).querySelectorAll('select').forEach(enhanceSelect);
}

document.addEventListener('click', (e) => {
  if (!e.target.closest('.org-row-menu') && !e.target.closest('.org-row-more')) {
    document.querySelectorAll('.org-row-menu').forEach(el => el.classList.add('hidden'));
  }
  if (e.target.closest('.ss-dd') || e.target.closest('.team-switcher') || e.target.closest('#team-menu') || e.target.closest('#org-menu') || e.target.closest('.org-action-card')) return;
  closeAllSsDropdowns();
  // Profile dropdown: close when clicking outside the chip / menu
  if (!e.target.closest('#user-badge') && !e.target.closest('#user-menu')) {
    closeUserMenu();
  }
  const orgMenu = document.getElementById('org-action-menu');
  if (orgMenu) orgMenu.classList.add('hidden');
  const backdrop = e.target;
  if (backdrop && backdrop.classList && backdrop.classList.contains('fixed') && backdrop.classList.contains('inset-0') && backdrop.id !== 'login-modal') {
    backdrop.remove();
  }
});

document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  closeUserMenu();
  closeCardViewModal();
  closeStatCardExportPopup();
  const open = [...document.querySelectorAll('.fixed.inset-0')].filter((el) => el.id !== 'login-modal');
  const top = open[open.length - 1];
  if (top) top.remove();
});

function toggleTeamMenu() {
  const m = document.getElementById('team-menu');
  if (!m) return;
  const willOpen = m.classList.contains('hidden');
  closeAllSsDropdowns();
  if (willOpen) m.classList.remove('hidden');
}

function toggleOrgMenu() {
  const m = document.getElementById('org-menu');
  if (!m) return;
  const willOpen = m.classList.contains('hidden');
  closeAllSsDropdowns();
  if (willOpen) m.classList.remove('hidden');
}
window.toggleOrgMenu = toggleOrgMenu;

function selectChromeOrg(id) {
  const u = state.user;
  const m = document.getElementById('org-menu');
  if (m) m.classList.add('hidden');
  if (u && (u.role === 'coach' || u.role === 'team_manager')) {
    try {
      if (id) sessionStorage.setItem('ss_scope_org', id);
      else sessionStorage.removeItem('ss_scope_org');
    } catch (_) {}
    const teams = (window._chromeTeams || []).filter(t => !id || t.orgId === id);
    const cur = state._activeTeamId;
    if (!teams.some(t => t.id === cur) && teams[0]) applyScopedTeam(teams[0].id);
    else {
      renderChromeTeam();
      if (state.currentView) navigate(state.currentView, state.navParams || {});
    }
    return;
  }
  setAdminOrgFilter(id || '');
}
window.selectChromeOrg = selectChromeOrg;


function selectChromeTeam(id) {
  const u = state.user;
  const m = document.getElementById('team-menu');
  if (m) m.classList.add('hidden');
  if (u && (u.role === 'admin' || u.role === 'org_admin')) {
    state._clubTeamId = id || null;
    if (id) {
      state._activeTeamId = id;
      localStorage.setItem('ss_active_team', id);
      const kid = kidForTeam(u, id);
      if (kid) state._activePlayerId = kid.id;
    }
    renderChromeTeam();
    renderNav();
    updateAuthUI();
    if (id) navigate('roster');
    else navigate('admin');
    return;
  }
  if (id) {
    toast('Switched team');
    applyScopedTeam(id);
  }
}

async function refreshChromeTeams() {
  try {
    const u = state.user;
    if (!u) { window._chromeTeams = []; window._chromeOrgs = []; return; }
    if (u.role === 'admin' || (u.role === 'org_admin' && userRoleList(u).includes('admin'))) {
      const orgsRes = await api('/orgs').catch(() => ({ orgs: [] }));
      window._chromeOrgs = orgsRes.orgs || [];
    }
    const teams = await loadTeams();
    window._chromeTeams = teams;
    if ((u.role === 'org_admin' && userRoleList(u).includes('admin')) && !adminOrgFilterId() && teams[0] && teams[0].orgId) {
      try { sessionStorage.setItem('ss_admin_org', teams[0].orgId); } catch (_) {}
    }
    if (u.role === 'admin') {
      const oid = adminOrgFilterId();
      const org = (window._chromeOrgs || []).find(o => o.id === oid);
      state._orgName = org ? org.name : 'All organizations';
    } else if (u.orgName) {
      state._orgName = u.orgName;
    } else if (teams[0] && teams[0].orgName) {
      state._orgName = teams[0].orgName;
    }
    const sub = document.getElementById('brand-sub');
    if (sub && state._orgName) sub.textContent = state._orgName;
    renderChromeTeam();
  } catch (_) {}
}

function navItemClick(i) {
  if (i.onclick) return i.onclick;
  if (i.label === 'Dashboard' || i.home) return 'goHomeDashboard()';
  if (i.tab) return `navigate('admin',{tab:'${i.tab}'})`;
  return `navigate('${i.id}')`;
}

function navItemActive(i, u, view, adminTab) {
  if (i.tool) return view === i.id;
  if (i.id === 'feedback') return view === 'feedback';
  if (i.id === 'changelog') return view === 'changelog';
  if (i.id === 'messages') return view === 'messages';
  if (i.id === 'features') return view === 'features';
  if (i.label === 'Dashboard' || i.home) {
    if (u?.role === 'coach') return view === 'myteam';
    if (roleIsPlayerLike(u?.role)) return view === 'player' || view === 'parent';
    return view === 'admin' && adminTab === 'dashboard';
  }
  if (i.tab) return view === 'admin' && adminTab === i.tab;
  if (i.id === 'matchday') return view === 'matchday' || view === 'gamestats' || view === 'livecall';
  if (i.id === 'lineup') return view === 'lineup';
  return view === i.id;
}

function navItemKey(i) {
  return String(i.id || '') + '|' + String(i.tab || '') + '|' + String(i.label || '');
}

function allNavItems(u) {
  const items = u ? roleNavItems(u) : [];
  const extras = u && u.role !== 'admin' ? roleNavExtras(u) : [];
  return items.concat(extras);
}

function orderedNavItems(u) {
  const list = allNavItems(u);
  const saved = loadPrefs().navOrder;
  if (!Array.isArray(saved) || !saved.length) return list;
  const byKey = new Map(list.map((i) => [navItemKey(i), i]));
  const out = [];
  saved.forEach((k) => {
    if (byKey.has(k)) {
      out.push(byKey.get(k));
      byKey.delete(k);
    }
  });
  byKey.forEach((i) => out.push(i));
  return out;
}

function navLinkHtml(i, u, view, adminTab, reorder) {
  const on = navItemActive(i, u, view, adminTab);
  const icon = ssIcon(i.icon || 'activity');
  const label = String(i.label || '');
  const inner = `${icon}<span class="nav-label">${label}</span>`;
  if (reorder) {
    const key = navItemKey(i).replace(/\\/g, '\\\\').replace(/'/g, "\\'");
    return `<div class="nav-row">
      <span class="nav-link ${on ? 'active' : ''}" title="${label}">${inner}</span>
      <button type="button" class="nav-move" onclick="event.preventDefault();moveNavItem('${key}',-1)" aria-label="Move up">↑</button>
      <button type="button" class="nav-move" onclick="event.preventDefault();moveNavItem('${key}',1)" aria-label="Move down">↓</button>
    </div>`;
  }
  return `<a href="#" class="nav-link ${on ? 'active' : ''}" title="${label}" onclick="event.preventDefault();closeMobileRail();${navItemClick(i)}">${inner}</a>`;
}

function coachAdminNavHtml() {
  const links = [
    { label: 'Create team', icon: 'users', onclick: 'openCoachCreateTeam()' },
    { label: 'Invite Rater', icon: 'userplus', onclick: 'generateRaterInvite()' },
    { label: 'Login Access', icon: 'login', onclick: 'openCreateAccountModal()' },
    { label: 'Access code', icon: 'shield', onclick: 'openAccessCodeModal()' },
    { label: 'Add sport', icon: 'activity', onclick: 'coachAdminAddSport()' },
    { label: 'Scorekeeper(s)', icon: 'whistle', onclick: 'coachAdminScorekeepers()' },
    { label: 'Roster Editor(s)', icon: 'users', onclick: 'coachAdminRosterEditors()' },
    { label: 'Formation Editor(s)', icon: 'layout', onclick: 'coachAdminFormationEditors()' }
  ];
  return `<div class="nav-admin">
    <div class="rail-group-title">Admin</div>
    <div class="nav-group-links">
      ${links.map((l) => `<a href="#" class="nav-link nav-sublink" title="${l.label}" onclick="event.preventDefault();closeMobileRail();${l.onclick}">${ssIcon(l.icon)}<span class="nav-label">${l.label}</span></a>`).join('')}
    </div>
  </div>`;
}

function openCoachCreateTeam() {
  const existing = document.getElementById('create-team-modal');
  if (existing) existing.remove();
  const coachName = (state.user && (state.user.name || state.user.username)) || '';
  const modal = document.createElement('div');
  modal.id = 'create-team-modal';
  modal.className = 'fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4';
  modal.innerHTML = `<div class="card w-full max-w-md" role="dialog" onclick="event.stopPropagation()">
    <h2 class="font-bold mb-1">Create team</h2>
    <p class="text-sm mb-3" style="color:var(--muted)">This team is added to your club and to the teams you coach.</p>
    <label class="label">Team name</label>
    <input id="coach-team-name" class="input mb-3" placeholder="Team name" autocomplete="off" />
    <div class="grid grid-cols-2 gap-2 mb-3">
      <div>
        <label class="label">Age group</label>
        <input id="coach-team-age" class="input" placeholder="U13" autocomplete="off" />
      </div>
      <div>
        <label class="label">Color</label>
        <input id="coach-team-color" class="input h-10 p-1" type="color" value="#1fa33e" />
      </div>
    </div>
    <label class="label">Sport</label>
    <select id="coach-team-sport" class="input mb-4">
      <option value="soccer">Soccer</option>
      <option value="basketball">Basketball</option>
      <option value="volleyball">Volleyball</option>
    </select>
    <div class="flex gap-2">
      <button type="button" class="btn btn-primary flex-1" id="coach-team-save">Create team</button>
      <button type="button" class="btn btn-secondary" id="coach-team-close">Cancel</button>
    </div>
  </div>`;
  document.body.appendChild(typeof attachModalBackdropClose === 'function' ? attachModalBackdropClose(modal) : modal);
  modal.querySelector('#coach-team-close').onclick = () => modal.remove();
  modal.querySelector('#coach-team-save').onclick = async () => {
    const name = (document.getElementById('coach-team-name')?.value || '').trim();
    if (!name) { toast('Team name is required', 'error'); return; }
    const btn = modal.querySelector('#coach-team-save');
    btn.disabled = true;
    try {
      const res = await api('/teams', {
        method: 'POST',
        body: JSON.stringify({
          name,
          ageGroup: (document.getElementById('coach-team-age')?.value || '').trim() || undefined,
          color: document.getElementById('coach-team-color')?.value || '#1fa33e',
          sport: document.getElementById('coach-team-sport')?.value || 'soccer',
          coachName,
          orgId: (state.user && state.user.orgId) || undefined
        })
      });
      const created = res.team;
      if (!created || !created.id) throw new Error('Team was not created');
      if (state.user) {
        const ids = new Set([state.user.teamId, ...(state.user.teamIds || []), ...(res.teamIds || []), created.id].filter(Boolean));
        state.user.teamIds = [...ids];
      }
      if (typeof setCoachActiveTeamId === 'function') setCoachActiveTeamId(created.id);
      state._sport = window.FXISports ? FXISports.normalizeSport(created.sport) : (created.sport || 'soccer');
      modal.remove();
      if (typeof refreshChromeTeams === 'function') await refreshChromeTeams();
      toast(name + ' created');
      navigate('myteam');
    } catch (e) {
      btn.disabled = false;
      toast(e.message || 'Could not create team', 'error');
    }
  };
}
window.openCoachCreateTeam = openCoachCreateTeam;

function coachAdminAddSport() {
  const id = resolveUserTeamId();
  if (!id) { toast('Pick a team first', 'error'); return; }
  openAddSportModal(id);
}
function coachAdminScorekeepers() {
  const id = resolveUserTeamId();
  if (!id) { toast('Pick a team first', 'error'); return; }
  openTeamGrantModal(id, 'scorekeeper');
}
function coachAdminRosterEditors() {
  const id = resolveUserTeamId();
  if (!id) { toast('Pick a team first', 'error'); return; }
  openTeamGrantModal(id, 'rosterEditor');
}
function coachAdminFormationEditors() {
  const id = resolveUserTeamId();
  if (!id) { toast('Pick a team first', 'error'); return; }
  openTeamGrantModal(id, 'formationEditor');
}
window.coachAdminAddSport = coachAdminAddSport;
window.coachAdminScorekeepers = coachAdminScorekeepers;
window.coachAdminRosterEditors = coachAdminRosterEditors;
window.coachAdminFormationEditors = coachAdminFormationEditors;

function featureNavItem(key, item) {
  return orgHasFeature(key) ? [item] : [];
}

function viewerPlayerAge(u) {
  const fromUser = u && u.playerAge != null && u.playerAge !== '' ? Number(u.playerAge) : null;
  if (Number.isFinite(fromUser)) return fromUser;
  const p = state.player;
  if (!p || !u || p.id !== u.playerId) return null;
  const fromBio = ageFromBirthdate(p.bio && p.bio.birthdate);
  if (fromBio != null) return fromBio;
  const n = Number(p.age);
  return Number.isFinite(n) ? n : null;
}

function playerMaySeeInvoices(u) {
  if (!u || u.role !== 'player' || !orgHasFeature('invoicing')) return false;
  const age = viewerPlayerAge(u);
  return age != null && age >= 18;
}

function roleNavExtras(u) {
  const nut = featureNavItem('nutrition', { id: 'nutrition', label: 'Nutrition', icon: 'apple' });
  const inv = featureNavItem('invoicing', { id: 'invoicing', label: 'Invoicing', icon: 'invoice' });
  const ev = featureNavItem('events', { id: 'events', label: 'Events', icon: 'trophy' });
  const msg = featureNavItem('messages', { id: 'messages', label: 'Messages', icon: 'message' });
  if (u?.role === 'parent') {
    const parentInv = (orgHasFeature('invoicing') && u.hasClubInvoice)
      ? [{ id: 'invoicing', label: 'Invoices', icon: 'invoice' }]
      : [];
    const pid = activeLinkedPlayerId() || u?.playerId;
    const nutPlayer = orgHasFeature('nutrition') && pid
      ? [{ id: 'nutrition', label: 'Nutrition', icon: 'apple', onclick: `navigate('nutrition',{id:'${pid}'})` }]
      : nut;
    return [...nutPlayer, ...parentInv, ...msg];
  }
  if (u?.role === 'player') {
    const pid = activeLinkedPlayerId() || u?.playerId;
    const nutPlayer = orgHasFeature('nutrition') && pid
      ? [{ id: 'nutrition', label: 'Nutrition', icon: 'apple', onclick: `navigate('nutrition',{id:'${pid}'})` }]
      : nut;
    const playerInv = playerMaySeeInvoices(u) ? [{ id: 'invoicing', label: 'Invoices', icon: 'invoice' }] : [];
    return [...nutPlayer, ...playerInv, ...msg];
  }
  if (u?.role === 'org_admin') return [...inv, ...ev, ...nut];
  if (u?.role === 'coach') return [...nut, ...inv, ...ev];
  if (u?.role === 'team_manager') return nut;
  return [...nut, ...inv, ...ev, ...msg];
}

function roleNavItems(u) {
  if (u?.role === 'coach') {
    return [
      { id: 'myteam', label: 'Dashboard', home: true, icon: 'home' },
      { id: 'roster', label: 'Roster', icon: 'users' },
      { id: 'schedule', label: 'Schedule', icon: 'calendar' },
      { id: 'finance', label: 'Finance', icon: 'card' },
      { id: 'gameday', label: 'Game Day', icon: 'film' },
      { id: 'matchday', label: 'Match', icon: 'goal' },
      { id: 'lineup', label: 'Formation', icon: 'layout' },
      { id: 'ratings', label: 'Ratings', icon: 'star' },
      { id: 'devreview', label: 'Development', icon: 'activity' },
      ...featureNavItem('messages', { id: 'messages', label: 'Messages', icon: 'message' })
    ];
  }
  if (u?.role === 'team_manager') {
    return [
      { id: 'player', label: 'Dashboard', home: true, icon: 'home' },
      { id: 'roster', label: 'Roster', icon: 'users' },
      { id: 'schedule', label: 'Schedule', icon: 'calendar' },
      { id: 'finance', label: 'Finance', icon: 'card' },
      { id: 'gameday', label: 'Game Day', icon: 'film' },
      { id: 'matchday', label: 'Match', icon: 'goal' },
      { id: 'lineup', label: 'Formation', icon: 'layout' },
      { id: 'rate', label: 'Ratings', icon: 'star' },
      ...featureNavItem('messages', { id: 'messages', label: 'Messages', icon: 'message' })
    ];
  }
  if (u?.role === 'org_admin') {
    return [
      { id: 'admin', label: 'Dashboard', home: true, icon: 'home' },
      { id: 'teams', label: 'Teams', icon: 'users' },
      { id: 'admin', label: 'Users', tab: 'users', icon: 'userplus' },
      { id: 'schedule', label: 'Schedule', icon: 'calendar' },
      { id: 'gameday', label: 'Game Day', icon: 'film' },
      ...featureNavItem('messages', { id: 'messages', label: 'Messages', icon: 'message' }),
      { id: 'billing', label: 'Billing', icon: 'card' },
      { id: 'features', label: 'Features', icon: 'cog' }
    ];
  }
  if (isSystemAdmin(u)) {
    return [
      { id: 'admin', label: 'Dashboard', home: true, icon: 'home' },
      { id: 'growth', label: 'Growth & Venues', icon: 'chart' },
      { id: 'admin', label: 'Organizations', tab: 'users', icon: 'building' },
      { id: 'admin', label: 'Users', tab: 'users', icon: 'userplus' },
      { id: 'teams', label: 'Teams', icon: 'users' },
      { id: 'gameday', label: 'Game Day', icon: 'film' },
      { id: 'ratings', label: 'Ratings', icon: 'star' },
      { id: 'events', label: 'Events', icon: 'trophy' },
      { id: 'messages', label: 'Messages', icon: 'message' },
      { id: 'billing', label: 'Billing', icon: 'card' },
      { id: 'sponsors', label: 'Sponsorship', icon: 'star' },
      { id: 'sponsorbuild', label: 'Sponsor builder', icon: 'star' },
      { id: 'feedback', label: 'Bugs', icon: 'bug' },
      { id: 'changelog', label: 'Versions', icon: 'git' }
    ];
  }
  const pid = activeLinkedPlayerId() || u?.playerId;
  const scoreNav = (u?.scorekeeperTeamIds || []).length
    ? [{ id: 'matchday', label: 'Match', icon: 'goal' }]
    : [];
  const teamNav = (u?.role === 'player' || u?.role === 'parent')
    ? [{ id: 'teamhub', label: 'Team', icon: 'shield' }]
    : [];
  return [
    { id: 'player', label: 'Dashboard', home: true, icon: 'home' },
    ...teamNav,
    ...scoreNav,
    { id: 'roster', label: 'Roster', icon: 'users' },
    { id: 'schedule', label: 'Schedule', icon: 'calendar' },
    { id: 'gameday', label: 'Game Day', icon: 'film' },
    { id: 'lineup', label: 'Formation', icon: 'layout' },
    { id: 'development', label: 'Development', icon: 'activity', onclick: pid ? `navigate('development',{id:'${pid}'})` : "navigate('development')" },
    { id: 'rate', label: 'Ratings', icon: 'star' }
  ];
}

function renderNav() {
  const u = state.user;
  const view = state.currentView;
  const adminTab = state._adminTab || 'dashboard';
  const items = orderedNavItems(u);
  const reorder = !!state._navReorder;
  let html = items.map(i => navLinkHtml(i, u, view, adminTab, reorder)).join('');
  if (isSystemAdmin(u) && !items.some((i) => i.id === 'growth')) {
    html += navLinkHtml({ id: 'growth', label: 'Growth & Venues', icon: 'chart' }, u, view, adminTab, false);
  }
  if (u && roleCanCoachTools(u.role)) html += coachAdminNavHtml();
  if (u) html += navLinkHtml({ id: 'coupons', label: 'Coupons', icon: 'star' }, u, view, adminTab, false);
  if (u) {
    html += reorder
      ? `<button type="button" id="nav-reorder-btn" class="btn btn-primary text-xs" onclick="toggleNavReorder(false)"><span>Done</span></button>`
      : `<button type="button" id="nav-reorder-btn" class="btn btn-secondary text-xs" onclick="toggleNavReorder(true)">${ssIcon('layout')}<span class="nav-label">Reorder</span></button>`;
  }
  const el = document.getElementById('main-nav');
  if (el) el.innerHTML = html;
  const mobile = document.getElementById('mobile-nav');
  if (mobile) mobile.innerHTML = '';
  const crumb = items.find(i => navItemActive(i, u, view, adminTab));
  setPageCrumb((crumb && crumb.label) || (u ? 'Dashboard' : ''));
  closeMobileRail();
}

function toggleNavReorder(on) {
  state._navReorder = on !== false;
  if (!state._navReorder) persistUiViews();
  renderNav();
}

function moveNavItem(key, dir) {
  const u = state.user;
  const items = orderedNavItems(u);
  const keys = items.map(navItemKey);
  const i = keys.indexOf(key);
  const j = i + dir;
  if (i < 0 || j < 0 || j >= keys.length) return;
  const next = keys.slice();
  const tmp = next[i];
  next[i] = next[j];
  next[j] = tmp;
  savePrefs({ navOrder: next });
  persistUiViews();
  renderNav();
}
window.toggleNavReorder = toggleNavReorder;
window.moveNavItem = moveNavItem;

function formatFoundingSeats(raw) {
  const cap = Number(raw && raw.cap) || 10;
  const used = Number(raw && raw.used) || 0;
  const remainingNum = Number(raw && raw.remaining);
  const remaining = Number.isFinite(remainingNum) ? remainingNum : Math.max(0, cap - used);
  const closed = remaining <= 0;
  const showPublicCount = closed || used >= 3;
  return {
    used,
    cap,
    remaining,
    closed,
    showPublicCount,
    short: closed ? 'Founding closed' : (showPublicCount ? (remaining + ' of ' + cap + ' founding seats left') : 'Founding $95'),
    remainingLabel: remaining + ' remaining',
    usedLabel: used + ' / ' + cap + ' used'
  };
}

function landYnCell(yes) {
  if (yes) {
    return `<span class="land-yn land-yn-yes" role="img" aria-label="Yes"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#2ecc71"/><path d="M7 12.5l3.2 3.2L17 8.8" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></span>`;
  }
  return `<span class="land-yn land-yn-no" role="img" aria-label="No"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#e74c3c"/><path d="M8 8l8 8M16 8l-8 8" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/></svg></span>`;
}

function landingCompareSectionHtml() {
  const rows = [
    ['Built for select soccer (not all-sports rec).', 1, 0, 1, 0],
    ['Player development + attribute ratings.', 1, 0, 1, 0],
    ['Work-on-this drills with coach review.', 1, 0, 0, 0],
    ['Interactive formation, subs, and notes.', 1, 0, 0, 0],
    ['Full match stats including goalkeepers.', 1, 0, 0, 1],
    ['Host events, public schedule, waitlist.', 1, 1, 0, 1],
    ['Parent invoices (funds go to the club).', 1, 1, 1, 1],
    ['Nutrition tracking.', 1, 0, 0, 0],
    ['Calendar feed + score entry on the schedule.', 1, 1, 1, 1],
    ['No pop-up ads for families.', 1, 0, 1, 0]
  ];
  const body = rows.map((r, i) => `<tr>
    <th scope="row">${i + 1}. ${r[0]}</th>
    <td class="land-compare-fxi">${landYnCell(r[1])}</td>
    <td>${landYnCell(r[2])}</td>
    <td>${landYnCell(r[3])}</td>
    <td>${landYnCell(r[4])}</td>
  </tr>`).join('');
  return `
      <section id="compare" class="mb-10">
        <h2 class="font-display text-2xl font-bold uppercase mb-2">One platform instead of three apps</h2>
        <p class="text-sm mb-4 land-muted">Select soccer clubs should not duct-tape TeamSnap, a spreadsheet, and a tournament site.</p>
        <p class="land-compare-hint">Swipe the table sideways to see TeamSnap, PlayMetrics, and SportsEngine. Foundation XI stays in view.</p>
        <div class="land-compare-wrap">
          <table class="land-compare">
            <caption class="sr-only">Foundation XI compared with TeamSnap, PlayMetrics, and SportsEngine</caption>
            <thead>
              <tr>
                <th scope="col">Capability</th>
                <th scope="col" class="land-compare-fxi">Foundation XI</th>
                <th scope="col">TeamSnap</th>
                <th scope="col">PlayMetrics</th>
                <th scope="col">SportsEngine</th>
              </tr>
            </thead>
            <tbody>${body}</tbody>
          </table>
        </div>
        <p class="text-sm mt-4 land-muted">TeamSnap is the family calendar. PlayMetrics is academy ops. SportsEngine is websites and events. Foundation XI is the select-club OS — development, matchday, billing, and events in one login.</p>
        <p class="mt-3"><a href="mailto:support@fxisports.com" class="btn btn-primary text-sm">Schedule a demo</a></p>
      </section>`;
}

function landingMobileSoonHtml() {
  return `
      <section id="mobile-app" class="mb-10">
        <h2 class="font-display text-2xl font-bold uppercase mb-2">Mobile app coming soon</h2>
        <p class="text-sm mb-4 land-muted">Same Foundation XI on iPhone and Android — schedule, formation, chat, and the team calendar. Web stays the source of truth on your club data.</p>
        <div class="land-card">
          <div class="land-store-row">
            <button type="button" class="land-store-badge" disabled aria-disabled="true">
              <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M16.4 12.6c0-2.3 1.9-3.4 2-3.5-1.1-1.6-2.8-1.8-3.4-1.8-1.4-.2-2.8.9-3.5.9s-1.8-.8-3-.8c-1.5 0-3 .9-3.8 2.3-1.6 2.8-.4 7 1.2 9.3.8 1.1 1.7 2.3 2.9 2.3 1.2 0 1.6-.7 3-.7s1.8.7 3 .7 2-.1 2.9-2.2c.7-1.3 1-2.5 1-2.6-.1 0-2.3-.9-2.3-3.9zm-2.1-6.1c.6-.8 1.1-1.8.9-2.9-1 .1-2.1.7-2.7 1.5-.6.7-1.1 1.8-.9 2.8 1.1.1 2.1-.6 2.7-1.4z"/></svg>
              <span><small>Coming soon</small>App Store</span>
            </button>
            <button type="button" class="land-store-badge" disabled aria-disabled="true">
              <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="#34a853" d="M3.5 20.5l8.2-8.2-8.2-8.2v16.4z"/><path fill="#4285f4" d="M20.6 10.1L16 12.7l-4.3-4.4 8.9 1.8z"/><path fill="#fbbc04" d="M11.7 12.3l4.3 4.4-8.2 4.5z"/><path fill="#ea4335" d="M11.7 12.3L3.5 3.7l8.2 4.6z"/></svg>
              <span><small>Coming soon</small>Google Play</span>
            </button>
            <a class="btn btn-primary text-sm" href="mailto:support@fxisports.com?subject=Notify%20me%20when%20the%20app%20ships">Notify me</a>
          </div>
          <ul class="text-sm land-muted mt-4 space-y-2 list-disc pl-5">
            <li>iOS and Android</li>
            <li>Schedule and formation on the phone</li>
            <li>Messages and team calendar (from the same GotSport / ICS schedule)</li>
            <li>Stats stay on the NAS / web — the app is a client</li>
          </ul>
        </div>
      </section>`;
}

function orgHasFeature(key) {
  if (state.user && state.user.role === 'admin') return true;
  const o = state.org || {};
  const b = state.billing || {};
  switch (key) {
    case 'messages': return !!(o.featureMessages ?? b.featureMessages);
    case 'nutrition': return !!(o.featureNutrition ?? b.featureNutrition);
    case 'invoicing': return !!(o.featureInvoicing ?? b.featureInvoicing);
    case 'events': return !!(o.featureEvents ?? b.featureEvents);
    default: return false;
  }
}

function clubIsPaused() {
  if (!state.user || state.user.role === 'admin') return false;
  const b = state.billing || {};
  const st = b.billingStatus || b.subscriptionStatus;
  if (st === 'suspended' || st === 'canceled' || st === 'unpaid') return true;
  if (st === 'past_due' && state.user.role !== 'org_admin') return true;
  return false;
}

function renderPausedClub() {
  document.body.classList.remove('auth-screen');
  const content = document.getElementById('content');
  const orgAdmin = state.user && state.user.role === 'org_admin';
  content.innerHTML = `
    <div class="card max-w-lg mx-auto p-6" style="border-radius:8px">
      <h1 class="font-display text-2xl font-bold mb-2">This club is paused</h1>
      ${orgAdmin
        ? `<p class="text-sm mb-4" style="color:var(--muted)">Update billing to restore access for coaches, parents, and players.</p>
           <div class="flex flex-wrap gap-2">
             <button type="button" class="btn btn-primary" onclick="startOrgCheckout()">Start monthly billing</button>
             <button type="button" class="btn btn-secondary" onclick="startPaymentSetup('bank')">Add bank (ACH)</button>
             <button type="button" class="btn btn-secondary" onclick="startPaymentSetup('card')">Add card</button>
             <button type="button" class="btn btn-secondary" onclick="openBillingPortal()">Billing portal</button>
           </div>`
        : `<p class="text-sm mb-4" style="color:var(--muted)">This club is paused. Ask your organization admin to update billing.</p>`}
    </div>`;
}

async function startOrgCheckout() {
  try {
    const res = await api('/billing/checkout', { method: 'POST', body: JSON.stringify({ orgCheckout: true }) });
    if (res.url) location.href = res.url;
    else toast(res.message || 'Checkout did not start', 'error');
  } catch (e) { toast(e.message, 'error'); }
}
window.startOrgCheckout = startOrgCheckout;
window.orgHasFeature = orgHasFeature;

function adminOrgFilterId() {
  if (!state.user) return '';
  const canPick = state.user.role === 'admin' || (state.user.role === 'org_admin' && userRoleList(state.user).includes('admin'));
  if (!canPick) return '';
  try { return sessionStorage.getItem('ss_admin_org') || ''; } catch (_) { return ''; }
}

function setAdminOrgFilter(id) {
  try {
    if (!id) sessionStorage.removeItem('ss_admin_org');
    else sessionStorage.setItem('ss_admin_org', id);
  } catch (_) {}
  state._clubTeamId = null;
  state._activeTeamId = null;
  const view = state.currentView;
  const teamViews = ['roster', 'schedule', 'gamestats', 'livecall', 'lineup', 'rate', 'ratings', 'myteam', 'player', 'team'];
  Promise.resolve(refreshChromeTeams()).then(() => {
    if (view === 'billing') renderBilling();
    else if (view === 'feedback') renderFeedback();
    else if (view === 'teams') renderTeams();
    else if (teamViews.includes(view)) navigate('admin', { tab: 'dashboard' });
    else if (view === 'admin') reloadAdmin();
    else if (view === 'events') navigate('events', state.navParams || {});
    else if (view) navigate(view, state.navParams || {});
  });
}
window.setAdminOrgFilter = setAdminOrgFilter;

function pageContentEl() {
  const panel = document.getElementById('org-dash-panel');
  const action = state._orgDashAction;
  const embedded = action === 'billing' || action === 'invoicing' || action === 'events';
  if (panel && embedded && state.currentView === 'admin' && orgDashUsesPicker()) return panel;
  return document.getElementById('content');
}

function orgDashUsesPicker() {
  if (!state.user) return false;
  if (state.user.role === 'org_admin') return true;
  return state.user.role === 'admin' && !!adminOrgFilterId();
}

function scopedOrgFeature(key) {
  if (state.user && state.user.role === 'org_admin') return orgHasFeature(key);
  const oid = adminOrgFilterId();
  const org = (state._adminOrgs || []).find(o => o.id === oid);
  if (!org) return false;
  if (key === 'invoicing') return !!org.featureInvoicing;
  if (key === 'events') return !!org.featureEvents;
  return false;
}

function orgDashActionItems() {
  const items = [
    { id: 'teams', title: 'Manage teams', desc: 'Create, edit, and organize teams', icon: 'users' },
    { id: 'users', title: 'Manage users', desc: 'Add, remove, and manage user access', icon: 'userplus' },
    { id: 'billing', title: 'Billing', desc: 'Subscription, features, and payment method', icon: 'card' }
  ];
  if (scopedOrgFeature('invoicing')) {
    items.push({ id: 'invoicing', title: 'Invoicing', desc: 'Club invoices for families', icon: 'invoice' });
  }
  if (scopedOrgFeature('events')) {
    items.push({ id: 'events', title: 'Events', desc: 'Create and manage events', icon: 'trophy' });
  }
  if (isSystemAdmin(state.user)) {
    items.unshift({ id: 'growth', title: 'Growth & Venues', desc: 'City adoption, funnels, and weekend hubs', icon: 'chart' });
  }
  return items;
}

function orgDashPickerHtml() {
  const items = orgDashActionItems();
  const current = items.find(item => item.id === state._orgDashAction);
  const embed = state._orgDashAction === 'billing' || state._orgDashAction === 'invoicing' || state._orgDashAction === 'events';
  return `<div class="card org-action-card p-4 mb-4" style="border-radius:8px">
    <label class="label" for="org-action-search">What do you want to do?</label>
    <div class="org-action-field">
      <span class="org-action-search-ico" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg></span>
      <input id="org-action-search" class="org-action-search" type="search" autocomplete="off" placeholder="Search or select an action to get started." value="${current ? htmlEsc(current.title) : ''}" onfocus="openOrgActionMenu()" oninput="filterOrgActionMenu()" />
    </div>
    <div id="org-action-menu" class="org-action-menu hidden" role="listbox">
      ${items.map(item => `
        <button type="button" class="org-action-item ${state._orgDashAction === item.id ? 'is-on' : ''}" data-action-label="${htmlEsc((item.title + ' ' + item.desc).toLowerCase())}" onclick="selectOrgDashAction('${item.id}')">
          <span class="org-action-ico">${ssIcon(item.icon)}</span>
          <span class="min-w-0 flex-1 text-left">
            <span class="block font-semibold">${htmlEsc(item.title)}</span>
            <span class="block text-xs" style="color:var(--muted)">${htmlEsc(item.desc)}</span>
          </span>
          <span class="org-action-go" aria-hidden="true">›</span>
        </button>`).join('')}
    </div>
  </div>
  ${embed ? '<div id="org-dash-panel"></div>' : ''}`;
}

function openOrgActionMenu() {
  const menu = document.getElementById('org-action-menu');
  if (menu) menu.classList.remove('hidden');
  filterOrgActionMenu();
}
function filterOrgActionMenu() {
  const q = String(document.getElementById('org-action-search')?.value || '').trim().toLowerCase();
  const current = orgDashActionItems().find(item => item.id === state._orgDashAction);
  const filtering = q && (!current || q !== current.title.toLowerCase());
  document.querySelectorAll('.org-action-item').forEach(btn => {
    const label = btn.getAttribute('data-action-label') || '';
    btn.classList.toggle('hidden', !!(filtering && q && !label.includes(q)));
  });
}
function selectOrgDashAction(action) {
  if (!orgDashActionItems().some(item => item.id === action)) return;
  if (action === 'growth') {
    navigate('growth');
    return;
  }
  state._orgDashAction = action;
  const menu = document.getElementById('org-action-menu');
  if (menu) menu.classList.add('hidden');
  reloadAdmin();
}
window.openOrgActionMenu = openOrgActionMenu;
window.filterOrgActionMenu = filterOrgActionMenu;
window.selectOrgDashAction = selectOrgDashAction;

const ORG_ROW_DOTS = '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="5" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="12" cy="19" r="1.7"/></svg>';

function safeDomId(v) {
  return String(v || '').replace(/[^a-zA-Z0-9_-]/g, '') || 'row';
}

function toggleOrgRowMenu(e, id) {
  if (e) e.stopPropagation();
  const menu = document.getElementById(id);
  if (!menu) return;
  const willOpen = menu.classList.contains('hidden');
  document.querySelectorAll('.org-row-menu').forEach(el => el.classList.add('hidden'));
  if (willOpen) menu.classList.remove('hidden');
}
window.toggleOrgRowMenu = toggleOrgRowMenu;

function teamMemberCount(t) {
  return (Number(t && t.playerCount) || 0) + (t && t.coachName ? 1 : 0);
}

function teamRowActive(t) {
  if (t && t.status) return String(t.status).toLowerCase() !== 'inactive';
  return teamMemberCount(t) > 0;
}

function teamRowSubtitle(t) {
  const bits = [];
  if (t && t.ageGroup) bits.push(t.ageGroup);
  bits.push(sentenceCase((t && t.sport) || 'soccer'));
  const coaches = (t && t.coachNames && t.coachNames.length) ? t.coachNames.join(', ') : ((t && t.coachName && t.coachName !== 'TBD') ? t.coachName : '');
  if (coaches) bits.push(coaches);
  return bits.filter(Boolean).join(' · ');
}

function orgTeamBoardHtml(teams) {
  const rows = (teams || []).map((t, i) => {
    const id = safeDomId(t.id || i);
    const members = teamMemberCount(t);
    const active = teamRowActive(t);
    const rawId = String(t.id || '').replace(/\\/g, '\\\\').replace(/'/g, '');
    return `<article class="org-row-card">
      <span class="org-row-ico" style="background:${htmlEsc((t && t.color) || '#1fa33e')}">${t && t.logoUrl ? teamLogoHtml(t, 'w-10 h-10 rounded-lg object-cover') : ssIcon('users')}</span>
      <div class="org-row-main">
        <div class="org-row-title">${htmlEsc(t.name || 'Team')}</div>
        <div class="org-row-sub">${htmlEsc(teamRowSubtitle(t))}</div>
      </div>
      <div class="org-row-meta">${ssIcon('users')}<span>${members} member${members === 1 ? '' : 's'}</span></div>
      <span class="org-row-badge ${active ? 'on' : 'off'}">${active ? 'Active' : 'Inactive'}</span>
      <button type="button" class="org-row-more" aria-label="Team actions" onclick="toggleOrgRowMenu(event, 'org-team-menu-${id}')">${ORG_ROW_DOTS}</button>
      <div id="org-team-menu-${id}" class="org-row-menu hidden">
        <button type="button" onclick="openEditTeamModal('${rawId}')">Edit team</button>
        <button type="button" onclick="openOrgTeamPlayers('${rawId}')">Add/remove player</button>
        <button type="button" onclick="openOrgTeamCoaches('${rawId}')">Add/remove coach</button>
        <button type="button" onclick="openOrgTeamFinance('${rawId}')">Manage team finance</button>
      </div>
    </article>`;
  }).join('') || '<p class="text-sm" style="color:var(--muted)">No teams yet.</p>';
  return `<div class="org-section-head">
      <div>
        <h2 class="font-display">Teams</h2>
        <p>Manage your teams and their members.</p>
      </div>
      <button type="button" class="btn btn-primary" onclick="openOrgCreateTeam()">+ Create team</button>
    </div>
    <div class="org-row-stack">${rows}</div>`;
}

function closeOrgRowMenus() {
  document.querySelectorAll('.org-row-menu').forEach(el => el.classList.add('hidden'));
}

function openOrgCreateTeam() {
  closeOrgRowMenus();
  const existing = document.getElementById('org-create-team-modal');
  if (existing) existing.remove();
  const orgs = state._adminOrgs || [];
  const orgPick = state.user && state.user.role === 'admin'
    ? `<label class="label">Organization</label>
       <select id="ot-org" class="input mb-3">${orgs.map(o => `<option value="${o.id}" ${adminOrgFilterId() === o.id ? 'selected' : ''}>${htmlEsc(o.name || '')}</option>`).join('')}</select>`
    : `<input type="hidden" id="ot-org" value="${htmlEsc((state.user && state.user.orgId) || (orgs[0] && orgs[0].id) || '')}" />`;
  const modal = document.createElement('div');
  modal.id = 'org-create-team-modal';
  modal.className = 'fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4';
  modal.innerHTML = `<div class="card w-full max-w-md p-5" role="dialog" onclick="event.stopPropagation()">
    <h2 class="font-display text-lg font-bold mb-1">Create team</h2>
    <p class="text-sm mb-3" style="color:var(--muted)">Add a team to this organization.</p>
    ${orgPick}
    <label class="label">Team name</label>
    <input id="ot-name" class="input mb-3" placeholder="Team name" />
    <div class="grid grid-cols-2 gap-2 mb-3">
      <div><label class="label">Age group</label><input id="ot-age" class="input" placeholder="U13" /></div>
      <div><label class="label">Color</label><input id="ot-color" class="input h-10 p-1" type="color" value="#1fa33e" /></div>
    </div>
    <label class="label">Sport</label>
    <select id="ot-sport" class="input mb-3">
      <option value="soccer">Soccer</option>
      <option value="basketball">Basketball</option>
      <option value="volleyball">Volleyball</option>
    </select>
    <div class="grid grid-cols-2 gap-2 mb-4">
      <div><label class="label">Coach name</label><input id="ot-coach-name" class="input" placeholder="Optional" /></div>
      <div><label class="label">Coach email</label><input id="ot-coach-email" class="input" type="email" placeholder="Optional" /></div>
    </div>
    <div class="flex gap-2">
      <button type="button" class="btn btn-primary flex-1" id="ot-save">Create team</button>
      <button type="button" class="btn btn-secondary" id="ot-close">Cancel</button>
    </div>
  </div>`;
  document.body.appendChild(typeof attachModalBackdropClose === 'function' ? attachModalBackdropClose(modal) : modal);
  modal.querySelector('#ot-close').onclick = () => modal.remove();
  modal.querySelector('#ot-save').onclick = async () => {
    const name = (document.getElementById('ot-name')?.value || '').trim();
    const orgId = document.getElementById('ot-org')?.value || '';
    if (!name) { toast('Team name is required', 'error'); return; }
    if (!orgId) { toast('Organization missing', 'error'); return; }
    try {
      const teamRes = await api('/teams', {
        method: 'POST',
        body: JSON.stringify({
          orgId,
          name,
          ageGroup: (document.getElementById('ot-age')?.value || '').trim() || 'U13',
          color: document.getElementById('ot-color')?.value || '#1fa33e',
          sport: document.getElementById('ot-sport')?.value || 'soccer',
          coachUsername: (document.getElementById('ot-coach-email')?.value || '').trim() || undefined,
          coachName: (document.getElementById('ot-coach-name')?.value || '').trim() || undefined
        })
      });
      modal.remove();
      toast(teamRes.message || 'Team added');
      reloadAdmin();
    } catch (err) { toastApiError(err); }
  };
}
window.openOrgCreateTeam = openOrgCreateTeam;

async function openOrgTeamPlayers(teamId) {
  closeOrgRowMenus();
  state._orgRosterTeamId = teamId;
  const team = (state._adminTeams || []).find(t => t.id === teamId) || {};
  const existing = document.getElementById('org-team-players');
  if (existing) existing.remove();
  const modal = document.createElement('div');
  modal.id = 'org-team-players';
  modal.className = 'fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4';
  modal.innerHTML = `<div class="card w-full max-w-lg p-5" onclick="event.stopPropagation()">
    <div class="org-section-head">
      <div><h2 class="font-display">Players</h2><p>${htmlEsc(team.name || 'Team')}</p></div>
      <button type="button" class="btn btn-primary" id="otp-add">+ Add player</button>
    </div>
    <div id="otp-list" class="org-row-stack"><p class="text-sm" style="color:var(--muted)">Loading…</p></div>
    <button type="button" class="btn btn-secondary mt-4" id="otp-close">Close</button>
  </div>`;
  document.body.appendChild(typeof attachModalBackdropClose === 'function' ? attachModalBackdropClose(modal) : modal);
  modal.querySelector('#otp-close').onclick = () => { state._orgRosterTeamId = null; modal.remove(); };
  modal.querySelector('#otp-add').onclick = () => openPlayerForm(null, teamId);
  try {
    const { players } = await api('/players?teamId=' + encodeURIComponent(teamId));
    const list = modal.querySelector('#otp-list');
    if (!list) return;
    list.innerHTML = (players || []).map(p => `
      <article class="org-row-card">
        <span class="org-row-ico">${htmlEsc(String(p.number != null ? p.number : (p.name || '?')).toString().slice(0, 2))}</span>
        <div class="org-row-main">
          <div class="org-row-title">${htmlEsc(p.name || 'Player')}</div>
          <div class="org-row-sub">${htmlEsc(p.position || 'No position')}</div>
        </div>
        <button type="button" class="btn btn-secondary text-xs" onclick="openPlayerForm('${p.id}','${teamId}')">Edit</button>
        <button type="button" class="btn btn-secondary text-xs" onclick='deletePlayer(${JSON.stringify(p.id)}, ${JSON.stringify(p.name || 'Player')})'>Remove</button>
      </article>`).join('') || '<p class="text-sm" style="color:var(--muted)">No players on this team.</p>';
  } catch (e) {
    const list = modal.querySelector('#otp-list');
    if (list) list.innerHTML = `<p class="text-sm text-red-500">${htmlEsc(e.message || 'Could not load players')}</p>`;
  }
}
window.openOrgTeamPlayers = openOrgTeamPlayers;

async function openOrgTeamCoaches(teamId) {
  closeOrgRowMenus();
  const team = (state._adminTeams || []).find(t => t.id === teamId) || {};
  const users = (state._coachPool || state._adminUsers || []).filter(u => userHasRole(u, 'coach'));
  const existing = document.getElementById('org-team-coaches');
  if (existing) existing.remove();
  const modal = document.createElement('div');
  modal.id = 'org-team-coaches';
  modal.className = 'fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4';
  modal.innerHTML = `<div class="card w-full max-w-lg p-5" onclick="event.stopPropagation()">
    <div class="org-section-head">
      <div><h2 class="font-display">Coaches</h2><p>${htmlEsc(team.name || 'Team')}</p></div>
    </div>
    <div class="org-row-stack">
      ${users.map(u => {
        const on = [u.teamId, ...(u.teamIds || []), ...(u.coachTeamIds || [])].includes(teamId);
        return `<label class="org-row-card" style="cursor:pointer">
          <input type="checkbox" class="otc-coach" value="${htmlEsc(u.id)}" ${on ? 'checked' : ''} />
          <span class="org-row-ico">${htmlEsc(userInitials(u))}</span>
          <span class="org-row-main">
            <span class="org-row-title">${htmlEsc(u.name || u.username || 'Coach')}</span>
            <span class="org-row-sub">${htmlEsc(u.email || u.username || '')}</span>
          </span>
        </label>`;
      }).join('') || '<p class="text-sm" style="color:var(--muted)">No coach logins yet. Add one from Manage users.</p>'}
    </div>
    <div class="flex gap-2 mt-4">
      <button type="button" class="btn btn-primary flex-1" id="otc-save">Save</button>
      <button type="button" class="btn btn-secondary" id="otc-close">Cancel</button>
    </div>
  </div>`;
  document.body.appendChild(typeof attachModalBackdropClose === 'function' ? attachModalBackdropClose(modal) : modal);
  modal.querySelector('#otc-close').onclick = () => modal.remove();
  modal.querySelector('#otc-save').onclick = async () => {
    const checked = new Set([...modal.querySelectorAll('.otc-coach:checked')].map(el => el.value));
    const jobs = [];
    users.forEach(u => {
      const current = [...new Set([u.teamId, ...(u.teamIds || []), ...(u.coachTeamIds || [])].filter(Boolean))];
      const has = current.includes(teamId);
      const want = checked.has(u.id);
      if (has === want) return;
      const next = want ? [...new Set([...current, teamId])] : current.filter(id => id !== teamId);
      if (!next.length) {
        jobs.push(Promise.reject(new Error((u.name || 'Coach') + ' needs at least one team')));
        return;
      }
      jobs.push(api('/coaches/assign-teams', { method: 'POST', body: JSON.stringify({ coachId: u.id, teamIds: next }) }));
    });
    if (!jobs.length) { modal.remove(); return; }
    try {
      await Promise.all(jobs);
      toast('Coaches updated');
      modal.remove();
      reloadAdmin();
    } catch (e) { toast(e.message || 'Could not update coaches', 'error'); }
  };
}
window.openOrgTeamCoaches = openOrgTeamCoaches;

async function openOrgTeamFinance(teamId) {
  closeOrgRowMenus();
  const team = (state._adminTeams || []).find(t => t.id === teamId) || {};
  const existing = document.getElementById('org-team-finance');
  if (existing) existing.remove();
  const modal = document.createElement('div');
  modal.id = 'org-team-finance';
  modal.className = 'fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4';
  modal.innerHTML = `<div class="card w-full max-w-3xl p-5" onclick="event.stopPropagation()">
    <div class="org-section-head">
      <div><h2 class="font-display">Team finance</h2><p>${htmlEsc(team.name || 'Team')} · paid and unpaid fees</p></div>
      <button type="button" class="btn btn-secondary" onclick="selectOrgDashAction('invoicing')">Open invoicing</button>
    </div>
    <div id="otf-body"><p class="text-sm" style="color:var(--muted)">Loading invoices…</p></div>
    <button type="button" class="btn btn-secondary mt-4" id="otf-close">Close</button>
  </div>`;
  document.body.appendChild(typeof attachModalBackdropClose === 'function' ? attachModalBackdropClose(modal) : modal);
  modal.querySelector('#otf-close').onclick = () => modal.remove();
  const body = modal.querySelector('#otf-body');
  try {
    if (typeof scopedOrgFeature === 'function' && !scopedOrgFeature('invoicing') && state.user && state.user.role !== 'admin') {
      body.innerHTML = '<p class="text-sm" style="color:var(--muted)">Invoicing is not on for this organization.</p>';
      return;
    }
    const oid = state.user && state.user.role === 'admin' ? adminOrgFilterId() : '';
    const res = await api('/invoices' + (oid ? '?orgId=' + encodeURIComponent(oid) : ''));
    const rows = (res.invoices || []).filter(inv => inv.teamId === teamId);
    const unpaid = rows.filter(inv => !['paid', 'void', 'refunded', 'canceled'].includes(String(inv.status || '').toLowerCase()));
    const paid = rows.filter(inv => String(inv.status || '').toLowerCase() === 'paid');
    const line = (inv) => `<article class="org-row-card">
      <div class="org-row-main">
        <div class="org-row-title">${htmlEsc(inv.playerName || inv.title || 'Invoice')}</div>
        <div class="org-row-sub">${htmlEsc(inv.title || '')}${inv.dueAt ? ' · due ' + htmlEsc(inv.dueAt) : ''}</div>
      </div>
      <div class="org-row-meta">$${Number(inv.amount || 0).toFixed(2)}</div>
      <span class="org-row-badge ${String(inv.status).toLowerCase() === 'paid' ? 'on' : 'off'}">${htmlEsc(inv.status || 'open')}</span>
    </article>`;
    body.innerHTML = `<div class="org-finance-split">
      <div><h3 class="font-display text-sm font-bold mb-2">Unpaid</h3><div class="org-row-stack">${unpaid.map(line).join('') || '<p class="text-sm" style="color:var(--muted)">No unpaid fees.</p>'}</div></div>
      <div><h3 class="font-display text-sm font-bold mb-2">Paid</h3><div class="org-row-stack">${paid.map(line).join('') || '<p class="text-sm" style="color:var(--muted)">No paid fees.</p>'}</div></div>
    </div>`;
  } catch (e) {
    body.innerHTML = `<p class="text-sm text-red-500">${htmlEsc(e.message || 'Could not load invoices')}</p>`;
  }
}
window.openOrgTeamFinance = openOrgTeamFinance;

function adminOrgSwitcherHtml(orgs) {
  if (document.getElementById('org-dash-panel') && orgDashUsesPicker() && state.currentView === 'admin') return '';
  if (!state.user || state.user.role !== 'admin') return '';
  const list = orgs || window._chromeOrgs || [];
  const oid = adminOrgFilterId();
  return `<div class="dash-hero mb-4">
    <div>
      <div class="text-[10px] uppercase tracking-widest font-semibold" style="color:var(--muted)">Organization scope</div>
      <select class="input mt-1" onchange="setAdminOrgFilter(this.value)">
        <option value="">All organizations</option>
        ${list.map(o => `<option value="${o.id}" ${oid === o.id ? 'selected' : ''}>${String(o.name || '').replace(/</g, '')}</option>`).join('')}
      </select>
    </div>
  </div>`;
}

function adminOrgBillingPanel(orgs) {
  if (!state.user || state.user.role !== 'admin' || !orgs || !orgs.length) return '';
  const seats = state._foundingSeats || { used: 0, cap: 10, remaining: 10 };
  return `<div class="card p-4 mb-4" style="border-radius:8px">
    <h2 class="font-display text-sm font-bold uppercase tracking-wide mb-1">Organization billing</h2>
    <p class="text-xs mb-3" style="color:var(--muted)">Founding remaining: ${formatFoundingSeats(seats).remaining} of ${formatFoundingSeats(seats).cap} (${formatFoundingSeats(seats).used} used). Checkboxes save immediately and sync Stripe for the next invoice.</p>
    <div class="space-y-4">
      ${orgs.map(o => {
        const st = o.billingStatus || o.subscriptionStatus || 'trial';
        const monthly = o.monthlyAmount != null ? o.monthlyAmount : o.monthly;
        const foundingLocked = !o.founding && (seats.remaining <= 0);
        return `<div class="p-3 rounded-lg border" style="border-color:var(--border);border-radius:8px">
          <div class="flex flex-wrap items-baseline justify-between gap-2 mb-2">
            <div class="font-semibold">${o.name}</div>
            <div class="font-display text-lg font-bold">${moneyUsd(monthly)}<span class="text-xs font-medium" style="color:var(--muted)"> / mo</span></div>
          </div>
          <p class="text-xs mb-2" style="color:var(--muted)">Status: <strong>${st}</strong>${o.freeMode ? ' · free mode' : ''}${o.enterprise ? ' · Enterprise' : ''}${o.trialEndsAt ? ' · trial ends ' + String(o.trialEndsAt).slice(0, 10) : ''}</p>
          ${adminOrgCapHtml(o)}
          <div class="flex flex-wrap gap-3 text-sm mb-3">
            <label class="inline-flex items-center gap-2"><input type="checkbox" ${o.founding ? 'checked' : ''} ${foundingLocked ? 'disabled' : ''} onchange="adminSaveOrgPlan('${o.id}',{founding:this.checked})" /> Founding $95</label>
            <label class="inline-flex items-center gap-2"><input type="checkbox" ${o.featureMessages ? 'checked' : ''} onchange="adminSaveOrgPlan('${o.id}',{featureMessages:this.checked})" /> Messages $30</label>
            <label class="inline-flex items-center gap-2"><input type="checkbox" ${o.featureNutrition ? 'checked' : ''} onchange="adminSaveOrgPlan('${o.id}',{featureNutrition:this.checked})" /> Nutrition $30</label>
            <label class="inline-flex items-center gap-2"><input type="checkbox" ${o.featureInvoicing ? 'checked' : ''} onchange="adminSaveOrgPlan('${o.id}',{featureInvoicing:this.checked})" /> Invoicing $100</label>
            <label class="inline-flex items-center gap-2"><input type="checkbox" ${o.featureEvents ? 'checked' : ''} onchange="adminSaveOrgPlan('${o.id}',{featureEvents:this.checked})" /> Events $100</label>
          </div>
          <div class="flex flex-wrap items-end gap-2">
            <div>
              <label class="label" for="trial-${o.id}">Trial ends</label>
              <input id="trial-${o.id}" class="input" type="date" value="${(o.trialEndsAt || '').slice(0, 10)}" />
            </div>
            <button type="button" class="btn btn-secondary" onclick="adminSaveTrial('${o.id}')">Save trial date</button>
            <button type="button" class="btn btn-secondary" onclick="adminSuspendOrg('${o.id}')">Suspend now</button>
            <button type="button" class="btn btn-secondary" onclick="adminLiftOrg('${o.id}')">Lift suspension</button>
            ${o.freeMode
              ? `<button type="button" class="btn btn-secondary" onclick="adminSetFree('${o.id}', false)">Disable free mode</button>`
              : `<button type="button" class="btn btn-secondary" onclick="adminSetFree('${o.id}', true)">Enable free mode</button>`}
          </div>
        </div>`;
      }).join('')}
    </div>
  </div>`;
}

async function adminSaveTrial(orgId) {
  const el = document.getElementById('trial-' + orgId);
  try {
    await api('/admin/orgs/' + orgId + '/billing', { method: 'PATCH', body: JSON.stringify({ trialEndsAt: (el && el.value) || null }) });
    toast('Trial end saved');
    if (state.currentView === 'admin') reloadAdmin(); else renderBilling();
  } catch (e) { toast(e.message, 'error'); }
}
async function adminSuspendOrg(orgId) {
  if (!confirm('Suspend this organization now? Club members will see a pause screen until billing is updated or you lift the suspension.')) return;
  try {
    await api('/admin/orgs/' + orgId + '/billing', { method: 'PATCH', body: JSON.stringify({ suspend: true }) });
    toast('Organization suspended');
    if (state.currentView === 'admin') reloadAdmin(); else renderBilling();
  } catch (e) { toast(e.message, 'error'); }
}
async function adminLiftOrg(orgId) {
  try {
    await api('/admin/orgs/' + orgId + '/billing', { method: 'PATCH', body: JSON.stringify({ liftSuspension: true }) });
    toast('Suspension lifted');
    if (state.currentView === 'admin') reloadAdmin(); else renderBilling();
  } catch (e) { toast(e.message, 'error'); }
}
async function adminSetFree(orgId, on) {
  try {
    await api('/admin/orgs/' + orgId + '/billing', { method: 'PATCH', body: JSON.stringify({ freeMode: !!on }) });
    toast(on ? 'Free mode on' : 'Free mode off');
    if (state.currentView === 'admin') reloadAdmin(); else renderBilling();
  } catch (e) { toast(e.message, 'error'); }
}
window.adminSaveTrial = adminSaveTrial;
window.adminSuspendOrg = adminSuspendOrg;
window.adminLiftOrg = adminLiftOrg;
window.adminSetFree = adminSetFree;

async function adminSaveOrgPlan(orgId, patch) {
  try {
    const res = await api('/admin/orgs/' + orgId + '/billing', { method: 'PATCH', body: JSON.stringify(patch) });
    const sync = res.stripeSync || {};
    const amt = res.monthlyAmount != null ? res.monthlyAmount : '';
    if (sync.reason === 'no_subscription' || sync.reason === 'missing_stripe_subscription' || sync.reason === 'missing_stripe_customer') {
      toast('Saved in Foundation XI ($' + amt + '/mo). Stripe has no subscription for this club on the current Stripe account — use Billing → Start / update subscription.');
    } else if (sync.skipped) {
      toast('Saved in Foundation XI ($' + amt + '/mo). Stripe was not updated (' + (sync.reason || 'skipped') + ').');
    } else if (sync.error) {
      toast('Saved in Foundation XI ($' + amt + '/mo). Stripe was not updated: ' + sync.error, 'error', 8000);
    } else if (sync.synced) {
      toast('Saved · Stripe updated · $' + amt + '/mo on the next invoice');
    } else {
      toast('Saved · $' + amt + '/mo next invoice');
    }
    if (state.currentView === 'admin') reloadAdmin(); else renderBilling();
  } catch (e) {
    toast(e.message, 'error', 8000);
    renderBilling();
  }
}
window.adminSaveOrgPlan = adminSaveOrgPlan;

function adminOrgCapHtml(o) {
  const p = o.clubPlan || {};
  const capT = o.capTeamsOverride == null || o.capTeamsOverride === '' ? '' : o.capTeamsOverride;
  const capP = o.capPlayersOverride == null || o.capPlayersOverride === '' ? '' : o.capPlayersOverride;
  const multi = p.multiSite
    ? `<p class="text-xs font-semibold mb-2" style="color:#f97316">Possible multi-site — review for Enterprise.</p>`
    : '';
  return `<div class="text-xs mb-3" style="color:var(--muted)">
    <p class="mb-2">Usage: <strong>${p.teams != null ? p.teams : '—'}</strong> / ${p.capTeams != null ? p.capTeams : 25} teams · <strong>${p.players != null ? p.players : '—'}</strong> / ${p.capPlayers != null ? p.capPlayers : 400} players · ${p.blocks || 0} scale block(s)</p>
    ${multi}
    <div class="grid sm:grid-cols-2 gap-2 mb-2">
      <div><label class="label">Cap teams override</label><input id="cap-t-${o.id}" class="input" type="number" min="0" placeholder="25" value="${capT}" /></div>
      <div><label class="label">Cap players override</label><input id="cap-p-${o.id}" class="input" type="number" min="0" placeholder="400" value="${capP}" /></div>
      <div><label class="label">Scale blocks ($150 each)</label><input id="cap-b-${o.id}" class="input" type="number" min="0" value="${o.scaleBlocks || 0}" /></div>
      <div><label class="label">Enterprise monthly (optional)</label><input id="cap-m-${o.id}" class="input" type="number" min="0" placeholder="Custom $ / mo" value="${o.customMonthlyFlat == null ? '' : o.customMonthlyFlat}" /></div>
    </div>
    <label class="inline-flex items-center gap-2 text-sm mb-2"><input type="checkbox" ${o.enterprise ? 'checked' : ''} onchange="adminSaveOrgPlan('${o.id}',{enterprise:this.checked})" /> Enterprise (no self-checkout)</label>
    <div class="mb-2"><label class="label">Enterprise notes</label><textarea id="cap-notes-${o.id}" class="input" rows="2">${String(o.enterpriseNotes || '').replace(/</g, '')}</textarea></div>
    <button type="button" class="btn btn-secondary text-xs" onclick="adminSaveOrgCaps('${o.id}')">Save caps / scale / notes</button>
  </div>`;
}

async function adminSaveOrgCaps(orgId) {
  const t = document.getElementById('cap-t-' + orgId);
  const p = document.getElementById('cap-p-' + orgId);
  const b = document.getElementById('cap-b-' + orgId);
  const n = document.getElementById('cap-notes-' + orgId);
  const m = document.getElementById('cap-m-' + orgId);
  await adminSaveOrgPlan(orgId, {
    capTeamsOverride: t && t.value === '' ? null : (t ? Number(t.value) : undefined),
    capPlayersOverride: p && p.value === '' ? null : (p ? Number(p.value) : undefined),
    scaleBlocks: b ? (Number(b.value) || 0) : undefined,
    enterpriseNotes: n ? n.value : undefined,
    customMonthlyFlat: m && m.value === '' ? null : (m ? Number(m.value) : undefined)
  });
}
window.adminSaveOrgCaps = adminSaveOrgCaps;

function goHomeDashboard() {
  const u = state.user;
  if (!u) return navigate('home');
  try {
    if (u.role === 'coach') return navigate('myteam');
    if (roleIsPlayerLike(u.role)) {
      const kid = kidForTeam(u, getScopedTeamId());
      const id = (kid && kid.id) || state._activePlayerId || u.playerId;
      if (id) return navigate('player', { id });
      return navigate('parent');
    }
    if (u.role === 'admin' || u.role === 'org_admin') return navigate('admin', { tab: 'dashboard' });
    return navigate('home');
  } catch (e) {
    console.error('goHomeDashboard', e);
    return navigate('parent');
  }
}

function toggleMobileNav() {
  document.getElementById('mobile-nav').classList.toggle('hidden');
}

function normalizeAdminTab(tab) {
  if (tab === 'users' || tab === 'analytics' || tab === 'dashboard') return tab;
  return 'dashboard';
}

function reloadAdmin() {
  const tab = normalizeAdminTab(state._adminTab);
  const params = { tab };
  if (tab === 'dashboard' && state._orgDashAction) params.action = state._orgDashAction;
  navigate('admin', params);
}

function adminUserSearchFields(u) {
  return [u.name, u.username, u.email, u.playerName].map(x => String(x || '').trim().toLowerCase());
}

function adminUserMatchesQuery(u, q) {
  const needle = String(q || '').trim().toLowerCase();
  if (!needle) return true;
  return adminUserSearchFields(u).some(h => h.startsWith(needle));
}

function adminUserRowHtml(u) {
  const emailAttr = String(u.email || u.username || '').replace(/'/g, '');
  const userAttr = String(u.username || '').replace(/'/g, '');
  const roles = (u.roles && u.roles.length ? u.roles : [u.role]).map(roleLabel).join(', ');
  const menuId = 'org-user-menu-' + safeDomId(u.id);
  const active = String(u.status || 'active').toLowerCase() !== 'inactive';
  const sub = [u.email || u.username || '', u.teamName || '', u.playerName ? 'Player: ' + u.playerName : ''].filter(Boolean).join(' · ');
  return `<article class="org-row-card admin-user-row">
    <span class="org-row-ico">${htmlEsc(userInitials(u))}</span>
    <div class="org-row-main">
      <div class="org-row-title">${htmlEsc(u.name || u.username || 'User')}</div>
      <div class="org-row-sub">${htmlEsc(sub)}</div>
    </div>
    <span class="org-row-badge ${active ? 'on' : 'off'}">${htmlEsc(roles)}</span>
    <button type="button" class="org-row-more" aria-label="User actions" onclick="toggleOrgRowMenu(event, '${menuId}')">${ORG_ROW_DOTS}</button>
    <div id="${menuId}" class="org-row-menu hidden">
      <button type="button" onclick="openUserEditModal('${u.id}')">Edit user</button>
      <button type="button" onclick="sendPasswordResetEmail('${u.id}')">Send password reset</button>
      <button type="button" onclick="resendInvite('${u.id}','${emailAttr}')">Resend invite</button>
      ${u.role !== 'admin' ? `<button type="button" onclick="deleteUser('${u.id}','${userAttr}')">Remove user</button>` : ''}
    </div>
  </article>`;
}

function filterAdminUsersList() {
  const input = document.getElementById('admin-user-search');
  const q = input ? input.value : (state._adminUserQuery || '');
  state._adminUserQuery = q;
  const box = document.getElementById('admin-users-list');
  if (!box) return;
  const all = state._adminUsers || [];
  const list = all.filter(u => adminUserMatchesQuery(u, q));
  if (!all.length) box.innerHTML = '<p class="text-slate-500 p-2">No users</p>';
  else box.innerHTML = list.map(adminUserRowHtml).join('') || '<p class="text-slate-500 text-sm p-2">No matching users</p>';
  const count = document.getElementById('admin-users-count');
  if (count) count.textContent = list.length + ' of ' + all.length;
}

function goBrandHome() {
  goHomeDashboard();
}

async function renderOrgFeatures() {
  const content = document.getElementById('content');
  if (!state.user || (state.user.role !== 'org_admin' && state.user.role !== 'admin')) {
    content.innerHTML = `<div class="card p-8 text-center">Club admin only.</div>`;
    return;
  }
  try { await checkAuth(); } catch (_) {}
  if (!state.user || (state.user.role !== 'org_admin' && state.user.role !== 'admin')) {
    content.innerHTML = `<div class="card p-8 text-center">Club admin only.</div>`;
    return;
  }
  const o = state.org || {};
  const rows = [
    { on: true, name: 'Core Club', price: '$395/mo (8 teams)' },
    { on: !!(o.founding || (state.billing && state.billing.founding)), name: 'Founding', price: '$95/mo' },
    { on: orgHasFeature('messages'), name: 'Messages (email + iOS / Android)', price: '+$30' },
    { on: orgHasFeature('nutrition'), name: 'Nutrition', price: '+$30' },
    { on: orgHasFeature('invoicing'), name: 'Invoicing', price: '+$100' },
    { on: orgHasFeature('events'), name: 'Events', price: '+$100' }
  ];
  content.innerHTML = `
    <h1 class="font-display text-2xl font-bold mb-1">Features</h1>
    <p class="text-sm mb-4" style="color:var(--muted)">What’s on for this club. Plan checkboxes stay on Billing (system admin).</p>
    <div class="card p-4">
      ${rows.map(r => `<div class="flex justify-between py-2 border-b text-sm" style="border-color:var(--border)"><span>${r.name}</span><span>${r.on ? 'On' : 'Off'} · ${r.price}</span></div>`).join('')}
    </div>
    <button type="button" class="btn btn-secondary mt-3" onclick="navigate('billing')">Open Billing</button>`;
}

async function renderMessages() {
  if (typeof window.renderClubMessages === 'function') return window.renderClubMessages();
  const content = document.getElementById('content');
  content.innerHTML = `<div class="card p-6 max-w-lg">
    <h1 class="font-display text-2xl font-bold mb-2">Messages</h1>
    <p class="text-sm" style="color:var(--muted)">Messages UI did not load. Hard-refresh and try again.</p>
  </div>`;
}

function navigate(view, params = {}) {
  try {
    if (typeof stopMatchVideoPoll === 'function') stopMatchVideoPoll();
    if (!state.user && view !== 'home' && view !== 'share' && view !== 'reset' && view !== 'forgot' && view !== 'guide' && view !== 'event' && view !== 'eventmanage' && view !== 'sponsorapply' && view !== 'coupons') {
      view = 'home';
    }
    if (state.user && state.user.mustChangePassword) {
      renderMustChangePassword();
      return;
    }
    if (coachNeedsEmailVerify()) {
      renderVerifyEmail();
      return;
    }
    if (state.user && clubIsPaused() && view !== 'guide' && view !== 'home' && view !== 'event' && view !== 'eventmanage') {
      renderNav();
      refreshChromeTeams();
      renderPausedClub();
      return;
    }
    const addOnViews = { invoicing: 'invoicing', nutrition: 'nutrition', events: 'events', messages: 'messages' };
    if (state.user && addOnViews[view] && !orgHasFeature(addOnViews[view])) {
      toast('This club does not have that add-on', 'error');
      goHomeDashboard();
      return;
    }
    if (view === 'finance') {
      const r = state.user && state.user.role;
      if (r !== 'coach' && r !== 'team_manager') {
        toast('Finance is only for Coach and Team Manager', 'error');
        goHomeDashboard();
        return;
      }
    }
    if (view === 'guide') {
      try { history.replaceState({}, '', '/guide'); } catch (_) {}
    } else if (location.pathname === '/guide' || String(location.pathname || '').indexOf('/guide/') === 0) {
      try { history.replaceState({}, '', '/'); } catch (_) {}
    }
    if (view === 'event' && params.slug) {
      try {
        const keep = location.search || '';
        history.replaceState({}, '', '/events/' + params.slug + keep);
      } catch (_) {}
    }
    if (view === 'eventmanage') {
      try { history.replaceState({}, '', '/events/manage?token=' + encodeURIComponent(params.token || '')); } catch (_) {}
    }
    state.currentView = view;
    state.navParams = params;
    try {
      if (state.user && view !== 'home' && view !== 'reset' && view !== 'forgot') {
        sessionStorage.setItem('ss_app_view', JSON.stringify({ view, params: params || {} }));
      }
    } catch (_) {}
    if (view !== 'event') {
      try { document.body.classList.remove('event-embed'); } catch (_) {}
    }
    if (typeof window.unmountProspectFaq === 'function' && (view !== 'home' || state.user)) {
      try { window.unmountProspectFaq(); } catch (_) {}
    }
    if (view === 'admin') {
      state._adminTab = normalizeAdminTab(params.tab);
      if (Object.prototype.hasOwnProperty.call(params, 'action')) state._orgDashAction = params.action || '';
      else if (state._adminTab === 'dashboard') state._orgDashAction = '';
      state._clubTeamId = null;
    }
    try { destroyCharts(); } catch (_) {}
    if (typeof window.nutCancelScan === 'function') {
      try { window.nutCancelScan(); } catch (_) {}
    }
    if (view !== 'gameday' && typeof window.gamedayLeave === 'function') {
      try { window.gamedayLeave(); } catch (_) {}
    }
    if (view !== 'livecall' && view !== 'matchday' && view !== 'gamestats' && typeof liveCallStopLatch === 'function') {
      try { liveCallStopLatch(); } catch (_) {}
    }
  renderNav();
  refreshChromeTeams();
    const mobileNav = document.getElementById('mobile-nav');
    if (mobileNav) mobileNav.classList.add('hidden');
    const content = document.getElementById('content');
    if (!content) {
      console.error('No #content element');
      return;
    }
    content.classList.remove('fade-in');
    void content.offsetWidth;
    content.classList.add('fade-in');

    if (state.token) {
      api('/analytics', { method: 'POST', body: JSON.stringify({ type: 'page', path: view + (params.tab ? '/' + params.tab : '') + (params.id ? '/' + params.id : '') }) }).catch(() => {});
    }

    const routes = {
      home: typeof renderHome === 'function' ? renderHome : null,
      teams: typeof renderTeams === 'function' ? renderTeams : null,
      team: typeof renderTeamDetail === 'function' ? () => renderTeamDetail(params.id) : null,
      player: typeof renderPlayerDetail === 'function' ? () => renderPlayerDetail(params.id) : null,
      compare: typeof renderCompare === 'function' ? renderCompare : null,
      rate: typeof renderRate === 'function' ? renderRate : null,
      myteam: typeof renderMyTeam === 'function' ? renderMyTeam : null,
      parent: typeof renderParent === 'function' ? renderParent : null,
      teamhub: typeof renderTeamHub === 'function' ? renderTeamHub : null,
      roster: typeof renderRoster === 'function' ? renderRoster : null,
      admin: typeof renderAdmin === 'function' ? () => renderAdmin(params) : null,
      changelog: typeof renderChangelog === 'function' ? renderChangelog : null,
      sponsors: () => (typeof window.renderSponsorship === 'function' ? window.renderSponsorship() : null),
      sponsorbuild: () => (typeof window.renderSponsorBuilder === 'function' ? window.renderSponsorBuilder() : null),
      sponsorapply: () => (typeof window.renderSponsorApply === 'function' ? window.renderSponsorApply() : null),
      coupons: () => (typeof window.renderCoupons === 'function' ? window.renderCoupons() : null),
      growth: () => (typeof window.renderGrowth === 'function' ? window.renderGrowth() : null),
      feedback: typeof renderFeedback === 'function' ? renderFeedback : null,
      adminpass: typeof renderAdminPassword === 'function' ? renderAdminPassword : null,
      billing: typeof renderBilling === 'function' ? renderBilling : null,
      ratings: typeof renderRatingReview === 'function' ? renderRatingReview : null,
      schedule: typeof renderSchedule === 'function' ? renderSchedule : null,
      gamestats: typeof renderMatchDay === 'function' ? renderMatchDay : null,
      livecall: typeof renderLiveCall === 'function' ? renderLiveCall : null,
      matchday: typeof renderMatchDay === 'function' ? renderMatchDay : null,
      lineup: typeof renderLineup === 'function' ? renderLineup : null,
      development: typeof renderDevelopment === 'function' ? () => renderDevelopment(params.id) : null,
      devreview: () => (typeof window.renderDevReview === 'function' ? window.renderDevReview() : null),
      nutrition: () => (typeof window.renderNutrition === 'function' ? window.renderNutrition(params.id) : null),
      gameday: () => (typeof window.renderGameDay === 'function' ? window.renderGameDay() : null),
      invoicing: typeof renderInvoicing === 'function' ? renderInvoicing : null,
      finance: () => (typeof window.renderFinance === 'function' ? window.renderFinance(params) : null),
      events: () => (typeof window.renderOrgEvents === 'function' ? window.renderOrgEvents() : null),
      event: () => (typeof window.renderPublicEvent === 'function' ? window.renderPublicEvent(params.slug) : null),
      eventmanage: () => (typeof window.renderEventManage === 'function' ? window.renderEventManage(params.token) : null),
      features: typeof renderOrgFeatures === 'function' ? renderOrgFeatures : null,
      messages: typeof renderMessages === 'function' ? renderMessages : null,
      share: typeof renderShareCard === 'function' ? () => renderShareCard(params.token) : null,
      reset: typeof renderResetPage === 'function' ? () => renderResetPage(params.token) : null,
      forgot: typeof renderForgotPage === 'function' ? renderForgotPage : null,
      guide: typeof renderGuide === 'function' ? renderGuide : null
    };
    const fn = routes[view] || routes.home || (() => {
      const c = document.getElementById('content');
      if (c) c.innerHTML = '<div class="card p-8" style="background:#fff;color:#0f172a">Page not available.</div>';
    });
    Promise.resolve()
      .then(() => fn())
      .then(() => { if (typeof window.paintSponsorChrome === 'function') return window.paintSponsorChrome(); })
      .catch((err) => {
        console.error('View error', view, err);
        content.innerHTML = `<div class="card p-8 text-center" style="background:#fff;color:#0f172a">
          <p class="text-red-600 font-semibold mb-2">Could not load this page</p>
          <p class="text-sm text-slate-600 mb-4">${(err && err.message) ? err.message : err}</p>
          <button type="button" class="btn btn-primary" onclick="goHomeDashboard()">Dashboard</button>
          <button type="button" class="btn btn-secondary ml-2" onclick="navigate('home')">Sign in</button>
        </div>`;
      });
  } catch (err) {
    console.error('navigate failed', err);
    const content = document.getElementById('content');
    if (content) {
      content.innerHTML = `<div class="card p-8 text-center" style="background:#fff;color:#0f172a">
        <p class="text-red-600 mb-2">Navigation error</p>
        <p class="text-sm">${err.message || err}</p>
        <button type="button" class="btn btn-primary mt-3" onclick="location.reload()">Reload</button>
      </div>`;
    }
  }
}

const SCHEDULE_NAME_STOP = new Set([
  'the', 'fc', 'sc', 'united', 'soccer', 'club', 'youth', 'boys', 'girls', 'team', 'and',
  'ecnl', 'rl', 'ecrl', 'npl', 'ga', 'dpl', 'mls', 'next', 'academy',
  'ntx', 'stx', 'north', 'south', 'east', 'west', 'texas', 'dallas', 'region',
  'conference', 'classic', 'premier', 'league', 'division', 'flight',
  'fall', 'spring', 'winter', 'summer', 'season', 'playoffs',
  'previous', 'avanti', 'formerly'
]);

function scheduleNameNorm(s) {
  return String(s || '')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/internova/ig, 'inter nova')
    .toLowerCase()
    .replace(/^\d{3,6}\s+/, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function scheduleNameTokens(s) {
  return scheduleNameNorm(s).split(' ').filter((t) =>
    t.length > 1 && !SCHEDULE_NAME_STOP.has(t) && !/^u\d{1,2}[a-z]?$/.test(t)
  );
}

function scheduleNameMatchScore(candidate, hint) {
  const a = scheduleNameNorm(candidate);
  const b = scheduleNameNorm(hint);
  if (!a || !b) return 0;
  if (a === b) return 120;
  const at = scheduleNameTokens(candidate);
  const bt = scheduleNameTokens(hint);
  if (b.length >= 4 && a.includes(b) && bt.length) return 90;
  if (a.length >= 4 && b.includes(a) && at.length) return 85;
  if (!at.length || !bt.length) return 0;
  const hits = bt.filter((t) => at.some((u) => t === u || (t.length >= 3 && u.length >= 3 && (t.includes(u) || u.includes(t)))));
  if (!hits.length) return 0;
  return Math.round((80 * hits.length) / bt.length) + hits.length * 8;
}

function bestScheduleNameScore(candidate, hints) {
  let best = 0;
  (hints || []).forEach((h) => {
    const n = scheduleNameMatchScore(candidate, h);
    if (n > best) best = n;
  });
  return best;
}

function nameLooksLike(teamName, hint) {
  return scheduleNameMatchScore(teamName, hint) >= 40;
}

function teamAgeGenderHints(team) {
  const name = String((team && team.name) || '');
  const ag = String((team && team.ageGroup) || '');
  const gender = /girl/i.test(name + ' ' + ag) ? 'G' : /boy/i.test(name + ' ' + ag) ? 'B' : '';
  const u = (ag.match(/u\s*(\d{1,2})/i) || name.match(/u\s*(\d{1,2})/i) || []);
  const n = u[1];
  if (!n) return [];
  const out = ['U' + n];
  if (gender) {
    out.push(n + gender);
    out.push('U' + n + gender);
    out.push('U' + n + ' ' + (gender === 'G' ? 'Girls' : 'Boys'));
  }
  return out;
}

function teamScheduleHints(team, extra) {
  const raw = [
    team && team.name,
    team && team.shortName,
    team && team.orgName,
    ...(Array.isArray(extra) ? extra : [])
  ].filter(Boolean);
  let hints = raw.concat(teamAgeGenderHints(team));
  if (raw.some((h) => /inter\s*nova|internova/i.test(String(h)))) {
    hints = hints.concat(['Inter Nova', 'InterNova', 'Inter Nova FC']);
  }
  return hints;
}

function splitLabelVs(label) {
  const parts = String(label || '').split(/\s+vs\.?\s+/i).map(p => p.trim()).filter(Boolean);
  return parts.length === 2 ? { home: parts[0], away: parts[1] } : null;
}

/** Home / away names from stored game fields only — never invent clubs. */
function formatMatchupTeams(g, squadName, side) {
  const homeStored = String(g.homeTeam || '').trim();
  const awayStored = String(g.awayTeam || '').trim();
  if (homeStored && awayStored) return { home: homeStored, away: awayStored };
  const fromLabel = splitLabelVs(g.label);
  if (fromLabel) return fromLabel;
  const opp = String(g.opponent || '').trim();
  const ours = String(squadName || '').trim();
  if (opp && ours) {
    if (side === 'Home') return { home: ours, away: opp };
    if (side === 'Away') return { home: opp, away: ours };
    return { home: ours, away: opp };
  }
  if (homeStored || awayStored) return { home: homeStored || '—', away: awayStored || '—' };
  if (opp) return { home: ours || '—', away: opp };
  const label = String(g.label || '').trim();
  if (label) return { home: label, away: '' };
  return { home: '—', away: '—' };
}

function parseIcsSummaryLineClient(summary) {
  const raw = String(summary || '').replace(/\s+/g, ' ').trim();
  let matchNumber = '';
  let rest = raw;
  const num = raw.match(/^(\d{3,6})\s+(.*)$/);
  if (num) { matchNumber = num[1]; rest = num[2]; }
  let home = rest;
  let away = '';
  const vs = rest.split(/\s+vs\.?\s+/i);
  if (vs.length >= 2) {
    home = vs[0].trim();
    away = vs.slice(1).join(' vs ').trim();
  }
  let league = '';
  const dash = away.lastIndexOf(' - ');
  if (dash >= 0) {
    league = away.slice(dash + 3).trim();
    away = away.slice(0, dash).trim();
  }
  home = home.replace(/^\d{3,6}\s+/, '').trim();
  away = away.replace(/^\d{3,6}\s+/, '').trim();
  return { matchNumber, home, away, league, summary: raw };
}

function displayScheduleTeams(g) {
  const parts = parseIcsSummaryLineClient(
    g.summary || g.label || ([g.homeTeam, g.awayTeam].filter(Boolean).join(' vs. ') + (g.division ? ' - ' + g.division : ''))
  );
  return {
    matchNumber: parts.matchNumber || String(g.matchNumber || '').replace(/\D/g, '') || '',
    home: parts.home || String(g.homeTeam || '').replace(/^\d{3,6}\s+/, '').trim(),
    away: parts.away || String(g.awayTeam || '').replace(/^\d{3,6}\s+/, '').trim()
  };
}

function formatGameRow(g, ourNameHints = []) {
  const teams = displayScheduleTeams(g);
  const rawWhen = g.dateTime || g.datetime || g.date || g.gameDate || '';
  const kickoff = parseScheduleInstant(rawWhen);
  const started = kickoff != null && (
    scheduleRawHasClock(rawWhen) ? Date.now() >= kickoff : startOfLocalDay() > startOfLocalDay(kickoff)
  );
  const locked = scheduleResultLocked(g);
  let hasScore = g.scoreHome != null && g.scoreAway != null && !Number.isNaN(Number(g.scoreHome)) && !Number.isNaN(Number(g.scoreAway));
  if (hasScore && !started && Number(g.scoreHome) === 0 && Number(g.scoreAway) === 0) hasScore = false;
  const hints = ourNameHints.map(h => (h || '').trim()).filter(Boolean);
  let storedSide = String(g.side || '').toUpperCase();
  if (storedSide === 'HOME') storedSide = 'H';
  if (storedSide === 'AWAY') storedSide = 'A';
  const homeHit = bestScheduleNameScore(teams.home, hints);
  const awayHit = bestScheduleNameScore(teams.away, hints);
  const inferredHome = homeHit >= 40 && homeHit > awayHit + 8;
  const inferredAway = awayHit >= 40 && awayHit > homeHit + 8;
  let isHome = false;
  let isAway = false;
  if (g.sideLocked && (storedSide === 'H' || storedSide === 'A')) {
    isHome = storedSide === 'H';
    isAway = storedSide === 'A';
  } else if (inferredHome || inferredAway) {
    isHome = inferredHome;
    isAway = inferredAway;
  } else if (storedSide === 'H' || storedSide === 'A') {
    isHome = storedSide === 'H';
    isAway = storedSide === 'A';
  }
  let side = '';
  if (isHome && !isAway) side = 'Home';
  else if (isAway && !isHome) side = 'Away';
  const opponent = side === 'Home' ? (teams.away || '—') : side === 'Away' ? (teams.home || '—') : `${teams.home || '?'} vs ${teams.away || '?'}`;
  let us = null;
  let them = null;
  if (hasScore && side === 'Home') { us = Number(g.scoreHome); them = Number(g.scoreAway); }
  else if (hasScore && side === 'Away') { us = Number(g.scoreAway); them = Number(g.scoreHome); }
  else if (g.usScore != null && g.themScore != null && !Number.isNaN(Number(g.usScore)) && !Number.isNaN(Number(g.themScore))) {
    hasScore = true;
    us = Number(g.usScore);
    them = Number(g.themScore);
  }
  const result = hasScore && us != null ? `${us}–${them}` : (hasScore ? `${g.scoreHome}–${g.scoreAway}` : '—');
  let outcome = '';
  if (scheduleGameIsCancelled(g)) outcome = 'Cancelled';
  else if (hasScore && us != null && them != null && locked) {
    if (us === them && viewingSport() !== 'soccer') outcome = 'Final';
    else outcome = us > them ? 'Win' : us < them ? 'Loss' : 'Draw';
  }
  else if (hasScore && started && !locked) outcome = 'In play';
  else outcome = 'Upcoming';
  return {
    result,
    side,
    opponent,
    outcome,
    hasScore,
    home: teams.home,
    away: teams.away,
    matchNumber: teams.matchNumber,
    us,
    them
  };
}

function winStreakCount(form) {
  const arr = Array.isArray(form) ? form : [];
  let n = 0;
  for (let i = arr.length - 1; i >= 0; i--) {
    if (arr[i] !== 'W') break;
    n++;
  }
  return n;
}

function scheduleSeasonStripHtml(rec, games, roster, prev) {
  if (!rec || !rec.played) {
    return (games && games.length)
      ? `<p class="text-sm mb-4" style="color:var(--muted)">No final scores yet — record updates when results post.</p>`
      : '';
  }
  const sport = viewingSport();
  const tile = (lab, val, hint, valStyle) => `<div class="sched-stat-tile"><div class="lab">${lab}</div><div class="val"${valStyle ? ` style="color:${valStyle}"` : ''}>${val}</div>${hint ? `<div class="hint">${hint}</div>` : ''}</div>`;
  const sum = (k) => (roster || []).reduce((s, p) => s + (Number(p.matchStats && p.matchStats[k]) || 0), 0);
  const streak = winStreakCount(rec.form);
  let tiles = '';
  if (sport === 'basketball' && typeof FXISports !== 'undefined') {
    const noun = FXISports.scoreNoun(sport);
    const fg = FXISports.pct(sum('fgMade'), sum('fgAtt'));
    const tp = FXISports.pct(sum('threeMade'), sum('threeAtt'));
    tiles = [
      tile('Record', rec.record || '0-0', 'W-L'),
      tile('Played', rec.played),
      tile(noun.for, rec.goalsFor || 0, '', '#86efac'),
      tile(noun.against, rec.goalsAgainst || 0, '', '#f87171'),
      fg != null ? tile('FG%', fg + '%') : '',
      tp != null ? tile('3P%', tp + '%') : '',
      tile('Rebounds', sum('rebounds')),
      tile('Assists', sum('assists')),
      tile('Current streak', streak)
    ].join('');
  } else if (sport === 'volleyball') {
    tiles = [
      tile('Record', rec.record || '0-0', 'W-L'),
      tile('Played', rec.played),
      tile('Sets won', rec.goalsFor || 0, '', '#86efac'),
      tile('Kills', sum('kills')),
      tile('Blocks', sum('blocks')),
      tile('Digs', sum('digs')),
      tile('Aces', sum('aces')),
      tile('Current streak', streak)
    ].join('');
  } else {
    const teamCs = (rec.results || []).filter((r) => Number(r.scoreAgainst) === 0).length;
    tiles = [
      tile('Record', rec.record || '0-0-0', 'W-D-L'),
      tile('Played', rec.played),
      tile('GF', rec.goalsFor || 0, '', '#86efac'),
      tile('GA', rec.goalsAgainst || 0, '', '#f87171'),
      tile('GD', (rec.goalDiff > 0 ? '+' : '') + (rec.goalDiff || 0)),
      tile('Pts', rec.points || 0, '', '#86efac'),
      tile('Clean sheets', teamCs),
      tile('Current streak', streak),
      tile('Shots', sum('shots')),
      tile('Yellow cards', sum('yellows')),
      tile('Red cards', sum('reds')),
      tile('Offsides', sum('offsides'))
    ].join('');
  }
  const formHtml = (rec.form || []).map((l) => formPinHtml(l)).join('');
  const prevHtml = prev && (prev.played || prev.record)
    ? `<p class="text-xs mt-2" style="color:var(--muted)">Previous season ${prev.record || '—'}${prev.goalsFor != null ? ' · For ' + (prev.goalsFor || 0) + ' · Against ' + (prev.goalsAgainst || 0) : ''}</p>`
    : '';
  return `<div class="season-strip mb-4">
    <div class="sched-stat-row">${tiles}</div>
    ${formHtml ? `<div class="sched-form-row mt-3"><span class="text-xs font-semibold uppercase" style="color:var(--muted)">Form</span>${formHtml}</div>` : ''}
    ${prevHtml}
  </div>`;
}

function formPinHtml(letter) {
  const l = String(letter || '').toUpperCase();
  const kind = l === 'W' ? 'w' : l === 'L' ? 'l' : 'd';
  return `<span class="form-pin form-pin-${kind}">${l}</span>`;
}

function liveScheduleRecord(games, hints, sport) {
  const sp = (typeof FXISports !== 'undefined') ? FXISports.normalizeSport(sport || viewingSport()) : 'soccer';
  let wins = 0;
  let draws = 0;
  let losses = 0;
  let gf = 0;
  let ga = 0;
  const form = [];
  (games || []).forEach((g) => {
    const r = formatGameRow(g, hints || []);
    if (r.outcome !== 'Win' && r.outcome !== 'Loss' && r.outcome !== 'Draw') return;
    if (r.outcome === 'Draw' && sp !== 'soccer') return;
    gf += Number(r.us) || 0;
    ga += Number(r.them) || 0;
    if (r.outcome === 'Win') { wins += 1; form.push('W'); }
    else if (r.outcome === 'Loss') { losses += 1; form.push('L'); }
    else { draws += 1; form.push('D'); }
  });
  const played = wins + draws + losses;
  return {
    played,
    wins,
    draws,
    losses,
    goalsFor: gf,
    goalsAgainst: ga,
    goalDiff: gf - ga,
    points: wins * 3 + draws,
    record: sp === 'soccer' ? (wins + '-' + draws + '-' + losses) : (wins + '-' + losses),
    form,
    sport: sp
  };
}

function scheduleGameWhen(g) {
  const raw = g && (g.dateTime || g.datetime || g.date || g.gameDate);
  if (!raw) return '';
  return formatDateTime(raw) || String(raw);
}

function scheduleGameLocation(g) {
  if (!g || typeof g !== 'object') return '';
  return String(g.location || g.venue || g.field || g.park || g.address || '').trim();
}

function uniqueScheduleLocations(games) {
  const seen = new Set();
  const out = [];
  (games || []).forEach((g) => {
    const loc = scheduleGameLocation(g);
    if (!loc) return;
    const key = loc.toLowerCase().replace(/\s+/g, ' ');
    if (seen.has(key)) return;
    seen.add(key);
    out.push(loc);
  });
  return out.slice(0, 16);
}

function escapeAttr(s) {
  return String(s || '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
}

function coachFieldMapsCardHtml(teamId, games) {
  const locs = uniqueScheduleLocations(games);
  const options = locs.map((l) => `<option value="${escapeAttr(l)}"></option>`).join('');
  const rows = locs.map((l) => `
    <div class="flex flex-wrap gap-2 items-center py-2 border-b" style="border-color:var(--border)" data-map-loc="${escapeAttr(l)}">
      <div class="min-w-0 flex-1">
        <p class="font-medium text-sm">${escapeAttr(l)}</p>
        <p class="text-xs" style="color:var(--muted)" data-map-status>Checking for an existing map…</p>
      </div>
      <label class="btn btn-secondary text-xs cursor-pointer shrink-0">
        Add photo
        <input type="file" accept="image/jpeg,image/png,image/webp" class="hidden" data-location="${escapeAttr(l)}" onchange="uploadCoachFieldMap(this.dataset.location, this)" />
      </label>
    </div>`).join('');
  return `<div class="card p-4 mb-6" id="coach-field-maps">
    <h2 class="font-display text-sm font-bold uppercase tracking-wide mb-1">Field maps</h2>
    <p class="text-xs mb-3" style="color:var(--muted)">Upload a photo of the complex or field layout so families can find the pitch. JPEG, PNG, or WEBP.</p>
    <div class="grid sm:grid-cols-2 gap-2 mb-3">
      <input id="coach-map-location" class="input" list="coach-map-locs" placeholder="Venue or address" />
      <datalist id="coach-map-locs">${options}</datalist>
      <label class="btn btn-primary text-center cursor-pointer">
        Choose photo
        <input type="file" accept="image/jpeg,image/png,image/webp" class="hidden" onchange="uploadCoachFieldMap((document.getElementById('coach-map-location')||{}).value, this)" />
      </label>
    </div>
    <p id="coach-map-msg" class="text-xs mb-3" style="color:var(--muted)"></p>
    <div id="coach-map-list">${rows || '<p class="text-sm" style="color:var(--muted)">No venues on the schedule yet. Type a venue name and choose a photo.</p>'}</div>
  </div>`;
}

async function refreshCoachFieldMapStatuses() {
  const box = document.getElementById('coach-field-maps');
  if (!box) return;
  const teamId = typeof resolveUserTeamId === 'function' ? (resolveUserTeamId() || '') : '';
  const rows = box.querySelectorAll('[data-map-loc]');
  for (const row of rows) {
    const loc = row.getAttribute('data-map-loc') || '';
    const status = row.querySelector('[data-map-status]');
    if (!loc || !status) continue;
    try {
      const q = '/venues/field-map/lookup?location=' + encodeURIComponent(loc) + (teamId ? '&team_id=' + encodeURIComponent(teamId) : '');
      const res = await api(q);
      const map = res && res.map;
      if (map && map.imageUrl) {
        status.textContent = (map.uploadedByName || 'Map on file') + (map.moderationStatus ? ' · ' + map.moderationStatus : '');
      } else {
        status.textContent = 'No map yet — add a photo';
      }
    } catch (_) {
      status.textContent = 'Could not look up this venue';
    }
  }
}

async function uploadCoachFieldMap(location, input) {
  const msg = document.getElementById('coach-map-msg');
  const place = String(location || '').trim();
  const file = input && input.files && input.files[0];
  if (!place) {
    if (msg) msg.textContent = 'Type a venue or address first.';
    if (input) input.value = '';
    return;
  }
  if (!file) return;
  if (msg) msg.textContent = 'Uploading…';
  try {
    const dataUrl = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(new Error('Could not read that photo.'));
      reader.readAsDataURL(file);
    });
    const teamId = typeof resolveUserTeamId === 'function' ? resolveUserTeamId() : null;
    await api('/venues/field-map', {
      method: 'POST',
      body: JSON.stringify({ location: place, address: place, image: dataUrl, team_id: teamId, replace_existing: true })
    });
    if (msg) msg.textContent = 'Field map saved for ' + place + '.';
    toast('Field map saved');
    refreshCoachFieldMapStatuses();
  } catch (e) {
    if (msg) msg.textContent = e.message || 'Could not save that field map.';
    toast(e.message || 'Could not save that field map.', 'error');
  }
  if (input) input.value = '';
}
window.uploadCoachFieldMap = uploadCoachFieldMap;

function upcomingGameRowHtml(g, teamHints) {
  const row = formatGameRow(g, teamHints || []);
  const when = scheduleGameWhen(g);
  const loc = scheduleGameLocation(g);
  const matchup = row.home && row.away ? `${row.home} vs ${row.away}` : '';
  return `<div class="py-2.5 border-b last:border-0" style="border-color:var(--border)">
    <div class="font-semibold text-sm">${when || 'Date TBD'}</div>
    <div class="text-sm">${row.side ? row.side + ' · ' : ''}vs ${row.opponent}</div>
    ${matchup ? `<div class="text-xs" style="color:var(--muted)">${matchup}${row.matchNumber ? ' · #' + row.matchNumber : ''}</div>` : ''}
    ${loc ? `<div class="text-xs" style="color:var(--muted)">${loc}</div>` : ''}
  </div>`;
}

const COACH_DASH_SECTIONS = ['next', 'focus', 'dups', 'profile'];
const COACH_HOME_OPEN = { next: true };

function dashLayoutPrefs() {
  const p = loadPrefs();
  let order = Array.isArray(p.dashOrder) ? p.dashOrder.filter((id) => COACH_DASH_SECTIONS.includes(id)) : [];
  COACH_DASH_SECTIONS.forEach((id) => { if (!order.includes(id)) order.push(id); });
  return { order, collapsed: p.dashCollapsed && typeof p.dashCollapsed === 'object' ? p.dashCollapsed : {} };
}

function wrapDashSec(id, title, html) {
  const { collapsed } = dashLayoutPrefs();
  const col = Object.prototype.hasOwnProperty.call(collapsed, id) ? !!collapsed[id] : !COACH_HOME_OPEN[id];
  return `<section class="dash-sec" data-dash="${id}">
    <div class="dash-sec-bar">
      <button type="button" class="dash-sec-btn" onclick="toggleDashSec('${id}')" title="Collapse or expand">${col ? '▸' : '▾'}</button>
      <span class="dash-sec-title">${title}</span>
    </div>
    <div class="dash-sec-body"${col ? ' hidden' : ''}>${html}</div>
  </section>`;
}

function applyCoachDashOrder() {
  const stack = document.getElementById('coach-dash-stack');
  if (!stack) return;
  dashLayoutPrefs().order.forEach((id) => {
    const el = stack.querySelector(`:scope > [data-dash="${id}"]`);
    if (el) stack.appendChild(el);
  });
}

function toggleDashSec(id) {
  const p = loadPrefs();
  const collapsed = Object.assign({}, p.dashCollapsed || {});
  const currently = Object.prototype.hasOwnProperty.call(collapsed, id) ? !!collapsed[id] : !COACH_HOME_OPEN[id];
  collapsed[id] = !currently;
  savePrefs({ dashCollapsed: collapsed });
  persistUiViews();
  const sec = document.querySelector(`#coach-dash-stack [data-dash="${id}"]`);
  if (!sec) return;
  const body = sec.querySelector('.dash-sec-body');
  const btn = sec.querySelector('.dash-sec-btn');
  if (body) body.hidden = !!collapsed[id];
  if (btn) btn.textContent = collapsed[id] ? '▸' : '▾';
}

function moveDashSec(id, dir) {
  const { order } = dashLayoutPrefs();
  const i = order.indexOf(id);
  const j = i + dir;
  if (i < 0 || j < 0 || j >= order.length) return;
  const next = order.slice();
  const tmp = next[i];
  next[i] = next[j];
  next[j] = tmp;
  savePrefs({ dashOrder: next });
  persistUiViews();
  applyCoachDashOrder();
}
window.toggleDashSec = toggleDashSec;
window.moveDashSec = moveDashSec;

function attachModalBackdropClose(modal, closer) {
  if (!modal || modal.dataset.backdropBound === '1') return modal;
  modal.dataset.backdropBound = '1';
  const close = typeof closer === 'function' ? closer : () => { try { modal.remove(); } catch (_) {} };
  modal.addEventListener('click', (e) => {
    if (e.target === modal) close();
  });
  return modal;
}

function matchupCellHtml(home, away, matchNumber) {
  const num = matchNumber ? `<span class="text-xs font-semibold" style="color:var(--muted)">#${matchNumber}</span>` : '';
  if (home && away) {
    return `<div class="sched-matchup">${num}
      <span class="sched-matchup-team">${home}</span>
      <span class="sched-matchup-vs">vs</span>
      <span class="sched-matchup-team">${away}</span>
    </div>`;
  }
  return `<span class="sched-matchup-team">${num} ${home || away || '—'}</span>`;
}

function isManualScheduleGame(g) {
  return g.source === 'manual' || g.platform === 'manual' || String(g.id || '').startsWith('manual-');
}

function escSched(s) {
  return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
}

function scheduleViewerHref(url) {
  const s = String(url || '').trim();
  return /^https?:\/\//i.test(s) ? s : '';
}

function scheduleViewerLinksFromSched(sched) {
  const listed = Array.isArray(sched && sched.scheduleViewerLinks) ? sched.scheduleViewerLinks : [];
  const out = listed.map((l) => ({
    id: String((l && l.id) || ''),
    label: String((l && l.label) || '').trim() || 'Schedule',
    url: scheduleViewerHref(l && l.url)
  })).filter((l) => l.url);
  if (!out.length) {
    const legacy = scheduleViewerHref(sched && sched.gotsportViewerUrl);
    if (legacy) out.push({ id: 'gotsport', label: 'GotSport', url: legacy });
  }
  return out;
}

function scheduleViewerLinkRowHtml(link) {
  const l = link || {};
  return `<div class="sched-link-row">
    <input class="input text-sm" data-f="label" maxlength="80" placeholder="Label (Classic, ECNL, Cup)" value="${escSched(l.label || '')}" aria-label="Schedule label" />
    <input class="input text-sm" data-f="url" placeholder="https://…" value="${escSched(l.url || '')}" aria-label="Schedule URL" />
    <button type="button" class="btn btn-secondary sched-link-pm" aria-label="Add schedule link" onclick="addScheduleViewerLinkRow(this)">+</button>
    <button type="button" class="btn btn-secondary sched-link-pm" aria-label="Remove schedule link" onclick="removeScheduleViewerLinkRow(this)">−</button>
  </div>`;
}

function addScheduleViewerLinkRow(btn) {
  const host = document.getElementById('sched-link-rows');
  if (!host) return;
  if (host.querySelectorAll('.sched-link-row').length >= 12) {
    toast('You can save up to 12 schedule links', 'error');
    return;
  }
  const row = document.createElement('div');
  row.innerHTML = scheduleViewerLinkRowHtml({ label: '', url: '' });
  const el = row.firstElementChild;
  if (btn && btn.closest && btn.closest('.sched-link-row') && btn.closest('.sched-link-row').nextSibling) {
    host.insertBefore(el, btn.closest('.sched-link-row').nextSibling);
  } else {
    host.appendChild(el);
  }
  el.querySelector('[data-f="label"]')?.focus();
}

function removeScheduleViewerLinkRow(btn) {
  const host = document.getElementById('sched-link-rows');
  const row = btn && btn.closest && btn.closest('.sched-link-row');
  if (!host || !row) return;
  if (host.querySelectorAll('.sched-link-row').length <= 1) {
    row.querySelectorAll('input').forEach((inp) => { inp.value = ''; });
    return;
  }
  row.remove();
}

function collectScheduleViewerLinkRows() {
  return [...document.querySelectorAll('#sched-link-rows .sched-link-row')].map((row) => ({
    label: row.querySelector('[data-f="label"]')?.value || '',
    url: row.querySelector('[data-f="url"]')?.value || ''
  }));
}

async function saveScheduleViewerLinks(teamId) {
  const links = collectScheduleViewerLinkRows();
  const filled = links.filter((l) => String(l.url || '').trim());
  const missingLabel = filled.find((l) => !String(l.label || '').trim());
  if (missingLabel) {
    toast('Label each schedule link', 'error');
    return;
  }
  try {
    await api('/teams/' + teamId + '/schedule-links', {
      method: 'POST',
      body: JSON.stringify({ links: filled })
    });
    toast(filled.length ? 'Schedule links saved for families' : 'Schedule links cleared');
    navigate('schedule');
  } catch (e) {
    toast(e.message, 'error');
  }
}

function scheduleFamilyLinksHtml(links) {
  if (!links || !links.length) return '';
  return `<div class="sched-family-links mb-4">
    <div class="text-xs font-semibold uppercase tracking-wide mb-2" style="color:var(--muted)">League &amp; tournament schedules</div>
    <div class="flex flex-wrap gap-2">
      ${links.map((l) => `<a class="btn btn-secondary text-sm" href="${escSched(l.url)}" target="_blank" rel="noopener">${escSched(l.label)} ↗</a>`).join('')}
    </div>
  </div>`;
}

function nextGameHeroMarkup(opts) {
  const when = opts.when || 'TBD';
  const extra = opts.extra || '';
  const chip = opts.chip || '';
  const href = scheduleViewerHref(opts.href);
  const inner = `
      <div class="min-w-0">
        <div class="kicker">Next game</div>
        <div class="when truncate">${escSched(when)}${extra ? ' vs ' + escSched(extra) : ''}</div>
        ${href ? '<div class="text-xs mt-1" style="color:var(--muted)">Opens schedule ↗</div>' : ''}
      </div>
      ${chip}`;
  if (href) {
    return `<a class="dash-hero next-game-hero" href="${escSched(href)}" target="_blank" rel="noopener">${inner}</a>`;
  }
  return `<div class="dash-hero next-game-hero">${inner}</div>`;
}

const SCHEDULE_SORT_OPTIONS = [
  { id: 'date-asc', label: 'Date · soonest' },
  { id: 'date-desc', label: 'Date · latest' },
  { id: 'upcoming', label: 'Upcoming first' },
  { id: 'home', label: 'Home games first' },
  { id: 'away', label: 'Away games first' },
  { id: 'opponent', label: 'Opponent A–Z' },
  { id: 'location', label: 'Location A–Z' },
  { id: 'result', label: 'Result · W-D-L' },
  { id: 'match', label: 'Match #' }
];

function getScheduleSortMode() {
  const v = (state && state._scheduleSort) || (typeof localStorage !== 'undefined' && localStorage.getItem('ss_sched_sort')) || 'date-asc';
  return SCHEDULE_SORT_OPTIONS.some((o) => o.id === v) ? v : 'date-asc';
}

function setScheduleSort(mode) {
  const id = SCHEDULE_SORT_OPTIONS.some((o) => o.id === mode) ? mode : 'date-asc';
  if (state) state._scheduleSort = id;
  try { localStorage.setItem('ss_sched_sort', id); } catch (_) {}
  const host = document.getElementById('sched-table-host');
  const ctx = state && state._scheduleTableCtx;
  if (host && ctx) {
    host.innerHTML = renderScheduleTable(ctx.games, ctx.hints, ctx.opts);
    return;
  }
  navigate('schedule');
}

function scheduleGameSortTime(g) {
  const raw = (g && (g.dateTime || g.datetime || g.date || g.gameDate)) || '';
  const parsed = typeof parseScheduleInstant === 'function' ? parseScheduleInstant(raw) : Date.parse(raw);
  return Number.isFinite(parsed) ? parsed : 0;
}

function sortScheduleGames(games, hints, mode) {
  const rows = (games || []).map((g) => ({ g, r: formatGameRow(g, hints), t: scheduleGameSortTime(g) }));
  const cmpStr = (a, b) => String(a || '').localeCompare(String(b || ''), undefined, { sensitivity: 'base' });
  const byDate = (dir) => (a, b) => (a.t - b.t) * dir || cmpStr(a.r.matchNumber, b.r.matchNumber);
  let sorted;
  switch (mode) {
    case 'date-desc':
      sorted = rows.sort(byDate(-1));
      break;
    case 'upcoming': {
      const rank = (r) => (r.outcome === 'Upcoming' || r.outcome === 'In play' ? 0 : 1);
      sorted = rows.sort((a, b) => rank(a.r) - rank(b.r) || (rank(a.r) === 0 ? a.t - b.t : b.t - a.t));
      break;
    }
    case 'home':
    case 'away': {
      const want = mode === 'home' ? 'Home' : 'Away';
      sorted = rows.sort((a, b) => {
        const aa = a.r.side === want ? 0 : 1;
        const bb = b.r.side === want ? 0 : 1;
        return aa - bb || a.t - b.t;
      });
      break;
    }
    case 'opponent':
      sorted = rows.sort((a, b) => cmpStr(a.r.opponent, b.r.opponent) || a.t - b.t);
      break;
    case 'location':
      sorted = rows.sort((a, b) => cmpStr(a.g.location, b.g.location) || a.t - b.t);
      break;
    case 'result': {
      const rank = { Win: 0, Draw: 1, Loss: 2, 'In play': 3, Upcoming: 4, Cancelled: 5 };
      sorted = rows.sort((a, b) => (rank[a.r.outcome] ?? 9) - (rank[b.r.outcome] ?? 9) || b.t - a.t);
      break;
    }
    case 'match':
      sorted = rows.sort((a, b) => (Number(a.r.matchNumber) || 0) - (Number(b.r.matchNumber) || 0) || a.t - b.t);
      break;
    case 'date-asc':
    default:
      sorted = rows.sort(byDate(1));
      break;
  }
  return sorted.map((x) => x.g);
}

function scheduleSortSelectHtml() {
  const cur = getScheduleSortMode();
  const opts = SCHEDULE_SORT_OPTIONS.map((o) =>
    `<option value="${o.id}" ${o.id === cur ? 'selected' : ''}>${o.label}</option>`
  ).join('');
  return `<label class="sched-sort"><span>Sort</span>
    <select class="input text-xs py-1" aria-label="Sort schedule" onchange="setScheduleSort(this.value)">${opts}</select>
  </label>`;
}

function renderScheduleTable(games, hints, opts = {}) {
  if (!games?.length) {
    return `<p class="text-sm p-4" style="color:#64748b">No games imported yet.</p>`;
  }
  const canEdit = !!opts.canEditManual;
  const teamId = opts.teamId || '';
  const viewerHref = !canEdit ? scheduleViewerHref(opts.viewerUrl) : '';
  const sorted = sortScheduleGames(games, hints, getScheduleSortMode());
  return `
    <p class="text-xs px-3 pt-3" style="color:var(--muted)">Select the address from the list on a game. A name copied from a schedule is not a map pin until you choose a match.</p>
    <div class="overflow-x-auto">
      <table class="w-full text-sm schedule-table">
        <thead class="text-left">
          <tr>
            <th class="px-3 py-2">Date / time</th>
            <th class="px-3 py-2">Side</th>
            <th class="px-3 py-2">Home vs Away</th>
            <th class="px-3 py-2">Location</th>
            <th class="px-3 py-2 text-center">Score</th>
            <th class="px-3 py-2 text-center">Result</th>
          </tr>
        </thead>
        <tbody>
          ${sorted.map(g => {
            const r = formatGameRow(g, hints);
            const cancelled = scheduleGameIsCancelled(g);
            const resultLabel = cancelled ? 'Cancelled' : (r.outcome || 'Upcoming');
            const badgeStyle = cancelled ? 'color:#f87171;font-weight:700'
              : r.outcome === 'Win' ? 'color:#86efac;font-weight:700'
              : r.outcome === 'Loss' ? 'color:#f87171;font-weight:700'
              : r.outcome === 'Draw' ? 'color:#fbbf24;font-weight:700'
              : 'color:#94a3b8';
            const archivedNote = g.archived ? ' <span style="font-size:10px;color:#94a3b8;font-weight:600">(archived)</span>' : '';
            const gid = String(g.id || g.matchNumber || '');
            const sideVal = r.side === 'Home' ? 'H' : r.side === 'Away' ? 'A' : '';
            const sideCell = canEdit
              ? `<select class="input text-xs py-1 px-1" onchange='patchScheduleGame(${JSON.stringify(teamId)}, ${JSON.stringify(gid)}, { side: this.value })'>
                  <option value="" ${!sideVal ? 'selected' : ''}>—</option>
                  <option value="H" ${sideVal === 'H' ? 'selected' : ''}>Home</option>
                  <option value="A" ${sideVal === 'A' ? 'selected' : ''}>Away</option>
                </select>`
              : (r.side || '—');
            const locVal = g.location || '';
            const locCell = canEdit
              ? `<div class="relative"><input class="input text-xs py-1 geo-loc" value="${escSched(locVal)}" placeholder="Pick an address" autocomplete="off" oninput="geoSuggestSchedule(this)" onblur='geoBlurSchedule(this, ${JSON.stringify(teamId)}, ${JSON.stringify(gid)})' /><div class="geo-suggest hidden absolute z-20 left-0 right-0 mt-1 rounded-lg border overflow-hidden text-xs" style="border-color:var(--border);background:var(--panel)"></div></div>`
              : escSched(locVal || '—');
            const whenCell = canEdit
              ? `<input class="input text-xs py-1 sched-when-input" type="datetime-local" value="${scheduleDateTimeLocalValue(g)}" aria-label="Game date and time" onchange='saveScheduleGameWhen(this, ${JSON.stringify(teamId)}, ${JSON.stringify(gid)})' />`
              : escSched(formatCanonicalScheduleDateTime(g.dateTime) || g.dateTime || '—');
            let scoreCell;
            if (cancelled) {
              scoreCell = '—';
            } else if (!canEdit) {
              scoreCell = r.result;
            } else if (r.hasScore) {
              scoreCell = `<div class="flex items-center justify-center gap-1">
                <input class="input text-xs py-1 w-12 text-center" type="number" min="0" value="${r.us}" data-role="us" />
                <span style="color:var(--muted)">–</span>
                <input class="input text-xs py-1 w-12 text-center" type="number" min="0" value="${r.them}" data-role="them" />
                <button type="button" class="btn btn-secondary text-xs" onclick='saveScheduleGameScore(this, ${JSON.stringify(teamId)}, ${JSON.stringify(gid)})'>Save</button>
              </div>`;
            } else {
              scoreCell = `<button type="button" class="btn btn-secondary text-xs whitespace-nowrap" onclick='showScheduleScoreInputs(this, ${JSON.stringify(teamId)}, ${JSON.stringify(gid)})'>Add score</button>`;
            }
            const cancelBtn = opts.canCancel
              ? (cancelled
                ? `<button type="button" class="btn btn-secondary text-xs" onclick='event.stopPropagation();restoreScheduleGame(${JSON.stringify(teamId)}, ${JSON.stringify(gid)})'>Restore</button>`
                : `<button type="button" class="btn btn-secondary text-xs" onclick='event.stopPropagation();cancelScheduleGame(${JSON.stringify(teamId)}, ${JSON.stringify(gid)})'>Cancel game</button>`)
              : '';
            const openJs = viewerHref
              ? `onclick="window.open(${JSON.stringify(viewerHref)},'_blank','noopener')"`
              : '';
            return `<tr class="${viewerHref ? 'sched-game-link' : ''} ${cancelled ? 'sched-cancelled' : ''}" data-side="${sideVal}" style="border-top:1px solid var(--border)" ${openJs}>
              <td class="px-3 py-2 whitespace-nowrap">${whenCell}${archivedNote}</td>
              <td class="px-3 py-2">${sideCell}</td>
              <td class="px-3 py-2 font-medium">${matchupCellHtml(escSched(r.home), escSched(r.away), escSched(r.matchNumber))}</td>
              <td class="px-3 py-2" style="color:#94a3b8">${locCell}</td>
              <td class="px-3 py-2 text-center font-mono">${scoreCell}</td>
              <td class="px-3 py-2 text-center" style="${badgeStyle}">${resultLabel}${cancelBtn ? `<div class="mt-1">${cancelBtn}</div>` : ''}</td>
            </tr>`;
          }).join('')}
        </tbody>
      </table>
    </div>`;
}

function cancelScheduleGame(teamId, gameId) {
  if (!confirm('Mark this game cancelled? It stays on the schedule so you can restore it.')) return;
  return patchScheduleGame(teamId, gameId, { cancelled: true });
}

function restoreScheduleGame(teamId, gameId) {
  return patchScheduleGame(teamId, gameId, { cancelled: false, status: 'scheduled' });
}

async function patchScheduleGame(teamId, gameId, patch, opts) {
  try {
    await api('/teams/' + teamId + '/schedule/game', {
      method: 'PATCH',
      body: JSON.stringify({ id: gameId, ...patch })
    });
    if (!(opts && opts.silent)) navigate('schedule');
  } catch (e) {
    if (!(opts && opts.silent)) toast(e.message, 'error');
  }
}

function toggleScheduleEdit(on) {
  state._scheduleEditing = !!on;
  navigate('schedule');
}

async function saveGotSportViewerLink(teamId) {
  return saveScheduleViewerLinks(teamId);
}

function showScheduleScoreInputs(btn, teamId, gameId) {
  const td = btn && btn.parentElement;
  if (!td) return;
  td.innerHTML = `<div class="flex items-center justify-center gap-1">
    <input class="input text-xs py-1 w-12 text-center" type="number" min="0" data-role="us" placeholder="Us" />
    <span style="color:var(--muted)">–</span>
    <input class="input text-xs py-1 w-12 text-center" type="number" min="0" data-role="them" placeholder="Them" />
    <button type="button" class="btn btn-primary text-xs" onclick='saveScheduleGameScore(this, ${JSON.stringify(teamId)}, ${JSON.stringify(gameId)})'>Save</button>
  </div>`;
  td.querySelector('input')?.focus();
}

async function saveScheduleGameScore(el, teamId, gameId) {
  const wrap = el.closest('td') || el.parentElement;
  const usRaw = wrap?.querySelector('[data-role="us"]')?.value;
  const themRaw = wrap?.querySelector('[data-role="them"]')?.value;
  if (usRaw === '' || themRaw === '' || usRaw == null || themRaw == null) {
    toast('Enter both scores', 'error');
    return;
  }
  const tr = wrap?.closest('tr');
  const homeAway = (tr?.querySelector('select')?.value || tr?.getAttribute('data-side') || '').toUpperCase();
  await patchScheduleGame(teamId, gameId, { scoreUs: Number(usRaw), scoreThem: Number(themRaw), homeAway });
}

function scheduleDateTimeLocalValue(g) {
  const raw = (g && (g.dateTime || g.datetime || g.date || g.gameDate)) || '';
  const t = parseScheduleInstant(raw);
  if (t == null) return '';
  const d = new Date(t);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

async function saveScheduleGameWhen(el, teamId, gameId) {
  const local = el && el.value;
  if (!local) {
    toast('Enter a date and time', 'error');
    return;
  }
  const d = new Date(local);
  if (!Number.isFinite(d.getTime())) {
    toast('That date/time is not valid', 'error');
    return;
  }
  const dateTime = d.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit'
  });
  await patchScheduleGame(teamId, gameId, { dateTime });
}

function scheduleLocalDayKey(ts) {
  const d = new Date(ts);
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}

function scheduleGameKickoff(g) {
  return parseScheduleInstant(g && (g.dateTime || g.datetime || g.date || g.gameDate));
}

function scheduleGamesOnDay(games, dayKey) {
  return (games || []).filter((g) => {
    const t = scheduleGameKickoff(g);
    return t != null && scheduleLocalDayKey(t) === dayKey;
  }).sort((a, b) => (scheduleGameKickoff(a) || 0) - (scheduleGameKickoff(b) || 0));
}

function scheduleGameLeague(g) {
  let league = '';
  try {
    const ics = parseIcsSummaryLineClient(g && (g.summary || g.label) || '');
    league = (ics && ics.league) || '';
  } catch (_) {}
  if (!league && g) league = g.division || g.competition || '';
  return String(league || '').trim();
}

function scheduleNextGameCardHtml(g, hints, team) {
  const row = formatGameRow(g, hints || []);
  const rawWhen = (g && (g.dateTime || g.datetime || g.date || g.gameDate)) || '';
  const when = playerDashWhenParts(rawWhen);
  const league = scheduleGameLeague(g);
  const oppName = row.opponent && row.opponent !== '—' ? row.opponent : 'Upcoming match';
  const loc = scheduleGameLocation(g);
  const crest = teamLogoHtml(team || {}, 'pdash-crest');
  const cancelled = scheduleGameIsCancelled(g);
  return `<article class="card sched-next-card p-4">
    <div class="pdash-next-match">
      ${crest}
      <div class="min-w-0">
        <div class="pdash-next-title">${htmlEsc('vs. ' + oppName)}</div>
        ${league ? `<div class="pdash-next-league">${htmlEsc(league)}</div>` : ''}
        ${cancelled ? `<div class="pdash-next-league">Cancelled</div>` : ''}
      </div>
    </div>
    <div class="pdash-next-meta">
      <div><span class="pdash-kicker">${ssIcon('calendar')}</span><div><div>${htmlEsc(when.date)}</div>${when.weekday ? `<div class="pdash-meta-sub">${htmlEsc(when.weekday)}</div>` : ''}</div></div>
      <div><span class="pdash-kicker">${ssIcon('clock')}</span><div><div>${when.time ? htmlEsc(when.time) : 'Time TBD'}</div><div class="pdash-meta-sub">Local time</div></div></div>
      <div><span class="pdash-kicker">${ssIcon('pin')}</span><div><div>${loc ? htmlEsc(loc) : 'Location TBD'}</div></div></div>
    </div>
  </article>`;
}

function scheduleCalendarHtml() {
  const ctx = window._schedCal || { games: [], month: '', selected: '' };
  const base = ctx.month ? new Date(ctx.month + '-01T12:00:00') : new Date();
  const year = base.getFullYear();
  const month = base.getMonth();
  const label = base.toLocaleString('en-US', { month: 'long', year: 'numeric' });
  const firstDow = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const prevDays = new Date(year, month, 0).getDate();
  const todayKey = scheduleLocalDayKey(Date.now());
  const cells = [];
  const pushDay = (y, m, day, out) => {
    const key = scheduleLocalDayKey(new Date(y, m, day, 12).getTime());
    const dayGames = scheduleGamesOnDay(ctx.games, key);
    const cls = ['sched-day'];
    if (out) cls.push('is-out');
    if (dayGames.length) cls.push('has-game');
    if (key === todayKey) cls.push('is-today');
    if (key === ctx.selected) cls.push('is-selected');
    let gameBit = '';
    if (dayGames.length) {
      const row = formatGameRow(dayGames[0], ctx.hints || []);
      const name = row.opponent && row.opponent !== '—' ? row.opponent : 'Game';
      const extra = dayGames.length > 1 ? ' +' + (dayGames.length - 1) : '';
      gameBit = `<span class="sched-day-game">${htmlEsc(name + extra)}</span>`;
    }
    cells.push(`<button type="button" class="${cls.join(' ')}" onclick="schedCalPick('${key}')" aria-pressed="${key === ctx.selected ? 'true' : 'false'}">
      <span class="sched-day-num">${day}</span>${gameBit}
    </button>`);
  };
  for (let i = 0; i < firstDow; i++) {
    const day = prevDays - firstDow + 1 + i;
    const prev = new Date(year, month, 0);
    pushDay(prev.getFullYear(), prev.getMonth(), day, true);
  }
  for (let day = 1; day <= daysInMonth; day++) pushDay(year, month, day, false);
  let trail = 1;
  const next = new Date(year, month + 1, 1);
  while (cells.length % 7) {
    pushDay(next.getFullYear(), next.getMonth(), trail, true);
    trail += 1;
  }
  const heads = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => `<span>${d}</span>`).join('');
  return `<div class="card sched-cal-card p-4">
    <div class="sched-cal-head">
      <button type="button" class="sched-cal-arrow" onclick="schedCalShift(-1)" aria-label="Previous month">‹</button>
      <div class="sched-cal-title">${htmlEsc(label)}</div>
      <button type="button" class="sched-cal-arrow" onclick="schedCalShift(1)" aria-label="Next month">›</button>
    </div>
    <div class="sched-cal-dow">${heads}</div>
    <div class="sched-cal-grid">${cells.join('')}</div>
  </div>`;
}

function scheduleDayDetailHtml() {
  const ctx = window._schedCal || { games: [], hints: [], team: {}, selected: '' };
  const key = ctx.selected;
  const heading = key
    ? new Date(key + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })
    : 'Select a day';
  const dayGames = key ? scheduleGamesOnDay(ctx.games, key) : [];
  const body = dayGames.length
    ? dayGames.map((g) => scheduleNextGameCardHtml(g, ctx.hints, ctx.team)).join('')
    : `<div class="card sched-next-card p-4"><p class="text-sm" style="color:var(--muted)">No game on this day.</p></div>`;
  return `<div class="sched-day-detail">
    <h2 class="sched-upcoming-title">${htmlEsc(heading)}</h2>
    ${body}
  </div>`;
}

function scheduleUpcomingCardsHtml() {
  const ctx = window._schedCal || { games: [], hints: [], team: {} };
  const list = (ctx.games || []).filter((g) => scheduleGameIsCurrentMatchDay(g))
    .sort((a, b) => (scheduleGameKickoff(a) || 0) - (scheduleGameKickoff(b) || 0));
  if (!list.length) {
    return `<div class="card sched-next-card p-4"><p class="text-sm" style="color:var(--muted)">No upcoming matches.</p></div>`;
  }
  return `<div class="sched-upcoming-list">${list.map((g) => scheduleNextGameCardHtml(g, ctx.hints, ctx.team)).join('')}</div>`;
}

function scheduleCalendarSectionHtml(games, hints, team) {
  const upcoming = (games || []).filter((g) => scheduleGameIsCurrentMatchDay(g))
    .sort((a, b) => (scheduleGameKickoff(a) || 0) - (scheduleGameKickoff(b) || 0));
  const focusTs = upcoming[0] ? scheduleGameKickoff(upcoming[0]) : null;
  const monthDate = focusTs != null ? new Date(focusTs) : new Date();
  const month = monthDate.getFullYear() + '-' + String(monthDate.getMonth() + 1).padStart(2, '0');
  const selected = focusTs != null ? scheduleLocalDayKey(focusTs) : scheduleLocalDayKey(Date.now());
  window._schedCal = { games: games || [], hints: hints || [], team: team || {}, month, selected };
  return `<div class="sched-month">
      <div id="sched-cal-host">${scheduleCalendarHtml()}</div>
      <div id="sched-day-host">${scheduleDayDetailHtml()}</div>
    </div>
    <div class="sched-upcoming">
      <h2 class="sched-upcoming-title">Upcoming games</h2>
      ${scheduleUpcomingCardsHtml()}
    </div>`;
}

function paintSchedCal() {
  const cal = document.getElementById('sched-cal-host');
  const day = document.getElementById('sched-day-host');
  if (cal) cal.innerHTML = scheduleCalendarHtml();
  if (day) day.innerHTML = scheduleDayDetailHtml();
}

function schedCalShift(delta) {
  const ctx = window._schedCal;
  if (!ctx) return;
  const d = new Date((ctx.month || scheduleLocalDayKey(Date.now()).slice(0, 7)) + '-01T12:00:00');
  d.setMonth(d.getMonth() + delta);
  ctx.month = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
  const inMonth = (ctx.games || []).filter((g) => {
    const t = scheduleGameKickoff(g);
    return t != null && scheduleLocalDayKey(t).slice(0, 7) === ctx.month;
  }).sort((a, b) => (scheduleGameKickoff(a) || 0) - (scheduleGameKickoff(b) || 0));
  if (!ctx.selected || ctx.selected.slice(0, 7) !== ctx.month) {
    const t = inMonth[0] ? scheduleGameKickoff(inMonth[0]) : null;
    ctx.selected = t != null ? scheduleLocalDayKey(t) : (ctx.month + '-01');
  }
  paintSchedCal();
}
window.schedCalShift = schedCalShift;

function schedCalPick(dayKey) {
  const ctx = window._schedCal;
  if (!ctx || !dayKey) return;
  ctx.selected = dayKey;
  ctx.month = String(dayKey).slice(0, 7);
  paintSchedCal();
}
window.schedCalPick = schedCalPick;

async function renderSchedule() {
  if (!state.user || !['coach', 'parent', 'player', 'team_manager', 'admin', 'org_admin'].includes(state.user.role)) {
    navigate('home');
    return;
  }
  const content = document.getElementById('content');
  content.innerHTML = `<div class="text-center py-12"><div class="inline-block w-8 h-8 border-4 border-pitch-500 border-t-transparent rounded-full animate-spin"></div></div>`;
  try {
    let teamId = resolveUserTeamId();
    if (!teamId && (state.user.role === 'admin' || state.user.role === 'org_admin')) {
      content.innerHTML = `<div class="card p-8 text-center text-slate-600">Pick a team from Admin / Teams to manage schedules, or log in as that team's coach.</div>`;
      return;
    }
    if (!teamId) {
      content.innerHTML = `<div class="card p-8 text-center text-slate-600">No team linked to your account. Ask your coach or org admin to assign you to a specific team (organization alone is not enough for schedule).</div>`;
      return;
    }
    const showArchived = !!state._scheduleShowArchived;
    const [teams, sched, roster] = await Promise.all([
      loadTeams(),
      api('/teams/' + teamId + '/schedule' + (showArchived ? '?archived=1' : '')),
      loadPlayers(teamId).catch(() => [])
    ]);
    const team = teams.find(t => t.id === teamId);
    state._sport = team && team.sport;
    const isCoach = roleCanCoachTools(state.user.role);
    const games = sched.games || [];
    const sources = sched.sources || [];
    const activeSources = sources.filter(s => !s.archived);
    const archivedSources = sources.filter(s => s.archived);
    const hints = teamScheduleHints(team, [
      state.user?.orgName, state._orgName, sched.orgName, sched.teamNameOnSource,
      ...activeSources.map(s => s.confirmedGotSportName || s.teamNameOnSource)
    ]);
    const rec = liveScheduleRecord(games, hints);
    const viewerLinks = scheduleViewerLinksFromSched(sched);
    const viewerUrl = (viewerLinks[0] && viewerLinks[0].url) || '';
    const scheduleEditing = isCoach && (!games.length || !!state._scheduleEditing);
    const unconfirmed = activeSources.filter(s =>
      s.platform === 'gotsport' && s.gameCount &&
      ((!s.nameMatch && !s.nameConfirmed) || s.ambiguous || s.compatibility === 'ambiguous')
    );
    const archivedRec = sources.filter((s) => s.archived && s.record);
    const prevRec = archivedRec.length ? archivedRec[archivedRec.length - 1].record : null;
    const seasonStrip = scheduleSeasonStripHtml(rec, games, roster, prevRec);

    content.innerHTML = `
      <div class="sched-page">
      ${state.user.role === 'coach' ? renderCoachTeamSwitcher(teams, teamId) : ''}
      <div class="mb-6">
        <h1 class="text-2xl font-bold" style="color:var(--fg)">Team schedule</h1>
        <p class="text-sm text-slate-600">${team?.name || 'Team'} ${team?.ageGroup ? '· ' + team.ageGroup : ''} · ${activeSources.length} active source(s)${archivedSources.length ? ' · ' + archivedSources.length + ' archived season(s)' : ''}</p>
        ${viewingSport() === 'basketball' ? '<p class="text-xs mt-1" style="color:var(--muted)">Enter points in the score boxes. Record is wins–losses.</p>' : ''}
        ${viewingSport() === 'volleyball' ? '<p class="text-xs mt-1" style="color:var(--muted)">Enter sets won by each side (for example 3 and 1). Record is wins–losses.</p>' : ''}
        ${(() => {
          const last = sched.lastImportedAt || activeSources.map(s => s.lastImportedAt).filter(Boolean).sort().slice(-1)[0];
          const err = sched.autoError || activeSources
            .filter(s => s.platform !== 'gotsport' && s.platform !== 'file')
            .map(s => s.lastRefreshError).find(Boolean);
          const bits = [];
          if (sched.autoRefreshed) bits.push('Updated just now');
          else if (last) bits.push('Last imported ' + formatDateTime(last));
          else bits.push('No schedule imported yet');
          if (err) bits.push(err);
          return `<p class="text-xs mt-1" style="color:var(--muted)">${bits.join(' · ')}</p>`;
        })()}
      </div>

      ${unconfirmed.map(s => {
        const names = (s.scheduleTeamNames && s.scheduleTeamNames.length)
          ? s.scheduleTeamNames
          : (s.keywordHits || []).concat(s.teamNameOnSource ? [s.teamNameOnSource] : []);
        const uniqueNames = [...new Set(names.filter(Boolean))];
        const highlight = new Set(s.keywordHits || []);
        return `
        <div class="alert-chip mb-6" id="confirm-box-${s.id}">
          <div class="alert-title mb-2">${s.ambiguous || s.compatibility === 'ambiguous' ? 'Which team on this schedule is yours?' : 'Confirm which schedule name is yours'}</div>
          <p class="text-sm mb-3" style="color:var(--muted)">${s.compatibilityMessage || 'Select the name that represents your Foundation XI team so wins/losses map correctly.'}</p>
          <p class="text-xs mb-4" style="color:var(--muted)">Foundation XI team: <strong style="color:var(--fg)">${team?.name || '—'}</strong>. Keywords from your team name auto-match when possible.</p>
          ${isCoach ? `
          <div class="ss-choice-grid mb-4" style="grid-template-columns:1fr;max-height:14rem">
            ${uniqueNames.length ? uniqueNames.map((n, i) => `
              <label class="ss-choice">
                <input type="radio" name="sched-name-${s.id}" value="${String(n).replace(/"/g, '&quot;')}" ${highlight.has(n) || i === 0 ? 'checked' : ''} />
                <span class="ss-choice-tick"></span>
                <span>${n}${highlight.has(n) ? ' <span class="text-[10px] font-bold" style="color:var(--primary)">(keyword match)</span>' : ''}</span>
              </label>`).join('') : `<p class="text-xs" style="color:var(--muted)">No team names found on rows — type the schedule name below.</p>`}
          </div>
          <div class="mb-4">
            <label class="label">Or type exact schedule name</label>
            <input type="text" id="sched-name-typed-${s.id}" class="input" placeholder="Optional override" />
          </div>
          <div class="flex flex-wrap gap-2">
            <button type="button" class="btn btn-primary text-sm" onclick="confirmScheduleName('${teamId}','${s.id}')">Confirm selected team</button>
            <button type="button" class="btn btn-secondary text-sm" onclick="deleteScheduleSource('${teamId}','${s.id}')">Remove this schedule</button>
          </div>
          ` : `<p class="text-xs" style="color:var(--muted)">Ask your coach to confirm which schedule name is your team.</p>`}
        </div>`;
      }).join('')}

      ${seasonStrip}

      ${isCoach ? coachFieldMapsCardHtml(teamId, games) : ''}

      ${isCoach ? `
      <div class="card p-5 mb-6">
        <h2 class="font-bold mb-1" style="color:var(--fg)">Schedule links for families</h2>
        <p class="text-xs mb-3" style="color:var(--muted)">Add a public link for each league or tournament (Classic, ECNL, a cup). Parents and players see the labels and tap to open. Use <strong>+</strong> to add another and <strong>−</strong> to remove. This does not import games into the table.</p>
        <div id="sched-link-rows">${(viewerLinks.length ? viewerLinks : [{ label: '', url: '' }]).map((l) => scheduleViewerLinkRowHtml(l)).join('')}</div>
        <div class="flex flex-wrap gap-2 mt-3">
          <button type="button" class="btn btn-secondary" onclick="addScheduleViewerLinkRow()">+</button>
          <button type="button" class="btn btn-primary" onclick="saveScheduleViewerLinks('${teamId}')">Save links</button>
        </div>
      </div>
      ` : scheduleFamilyLinksHtml(viewerLinks)}

      ${isCoach && scheduleEditing ? `
      <div class="card p-5 mb-6">
        <h2 class="font-bold mb-1" style="color:var(--fg)">Add game or schedule</h2>
        <p class="text-xs mb-3" style="color:var(--muted)">Choose how you want to add games, then fill in that method.</p>
        <div class="flex flex-wrap items-center gap-2 mb-4">
          <input id="sched-photo-file" class="hidden" type="file" accept="image/jpeg,image/png,.jpg,.jpeg,.png" onchange="onSchedulePhotoChosen('${teamId}')" />
          <button type="button" class="btn btn-secondary" onclick="pickSchedulePhoto()">Update from photo</button>
          <span class="text-xs" style="color:var(--muted)">JPG or PNG of the schedule. Review the table, then Apply.</span>
        </div>
        <div id="sched-photo-preview" class="hidden mb-4 overflow-x-auto rounded-lg" style="border:1px solid var(--border)"></div>
        <p id="sched-photo-msg" class="text-sm mb-3"></p>
          <label class="label">Add via</label>
        <select id="sched-add-method" class="input mb-4" onchange="onScheduleAddMethodChange()">
          <option value="">Select…</option>
          <option value="file">Upload calendar or spreadsheet</option>
          <option value="ecnl">ECNL</option>
          <option value="manual">Manual</option>
        </select>

        <div id="sched-add-file" class="hidden">
          <p class="text-xs mb-3" style="color:var(--muted)">Export the team schedule from GotSport (or another site) as a calendar <strong>.ics</strong> or an <strong>Excel / CSV</strong> file, then upload it here. A new file for the same type archives the previous season.</p>
          <div class="grid sm:grid-cols-2 gap-3 mb-3">
            <div>
              <label class="label">Type</label>
              <select id="sched-competition" class="input">
                <option value="classic">Classic League</option>
                <option value="tournament">Tournament</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div>
              <label class="label">Label (optional)</label>
              <input id="sched-label" class="input" placeholder="e.g. Fall 2026 Classic, Labor Day Cup" />
            </div>
          </div>
          <label class="label">Schedule file</label>
          <input id="sched-file" class="input mb-3" type="file" accept=".ics,.csv,.xlsx,.xls,text/calendar,text/csv,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" />
          <div class="flex flex-wrap gap-2">
            <button type="button" class="btn btn-primary" onclick="importScheduleFile('${teamId}')">Import file</button>
          </div>
          <p id="schedule-import-msg" class="text-sm mt-2"></p>
        </div>

        <div id="sched-add-ecnl" class="hidden">
          <div class="text-xs mb-3 space-y-2 rounded-xl p-3" style="background:#ecfdf5;color:#064e3b !important">
            <p class="font-semibold">Which theecnl.com page to use</p>
            <p>On <a class="underline" href="https://theecnl.com" target="_blank" rel="noopener">theecnl.com</a> → <strong>Leagues</strong>, open the schedule browser for your competition (6 schedule tools):</p>
            <ul class="list-disc pl-4 space-y-1">
              <li><strong>ECNL RL Girls</strong> — conference play (e.g. North Texas) · primary for Nido U13/U14</li>
              <li><strong>ECNL RL Boys</strong> — regional league boys</li>
              <li><strong>ECNL Girls</strong> / <strong>ECNL Boys</strong> — national event calendars</li>
              <li><strong>Pre-ECNL Girls</strong> / <strong>Pre-ECNL Boys</strong> — when applicable</li>
            </ul>
            <p>Example RL Girls browser: <a class="underline break-all" href="https://theecnl.com/sports/2023/8/8/ECNLRLG_0808235356.aspx" target="_blank" rel="noopener">…/ECNLRLG_0808235356.aspx</a></p>
            <p>Same flow as theecnl.com: <strong>Conference → Age → Club/Team</strong>. All three are dropdowns here (no typing required).</p>
          </div>
          <div class="grid sm:grid-cols-2 gap-3 mb-3">
            <div>
              <label class="label">1. ECNL schedule type</label>
              <select id="ecnl-league" class="input" onchange="onEcnlLeagueChange()">
                <option value="">Loading…</option>
              </select>
            </div>
            <div>
              <label class="label">2. Conference</label>
              <select id="ecnl-conference" class="input" onchange="onEcnlConferenceChange()">
                <option value="">Select type first…</option>
              </select>
            </div>
            <div>
              <label class="label">3. Age group</label>
              <select id="ecnl-age" class="input" onchange="onEcnlAgeChange()">
                <option value="">Select conference first…</option>
              </select>
            </div>
            <div>
              <label class="label">4. Club / Team</label>
              <select id="ecnl-team" class="input">
                <option value="">Select age group first…</option>
              </select>
            </div>
            <div class="sm:col-span-2">
              <label class="label">Label (optional)</label>
              <input id="ecnl-label" class="input" placeholder="ECNL RL NTX 2026-27" />
            </div>
          </div>
          <button type="button" class="btn btn-primary" onclick="importEcnlSchedule('${teamId}')">Import ECNL schedule</button>
          <p id="ecnl-import-msg" class="text-sm mt-2"></p>
        </div>

        <div id="sched-add-manual" class="hidden">
          <p class="text-xs mb-3" style="color:var(--muted)">Enter friendlies, makeup games, or matches that are not on a file or ECNL. They appear on the schedule and can be linked in Formation.</p>
          <div class="grid sm:grid-cols-2 gap-3 mb-3">
            <div>
              <label class="label">Date &amp; time</label>
              <input id="manual-game-dt" class="input" type="datetime-local" />
            </div>
            <div>
              <label class="label">Opponent</label>
              <input id="manual-game-opp" class="input" placeholder="Opponent name" />
            </div>
            <div>
              <label class="label">Home / Away</label>
              <select id="manual-game-ha" class="input">
                <option value="H">Home</option>
                <option value="A">Away</option>
              </select>
            </div>
            <div>
              <label class="label">Competition label</label>
              <input id="manual-game-comp" class="input" placeholder="Friendly / Cup / League" />
            </div>
            <div>
            <label class="label">Location</label>
            <input id="manual-game-loc" class="input" placeholder="Start typing a field or address" autocomplete="off" />
            <p class="text-xs mt-1" style="color:var(--muted)">Select the address from the list. A name copied from a schedule is not a map pin until you choose a match.</p>
            <div id="manual-game-loc-suggest" class="hidden mt-1 rounded-lg border overflow-hidden text-sm" style="border-color:var(--border);background:var(--panel)"></div>
            </div>
            <div class="grid grid-cols-2 gap-2">
              <div>
                <label class="label">Score us (optional)</label>
                <input id="manual-game-sf" class="input" type="number" min="0" placeholder="—" />
              </div>
              <div>
                <label class="label">Score them</label>
                <input id="manual-game-sa" class="input" type="number" min="0" placeholder="—" />
              </div>
            </div>
          </div>
          <button type="button" class="btn btn-primary" onclick="addManualGame('${teamId}')">Add game</button>
          <p id="manual-game-msg" class="text-sm mt-2"></p>
        </div>
      </div>

      ${sources.length ? `
      <div class="card p-4 mb-6">
        <h3 class="font-bold mb-4" style="color:var(--fg)">Linked sources</h3>
        <div class="space-y-3">
          ${sources.map(s => `
            <div class="focus-tile">
              <div class="flex flex-wrap items-start justify-between gap-2">
              <div class="min-w-0">
                <div class="font-semibold" style="color:var(--fg)">${s.label || s.competition} ${s.archived ? '<span class="text-xs font-normal" style="color:var(--muted)">(archived)</span>' : ''}
                  ${!s.nameMatch && !s.nameConfirmed && s.gameCount ? '<span class="text-xs font-semibold" style="color:#86efac"> · needs name confirm</span>' : ''}
                  ${s.nameConfirmed && !s.nameMatch ? '<span class="text-xs font-normal" style="color:#86efac"> · name confirmed</span>' : ''}
                  ${s.nameMatch ? '<span class="text-xs font-normal" style="color:#86efac"> · name matched</span>' : ''}
                </div>
                <div class="text-xs mt-1" style="color:var(--muted)">${s.competition} · ${s.platform === 'file' ? 'uploaded file' : s.platform} · ${s.gameCount || 0} games
                  ${s.fileName ? ' · ' + s.fileName : ''}
                  ${s.teamNameOnSource ? ' · schedule name: ' + s.teamNameOnSource : ''}
                  ${s.record?.played ? ' · ' + s.record.record : ''}
                  ${s.lastImportedAt ? ' · imported ' + formatDateTime(s.lastImportedAt) : ''}
                </div>
                ${s.platform !== 'file' && s.platform !== 'gotsport' && s.url && s.url !== 'undefined' ? `<a class="text-xs break-all hover:underline ss-yt" href="${s.url}" target="_blank" rel="noopener">${s.url}</a>` : ''}
              </div>
              <div class="flex flex-wrap gap-1">
                ${!s.nameMatch && !s.nameConfirmed && s.gameCount ? `<button type="button" class="btn btn-primary text-xs" onclick="confirmScheduleName('${teamId}','${s.id}')">Confirm name</button>` : ''}
                ${s.platform === 'athleteone' ? `<button type="button" class="btn btn-secondary text-xs" onclick="syncScheduleSource('${teamId}','${s.id}')">Sync</button>` : ''}
                ${s.archived
                  ? `<button type="button" class="btn btn-secondary text-xs" onclick="setScheduleArchived('${teamId}','${s.id}',false)">Restore</button>`
                  : `<button type="button" class="btn btn-secondary text-xs" onclick="setScheduleArchived('${teamId}','${s.id}',true)">Archive</button>`}
                <button type="button" class="btn btn-secondary text-xs" onclick="deleteScheduleSource('${teamId}','${s.id}')">Delete</button>
              </div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>` : ''}
      ` : ''}

      <div class="flex flex-wrap items-center gap-2 mb-3">
        <button type="button" class="btn btn-secondary text-xs ${!showArchived ? 'ring-2 ring-pitch-400' : ''}" onclick="state._scheduleShowArchived=false;navigate('schedule')">Active season</button>
        <button type="button" class="btn btn-secondary text-xs ${showArchived ? 'ring-2 ring-pitch-400' : ''}" onclick="state._scheduleShowArchived=true;navigate('schedule')">Include archived history</button>
        ${games.length ? `
        <button type="button" class="btn btn-primary text-xs" onclick="showCalendarSubscribe('${teamId}')">Live calendar subscribe</button>
        <button type="button" class="btn btn-secondary text-xs" onclick="downloadScheduleIcs('${teamId}', false)">Download .ics file</button>
        ${archivedSources.length ? `<button type="button" class="btn btn-secondary text-xs" onclick="downloadScheduleIcs('${teamId}', true)">Export including archived</button>` : ''}
        ` : ''}
      </div>
      <div id="cal-subscribe-box" class="hidden card p-4 mb-4 text-sm"></div>
      ${games.length ? `<p class="text-xs mb-3" style="color:#cbd5e1"><strong>Live subscribe</strong> keeps Google/Apple updated when you re-upload a schedule or ECNL syncs. <strong>Download .ics</strong> is a one-time snapshot.</p>` : ''}

      ${isCoach ? `
      <div class="alert-chip mb-6" role="alert">
        <div class="alert-title mb-2">Pick a real address on every game</div>
        <p class="text-sm" style="color:var(--fg)">Open each game and choose the street address from the list so parents get the right pin. A park name from the import is not a location until you select a match.</p>
      </div>
      ` : ''}
      <div class="card overflow-hidden">
        <div class="sched-games-head px-4 py-3 border-b font-bold" style="border-color:var(--border);color:#f1f5f9">
          <span class="sched-games-title">Games (${games.length})${showArchived ? ' · including archived' : ''}</span>
          <div class="sched-games-tools">
            ${games.length ? scheduleSortSelectHtml() : ''}
            ${isCoach && games.length ? (scheduleEditing
              ? `<button type="button" class="btn btn-primary text-xs" onclick="toggleScheduleEdit(false)">Done</button>`
              : `<button type="button" class="btn btn-secondary text-xs" onclick="toggleScheduleEdit(true)">Edit</button>`) : ''}
          </div>
        </div>
        <div id="sched-table-host">${renderScheduleTable(games, hints, { canEditManual: scheduleEditing, canCancel: isCoach, canVideo: isCoach || roleCanMatchDayStats(state.user.role), teamId, viewerUrl: '' })}</div>
      </div>
      ${scheduleCalendarSectionHtml(games, hints, team)}
      </div>
    `;
    state._scheduleTableCtx = {
      games,
      hints,
      opts: { canEditManual: scheduleEditing, canCancel: isCoach, canVideo: isCoach || roleCanMatchDayStats(state.user.role), teamId, viewerUrl: '' }
    };
    if (isCoach && scheduleEditing) {
      let saved = state._scheduleAddMethod || '';
      if (saved === 'gotsport') saved = 'file';
      const sel = document.getElementById('sched-add-method');
      if (sel && saved) sel.value = saved;
      onScheduleAddMethodChange();
    }
    bindGeoLocationSuggest();
    refreshCoachFieldMapStatuses();
  } catch (e) {
    content.innerHTML = `<div class="card p-8 text-center text-red-500">${e.message}</div>`;
  }
}

async function showCalendarSubscribe(teamId) {
  const box = document.getElementById('cal-subscribe-box');
  if (!box) return;
  try {
    const data = await api('/teams/' + teamId + '/calendar-link');
    const httpsUrl = location.origin + data.path;
    const webcalUrl = httpsUrl.replace(/^https:/i, 'webcal:').replace(/^http:/i, 'webcal:');
    box.classList.remove('hidden');
    box.innerHTML = `
      <h3 class="font-bold text-slate-900 mb-2">Live calendar subscribe</h3>
      <p class="text-xs text-slate-600 mb-2">Anyone with this link can see the team schedule in their calendar app. Treat it like a share link (not a password).</p>
      <label class="label">Subscribe URL</label>
      <input class="input text-xs mb-2" id="cal-sub-url" readonly value="${httpsUrl}" onclick="this.select()" />
      <div class="flex flex-wrap gap-2 mb-3">
        <button type="button" class="btn btn-primary text-xs" onclick="navigator.clipboard.writeText(document.getElementById('cal-sub-url').value);toast('Copied subscribe URL')">Copy link</button>
        <a class="btn btn-secondary text-xs" href="${webcalUrl}">Open in Apple Calendar</a>
        ${roleCanCoachTools(state.user?.role) ? `<button type="button" class="btn btn-secondary text-xs" onclick="rotateCalendarLink('${teamId}')">Rotate link (invalidate old)</button>` : ''}
      </div>
      <div class="text-xs text-slate-600 space-y-1">
        <p><strong>Google Calendar:</strong> Other calendars → From URL → paste the link → Add calendar. Google may refresh only every few hours.</p>
        <p><strong>Apple Calendar:</strong> File → New Calendar Subscription (Mac) or use “Open in Apple Calendar”, or paste the link under Calendar → Add Subscription.</p>
      </div>`;
  } catch (e) {
    toast(e.message, 'error');
  }
}

async function rotateCalendarLink(teamId) {
  if (!confirm('Create a new subscribe link? Old links will stop working.')) return;
  try {
    await api('/teams/' + teamId + '/calendar-link', { method: 'POST', body: JSON.stringify({ rotate: true }) });
    toast('New calendar link created');
    showCalendarSubscribe(teamId);
  } catch (e) { toast(e.message, 'error'); }
}

async function downloadScheduleIcs(teamId, includeArchived = false) {
  try {
    const q = includeArchived ? '?archived=1' : '';
    const res = await fetch('/api/teams/' + teamId + '/schedule.ics' + q, {
      headers: state.token ? { Authorization: 'Bearer ' + state.token } : {}
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Could not export calendar');
    }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = (teamId || 'team') + '_schedule.ics';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    toast('Calendar file downloaded — open it in Apple Calendar or import into Google Calendar');
  } catch (e) {
    toast(e.message, 'error');
  }
}

function onScheduleAddMethodChange() {
  const method = document.getElementById('sched-add-method')?.value || '';
  state._scheduleAddMethod = method;
  const ids = { file: 'sched-add-file', ecnl: 'sched-add-ecnl', manual: 'sched-add-manual' };
  Object.keys(ids).forEach((key) => {
    const el = document.getElementById(ids[key]);
    if (!el) return;
    el.classList.toggle('hidden', key !== method);
  });
  if (method === 'ecnl') loadEcnlLeaguesUI();
  if (method === 'manual') bindGeoLocationSuggest();
}

async function loadEcnlLeaguesUI() {
  const sel = document.getElementById('ecnl-league');
  if (!sel) return;
  try {
    const { leagues } = await api('/ecnl/leagues');
    window._ecnlLeagues = leagues || [];
    sel.innerHTML = '<option value="">Select league type…</option>' +
      window._ecnlLeagues.map(l => `<option value="${l.id}">${l.label}</option>`).join('');
  } catch (e) {
    sel.innerHTML = '<option value="">Could not load ECNL types</option>';
  }
}

function resetEcnlSelect(id, placeholder) {
  const el = document.getElementById(id);
  if (el) el.innerHTML = `<option value="">${placeholder}</option>`;
}

async function onEcnlLeagueChange() {
  const leagueId = document.getElementById('ecnl-league')?.value;
  const conf = document.getElementById('ecnl-conference');
  if (!conf) return;
  resetEcnlSelect('ecnl-age', 'Select conference first…');
  resetEcnlSelect('ecnl-team', 'Select age group first…');
  const league = (window._ecnlLeagues || []).find(l => l.id === leagueId);
  if (!league) {
    conf.innerHTML = '<option value="">Select type first…</option>';
    return;
  }
  conf.innerHTML = '<option value="">Loading conferences…</option>';
  try {
    const { conferences } = await api('/ecnl/conferences?seasonId=' + encodeURIComponent(league.seasonId));
    conf.innerHTML = '<option value="">Select conference…</option>' +
      (conferences || []).map(c => `<option value="${c.id}">${c.name}</option>`).join('');
    if (!(conferences || []).length) {
      conf.innerHTML = '<option value="">No conferences returned — try another type</option>';
    }
  } catch (e) {
    conf.innerHTML = `<option value="">${e.message || 'Failed to load'}</option>`;
  }
}

async function onEcnlConferenceChange() {
  const leagueId = document.getElementById('ecnl-league')?.value;
  const eventId = document.getElementById('ecnl-conference')?.value;
  const ageSel = document.getElementById('ecnl-age');
  resetEcnlSelect('ecnl-team', 'Select age group first…');
  if (!ageSel) return;
  const league = (window._ecnlLeagues || []).find(l => l.id === leagueId);
  if (!league || !eventId) {
    ageSel.innerHTML = '<option value="">Select conference first…</option>';
    return;
  }
  ageSel.innerHTML = '<option value="">Loading ages…</option>';
  try {
    const { ages } = await api(
      '/ecnl/ages?orgId=' + encodeURIComponent(league.orgId || 13) +
      '&eventId=' + encodeURIComponent(eventId)
    );
    ageSel.innerHTML = '<option value="">Select age group…</option>' +
      (ages || []).map(a => `<option value="${a.id}">${a.name}</option>`).join('');
    if (!(ages || []).length) ageSel.innerHTML = '<option value="">No age groups found</option>';
  } catch (e) {
    ageSel.innerHTML = `<option value="">${e.message || 'Failed to load ages'}</option>`;
  }
}

async function onEcnlAgeChange() {
  const leagueId = document.getElementById('ecnl-league')?.value;
  const eventId = document.getElementById('ecnl-conference')?.value;
  const ageId = document.getElementById('ecnl-age')?.value;
  const teamSel = document.getElementById('ecnl-team');
  if (!teamSel) return;
  const league = (window._ecnlLeagues || []).find(l => l.id === leagueId);
  if (!league || !eventId || !ageId) {
    teamSel.innerHTML = '<option value="">Select age group first…</option>';
    return;
  }
  teamSel.innerHTML = '<option value="">Loading teams…</option>';
  try {
    const { teams } = await api(
      '/ecnl/teams?orgId=' + encodeURIComponent(league.orgId || 13) +
      '&seasonId=' + encodeURIComponent(league.seasonId) +
      '&eventId=' + encodeURIComponent(eventId) +
      '&ageId=' + encodeURIComponent(ageId)
    );
    window._ecnlTeams = teams || [];
    teamSel.innerHTML = '<option value="">Select team…</option>' +
      (teams || []).map(t => `<option value="${t.id}">${t.name}</option>`).join('');
    if (!(teams || []).length) teamSel.innerHTML = '<option value="">No teams found for this age</option>';
  } catch (e) {
    teamSel.innerHTML = `<option value="">${e.message || 'Failed to load teams'}</option>`;
  }
}

async function importEcnlSchedule(teamId) {
  const msg = document.getElementById('ecnl-import-msg');
  const leagueId = document.getElementById('ecnl-league')?.value;
  const eventId = document.getElementById('ecnl-conference')?.value;
  const ageId = document.getElementById('ecnl-age')?.value;
  const athleteTeamId = document.getElementById('ecnl-team')?.value;
  const label = document.getElementById('ecnl-label')?.value?.trim();
  const league = (window._ecnlLeagues || []).find(l => l.id === leagueId);
  const teamOpt = (window._ecnlTeams || []).find(t => String(t.id) === String(athleteTeamId));
  const teamName = teamOpt?.name || '';
  if (!league || !eventId || !ageId || !athleteTeamId) {
    toast('Select type, conference, age group, and team', 'error');
    return;
  }
  if (msg) msg.textContent = 'Importing from Athlete One / ECNL…';
  try {
    const res = await api('/teams/' + teamId + '/schedule/import-ecnl', {
      method: 'POST',
      body: JSON.stringify({
        orgId: league.orgId || 13,
        seasonId: league.seasonId,
        eventId,
        ageId,
        athleteTeamId,
        teamName,
        label: label || `${league.label} · ${teamName}`,
        pageUrl: league.pageUrl
      })
    });
    if (msg) msg.innerHTML = `<span class="text-pitch-700">${res.message || 'Done'}</span>`;
    toast(res.message || 'ECNL import finished');
    navigate('schedule');
  } catch (e) {
    if (msg) msg.innerHTML = `<span class="text-red-600">${e.message}</span>`;
    toast(e.message, 'error');
  }
}

function arrayBufferToBase64(buffer) {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

function xmlUnescapeClient(s) {
  return String(s || '')
    .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"').replace(/&#39;/g, "'");
}

function colIndexFromA1Client(ref) {
  const m = String(ref || '').match(/^([A-Z]+)/i);
  if (!m) return 0;
  let n = 0;
  for (const ch of m[1].toUpperCase()) n = n * 26 + (ch.charCodeAt(0) - 64);
  return Math.max(0, n - 1);
}

async function inflateRawClient(bytes) {
  if (typeof DecompressionStream === 'undefined') throw new Error('This browser cannot unpack Excel. Save the sheet as CSV.');
  const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

async function unzipPkzipClient(buffer) {
  const buf = new Uint8Array(buffer);
  const view = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
  const files = {};
  let i = 0;
  const td = new TextDecoder('utf-8');
  while (i <= buf.length - 30) {
    if (view.getUint32(i, true) !== 0x04034b50) { i += 1; continue; }
    const method = view.getUint16(i + 8, true);
    const compSize = view.getUint32(i + 18, true);
    const nameLen = view.getUint16(i + 26, true);
    const extraLen = view.getUint16(i + 28, true);
    const name = td.decode(buf.slice(i + 30, i + 30 + nameLen));
    const dataStart = i + 30 + nameLen + extraLen;
    if (dataStart + compSize > buf.length) break;
    const data = buf.slice(dataStart, dataStart + compSize);
    if (method === 0) files[name] = data;
    else if (method === 8) files[name] = await inflateRawClient(data);
    i = dataStart + compSize;
  }
  return files;
}

function parseXlsxSharedStringsClient(xml) {
  const list = [];
  const siRe = /<si\b[^>]*>([\s\S]*?)<\/si>/gi;
  let m;
  while ((m = siRe.exec(xml || '')) !== null) {
    const texts = [];
    const tRe = /<t\b[^>]*>([\s\S]*?)<\/t>/gi;
    let t;
    while ((t = tRe.exec(m[1])) !== null) texts.push(xmlUnescapeClient(t[1]));
    list.push(texts.join(''));
  }
  return list;
}

function parseXlsxSheetRowsClient(xml, shared) {
  const rows = [];
  const rowRe = /<row\b[^>]*>([\s\S]*?)<\/row>/gi;
  let row;
  while ((row = rowRe.exec(xml || '')) !== null) {
    const cells = [];
    const cellRe = /<c\b([^>]*)>([\s\S]*?)<\/c>/gi;
    let c;
    while ((c = cellRe.exec(row[1])) !== null) {
      const attrs = c[1];
      const inner = c[2];
      const ref = (attrs.match(/\br="([^"]+)"/) || [])[1] || '';
      const type = (attrs.match(/\bt="([^"]+)"/) || [])[1] || '';
      let val = '';
      if (type === 'inlineStr') {
        const t = inner.match(/<t\b[^>]*>([\s\S]*?)<\/t>/);
        val = t ? xmlUnescapeClient(t[1]) : '';
      } else {
        const v = inner.match(/<v\b[^>]*>([\s\S]*?)<\/v>/);
        val = v ? xmlUnescapeClient(v[1]) : '';
        if (type === 's') val = shared[parseInt(val, 10)] || '';
      }
      cells[colIndexFromA1Client(ref)] = val;
    }
    rows.push(cells);
  }
  return rows;
}

function parseCsvRowsClient(text) {
  const src = String(text || '').replace(/^\uFEFF/, '');
  const first = src.split(/\r?\n/).find((l) => l.trim()) || '';
  const delim = (first.match(/\t/g) || []).length > (first.match(/,/g) || []).length ? '\t' : ',';
  const rows = [];
  let row = [];
  let cell = '';
  let inQuotes = false;
  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (inQuotes) {
      if (ch === '"') {
        if (src[i + 1] === '"') { cell += '"'; i++; }
        else inQuotes = false;
      } else cell += ch;
    } else if (ch === '"') inQuotes = true;
    else if (ch === delim) { row.push(cell); cell = ''; }
    else if (ch === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; }
    else if (ch !== '\r') cell += ch;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows.filter((r) => r.some((c) => String(c || '').trim()));
}

function scheduleHeaderKeyClient(raw) {
  const t = String(raw || '').toLowerCase().replace(/[^a-z0-9]+/g, '');
  const map = {
    date: 'date', gamedate: 'date', datetime: 'datetime', kickoff: 'datetime',
    time: 'time', home: 'home', hometeam: 'home', away: 'away', awayteam: 'away',
    visitor: 'away', opponent: 'opponent', vs: 'opponent', opp: 'opponent',
    location: 'location', venue: 'location', field: 'location',
    result: 'result', results: 'result', score: 'result', scores: 'result',
    match: 'match', matchnumber: 'match',
    division: 'division', ha: 'ha', homeaway: 'ha'
  };
  if (map[t]) return map[t];
  if (t.includes('date')) return 'date';
  if (t.includes('opponent')) return 'opponent';
  if (t.includes('result') || t === 'score' || t === 'scores') return 'result';
  return null;
}

function formatScheduleDateTimeClient(rawDate, rawTime) {
  const dateStr = String(rawDate == null ? '' : rawDate).trim();
  const timeStr = String(rawTime == null ? '' : rawTime).trim();
  if (/^\d+(\.\d+)?$/.test(dateStr) && Number(dateStr) > 20000) {
    const epoch = Date.UTC(1899, 11, 30);
    const d = new Date(epoch + Math.round(Number(dateStr) * 86400000));
    if (timeStr && (/^\d*\.\d+$/.test(timeStr) || (Number(timeStr) > 0 && Number(timeStr) < 1))) {
      const tot = Math.round((Number(timeStr) % 1) * 24 * 60);
      d.setUTCHours(Math.floor(tot / 60), tot % 60, 0, 0);
    }
    return d.toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' });
  }
  const joined = [dateStr, timeStr].filter(Boolean).join(' ').trim();
  if (typeof formatCanonicalScheduleDateTime === 'function') {
    return formatCanonicalScheduleDateTime(joined) || joined;
  }
  const t = Date.parse(joined);
  if (Number.isFinite(t)) {
    return new Date(t).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' }).replace(/,(\s+\d{1,2}:)/, '$1');
  }
  return joined;
}

function parseScheduleTableRowsClient(rows, ourTeamName) {
  if (!rows || !rows.length) return [];
  let headerIdx = -1;
  let keys = [];
  for (let i = 0; i < Math.min(rows.length, 12); i++) {
    const mapped = (rows[i] || []).map(scheduleHeaderKeyClient);
    if (mapped.filter(Boolean).length >= 2) { headerIdx = i; keys = mapped; break; }
  }
  const games = [];
  const seen = new Set();
  const start = headerIdx >= 0 ? headerIdx + 1 : 0;
  for (let r = start; r < rows.length; r++) {
    const cells = rows[r] || [];
    if (!cells.some((c) => String(c || '').trim())) continue;
    let matchNum = '';
    let dateTime = '';
    let home = '';
    let away = '';
    let location = '';
    let resultRaw = '';
    if (headerIdx >= 0) {
      const get = (k) => {
        const idx = keys.indexOf(k);
        return idx >= 0 ? String(cells[idx] == null ? '' : cells[idx]).trim() : '';
      };
      matchNum = get('match');
      dateTime = get('datetime') || formatScheduleDateTimeClient(get('date'), get('time'));
      home = get('home');
      away = get('away');
      const opp = get('opponent');
      const ha = get('ha').toUpperCase();
      if ((!home || !away) && opp) {
        const us = ourTeamName || 'This team';
        if (ha.startsWith('A')) { home = opp; away = us; }
        else { home = us; away = opp; }
      }
      location = get('location');
      resultRaw = get('result');
    } else {
      const dateCol = cells.findIndex((c) => {
        const s = String(c || '').trim();
        return /^\d{4,5}(\.\d+)?$/.test(s) || Number.isFinite(Date.parse(s));
      });
      if (dateCol < 0) continue;
      matchNum = dateCol > 0 ? String(cells[dateCol - 1] || '').trim() : '';
      dateTime = formatScheduleDateTimeClient(cells[dateCol], '');
      home = String(cells[dateCol + 1] || '').trim();
      resultRaw = String(cells[dateCol + 2] || '').trim();
      away = String(cells[dateCol + 3] || '').trim();
      location = String(cells[dateCol + 4] || '').trim();
    }
    if (!home || !away) continue;
    const key = [matchNum, dateTime, home, away].join('|');
    if (seen.has(key)) continue;
    seen.add(key);
    const scoreMatch = String(resultRaw).match(/(\d+)\s*[-–]\s*(\d+)/);
    games.push({
      matchNumber: (matchNum.match(/\d{2,}/) || [])[0] || String(10000 + games.length),
      dateTime,
      homeTeam: home,
      awayTeam: away,
      location,
      result: scoreMatch ? scoreMatch[0] : '-'
    });
  }
  return games;
}

function parseIcsGamesClient(ics) {
  if (!/BEGIN:VEVENT/i.test(ics || '')) return [];
  const text = String(ics).replace(/\r\n/g, '\n').replace(/\n[ \t]/g, '');
  const games = [];
  const blocks = text.split(/BEGIN:VEVENT/i);
  for (const block of blocks) {
    if (!/END:VEVENT/i.test(block)) continue;
    const get = (key) => {
      const re = new RegExp('^' + key + '[^:\\n]*:(.*)$', 'im');
      const m = block.match(re);
      return m ? String(m[1]).replace(/\\n/g, ' ').replace(/\\,/g, ',').trim() : '';
    };
    const summary = get('SUMMARY');
    if (!summary) continue;
    const parts = parseIcsSummaryLineClient(summary);
    const loc = get('LOCATION');
    const raw = get('DTSTART');
    const dm = String(raw).match(/^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2}))?(Z)?/);
    let dateTime = summary;
    if (dm) {
      const iso = dm[7]
        ? `${dm[1]}-${dm[2]}-${dm[3]}T${dm[4] || '12'}:${dm[5] || '00'}:${dm[6] || '00'}Z`
        : `${dm[1]}-${dm[2]}-${dm[3]}T${dm[4] || '12'}:${dm[5] || '00'}:${dm[6] || '00'}`;
      const t = Date.parse(iso);
      if (Number.isFinite(t)) {
        dateTime = new Date(t).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' });
      }
    }
    games.push({
      matchNumber: parts.matchNumber || String(10000 + games.length),
      dateTime,
      homeTeam: parts.home || 'TBD',
      awayTeam: parts.away || 'TBD',
      location: loc || '',
      division: parts.league || '',
      result: '-'
    });
  }
  return games;
}

function scheduleGamesToTableHtml(games) {
  const rows = (games || []).map((g, i) => {
    const num = String(g.matchNumber || '').match(/\d{2,}/) ? String(g.matchNumber).match(/\d{2,}/)[0] : String(10000 + i);
    const esc = (s) => String(s || '').replace(/</g, '');
    return `<tr><td>${num}</td><td>${esc(g.dateTime)}</td><td>${esc(g.homeTeam)}</td><td>${esc(g.result || '-')}</td><td>${esc(g.awayTeam)}</td><td>${esc(g.location)}</td><td></td></tr>`;
  }).join('');
  return `<table>${rows}</table>`;
}

async function parseScheduleFileClient(fileName, buffer, ourTeamName) {
  const lower = String(fileName || '').toLowerCase();
  const bytes = new Uint8Array(buffer);
  const head = new TextDecoder('utf-8').decode(bytes.slice(0, 800));
  if (lower.endsWith('.ics') || /BEGIN:VCALENDAR/i.test(head) || /BEGIN:VEVENT/i.test(head)) {
    return parseIcsGamesClient(new TextDecoder('utf-8').decode(bytes));
  }
  if (lower.endsWith('.xlsx') || (bytes[0] === 0x50 && bytes[1] === 0x4b)) {
    const files = await unzipPkzipClient(buffer);
    const sheetName = Object.keys(files).sort().find((n) => /xl\/worksheets\/sheet\d+\.xml$/i.test(n));
    if (!sheetName) throw new Error('Could not read that Excel file. Save as CSV and try again.');
    const td = new TextDecoder('utf-8');
    const shared = parseXlsxSharedStringsClient(td.decode(files['xl/sharedStrings.xml'] || new Uint8Array()));
    const rows = parseXlsxSheetRowsClient(td.decode(files[sheetName]), shared);
    return parseScheduleTableRowsClient(rows, ourTeamName);
  }
  if (lower.endsWith('.xls') && bytes[0] !== 0x50) {
    throw new Error('Old .xls files are not supported. Save as .xlsx or CSV.');
  }
  return parseScheduleTableRowsClient(parseCsvRowsClient(new TextDecoder('utf-8').decode(bytes)), ourTeamName);
}

async function importScheduleFile(teamId) {
  const input = document.getElementById('sched-file');
  const file = input && input.files && input.files[0];
  const competition = document.getElementById('sched-competition')?.value || 'classic';
  const label = document.getElementById('sched-label')?.value?.trim();
  const msg = document.getElementById('schedule-import-msg');
  if (!file) { toast('Choose an .ics, Excel, or CSV file', 'error'); return; }
  if (file.size > 4 * 1024 * 1024) { toast('File is too large (max 4MB)', 'error'); return; }
  if (msg) msg.innerHTML = `<span class="text-slate-500">Importing…</span>`;
  try {
    const buf = await file.arrayBuffer();
    const payload = {
      fileName: file.name,
      contentBase64: arrayBufferToBase64(buf),
      competition,
      label: label || file.name
    };
    let res = null;
    try {
      res = await api('/teams/' + teamId + '/schedule/import-file', {
        method: 'POST',
        body: JSON.stringify(payload)
      });
    } catch (first) {
      if (first.status !== 404) throw first;
      try {
        res = await api('/teams/' + teamId + '/schedule/import', {
          method: 'POST',
          body: JSON.stringify(payload)
        });
      } catch (second) {
        if (second.status !== 404 && second.status !== 400) throw second;
        const teamName = (state.teams || []).find((t) => t.id === teamId)?.name
          || document.querySelector('h1')?.nextElementSibling?.textContent
          || 'This team';
        const games = await parseScheduleFileClient(file.name, buf, teamName);
        if (!games.length) throw new Error('No games found in that file.');
        res = await api('/teams/' + teamId + '/schedule/import', {
          method: 'POST',
          body: JSON.stringify({
            url: 'https://system.gotsport.com/org_event/events/1/schedules?team=1',
            pageHtml: scheduleGamesToTableHtml(games),
            competition,
            label: label || file.name
          })
        });
        res.imported = res.imported || games.length;
      }
    }
    if (res.nameMatch || res.nameConfirmed) toast(`Imported ${res.imported} game(s) — name OK`);
    else toast(`Imported ${res.imported} game(s) — confirm team name to count wins/losses`, 'error');
    navigate('schedule');
  } catch (e) {
    if (msg) msg.innerHTML = `<span class="text-red-600">${e.message}</span>`;
    toast(e.message, 'error');
  }
}

function onSchedTablePaste(e) {
  const html = e.clipboardData && e.clipboardData.getData('text/html');
  if (html && /<t[rdh]/i.test(html)) {
    e.preventDefault();
    e.target.value = html;
  }
}
window.onSchedTablePaste = onSchedTablePaste;

function pickSchedulePhoto() {
  document.getElementById('sched-photo-file')?.click();
}
window.pickSchedulePhoto = pickSchedulePhoto;

async function shrinkImageFileForUpload(file, maxEdge) {
  const url = URL.createObjectURL(file);
  try {
    const img = await loadImage(url);
    if (!img || !img.width) {
      const buf = await file.arrayBuffer();
      return { fileName: file.name, contentBase64: arrayBufferToBase64(buf) };
    }
    const edge = Math.max(img.width, img.height);
    const scale = edge > maxEdge ? maxEdge / edge : 1;
    const w = Math.max(1, Math.round(img.width * scale));
    const h = Math.max(1, Math.round(img.height * scale));
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0, w, h);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.78);
    return { fileName: (file.name || 'schedule').replace(/\.[a-z0-9]+$/i, '') + '.jpg', contentBase64: dataUrl };
  } finally {
    URL.revokeObjectURL(url);
  }
}

function renderSchedulePhotoPreview(teamId, games) {
  const host = document.getElementById('sched-photo-preview');
  if (!host) return;
  const rows = (games || []).map((g, i) => `
    <tr data-photo-row="${i}">
      <td class="p-2"><input class="input text-sm py-1 w-20" data-f="matchNumber" value="${escSched(g.matchNumber)}" /></td>
      <td class="p-2"><input class="input text-sm py-1 min-w-[10rem]" data-f="dateTime" value="${escSched(g.dateTime)}" /></td>
      <td class="p-2"><input class="input text-sm py-1 min-w-[10rem]" data-f="homeTeam" value="${escSched(g.homeTeam)}" /></td>
      <td class="p-2"><input class="input text-sm py-1 min-w-[10rem]" data-f="awayTeam" value="${escSched(g.awayTeam)}" /></td>
      <td class="p-2"><input class="input text-sm py-1 min-w-[8rem]" data-f="location" value="${escSched(g.location)}" /></td>
      <td class="p-2"><input class="input text-sm py-1 w-14" data-f="scoreHome" inputmode="numeric" value="${g.scoreHome == null ? '' : escSched(g.scoreHome)}" /></td>
      <td class="p-2"><input class="input text-sm py-1 w-14" data-f="scoreAway" inputmode="numeric" value="${g.scoreAway == null ? '' : escSched(g.scoreAway)}" /></td>
    </tr>`).join('');
  host.classList.remove('hidden');
  host.innerHTML = `
    <div class="p-3" style="background:var(--panel)">
      <p class="text-sm font-semibold mb-2" style="color:var(--fg)">Review games from the photo. Nothing is saved until you click Apply.</p>
      <table class="text-sm w-full" style="border-collapse:separate;border-spacing:0">
        <thead>
          <tr style="color:var(--muted)">
            <th class="p-2 text-left">Match #</th>
            <th class="p-2 text-left">Date / time</th>
            <th class="p-2 text-left">Home</th>
            <th class="p-2 text-left">Away</th>
            <th class="p-2 text-left">Venue</th>
            <th class="p-2 text-left">H</th>
            <th class="p-2 text-left">A</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
      <div class="flex flex-wrap gap-2 mt-3">
        <button type="button" class="btn btn-primary" onclick="applySchedulePhoto('${teamId}')">Apply</button>
        <button type="button" class="btn btn-secondary" onclick="cancelSchedulePhoto()">Cancel</button>
      </div>
    </div>`;
}

function readSchedulePhotoPreviewGames() {
  return [...document.querySelectorAll('#sched-photo-preview tr[data-photo-row]')].map((tr) => {
    const get = (f) => tr.querySelector(`[data-f="${f}"]`)?.value?.trim() || '';
    const sh = get('scoreHome');
    const sa = get('scoreAway');
    return {
      matchNumber: get('matchNumber'),
      dateTime: get('dateTime'),
      homeTeam: get('homeTeam'),
      awayTeam: get('awayTeam'),
      location: get('location'),
      scoreHome: sh === '' ? null : Number(sh),
      scoreAway: sa === '' ? null : Number(sa)
    };
  }).filter((g) => g.matchNumber || (g.homeTeam && g.awayTeam));
}

async function onSchedulePhotoChosen(teamId) {
  const input = document.getElementById('sched-photo-file');
  const file = input && input.files && input.files[0];
  const msg = document.getElementById('sched-photo-msg');
  if (!file) return;
  if (!/^image\/(jpeg|jpg|png)$/i.test(file.type) && !/\.(jpe?g|png)$/i.test(file.name)) {
    toast('Use a JPG or PNG', 'error');
    return;
  }
  if (file.size > 8 * 1024 * 1024) { toast('Photo is too large (max 8MB)', 'error'); return; }
  if (msg) msg.innerHTML = `<span style="color:var(--muted)">Reading photo…</span>`;
  try {
    const payload = await shrinkImageFileForUpload(file, 1600);
    const res = await api('/teams/' + teamId + '/schedule/ocr-preview', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
    renderSchedulePhotoPreview(teamId, res.games || []);
    if (msg) msg.innerHTML = `<span style="color:var(--muted)">Found ${res.count || (res.games || []).length} game(s). Edit if needed, then Apply.</span>`;
  } catch (e) {
    if (msg) msg.innerHTML = `<span class="text-red-600">${escSched(e.message)}</span>`;
    toast(e.message, 'error');
  } finally {
    if (input) input.value = '';
  }
}
window.onSchedulePhotoChosen = onSchedulePhotoChosen;

function cancelSchedulePhoto() {
  const host = document.getElementById('sched-photo-preview');
  const msg = document.getElementById('sched-photo-msg');
  if (host) { host.classList.add('hidden'); host.innerHTML = ''; }
  if (msg) msg.textContent = '';
}
window.cancelSchedulePhoto = cancelSchedulePhoto;

async function applySchedulePhoto(teamId) {
  const games = readSchedulePhotoPreviewGames();
  const msg = document.getElementById('sched-photo-msg');
  if (!games.length) { toast('No games to apply', 'error'); return; }
  if (msg) msg.innerHTML = `<span style="color:var(--muted)">Saving…</span>`;
  try {
    const res = await api('/teams/' + teamId + '/schedule/ocr-apply', {
      method: 'POST',
      body: JSON.stringify({ games })
    });
    toast(`Updated ${res.updated || 0}, added ${res.added || 0}`);
    navigate('schedule');
  } catch (e) {
    if (msg) msg.innerHTML = `<span class="text-red-600">${escSched(e.message)}</span>`;
    toast(e.message, 'error');
  }
}
window.applySchedulePhoto = applySchedulePhoto;

async function importScheduleSource(teamId) {
  const url = document.getElementById('sched-url')?.value?.trim();
  const competition = document.getElementById('sched-competition')?.value || 'classic';
  const label = document.getElementById('sched-label')?.value?.trim();
  const pageHtml = document.getElementById('sched-paste')?.value?.trim();
  const msg = document.getElementById('schedule-import-msg');
  if (!url) { toast('Paste a schedule URL', 'error'); return; }
  if (msg) msg.innerHTML = `<span class="text-slate-500">Importing…</span>`;
  try {
    const res = await api('/teams/' + teamId + '/schedule/import', {
      method: 'POST',
      body: JSON.stringify({ url, competition, label: label || undefined, pageHtml: pageHtml || undefined })
    });
    if (res.platform === 'gotsport') {
      if (res.nameMatch || res.nameConfirmed) toast(`Imported ${res.imported} game(s) — name OK`);
      else toast(`Imported ${res.imported} game(s) — confirm team name to count wins/losses`, 'error');
    } else toast('Link saved (open on source site for full ECNL/TGS pages)');
    navigate('schedule');
  } catch (e) {
    if (msg) msg.innerHTML = `<span class="text-red-600">${e.message}</span>`;
    toast(e.message, 'error');
  }
}

async function confirmScheduleName(teamId, sourceId) {
  try {
    const typedEl = document.getElementById('sched-name-typed-' + sourceId);
    const typed = typedEl && typedEl.value.trim();
    const picked = document.querySelector(`input[name="sched-name-${sourceId}"]:checked`);
    const confirmedName = typed || (picked && picked.value) || null;
    if (!confirmedName) {
      toast('Select or type the schedule team name that is yours', 'error');
      return;
    }
    await api('/teams/' + teamId + '/schedule/confirm-name', {
      method: 'POST',
      body: JSON.stringify({ sourceId, confirmedName })
    });
    toast('Mapped “' + confirmedName + '” — wins/losses will count');
    navigate('schedule');
  } catch (e) { toast(e.message, 'error'); }
}

async function syncScheduleSource(teamId, sourceId) {
  try {
    const sched = await api('/teams/' + teamId + '/schedule');
    const src = (sched.sources || []).find(s => s.id === sourceId);
    if (!src) return toast('Source not found', 'error');
    await api('/teams/' + teamId + '/schedule/import', {
      method: 'POST',
      body: JSON.stringify({ url: src.url, competition: src.competition, label: src.label, sourceId, archivePrevious: false })
    });
    toast('Synced');
    navigate('schedule');
  } catch (e) { toast(e.message, 'error'); }
}

async function setScheduleArchived(teamId, sourceId, archived) {
  try {
    await api('/teams/' + teamId + '/schedule/archive', {
      method: 'POST',
      body: JSON.stringify({ sourceId, archived })
    });
    toast(archived ? 'Archived (history kept)' : 'Restored to active');
    navigate('schedule');
  } catch (e) { toast(e.message, 'error'); }
}

async function deleteScheduleSource(teamId, sourceId) {
  if (!confirm('Permanently delete this schedule source and its games?')) return;
  try {
    await api('/teams/' + teamId + '/schedule', {
      method: 'DELETE',
      body: JSON.stringify({ sourceId })
    });
    toast('Source removed');
    navigate('schedule');
  } catch (e) { toast(e.message, 'error'); }
}

async function clearTeamSchedule(teamId) {
  if (!confirm('Remove ALL schedule sources for this team?')) return;
  try {
    await api('/teams/' + teamId + '/schedule', { method: 'DELETE', body: JSON.stringify({}) });
    toast('All schedules cleared');
    navigate('schedule');
  } catch (e) { toast(e.message, 'error'); }
}

async function renderShareCard(token) {
  const content = document.getElementById('content');
  content.innerHTML = `<div class="text-center py-12"><div class="inline-block w-8 h-8 border-4 border-pitch-500 border-t-transparent rounded-full animate-spin"></div></div>`;
  try {
    const res = await fetch('/api/share/' + token).then(r => r.json());
    if (res.error) throw new Error(res.error);
    const { player, team } = res;
    window._sharePlayer = player;
    window._shareTeam = team;
    content.innerHTML = `
      <div class="max-w-md mx-auto card p-6 text-center">
        <div class="text-xs uppercase tracking-widest text-slate-400 mb-2">Shared player card</div>
        ${team?.logoUrl ? `<img src="${team.logoUrl}" class="w-12 h-12 rounded-xl object-cover mx-auto mb-2" alt="" />` : ''}
        ${playerPhotoHtml(player, 'w-28 h-28 rounded-2xl object-cover mx-auto mb-3 shadow')}
        <h1 class="text-2xl font-bold">${player.name}</h1>
        <p class="text-slate-500 text-sm">${player.position} · ${team?.name || ''} ${team?.ageGroup || ''}</p>
        <div class="text-4xl font-extrabold text-pitch-600 my-4">${player.overallRating?.toFixed(1) || '—'}</div>
        <div class="player-match-tiles text-sm mb-4">
          <div class="snap-tile"><div class="lab">Goals</div><div class="val">${player.matchStats?.goals || 0}</div></div>
          <div class="snap-tile"><div class="lab">Assists</div><div class="val">${player.matchStats?.assists || 0}</div></div>
          <div class="snap-tile"><div class="lab">Apps</div><div class="val">${player.matchStats?.matches || 0}</div></div>
        </div>
        <div class="space-y-2 text-left text-sm mb-4">
          ${activeAttrKeys().map(a => {
            const v = player.attributes?.[a] || 0;
            return `<div><div class="flex justify-between mb-0.5"><span>${attrLabel(a)}</span><span class="font-mono">${v}</span></div>
              <div class="attr-bar"><div class="attr-fill bg-pitch-500" style="width:${v}%"></div></div></div>`;
          }).join('')}
        </div>
        <button class="btn btn-primary w-full mb-2" onclick="downloadTradingCard(window._sharePlayer, window._shareTeam || {})">Download trading card (PNG)</button>
        <p class="text-xs text-slate-400 mt-2">Powered by Foundation XI · Link expires in 7 days</p>
      </div>`;
  } catch (e) {
    content.innerHTML = `<div class="card p-8 text-center max-w-md mx-auto"><p class="text-red-500 mb-3">${e.message}</p><button class="btn btn-primary" onclick="navigate('home')">Go home</button></div>`;
  }
}

// ---------- Data loaders ----------
async function loadTeams() {
  const oid = (state.user && (state.user.role === 'admin' || (state.user.role === 'org_admin' && userRoleList(state.user).includes('admin'))))
    ? adminOrgFilterId()
    : '';
  const q = oid ? '?orgId=' + encodeURIComponent(oid) : '';
  const { teams } = await api('/teams' + q);
  state.teams = teams;
  return teams;
}

async function loadPlayers(teamId = null) {
  const qs = [];
  if (teamId) qs.push('teamId=' + encodeURIComponent(teamId));
  const oid = (state.user && (state.user.role === 'admin' || state.user.role === 'org_admin')) ? adminOrgFilterId() : '';
  if (oid) qs.push('orgId=' + encodeURIComponent(oid));
  const q = qs.length ? ('?' + qs.join('&')) : '';
  const { players } = await api('/players' + q);
  window._playerListCache = players;
  return players;
}

// ---------- Views ----------

function htmlEsc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;');
}

function photoBoxStyle(className) {
  const cls = String(className || '');
  const m = cls.match(/\bw-(\d+)\b/);
  const scale = {
    6: '1.5rem', 7: '1.75rem', 8: '2rem', 9: '2.25rem', 10: '2.5rem',
    11: '2.75rem', 12: '3rem', 14: '3.5rem', 16: '4rem', 20: '5rem',
    24: '6rem', 28: '7rem', 32: '8rem'
  };
  if (!m || !scale[m[1]]) return '';
  const dim = scale[m[1]];
  return `width:${dim};height:${dim};min-width:${dim};min-height:${dim};max-width:${dim};max-height:${dim};object-fit:cover;flex:0 0 ${dim}`;
}

function playerPhotoHtml(player, className) {
  const cls = ((className || 'w-10 h-10 rounded-xl object-cover shrink-0') + ' player-photo').trim();
  const box = photoBoxStyle(cls);
  const styleAttr = box ? ` style="${box}"` : '';
  if (player && player.photoUrl) {
    return `<img src="${htmlEsc(player.photoUrl)}" class="${cls}"${styleAttr} alt="" />`;
  }
  const label = (player && player.number != null && player.number !== '')
    ? player.number
    : String((player && player.name) || '?').charAt(0);
  const ph = box
    ? `${box};background:rgba(22,163,74,0.22);color:#86efac`
    : 'background:rgba(22,163,74,0.22);color:#86efac';
  return `<div class="${cls} flex items-center justify-center font-bold text-sm" style="${ph}">${htmlEsc(label)}</div>`;
}

function markBoxStyle(className, fallback) {
  const cls = String(className || '');
  let dim = fallback || '2.5rem';
  if (/\bw-6\b/.test(cls)) dim = '1.5rem';
  else if (/\bw-7\b/.test(cls)) dim = '1.75rem';
  else if (/\bw-8\b/.test(cls)) dim = '2rem';
  else if (/\bw-9\b/.test(cls)) dim = '2.25rem';
  else if (/\bw-10\b/.test(cls)) dim = '2.5rem';
  else if (/\bw-12\b/.test(cls)) dim = '3rem';
  else if (/\bw-14\b/.test(cls)) dim = '3.5rem';
  return `width:${dim};height:${dim};max-width:${dim};max-height:${dim};object-fit:contain;flex-shrink:0`;
}

function teamLogoHtml(team, className) {
  const cls = className || 'w-10 h-10 rounded-xl object-contain shrink-0';
  const box = markBoxStyle(cls, '2.5rem');
  if (team && team.logoUrl) {
    return `<img src="${htmlEsc(team.logoUrl)}" class="${cls}" style="${box}" alt="" />`;
  }
  const label = (team && (team.shortName || String(team.name || 'TM').slice(0, 2))) || 'TM';
  const color = (team && team.color) || '#16a34a';
  return `<div class="${cls} flex items-center justify-center text-white font-bold text-xs shadow" style="${box};background:${htmlEsc(color)}">${htmlEsc(label)}</div>`;
}

function orgLogoHtml(org, teams, className) {
  const cls = className || 'w-8 h-8 rounded-lg object-contain shrink-0';
  const box = markBoxStyle(cls, '2rem');
  if (org && org.logoUrl) {
    return `<img src="${htmlEsc(org.logoUrl)}" class="${cls}" style="${box}" alt="" />`;
  }
  const fromTeam = (teams || []).find((t) => t && org && t.orgId === org.id && t.logoUrl);
  if (fromTeam) return `<img src="${htmlEsc(fromTeam.logoUrl)}" class="${cls}" style="${box}" alt="" />`;
  return teamLogoHtml({ shortName: org && org.shortName, name: org && org.name, color: org && org.color }, cls);
}

function rateStatusLegendHtml() {
  return `<div class="rate-legend" role="note">
    <span><span class="rate-dot rated" aria-hidden="true"></span>Green = already rated</span>
    <span><span class="rate-dot unrated" aria-hidden="true"></span>Red = not rated yet</span>
  </div>`;
}

function rateRingValue(player, key) {
  const rs = rateSubsApi();
  const keeper = rs.GK_KEYS || ['shotStopping', 'distribution', 'command', 'positioning'];
  const isKeeper = keeper.indexOf(key) >= 0;
  const mains = (player && player.ratingMainsSummary) || {};
  if (isKeeper && mains[key] != null && mains[key] !== '') return Number(mains[key]) * 10;
  const mine = player && player.myLastRating && player.myLastRating.scores;
  if (isKeeper && mine && mine[key] != null && mine[key] !== '') return Number(mine[key]) * 10;
  const attrs = (player && player.attributes) || {};
  if (!isKeeper && attrs[key] != null && attrs[key] !== '') return Number(attrs[key]) || 0;
  if (mains[key] != null && mains[key] !== '') return Number(mains[key]) * 10;
  if (attrs[key] != null && attrs[key] !== '') return Number(attrs[key]) || 0;
  return 0;
}

function rateAttrRingHtml(player, key) {
  const n = Math.max(0, Math.min(100, Math.round(rateRingValue(player, key))));
  const col = n < 50 ? '#dc2626' : n < 65 ? '#f97316' : n < 80 ? '#eab308' : '#1fa33e';
  const r = 13;
  const c = 2 * Math.PI * r;
  const dash = (n / 100) * c;
  const rs = rateSubsApi();
  const lab = rs.labelFor ? rs.labelFor(key) : (attrLabel(key) || key);
  const name = String(player.name || '').replace(/'/g, "\\'");
  return `<button type="button" class="rate-attr-btn" title="${htmlEsc(lab)}" onclick="openRateAttrModal('${player.id}','${key}','${name}')">
    <svg class="rate-attr-ring" viewBox="0 0 36 36" width="36" height="36" aria-hidden="true">
      <circle cx="18" cy="18" r="${r}" fill="none" stroke="rgba(148,163,184,0.35)" stroke-width="4"></circle>
      <circle cx="18" cy="18" r="${r}" fill="none" stroke="${col}" stroke-width="4.5" stroke-linecap="round" stroke-dasharray="${dash.toFixed(2)} ${c.toFixed(2)}" transform="rotate(-90 18 18)"></circle>
      <text x="18" y="21.5" text-anchor="middle" font-size="9" font-weight="700" fill="currentColor">${n}</text>
    </svg>
    <span>${htmlEsc(lab)}</span>
  </button>`;
}

function rateAttrRingsHtml(player) {
  if (player && player.ratedLocked) return `<span class="text-xs font-semibold" style="color:#1fa33e">Rated</span>`;
  const keys = rateAttrsForPlayer(player);
  return `<div class="rate-attr-row">${keys.map((k) => rateAttrRingHtml(player, k)).join('')}</div>`;
}

function ratePlayerCardHtml(p, teams) {
  const team = (teams || []).find(t => t.id === p.teamId || (p.teamIds || []).includes(t && t.id));
  const rated = !!p.ratedByMe;
  return `
    <div class="rate-tile">
      <div class="rate-tile-head">
        ${playerPhotoHtml(p, 'rate-tile-photo')}
        <div class="min-w-0">
          <div class="rate-tile-name truncate">${p.name || ''}</div>
          <div class="rate-tile-meta">${p.number != null && p.number !== '' ? '#' + p.number + ' · ' : ''}${htmlEsc(playerPositionList(p).join(' · ') || p.position || team?.name || '')}</div>
          <div class="rate-tile-ovr">${p.overallRating != null ? Number(p.overallRating).toFixed(1) : '—'}</div>
        </div>
        <span class="rate-dot ${rated ? 'rated' : 'unrated'}" title="${rated ? 'Already rated' : 'Not rated yet'}"></span>
      </div>
      ${rateAttrRingsHtml(p)}
    </div>`;
}

function ratePlayersListHtml(players, teams) {
  if (!players.length) return `<div class="card p-6 text-slate-600">No teammates found to rate yet.</div>`;
  const long = players.length > 10 ? ' rate-scroll' : '';
  return `${rateStatusLegendHtml()}
    <div class="card overflow-x-auto theme-panel rate-list${long}">
      <table class="w-full text-sm min-w-[520px]">
        <thead class="text-left">
          <tr>
            <th class="px-4 py-3">#</th>
            <th class="px-4 py-3">Player</th>
            <th class="px-4 py-3">Position</th>
            <th class="px-4 py-3 text-center">Overall</th>
            <th class="px-4 py-3"></th>
          </tr>
        </thead>
        <tbody class="divide-y divide-white/5">
          ${players.map((p) => {
            const rated = !!p.ratedByMe;
            return `<tr>
              <td class="px-4 py-3 font-mono">${p.number != null && p.number !== '' ? p.number : '—'}</td>
              <td class="px-4 py-3">
                <div class="flex items-center gap-2 min-w-0">${playerPhotoHtml(p, 'w-8 h-8 rounded-full object-cover shrink-0')}
                  <span class="font-semibold truncate">${p.name || ''}</span>
                  <span class="rate-dot ${rated ? 'rated' : 'unrated'}"></span>
                </div>
              </td>
              <td class="px-4 py-3 text-slate-400">${htmlEsc(playerPositionList(p).join(' · ') || '—')}</td>
              <td class="px-4 py-3 text-center font-bold roster-accent">${p.overallRating != null ? Number(p.overallRating).toFixed(1) : '—'}</td>
              <td class="px-4 py-3 text-right rate-attr-cell">${rateAttrRingsHtml(p)}</td>
            </tr>`;
          }).join('')}
        </tbody>
      </table>
    </div>`;
}

function ratePlayersGridHtml(players, teams) {
  if (!players.length) return `<div class="card p-6 text-slate-600">No teammates found to rate yet.</div>`;
  return `${rateStatusLegendHtml()}
    <div class="rate-tile-grid">
      ${players.map(p => ratePlayerCardHtml(p, teams)).join('')}
    </div>`;
}

function rateViewToggleHtml() {
  const view = state._rateView || loadPrefs().rateView || 'tiles';
  return `<div class="roster-head-tools">
    <button type="button" class="btn text-xs ${view==='tiles'?'btn-primary':'btn-secondary'}" onclick="setLayoutView('rateView','tiles')">Cards</button>
    <button type="button" class="btn text-xs ${view==='list'?'btn-primary':'btn-secondary'}" onclick="setLayoutView('rateView','list')">List</button>
  </div>`;
}

function ratePlayersPanelHtml(players, teams) {
  const view = state._rateView || loadPrefs().rateView || 'tiles';
  return view === 'list' ? ratePlayersListHtml(players, teams) : ratePlayersGridHtml(players, teams);
}

async function renderRate() {
  const content = document.getElementById('content');
  content.innerHTML = `<div class="text-center py-12"><div class="inline-block w-8 h-8 border-4 border-pitch-500 border-t-transparent rounded-full animate-spin"></div></div>`;
  try {
    if (!state.user) {
      content.innerHTML = `<div class="card p-8 text-center max-w-lg mx-auto" style="background:#fff;color:#0f172a">
        <h1 class="text-xl font-bold mb-2">Ratings are private</h1>
        <p class="text-slate-500 text-sm mb-4">Sign in to rate teammates.</p>
        <button type="button" class="btn btn-primary" onclick="showLogin()">Sign in</button>
      </div>`;
      return;
    }
    let teamId = (typeof resolveUserTeamId === 'function' ? resolveUserTeamId() : null) || state.user.teamId;
    const [teams, playersRaw] = await Promise.all([
      loadTeams().catch(() => []),
      loadPlayers(teamId).catch(() => [])
    ]);
    let players = playersRaw || [];
    if (roleIsPlayerLike(state.user.role)) {
      players = players.filter(p => p.id !== state.user.playerId);
    }
    window._ratePlayers = players;
    const myTeam = (teams || []).find(t => t.id === teamId);
    const asCoach = roleCanCoachTools(state.user.role);
    content.innerHTML = `
      <div class="roster-head mb-6" style="color:var(--fg)">
        <div class="roster-head-copy">
          <h1 class="text-2xl font-bold">${asCoach ? 'Rate players' : 'Rate teammates'} ${myTeam ? '— ' + myTeam.name : ''}</h1>
          <p class="text-slate-500 text-sm mt-1">Tap an attribute circle to rate it. Coach ratings count 3× · teammate 1×.</p>
        </div>
        ${rateViewToggleHtml()}
      </div>
      ${ratePlayersPanelHtml(players, teams || [])}
    `;
  } catch (e) {
    content.innerHTML = `<div class="card p-8 text-center text-red-600">${e.message}</div>`;
  }
}

function findCachedPlayer(playerId) {
  const pools = [window._playerListCache, window._rosterPlayers, window._ratePlayers];
  for (let i = 0; i < pools.length; i++) {
    const list = pools[i];
    if (!Array.isArray(list)) continue;
    const hit = list.find((p) => p && p.id === playerId);
    if (hit) return hit;
  }
  return null;
}

function rateSubsApi() {
  return window.FXIRateSubs || {};
}

function rateAttrsForPlayer(player) {
  const rs = rateSubsApi();
  const gk = playerIsGK(player);
  const field = (rs.FIELD_KEYS || (typeof ATTRS !== 'undefined' ? ATTRS : ['pace', 'shooting', 'passing', 'dribbling', 'defending', 'physical', 'vision', 'stamina'])).slice();
  const keeper = (rs.GK_KEYS || ['shotStopping', 'distribution', 'command', 'positioning']).slice();
  const coach = !!(state.user && roleCanCoachTools(state.user.role));
  if (gk && coach) return field.concat(keeper);
  if (rs.mainKeys) return rs.mainKeys(gk);
  return gk ? keeper : field;
}

function seedRateDraft(player, playerName) {
  const rs = rateSubsApi();
  const gk = playerIsGK(player);
  const attrs = rateAttrsForPlayer(player);
  const last = (player && player.myLastRating) || {};
  const lastScores = last.scores || {};
  const scores = {};
  attrs.forEach((a) => {
    scores[a] = rs.clampScore ? rs.clampScore(lastScores[a], 5) : (Number.isFinite(Number(lastScores[a])) ? Math.max(1, Math.min(10, Math.round(Number(lastScores[a])))) : 5);
  });
  const subs = {};
  const lastSubs = last.subs && typeof last.subs === 'object' ? last.subs : {};
  const cat = rs.catalog ? rs.catalog(gk) : {};
  Object.keys(cat).forEach((attr) => {
    const src = lastSubs[attr];
    if (!src || typeof src !== 'object') return;
    const row = {};
    (cat[attr] || []).forEach((d) => {
      const n = Number(src[d.key]);
      if (!Number.isFinite(n)) return;
      row[d.key] = Math.max(1, Math.min(10, Math.round(n)));
    });
    if (Object.keys(row).length) subs[attr] = row;
  });
  return {
    playerId: player && player.id,
    playerName: playerName || (player && player.name) || 'player',
    gk,
    attrs,
    scores,
    subs,
    comment: last.comment || ''
  };
}

function onRateMainInput(attr, el) {
  const v = Number(el && el.value);
  if (state._rateDraft && state._rateDraft.scores) state._rateDraft.scores[attr] = v;
  const rs = rateSubsApi();
  const lab = rs.labelFor ? rs.labelFor(attr) : attr;
  const valEl = document.getElementById('rate-val-' + attr);
  if (valEl) valEl.textContent = lab + ': ' + v;
}

function closeRateSubSheet() {
  const sheet = document.getElementById('rate-sub-sheet');
  if (sheet) {
    sheet.hidden = true;
    sheet.innerHTML = '';
  }
}

function openRateSubSheet(attr) {
  const draft = state._rateDraft;
  if (!draft) return;
  const rs = rateSubsApi();
  const defs = rs.subDefs ? rs.subDefs(attr, draft.gk) : [];
  if (!defs.length) return;
  const lab = rs.labelFor ? rs.labelFor(attr) : attr;
  const parent = Number(draft.scores[attr]);
  const fallback = Number.isFinite(parent) ? parent : 5;
  const saved = (draft.subs && draft.subs[attr]) || {};
  const sheet = document.getElementById('rate-sub-sheet');
  if (!sheet) return;
  sheet.innerHTML = `
    <div class="player-modal-head rate-sub-head">
      <button type="button" class="rate-sub-back" onclick="closeRateSubSheet()" aria-label="Back">←</button>
      <div>
        <h2 class="text-lg font-bold">${htmlEsc(lab)} — sub attributes</h2>
        <p class="text-xs" style="color:var(--muted)">1 = needs work · 10 = excellent</p>
      </div>
    </div>
    <div class="player-modal-body space-y-3">
      ${defs.map((d) => {
        const v = Number.isFinite(Number(saved[d.key])) ? Number(saved[d.key]) : fallback;
        return `
          <div class="rate-slider-row">
            <div class="rate-slider-head">
              <span class="rate-slider-lab">${htmlEsc(d.label)}</span>
              <span class="rate-slider-val" id="rate-sub-val-${htmlEsc(d.key)}">${v}</span>
            </div>
            <input type="range" min="1" max="10" step="1" value="${v}" class="w-full ss-range" id="rate-sub-${htmlEsc(d.key)}"
              oninput="document.getElementById('rate-sub-val-${htmlEsc(d.key)}').textContent=this.value" />
          </div>`;
      }).join('')}
      <p class="rate-sub-note"><span class="rate-sub-note-icon" aria-hidden="true">i</span> Overall follows the sub average unless you move this slider.</p>
    </div>
    <div class="player-modal-foot rate-sub-foot">
      <button type="button" class="btn btn-primary flex-1" onclick="saveRateSubSheet('${htmlEsc(attr)}')">Save sub attributes</button>
      <button type="button" class="btn btn-secondary" onclick="closeRateSubSheet()">Back</button>
    </div>`;
  sheet.hidden = false;
}

function saveRateSubSheet(attr) {
  const draft = state._rateDraft;
  const rs = rateSubsApi();
  if (!draft || !rs.subDefs) return;
  const defs = rs.subDefs(attr, draft.gk);
  const row = {};
  const vals = [];
  defs.forEach((d) => {
    const el = document.getElementById('rate-sub-' + d.key);
    const v = rs.clampScore(el ? el.value : 5, 5);
    row[d.key] = v;
    vals.push(v);
  });
  draft.subs = draft.subs || {};
  draft.subs[attr] = row;
  const avg = rs.averageSubs(vals);
  if (avg != null) {
    draft.scores[attr] = avg;
    const slider = document.getElementById('rate-score-' + attr);
    if (slider) slider.value = String(avg);
    const lab = rs.labelFor(attr);
    const valEl = document.getElementById('rate-val-' + attr);
    if (valEl) valEl.textContent = lab + ': ' + avg;
  }
  closeRateSubSheet();
}

async function openRateModal(playerId, playerName) {
  const existing = document.getElementById('rate-modal');
  if (existing) existing.remove();
  let player = findCachedPlayer(playerId);
  if (!player) {
    try {
      const teamId = (typeof resolveUserTeamId === 'function' ? resolveUserTeamId() : null) || state.user?.teamId;
      const list = await loadPlayers(teamId);
      player = (list || []).find((p) => p.id === playerId) || player;
    } catch (_) {}
  }
  if (!player) {
    try {
      const r = await api('/players/' + playerId);
      player = r && r.player;
    } catch (_) {}
  }
  if (!player) player = { id: playerId, name: playerName };
  const draft = seedRateDraft(player, playerName || player.name);
  state._rateDraft = draft;
  const rs = rateSubsApi();
  const modal = document.createElement('div');
  modal.id = 'rate-modal';
  modal.onclick = (e) => { if (e.target === modal) modal.remove(); };
  modal.innerHTML = `
    <div class="player-modal-panel">
      <div class="player-modal-head">
        <h2 class="text-lg font-bold">Rate ${htmlEsc(draft.playerName)}</h2>
        <p class="text-xs" style="color:var(--muted)">1 = needs work · 10 = excellent</p>
      </div>
      <div class="player-modal-body space-y-3">
        ${draft.attrs.map((a) => {
          const lab = rs.labelFor ? rs.labelFor(a) : (attrLabel(a) || a);
          const hintText = rs.hintFor ? rs.hintFor(a) : (ATTR_RATE_HINTS[a] || '');
          const hint = hintText ? ` <span class="rate-slider-hint">(${htmlEsc(hintText)})</span>` : '';
          const v = draft.scores[a];
          return `
          <div class="rate-slider-row">
            <div class="rate-slider-head">
              <span class="rate-slider-lab">${htmlEsc(lab)}${hint}</span>
            </div>
            <input type="range" min="1" max="10" step="1" value="${v}" class="w-full ss-range" id="rate-score-${a}"
              oninput="onRateMainInput('${a}', this)" />
            <div class="rate-slider-foot">
              <span class="rate-slider-val" id="rate-val-${a}">${htmlEsc(lab)}: ${v}</span>
              <button type="button" class="rate-sub-btn" onclick="openRateSubSheet('${a}')">Sub</button>
            </div>
          </div>`;
        }).join('')}
        <label class="label">Comment (optional)</label>
        <textarea id="rate-comment" class="input" rows="2" placeholder="Quick note…">${htmlEsc(draft.comment)}</textarea>
      </div>
      <div class="player-modal-foot">
        <button type="button" class="btn btn-primary flex-1" onclick="submitRate('${htmlEsc(playerId)}')">Submit rating</button>
        <button type="button" class="btn btn-secondary" onclick="document.getElementById('rate-modal')?.remove()">Cancel</button>
      </div>
      <div id="rate-sub-sheet" class="rate-sub-sheet" hidden></div>
    </div>`;
  document.body.appendChild(attachModalBackdropClose(modal));
}

async function openRateAttrModal(playerId, attr, playerName) {
  const existing = document.getElementById('rate-modal');
  if (existing) existing.remove();
  let player = findCachedPlayer(playerId);
  if (!player) {
    try {
      const r = await api('/players/' + playerId);
      player = r && r.player;
    } catch (_) {}
  }
  if (!player) player = { id: playerId, name: playerName };
  const draft = seedRateDraft(player, playerName || player.name);
  state._rateDraft = draft;
  const rs = rateSubsApi();
  const lab = rs.labelFor ? rs.labelFor(attr) : (attrLabel(attr) || attr);
  const hintText = rs.hintFor ? rs.hintFor(attr) : (ATTR_RATE_HINTS[attr] || '');
  const v = draft.scores[attr] != null ? draft.scores[attr] : 5;
  const modal = document.createElement('div');
  modal.id = 'rate-modal';
  modal.className = 'fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4';
  modal.innerHTML = `
    <div class="card w-full max-w-md" role="dialog" onclick="event.stopPropagation()">
      <h2 class="text-lg font-bold mb-1">Rate ${htmlEsc(lab)}</h2>
      <p class="text-sm mb-3" style="color:var(--muted)">${htmlEsc(draft.playerName)}${hintText ? ' · ' + htmlEsc(hintText) : ''}</p>
      <div class="rate-slider-row">
        <input type="range" min="1" max="10" step="1" value="${v}" class="w-full ss-range" id="rate-score-${attr}"
          oninput="onRateMainInput('${attr}', this)" />
        <div class="rate-slider-foot">
          <span class="rate-slider-val" id="rate-val-${attr}">${htmlEsc(lab)}: ${v}</span>
          <button type="button" class="rate-sub-btn" onclick="openRateSubSheet('${attr}')">Sub attributes</button>
        </div>
      </div>
      <label class="label mt-3">Comment (optional)</label>
      <textarea id="rate-comment" class="input" rows="2" placeholder="Quick note…">${htmlEsc(draft.comment)}</textarea>
      <div class="flex gap-2 mt-4">
        <button type="button" class="btn btn-primary flex-1" onclick="submitRate('${htmlEsc(playerId)}')">Save</button>
        <button type="button" class="btn btn-secondary" onclick="document.getElementById('rate-modal')?.remove()">Cancel</button>
      </div>
      <div id="rate-sub-sheet" class="rate-sub-sheet" hidden></div>
    </div>`;
  document.body.appendChild(modal);
}
window.openRateAttrModal = openRateAttrModal;

async function submitRate(playerId) {
  const draft = state._rateDraft;
  const rs = rateSubsApi();
  const attrs = (draft && draft.attrs) || rateAttrsForPlayer(findCachedPlayer(playerId));
  const scores = {};
  attrs.forEach((a) => {
    const el = document.getElementById('rate-score-' + a);
    const raw = el ? el.value : (draft && draft.scores && draft.scores[a]);
    scores[a] = rs.clampScore ? rs.clampScore(raw, 5) : (Number(raw) || 5);
  });
  const comment = document.getElementById('rate-comment')?.value || '';
  const subs = (draft && draft.subs) || {};
  try {
    await api('/rate', {
      method: 'POST',
      body: JSON.stringify({
        playerId,
        scores,
        subs,
        comment,
        teamId: (typeof getScopedTeamId === 'function' ? getScopedTeamId() : null) || (findCachedPlayer(playerId) && findCachedPlayer(playerId).teamId) || null,
        rater: state.user?.name || state.user?.username
      })
    });
    toast('Rating submitted');
    document.getElementById('rate-modal')?.remove();
    state._rateDraft = null;
    if (state.currentView === 'ratings') navigate('ratings');
    else if (state.currentView === 'roster') navigate('roster');
    else navigate('rate');
  } catch (e) {
    toast(e.message, 'error');
  }
}

async function renderCompare() {
  const content = document.getElementById('content');
  content.innerHTML = `<div class="text-center py-12"><div class="inline-block w-8 h-8 border-4 border-pitch-500 border-t-transparent rounded-full animate-spin"></div></div>`;
  try {
    const teamId = (typeof resolveUserTeamId === 'function' ? resolveUserTeamId() : null) || state.user?.teamId;
    const players = await loadPlayers(teamId);
    if (!players.length) {
      content.innerHTML = `<div class="card p-8 text-center text-slate-600">No players to compare.</div>`;
      return;
    }
    content.innerHTML = `
      <div class="mb-4" style="color:var(--fg)">
        <h1 class="text-2xl font-bold">Compare players</h1>
        <p class="text-sm text-slate-500">Select up to 4 players</p>
      </div>
      <div class="card p-4 mb-4" style="background:#fff;color:#0f172a">
        <div class="grid sm:grid-cols-2 gap-3 mb-3">
          ${[0,1,2,3].map(i => `
            <select id="cmp-p${i}" class="input">
              <option value="">— Player ${i + 1} —</option>
              ${players.map(p => `<option value="${p.id}">${p.name} (#${p.number || '—'})</option>`).join('')}
            </select>
          `).join('')}
        </div>
        <button type="button" class="btn btn-primary" onclick="runCompareChart()">Show comparison</button>
      </div>
      <div class="card p-4" style="background:#fff">
        <div class="h-80 relative dash-chart"><canvas id="cmpRadar"></canvas></div>
      </div>`;
    window._cmpPlayers = players;
  } catch (e) {
    content.innerHTML = `<div class="card p-8 text-center text-red-600">${e.message}</div>`;
  }
}

function runCompareChart() {
  const players = window._cmpPlayers || [];
  const ids = [0,1,2,3].map(i => document.getElementById('cmp-p' + i)?.value).filter(Boolean);
  const selected = ids.map(id => players.find(p => p.id === id)).filter(Boolean);
  if (!selected.length) { toast('Pick at least one player', 'error'); return; }
  const colors = ['#16a34a', '#2563eb', '#f59e0b', '#a855f7'];
  const canvas = document.getElementById('cmpRadar');
  if (!canvas || !window.Chart || !chartsOn()) return;
  if (state.charts.cmpRadar) { try { state.charts.cmpRadar.destroy(); } catch (_) {} }
  state.charts.cmpRadar = new Chart(canvas, {
    type: 'radar',
    data: {
      labels: activeAttrKeys().map(a => attrLabel(a) || a),
      datasets: selected.map((p, i) => {
        const pal = ssRadarFill(i);
        return {
          label: p.name,
          data: activeAttrKeys().map(a => p.attributes?.[a] || 0),
          borderColor: pal.stroke,
          backgroundColor: pal.fill,
          pointBackgroundColor: pal.point,
          borderWidth: 2
        };
      })
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: ssRadarScale(),
      plugins: { legend: { position: 'bottom', labels: { color: '#94a3b8', boxWidth: 10 } } }
    }
  });
}

function moneyUsd(n) {
  return '$' + (Number(n) || 0).toFixed(2);
}

function bindSplashLoginOnLanding() {
  const form = document.getElementById('splash-login-form');
  if (!form || form.dataset.boundLogin === '1') return;
  form.dataset.boundLogin = '1';
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    e.stopPropagation();
    doLogin(e);
  });
  form.querySelectorAll('input').forEach((inp) => {
    inp.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        doLogin(e);
      }
    });
  });
}

function extraTeamsUsd(teamCount) {
  const n = Math.max(0, Math.round(Number(teamCount) || 0));
  let extra = 0;
  for (let t = 9; t <= n; t++) extra += t <= 16 ? 35 : 25;
  return extra;
}

function coreClubUsd() {
  return 395;
}

async function refreshLandingQuote() {
  const founding = await fetch(API + '/public/founding').then(r => r.json()).catch(() => ({ used: 0, cap: 10, remaining: 10 }));
  state._founding = founding;
  const fs = formatFoundingSeats(founding);
  const banner = document.getElementById('founding-banner');
  if (banner) {
    if (fs.closed) {
      banner.innerHTML = `<p class="font-display font-bold uppercase">Founding closed — $395/mo</p>
        <p class="text-sm mt-1 land-muted">Founding is full. New clubs are Core Club ($395/mo includes 8 teams).</p>`;
    } else if (fs.showPublicCount) {
      banner.innerHTML = `<p class="font-display font-bold uppercase">Founding: $95/mo for life</p>
        <p class="text-sm mt-1 land-muted">${fs.remaining} of ${fs.cap} founding seats remaining (${fs.usedLabel}). Still 8 teams included; extra teams $35 / $25. Cancel after the 10 are filled and core is $395 + extras.</p>`;
    } else {
      banner.innerHTML = `<p class="font-display font-bold uppercase">Founding: $95/mo for life</p>
        <p class="text-sm mt-1 land-muted">First ${fs.cap} clubs, $95/mo for life, still only 8 teams included. Extra teams $35 (9–16) then $25 (17+). After the 10 are filled, new clubs pay $395 + extras.</p>`;
    }
  }
  const row = document.getElementById('start-founding-row');
  if (row) {
    row.innerHTML = fs.closed
      ? `<p class="text-sm land-muted">Founding closed — checkout is Core Club $395/mo (8 teams included).</p>`
      : `<label class="flex items-center gap-2 text-sm"><input id="start-founding" type="checkbox" checked onchange="refreshLandingQuote()" /> Founding $95/mo for life${fs.showPublicCount ? ' (' + fs.remaining + ' of ' + fs.cap + ' seats left)' : ''} — still 8 teams included</label>`;
  }
  const foundingOn = !fs.closed && !!document.getElementById('start-founding')?.checked;
  const msg = !!(document.getElementById('land-addon-msg')?.checked || document.getElementById('start-addon-msg')?.checked);
  const nut = !!(document.getElementById('land-addon-nut')?.checked || document.getElementById('start-addon-nut')?.checked);
  const inv = !!(document.getElementById('land-addon-inv')?.checked || document.getElementById('start-addon-inv')?.checked);
  const ev = !!(document.getElementById('land-addon-ev')?.checked || document.getElementById('start-addon-ev')?.checked);
  if (document.getElementById('start-addon-msg') && document.getElementById('land-addon-msg') && document.activeElement && document.activeElement.id && document.activeElement.id.startsWith('start-addon')) {
    document.getElementById('land-addon-msg').checked = document.getElementById('start-addon-msg').checked;
    document.getElementById('land-addon-nut').checked = document.getElementById('start-addon-nut').checked;
    document.getElementById('land-addon-inv').checked = document.getElementById('start-addon-inv').checked;
    if (document.getElementById('land-addon-ev') && document.getElementById('start-addon-ev')) {
      document.getElementById('land-addon-ev').checked = document.getElementById('start-addon-ev').checked;
    }
  }
  const landTeamsEl = document.getElementById('land-teams');
  const startTeamsEl = document.getElementById('start-teams');
  if (landTeamsEl && startTeamsEl && document.activeElement && document.activeElement.id === 'start-teams') {
    landTeamsEl.value = startTeamsEl.value;
  } else if (landTeamsEl && startTeamsEl && document.activeElement && document.activeElement.id === 'land-teams') {
    startTeamsEl.value = landTeamsEl.value;
  }
  const teams = Number((startTeamsEl && startTeamsEl.value) || (landTeamsEl && landTeamsEl.value) || 8);
  const extras = extraTeamsUsd(teams);
  const base = foundingOn ? 95 : coreClubUsd();
  let addons = (msg ? 30 : 0) + (nut ? 30 : 0) + (inv ? 100 : 0);
  if (msg && nut && inv) addons = 140;
  if (ev) addons += 100;
  const monthly = base + extras + addons;
  const mo = document.getElementById('land-monthly');
  if (mo) {
    const extraBit = extras ? ' + extra teams $' + extras : '';
    mo.textContent = '$' + monthly + '/mo';
    const detail = document.getElementById('land-monthly-detail');
    if (detail) detail.textContent = (foundingOn ? 'Founding $95' : 'Core Club $395') + ' (8 teams)' + extraBit + (addons ? ' + add-ons $' + addons : '');
  }
  const sq = document.getElementById('start-quote');
  if (sq) {
    sq.textContent = (foundingOn ? 'Founding $95' : 'Core Club $395') + ' includes 8 teams' + (extras ? ' + extra teams $' + extras : '') + (addons ? ' + add-ons $' + addons : '') + ' = $' + monthly + '/mo. ACH (bank) first, card as backup. Extra teams snapshot before invoice — no mid-cycle prorate.';
  }
}

async function submitStartClub(e) {
  if (e) e.preventDefault();
  const orgName = document.getElementById('start-org')?.value.trim();
  const adminName = document.getElementById('start-name')?.value.trim();
  const email = document.getElementById('start-email')?.value.trim();
  const password = document.getElementById('start-pass')?.value || '';
  const confirm = document.getElementById('start-pass2')?.value || '';
  const err = document.getElementById('start-error');
  if (err) { err.classList.add('hidden'); err.textContent = ''; }
  try {
    const res = await api('/billing/checkout', {
      method: 'POST',
      body: JSON.stringify({
        orgName,
        city: document.getElementById('start-city')?.value.trim() || '',
        state: document.getElementById('start-state')?.value.trim() || '',
        adminName,
        email,
        password,
        passwordConfirm: confirm,
        founding: !!document.getElementById('start-founding')?.checked,
        featureMessages: !!document.getElementById('start-addon-msg')?.checked,
        featureNutrition: !!document.getElementById('start-addon-nut')?.checked,
        featureInvoicing: !!document.getElementById('start-addon-inv')?.checked,
        featureEvents: !!document.getElementById('start-addon-ev')?.checked,
        origin: location.origin
      })
    });
    if (res.url) {
      location.href = res.url;
      return;
    }
    if (res.token && res.user) {
      state.token = res.token;
      state.user = res.user;
      localStorage.setItem('ss_token', res.token);
      try {
        const me = await api('/me');
        if (me.user) state.user = { ...me.user, accessTeamIds: me.accessTeamIds || [] };
        state.billing = me.billing || null;
      } catch (_) {}
      hideLogin();
      applyPrefs();
      updateAuthUI();
      toast(res.message || 'Club created');
      navigate('admin');
    }
  } catch (e) {
    if (err) {
      err.textContent = e.message || 'Could not start club';
      err.classList.remove('hidden');
    }
    toast(e.message || 'Could not start club', 'error');
  }
}

async function applyBillingClaim() {
  const params = new URLSearchParams(location.search);
  if (params.get('billing') === 'ok' && !params.get('claim')) {
    try { history.replaceState({}, '', location.pathname); } catch (_) {}
    if (state.token) {
      await checkAuth();
      toast('Payment received');
      goHomeDashboard();
      return true;
    }
    return false;
  }
  const claim = params.get('claim');
  if (params.get('billing') !== 'ok' || !claim) return false;
  try {
    const res = await api('/billing/claim', { method: 'POST', body: JSON.stringify({ claim }) });
    if (res.token && res.user) {
      state.token = res.token;
      state.user = res.user;
      localStorage.setItem('ss_token', res.token);
      history.replaceState({}, '', location.pathname);
      const me = await api('/me').catch(() => null);
      if (me && me.user) state.user = { ...me.user, accessTeamIds: me.accessTeamIds || [] };
      state.billing = me && me.billing;
      updateAuthUI();
      toast('Payment received — welcome');
      navigate('admin');
      return true;
    }
  } catch (e) {
    toast(e.message || 'Could not finish signup', 'error');
  }
  return false;
}

const LAND_TOPICS = {
  General: 'Coach: Bring water and both kits. This stays in General so game-day changes do not get buried.',
  Games: 'Saturday kickoff is 9:00. Warmups at 8:30 on Field 2. Parents see the time without closing an ad.',
  Practice: 'Tuesday practice is 6:00 at North Park. Carpool notes stay in this topic.',
  Finance: 'Uniform balance is in Finance. It does not sit on top of the lineup thread.'
};

const LAND_STEPS = [
  ['Formation Builder', 'Build the lineup from rostered players. Each player sees their position and the coach’s notes on their phone.'],
  ['Match Stats', 'On game day the coach designates a parent to unlock sideline stat tracking in Match Stats. Those numbers feed development.'],
  ['Fair ratings and speed', 'Teammates submit a small-weight peer rating. Outlier detection lets the coach set aside an unfair score. Coach ratings weigh more, with a 3-mile run, 100-yard dash, and 40-yard dash for Pace and Stamina.'],
  ['Development', 'Match stats, ratings, and run times become personal stats, targeted drill videos, and a coach-assigned accountability checklist.']
];

function landTopic(name) {
  document.querySelectorAll('[data-land-topic]').forEach((btn) => {
    btn.classList.toggle('on', btn.getAttribute('data-land-topic') === name);
  });
  const body = document.getElementById('land-topic-body');
  if (body) body.textContent = LAND_TOPICS[name] || '';
}

function landPair(file, alt) {
  return `<img class="land-shot-light" src="/landing/fxi/${file}-light.jpg?v=1" alt="${alt}" /><img class="land-shot-dark" src="/landing/fxi/${file}-dark.jpg?v=1" alt="" />`;
}

function landStep(n) {
  const step = LAND_STEPS[n] || LAND_STEPS[0];
  document.querySelectorAll('[data-land-step]').forEach((btn) => {
    btn.classList.toggle('on', Number(btn.getAttribute('data-land-step')) === n);
  });
  document.querySelectorAll('[data-land-shot]').forEach((el) => {
    el.classList.toggle('on', Number(el.getAttribute('data-land-shot')) === n);
  });
  const body = document.getElementById('land-step-body');
  if (body) body.innerHTML = `<h3 class="font-semibold mb-1">Step ${n + 1}: ${step[0]}</h3><p class="text-sm land-muted">${step[1]}</p>`;
}

async function renderHome() {
  const content = document.getElementById('content');
  if (state.user) {
    if (state.user.role === 'coach') return navigate('myteam');
    if (state.user.role === 'parent' || state.user.role === 'player' || state.user.role === 'team_manager') return navigate('parent');
    if (state.user.role === 'admin' || state.user.role === 'org_admin') return navigate('admin');
  }
  document.body.classList.add('auth-screen');
  applyPrefs();
  const landTheme = loadPrefs().theme === 'dark' ? 'dark' : 'light';
  const compareRows = [
    ['100% free core tools for families, players, and coaches', 'Free', 'Paywalled tiers', 'Free', 'Club-paid only', 'Basic free / club-paid'],
    ['Zero pop-up ads for parents', 'Sponsor-funded. Zero pop-ups', 'Intrusive pop-up ads', 'Basic chat only', 'Yes', 'Ads on the free tier'],
    ['Topic channels: General, Games, Practice, Finance', 'Built in', 'One flat chat', 'Basic team feed', 'Preset filters', 'One flat chat'],
    ['Custom groups, parent DMs, pin, star, and instant search', 'Full suite', 'Basic DM and groups', 'Basic DM and media', 'Limited', 'Basic chat'],
    ['Smart Feed with auto-unpin and calendar detection', 'Built in', 'No', 'No', 'No', 'No'],
    ['Add a game schedule from a photo', 'One-tap photo import', 'Manual or CSV', 'Manual entry', 'Manual or league sync', 'Manual or league sync'],
    ['Formation builder with position notes', 'Built in', 'No', 'No', 'Basic depth chart', 'No'],
    ['Coach-delegated parent game-day stats', 'Built in', 'Basic live score', 'No', 'Staff only', 'Basic scorekeeping'],
    ['Outlier-protected ratings plus 40yd, 100yd, and 3-mile pace', 'Built in', 'No', 'No', 'No', 'No'],
    ['Video drills and coach accountability checklists', 'Built in', 'Generic library, paid', 'No', 'Club curriculum only', 'No'],
    ['Team Stats strengths and weaknesses', 'Built in', 'No', 'No', 'No', 'No'],
    ['Club invoicing, contracts, and tournament hosting', 'Custom club plan', 'Yes', 'No', 'Yes', 'Yes']
  ];
  const compareBody = compareRows.map((r) => `<tr>
    <th scope="row">${r[0]}</th>
    <td class="land-compare-fxi">${r[1]}</td>
    <td>${r[2]}</td><td>${r[3]}</td><td>${r[4]}</td><td>${r[5]}</td>
  </tr>`).join('');
  content.innerHTML = `
    <div class="land-wrap">
      <nav class="land-nav">
        <div class="land-nav-brand">
          <a href="#" onclick="event.preventDefault();window.scrollTo({top:0,behavior:'smooth'})" aria-label="FXI Sports home">
            <img class="brand-wordmark wordmark-light land-lockup" src="/brand/fxi/logos/lockup-light.png?v=1" alt="FXI Sports" />
            <img class="brand-wordmark wordmark-dark land-lockup" src="/brand/fxi/logos/lockup-dark.png?v=1" alt="FXI Sports" />
          </a>
          <div class="land-theme-toggle" role="group" aria-label="Appearance">
            <button type="button" class="${landTheme === 'light' ? 'on' : ''}" onclick="setLandingTheme('light')">Light</button>
            <button type="button" class="${landTheme === 'dark' ? 'on' : ''}" onclick="setLandingTheme('dark')">Dark</button>
          </div>
        </div>
        <div class="land-nav-links">
          <a href="#messaging">Messaging</a>
          <a href="#schedule">Schedule</a>
          <a href="#development">Development</a>
          <a href="#compare">Compare</a>
          <a href="#club-plan">Club Plans</a>
          <a href="#sponsors">Sponsors</a>
          <button type="button" class="btn btn-secondary text-sm" onclick="showLogin()">Log In</button>
          <button type="button" class="btn btn-primary text-sm" onclick="showIndependentTeamForm()">Get Started Free</button>
        </div>
      </nav>

      <section class="land-hero">
        <div class="land-hero-inner">
          <div class="land-hero-copy min-w-0">
            <p class="text-xs font-semibold uppercase land-eyebrow">FXISports.com</p>
            <h1 class="font-display font-bold uppercase tracking-wide mt-2 leading-tight">Team communication without the chaos—or the pop-up ads.</h1>
            <p class="land-muted mt-4 text-base leading-relaxed">Parents shouldn't have to close three pop-up ads just to check what time kickoff is. FXI Sports gives coaches, players, and families organized topic channels, photo-imported schedules, and pro-level player development tools in one clean app—100% free for families and funded by sponsors, never pop-ups.</p>
            <div class="land-hero-ctas">
              <button type="button" class="btn btn-primary" onclick="showIndependentTeamForm()">Create Your Free Team</button>
              <a href="#compare" class="btn btn-secondary">See How It Compares</a>
            </div>
          </div>
          <div class="land-fig">
            ${landPair('message', 'FXI Sports topics, starred messages, search, and new chats')}
          </div>
        </div>
      </section>

      <section id="messaging" class="mb-10">
        <h2 class="font-display text-2xl font-bold uppercase mb-2">Every conversation where it belongs. Zero clutter. Zero interruptions.</h2>
        <p class="text-sm mb-4 land-muted">No more endless group text threads, missed emails, or intrusive pop-up ads blocking urgent field changes.</p>
        <div class="grid sm:grid-cols-2 gap-4">
          <div class="land-card"><h3 class="font-semibold mb-1">Team topics</h3><p class="text-sm land-muted">Dedicated channels for General, Games, Practice, and Finance so important updates stay organized.</p></div>
          <div class="land-card"><h3 class="font-semibold mb-1">Custom groups and direct messages</h3><p class="text-sm land-muted">Spin up a group for carpools or team dinner, or message one parent without posting to the whole team.</p></div>
          <div class="land-card"><h3 class="font-semibold mb-1">Power controls and instant search</h3><p class="text-sm land-muted">Pin frequent contacts, star a coach message, mute a noisy thread, mark something unread, and search for who was selling cleats.</p></div>
          <div class="land-card"><h3 class="font-semibold mb-1">Smart coach feed</h3><p class="text-sm land-muted">Pin an announcement with a date it unpins itself. Dates, times, and places in a post can go straight onto the calendar.</p></div>
        </div>
        <div class="grid lg:grid-cols-2 gap-4 mt-4">
          <div class="land-fig">${landPair('feed', 'A feed post with a date and place is added to the calendar')}</div>
          <div class="land-fig">${landPair('teamfeed', 'Team feed posts with comments and thumbs up')}</div>
        </div>
      </section>

      <section id="schedule" class="mb-10">
        <h2 class="font-display text-2xl font-bold uppercase mb-2">Snap your schedule. Sync your calendar.</h2>
        <p class="text-sm mb-4 land-muted">Screenshot a league or tournament schedule and tap Photo. FXI Sports reads the games and puts them on the calendar.</p>
        <div class="land-fig mb-4">${landPair('schedule', 'Add a schedule from a photo, then see it on the calendar')}</div>
        <div class="grid sm:grid-cols-2 gap-4">
          <div class="land-card"><h3 class="font-semibold mb-1">Add by photo</h3><p class="text-sm land-muted">Choose up to six pictures. FXI Sports matches each column to a game and builds the schedule.</p></div>
          <div class="land-card"><h3 class="font-semibold mb-1">One calendar and the feed</h3><p class="text-sm land-muted">Games, practices, and team events stay together. A feed post with a date, time, and place can go on the calendar.</p></div>
        </div>
      </section>

      <section id="development" class="mb-10">
        <h2 class="font-display text-2xl font-bold uppercase mb-2">Four connected steps that turn every match into player progress</h2>
        <div class="grid sm:grid-cols-2 gap-3 mb-4">
          ${LAND_STEPS.map((s, i) => `<button type="button" class="land-step-btn ${i === 0 ? 'on' : ''}" data-land-step="${i}" onclick="landStep(${i})"><strong>Step ${i + 1}</strong><br>${s[0]}</button>`).join('')}
        </div>
        <div class="grid lg:grid-cols-2 gap-4">
          <div class="land-card">
            <div id="land-step-body"></div>
            <div class="land-fig mt-3">
              ${['formation', 'match', 'ratings', 'development'].map((file, i) => `<div class="land-step-shot ${i === 0 ? 'on' : ''}" data-land-shot="${i}">${landPair(file, LAND_STEPS[i][0])}</div>`).join('')}
            </div>
          </div>
          <div class="land-card">
            <h3 class="font-semibold mb-1">Team Stats</h3>
            <p class="text-sm land-muted mb-3">Individual growth rolls up into the team’s strengths and weaknesses so the coach can see the group, not only one player.</p>
            <div class="land-fig">${landPair('team', 'Team snapshot, matchday overview, and speed and fitness')}</div>
          </div>
        </div>
      </section>

      <section id="compare" class="mb-10">
        <h2 class="font-display text-2xl font-bold uppercase mb-2">Why families and coaches are switching to FXI Sports</h2>
        <p class="text-sm mb-4 land-muted">Compare FXI Sports against TeamSnap, SportsYou, PlayMetrics, and SportsEngine.</p>
        <div class="land-compare-wrap">
          <table class="land-compare">
            <caption class="sr-only">FXI Sports compared with TeamSnap, SportsYou, PlayMetrics, and SportsEngine</caption>
            <thead>
              <tr>
                <th scope="col">Feature</th>
                <th scope="col" class="land-compare-fxi">FXI Sports</th>
                <th scope="col">TeamSnap</th>
                <th scope="col">SportsYou</th>
                <th scope="col">PlayMetrics</th>
                <th scope="col">SportsEngine</th>
              </tr>
            </thead>
            <tbody>${compareBody}</tbody>
          </table>
        </div>
        <p class="land-banner text-sm mt-4">TeamSnap bombards parents with pop-up ads. SportsYou stops at basic chat. PlayMetrics locks coaches behind expensive club contracts. SportsEngine is built for league websites. FXI Sports gives your team clutter-free communication, photo-imported schedules, and real player development—completely free.</p>
      </section>

      <section id="sponsors" class="mb-10">
        <h2 class="font-display text-2xl font-bold uppercase mb-2">Sponsors keep it free. Quietly.</h2>
        <p class="text-sm mb-4 land-muted">FXI Sports is 100% free for teams and families. Local community partners keep it that way. Logos stay in a quiet footer and offers live in Coupons. Zero pop-up ads. The public website never shows Google ads.</p>
        <div class="flex flex-wrap gap-2">
          <button type="button" class="btn btn-primary" onclick="navigate('sponsorapply')">Apply to become a sponsor</button>
          <button type="button" class="btn btn-secondary" onclick="navigate('coupons')">View coupons</button>
        </div>
      </section>

      <section id="club-plan" class="land-card mb-10">
        <h2 class="font-display text-2xl font-bold uppercase mb-2">Club plan</h2>
        <p class="text-sm mb-4 land-muted">Invoicing, contracts, and tournament hosting are set up with the club. Families, players, and coaches stay on the free tools. Tell us about the organization and we will reply with a plan.</p>
        <button type="button" class="btn btn-primary" onclick="showContactUs()">Talk to us about a club plan</button>
      </section>

      <section id="mobile-app" class="mb-10">
        <h2 class="font-display text-2xl font-bold uppercase mb-2">Mobile app coming soon</h2>
        <p class="text-sm mb-4 land-muted">The same FXI Sports on iPhone and Android. The website stays the source of truth.</p>
        <div class="land-card">
          <div class="land-store-row">
            <button type="button" class="land-store-badge" disabled aria-disabled="true"><span><small>Coming soon</small>App Store</span></button>
            <button type="button" class="land-store-badge" disabled aria-disabled="true"><span><small>Coming soon</small>Google Play</span></button>
          </div>
        </div>
      </section>

      <section class="mb-10">
        <h2 class="font-display text-2xl font-bold uppercase mb-3">FAQ</h2>
        <div class="space-y-3">
          <div class="land-card"><h3 class="font-semibold mb-1">Are there pop-up ads?</h3><p class="text-sm land-muted">No. Sponsors fund the free tools. Their logos stay in the footer and their coupons stay in Coupons. Nothing covers the screen.</p></div>
          <div class="land-card"><h3 class="font-semibold mb-1">Is it free for families?</h3><p class="text-sm land-muted">Yes. Players, coaches, and families use the core tools free. Clubs that want invoicing, contracts, or events ask for a custom plan.</p></div>
          <div class="land-card"><h3 class="font-semibold mb-1">Can a parent keep match stats?</h3><p class="text-sm land-muted">The coach designates a parent for that game. Match Stats then unlocks for them and the numbers feed development.</p></div>
          <div class="land-card"><h3 class="font-semibold mb-1">What if a teammate rating is unfair?</h3><p class="text-sm land-muted">Peer ratings are a small part of the score. Outlier detection flags a rating that does not fit, and the coach can leave it out.</p></div>
          <div class="land-card"><h3 class="font-semibold mb-1">Can I add a schedule from a photo?</h3><p class="text-sm land-muted">Yes. Screenshot the league or tournament schedule and use Add by Photo. Games land on the schedule and the calendar.</p></div>
        </div>
      </section>

      <footer class="py-6">
        <img class="brand-wordmark wordmark-light land-lockup mb-3" src="/brand/fxi/logos/lockup-light.png?v=1" alt="FXI Sports" />
        <img class="brand-wordmark wordmark-dark land-lockup mb-3" src="/brand/fxi/logos/lockup-dark.png?v=1" alt="FXI Sports" />
        <p class="text-xs mb-2" style="color:var(--muted)">FXISports.com</p>
        <p class="text-sm" style="color:var(--muted)">
          <span data-fx-copyright></span>
          · <a href="/privacy" style="color:#45A04E">Privacy</a>
          · <a href="/terms" style="color:#45A04E">Terms</a>
          · <a href="/refunds" style="color:#45A04E">Refunds</a>
          · <a href="#" style="color:#45A04E" onclick="event.preventDefault();navigate('coupons')">Coupons</a>
          · <a href="#" style="color:#45A04E" onclick="event.preventDefault();navigate('sponsorapply')">Apply to become a sponsor</a>
          · <a href="#" style="color:#45A04E" onclick="event.preventDefault();showContactUs()">Contact Us</a>
        </p>
      </footer>
    </div>`;
  landStep(0);
  bindSplashLoginOnLanding();
  paintCopyright();
  if (typeof window.mountProspectFaq === 'function') {
    try { window.mountProspectFaq(); } catch (_) {}
  }
}
async function renderClubBilling() {
  const content = pageContentEl();
  document.body.classList.remove('auth-screen');
  const bill = state.billing || {};
  const st = bill.billingStatus || bill.subscriptionStatus || 'trial';
  const monthly = bill.monthlyAmount != null ? bill.monthlyAmount : bill.estimatedMonthly;
  const addons = [
    bill.featureMessages ? 'Messages' : null,
    bill.featureNutrition ? 'Nutrition' : null,
    bill.featureInvoicing ? 'Invoicing' : null,
    bill.featureEvents ? 'Events' : null
  ].filter(Boolean);
  const plan = bill.clubPlan || {};
  const usageLine = plan.capTeams
    ? `<p class="text-sm mb-3" style="color:var(--muted)">Usage: <strong>${plan.teams}</strong> / ${plan.capTeams} teams · <strong>${plan.players}</strong> / ${plan.capPlayers} players${plan.blocks ? ' · ' + plan.blocks + ' scale block(s)' : ''}</p>`
    : '';
  const scaleBtn = (!bill.enterprise && (plan.atCap || plan.warn))
    ? `<button type="button" class="btn btn-secondary" onclick="addClubScaleBlock()">Add scale block $150/mo</button>`
    : (!bill.enterprise
      ? `<button type="button" class="btn btn-secondary" onclick="addClubScaleBlock()">Add scale block $150/mo</button>`
      : '');
  const payBtns = bill.enterprise
    ? `<p class="text-sm mb-3">Enterprise billing is set by Foundation XI. <button type="button" class="underline" onclick="showContactUs()">Contact Foundation XI</button></p>`
    : `<div class="bill-actions">
        <button type="button" class="btn btn-primary" onclick="startOrgCheckout()">Start / update subscription</button>
        <button type="button" class="btn btn-secondary" onclick="startPaymentSetup('bank')">Add bank (ACH)</button>
        <button type="button" class="btn btn-secondary" onclick="startPaymentSetup('card')">Add card</button>
        <button type="button" class="btn btn-secondary" onclick="openBillingPortal()">Billing portal</button>
        ${scaleBtn}
      ${(plan.blocks || 0) > 0 && !bill.enterprise
        ? `<button type="button" class="btn btn-secondary" onclick="removeClubScaleBlock()">Remove scale block</button>`
        : ''}
      </div>`;
  content.innerHTML = `
    <div class="mb-4">
      <h1 class="font-display text-2xl font-bold">Billing</h1>
      <p class="text-sm mb-4" style="color:var(--muted)">The club pays this subscription. Parent tournament invoices (when Invoicing is on) stay separate. Extra teams snapshot before invoice — no mid-cycle prorate. Core includes 8 teams; extras $35 (9–16) then $25 (17+).</p>
    </div>
    ${clubPlanBannerHtml(plan)}
    <div class="card bill-card p-5" style="border-radius:8px">
      <p class="text-sm mb-1" style="color:var(--muted)">Status</p>
      <p class="font-display text-xl font-bold mb-3">${st}${bill.freeMode ? ' · free mode' : ''}${bill.founding ? ' · founding' : ''}${bill.enterprise ? ' · Enterprise' : ''}</p>
      ${bill.trialEndsAt ? `<p class="text-sm mb-3" style="color:var(--muted)">Trial until ${String(bill.trialEndsAt).slice(0, 10)}</p>` : ''}
      <p class="text-sm mb-1" style="color:var(--muted)">Plan: <strong>${bill.founding ? 'Founding $95' : 'Core Club $395'}</strong> (8 teams included)</p>
      <p class="text-sm mb-1" style="color:var(--muted)">Add-ons: <strong>${addons.length ? addons.join(', ') : 'None'}</strong></p>
      <p class="text-sm mb-3" style="color:var(--muted)">Monthly: <strong>$${monthly != null ? monthly : '—'}</strong></p>
      ${usageLine}
      <p class="text-sm mb-4" style="color:var(--muted)">ACH (US bank) is primary. Add a card as backup. Failed bank debit retries, then the card if one is on file. Unpaid invoices pause the club. Extra team $35/mo (teams 9–16); teams 17+ $25/mo. National / multi-city: talk to us.</p>
      ${payBtns}
    </div>`;
}

async function addClubScaleBlock() {
  try {
    const res = await api('/billing/scale-block', { method: 'POST', body: JSON.stringify({ delta: 1 }) });
    toast('Scale block added · $' + (res.monthlyAmount != null ? res.monthlyAmount : '') + '/mo next invoice');
    try {
      const me = await api('/me');
      if (me.billing) state.billing = me.billing;
    } catch (_) {}
    renderBilling();
  } catch (e) { toastApiError(e); }
}
window.addClubScaleBlock = addClubScaleBlock;

async function removeClubScaleBlock() {
  try {
    const res = await api('/billing/scale-block', { method: 'POST', body: JSON.stringify({ delta: -1 }) });
    toast('Scale block removed · $' + (res.monthlyAmount != null ? res.monthlyAmount : '') + '/mo next invoice');
    try {
      const me = await api('/me');
      if (me.billing) state.billing = me.billing;
    } catch (_) {}
    renderBilling();
  } catch (e) { toastApiError(e); }
}
window.removeClubScaleBlock = removeClubScaleBlock;

async function renderBilling() {
  if (state.user && state.user.role === 'org_admin') {
    return renderClubBilling();
  }
  if (!state.user || state.user.role !== 'admin') {
    navigate('home');
    return;
  }
  const content = pageContentEl();
  document.body.classList.remove('auth-screen');
  content.innerHTML = `<div class="text-center py-12"><div class="inline-block w-8 h-8 border-4 border-pitch-500 border-t-transparent rounded-full animate-spin"></div></div>`;
  try {
    const data = await api('/admin/billing');
    const oid = adminOrgFilterId();
    const allOrgs = data.orgs || [];
    state._billingOrgs = allOrgs.filter(o => !oid || o.id === oid);
    state._foundingSeats = data.founding || { used: 0, cap: 10, remaining: 10 };
    state._stripeTestMode = !!data.stripeTestMode;
    const c = data.counts || {};
    content.innerHTML = `
      <div class="mb-4">
        <h1 class="font-display text-2xl font-bold">Billing</h1>
        <p class="text-sm mt-1" style="color:#cbd5e1">Club subscription per organization. Founding remaining: <strong>${(data.founding && formatFoundingSeats(data.founding).remaining)}</strong> of ${(data.founding && data.founding.cap) || 10} (${(data.founding && data.founding.used) || 0} used). Checkboxes save immediately. Stripe items match on the next invoice (no same-day proration).</p>
      </div>
      ${adminOrgSwitcherHtml(allOrgs)}
      ${data.stripeConfigured ? '' : `<div class="card p-3 mb-4" style="border-color:#f97316"><p class="text-sm" style="color:#fed7aa">Stripe keys are not set. Landing Subscribe runs in test mode (trial clubs). Set STRIPE_SECRET_KEY and STRIPE_WEBHOOK_SECRET on the server.</p></div>`}
      ${data.stripeConfigured && data.stripeTestMode ? `<div class="card p-3 mb-4" style="border-color:#f97316"><p class="text-sm">This server is on <strong>Stripe TEST mode</strong>. In the Stripe dashboard, turn on <strong>Test mode</strong> (toggle, top right). Live mode is a different customer list and will still show old amounts. Inter Nova’s test subscription is Core + add-ons, not the old $99 line.</p></div>` : ''}
      <div class="count-strip mb-4">
        <div><span class="font-display text-lg font-bold">${moneyUsd(data.mrr)}</span> <span class="text-xs" style="color:#cbd5e1">MRR</span></div>
        <div><span class="font-display text-lg font-bold">${c.paid || 0}</span> <span class="text-xs" style="color:#cbd5e1">Paid</span></div>
        <div><span class="font-display text-lg font-bold">${c.free || 0}</span> <span class="text-xs" style="color:#cbd5e1">Free</span></div>
        <div><span class="font-display text-lg font-bold">${c.trial || 0}</span> <span class="text-xs" style="color:#cbd5e1">Trial</span></div>
        <div><span class="font-display text-lg font-bold">${c.past_due || 0}</span> <span class="text-xs" style="color:#cbd5e1">Past due</span></div>
      </div>
      <div class="card overflow-x-auto mb-4">
        <table class="w-full text-sm">
          <thead>
            <tr style="color:#86efac">
              <th class="text-left p-3">Org</th>
              <th class="text-left p-3">Status</th>
              <th class="text-right p-3">Monthly</th>
              <th class="text-left p-3">Plan</th>
              <th class="text-left p-3">Stripe</th>
              <th class="text-left p-3">Next bill</th>
            </tr>
          </thead>
          <tbody>
            ${(state._billingOrgs || []).map(o => `
              <tr class="border-t cursor-pointer" style="border-color:#2e3d55" onclick="openBillingOrg('${o.id}')">
                <td class="p-3 font-semibold">${o.name}</td>
                <td class="p-3">${o.billingStatus || o.subscriptionStatus}${o.freeMode ? ' · free mode' : ''}</td>
                <td class="p-3 text-right font-display font-bold">${moneyUsd(o.monthlyAmount != null ? o.monthlyAmount : o.monthly)}</td>
                <td class="p-3 text-xs">${o.founding ? 'Founding' : 'Core'}${o.enterprise ? ' · Ent' : ''}${o.featureMessages || o.featureNutrition || o.featureInvoicing || o.featureEvents ? ' + add-ons' : ''}${(o.clubPlan && o.clubPlan.multiSite) ? ' · multi-site?' : ''}<br/><span style="color:#94a3b8">${(o.clubPlan && o.clubPlan.teams != null) ? (o.clubPlan.teams + '/' + o.clubPlan.capTeams + ' teams · ' + o.clubPlan.players + '/' + o.clubPlan.capPlayers + ' players') : ''}</span></td>
                <td class="p-3 text-xs" style="color:#cbd5e1">${o.stripeCustomerId || '—'}</td>
                <td class="p-3 text-xs">${o.nextBillAt ? new Date(o.nextBillAt).toLocaleDateString() : '—'}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
      <div id="billing-detail"></div>
      ${adminOrgBillingPanel(state._billingOrgs)}
    `;
  } catch (e) {
    content.innerHTML = `<div class="card p-8 text-red-300">${e.message}</div>`;
  }
}

function openBillingOrg(id) {
  const o = (state._billingOrgs || []).find(x => x.id === id);
  const el = document.getElementById('billing-detail');
  if (!o || !el) return;
  const stripeUrl = o.stripeCustomerId
    ? (`https://dashboard.stripe.com/${state._stripeTestMode ? 'test/' : ''}customers/${o.stripeCustomerId}`)
    : '';
  const seats = state._foundingSeats || { used: 0, cap: 10, remaining: 10 };
  const monthly = o.monthlyAmount != null ? o.monthlyAmount : o.monthly;
  const foundingLocked = !o.founding && (seats.remaining <= 0);
  el.innerHTML = `
    <div class="card p-4">
      <h2 class="font-display font-bold uppercase mb-1">${o.name}</h2>
      <p class="font-display text-2xl font-bold mb-2">${moneyUsd(monthly)}<span class="text-sm font-medium" style="color:var(--muted)"> / mo next invoice</span></p>
      <p class="text-xs mb-3" style="color:var(--muted)">Plan and add-on changes apply on the next invoice. No same-day proration. Founding seats: ${seats.used} / ${seats.cap}.</p>
      <p class="text-sm mb-2" style="color:var(--muted)">Status: <strong>${o.billingStatus || o.subscriptionStatus}</strong>${o.freeMode ? ' · free mode' : ''}${o.enterprise ? ' · Enterprise' : ''}${o.suspendedAt ? ' · suspended ' + new Date(o.suspendedAt).toLocaleString() : ''}</p>
      <p class="text-xs mb-3" style="color:var(--muted)">Stripe customer: ${o.stripeCustomerId || '—'} · subscription: ${o.stripeSubscriptionId || '—'}</p>
      ${adminOrgCapHtml(o)}
      <div class="flex flex-wrap gap-3 text-sm mb-4">
        <label class="inline-flex items-center gap-2"><input type="checkbox" ${o.founding ? 'checked' : ''} ${foundingLocked ? 'disabled' : ''} onchange="adminSaveOrgPlan('${o.id}',{founding:this.checked})" /> Founding $95</label>
        <label class="inline-flex items-center gap-2"><input type="checkbox" ${o.featureMessages ? 'checked' : ''} onchange="adminSaveOrgPlan('${o.id}',{featureMessages:this.checked})" /> Messages $30</label>
        <label class="inline-flex items-center gap-2"><input type="checkbox" ${o.featureNutrition ? 'checked' : ''} onchange="adminSaveOrgPlan('${o.id}',{featureNutrition:this.checked})" /> Nutrition $30</label>
        <label class="inline-flex items-center gap-2"><input type="checkbox" ${o.featureInvoicing ? 'checked' : ''} onchange="adminSaveOrgPlan('${o.id}',{featureInvoicing:this.checked})" /> Invoicing $100</label>
        <label class="inline-flex items-center gap-2"><input type="checkbox" ${o.featureEvents ? 'checked' : ''} onchange="adminSaveOrgPlan('${o.id}',{featureEvents:this.checked})" /> Events $100</label>
      </div>
      <div class="grid sm:grid-cols-2 gap-3">
        <div><label class="label">Trial ends</label><input id="b-trial" class="input" type="date" value="${(o.trialEndsAt || '').slice(0, 10)}" /></div>
        <div><label class="label">Status</label>
          <select id="b-status" class="input">
            ${['active', 'trial', 'free', 'past_due', 'canceled', 'unpaid', 'suspended'].map(s => `<option value="${s}" ${(o.billingStatus || o.subscriptionStatus) === s ? 'selected' : ''}>${s}</option>`).join('')}
          </select>
        </div>
        <label class="flex items-center gap-2 mt-6 text-sm"><input id="b-free" type="checkbox" ${o.freeMode ? 'checked' : ''} /> Free mode (skip charging)</label>
        <div class="sm:col-span-2"><label class="label">Internal note</label><textarea id="b-notes" class="input" rows="2">${(o.billingNotes || '').replace(/</g, '')}</textarea></div>
      </div>
      <div class="flex flex-wrap gap-2 mt-4">
        <button type="button" class="btn btn-primary" onclick="saveBillingOrg('${o.id}')">Save overrides</button>
        <button type="button" class="btn btn-secondary" onclick="adminSuspendOrg('${o.id}')">Suspend now</button>
        <button type="button" class="btn btn-secondary" onclick="adminLiftOrg('${o.id}')">Lift suspension</button>
        ${o.freeMode
          ? `<button type="button" class="btn btn-secondary" onclick="adminSetFree('${o.id}', false)">Disable free mode</button>`
          : `<button type="button" class="btn btn-secondary" onclick="adminSetFree('${o.id}', true)">Enable free mode</button>`}
        ${stripeUrl ? `<a class="btn btn-secondary" href="${stripeUrl}" target="_blank" rel="noopener">Open Stripe customer</a>` : ''}
      </div>
    </div>
  `;
}

async function saveBillingOrg(id) {
  try {
    await api('/admin/orgs/' + id + '/billing', {
      method: 'PATCH',
      body: JSON.stringify({
        trialEndsAt: document.getElementById('b-trial').value || null,
        subscriptionStatus: document.getElementById('b-status').value,
        freeMode: document.getElementById('b-free').checked,
        billingNotes: document.getElementById('b-notes').value
      })
    });
    toast('Billing updated');
    renderBilling();
  } catch (e) {
    toast(e.message, 'error');
  }
}

window.refreshLandingQuote = refreshLandingQuote;
window.submitStartClub = submitStartClub;
window.openBillingOrg = openBillingOrg;
window.saveBillingOrg = saveBillingOrg;
window.renderBilling = renderBilling;
window.openBillingPortal = async function openBillingPortal() {
  try {
    const res = await api('/billing/portal');
    if (res.url) location.href = res.url;
  } catch (e) { toast(e.message, 'error'); }
};

async function startPaymentSetup(kind) {
  try {
    const res = await api('/billing/setup', { method: 'POST', body: JSON.stringify({ kind: kind === 'bank' ? 'bank' : 'card' }) });
    if (res.url) location.href = res.url;
    else toast('Could not start setup', 'error');
  } catch (e) { toast(e.message, 'error'); }
}
window.startPaymentSetup = startPaymentSetup;

function invEsc(s) {
  return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
}

function invoiceOrgQuery() {
  const oid = adminOrgFilterId();
  return oid ? ('?orgId=' + encodeURIComponent(oid)) : '';
}

function invoiceKindLabel(kind) {
  switch (kind) {
    case 'club_fee': return 'Club fees';
    case 'tournament': return 'Tournament fees';
    case 'event_fee': return 'Event fee';
    case 'other': return 'Other fees';
    default: {
      const _never = kind;
      void _never;
      return 'Fees';
    }
  }
}

async function applyInvoiceQuery() {
  const params = new URLSearchParams(location.search);
  const invoicingQ = params.get('invoicing');
  if (invoicingQ === 'connect-return' || invoicingQ === 'connect-refresh') {
    try { history.replaceState({}, '', location.pathname); } catch (_) {}
    if (state.token) {
      toast(invoicingQ === 'connect-return' ? 'Stripe Connect updated' : 'Finish Stripe Connect to receive parent payments');
      navigate('invoicing');
      return true;
    }
    return false;
  }
  if (params.get('invoice') === 'paid') {
    try { history.replaceState({}, '', location.pathname); } catch (_) {}
    toast('Invoice paid');
    if (state.token) navigate('invoicing');
    return !!state.token;
  }
  if (params.get('invoice') === 'cancel') {
    try { history.replaceState({}, '', location.pathname); } catch (_) {}
    toast('Payment canceled', 'error');
    if (state.token) navigate('invoicing');
    return !!state.token;
  }
  const pay = params.get('pay');
  if (!pay) return false;
  try {
    const peekRes = await fetch(API + '/invoices/pay?token=' + encodeURIComponent(pay));
    const peek = await peekRes.json().catch(() => ({}));
    if (!peekRes.ok) throw new Error(peek.error || 'Invoice not found');
    if (peek.invoice && (peek.invoice.needsSignature || (peek.invoice.documents || []).length)) {
      try { history.replaceState({}, '', location.pathname); } catch (_) {}
      if (typeof renderPublicInvoiceSignPay === 'function') {
        renderPublicInvoiceSignPay(peek, pay);
        return true;
      }
    }
    if (!(peek.connect && peek.connect.canPay)) {
      throw new Error('Club has not connected payouts.');
    }
    const res = await fetch(API + '/invoices/pay', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token: pay })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || 'Could not start payment');
    if (data.url) {
      location.href = data.url;
      return true;
    }
  } catch (e) {
    toast(e.message || 'Could not start payment', 'error');
  }
  return false;
}

async function startInvoiceConnect() {
  try {
    const oid = adminOrgFilterId();
    const res = await api('/invoices/connect', { method: 'POST', body: JSON.stringify(oid ? { orgId: oid } : {}) });
    if (res.url) location.href = res.url;
    else toast('Could not start Stripe Connect', 'error');
  } catch (e) { toast(e.message, 'error'); }
}

async function disconnectInvoiceStripe() {
  if (!confirm('Disconnect club payouts? Families will not be able to pay until you connect Stripe again. This does not cancel the club’s $95 / $395 subscription.')) return;
  try {
    const oid = adminOrgFilterId();
    await api('/invoices/disconnect', { method: 'POST', body: JSON.stringify(oid ? { orgId: oid } : {}) });
    toast('Club payouts disconnected');
    renderInvoicing();
  } catch (e) { toast(e.message, 'error'); }
}

async function payClubInvoice(id) {
  try {
    const res = await api('/invoices/' + id + '/checkout', { method: 'POST', body: '{}' });
    if (res.url) location.href = res.url;
    else toast('Could not start payment', 'error');
  } catch (e) { toast(e.message, 'error'); }
}

async function voidClubInvoice(id) {
  if (!confirm('Void this invoice? The family will not be able to pay it.')) return;
  try {
    await api('/invoices/' + id + '/void', { method: 'POST', body: '{}' });
    toast('Invoice voided');
    renderInvoicing();
  } catch (e) { toast(e.message, 'error'); }
}

async function resendClubInvoice(id) {
  try {
    await api('/invoices/' + id + '/resend', { method: 'POST', body: '{}' });
    toast('Email sent');
    renderInvoicing();
  } catch (e) { toast(e.message, 'error'); }
}

async function refundClubInvoice(id) {
  if (!confirm('Refund the full amount to the original card or bank?')) return;
  try {
    const res = await api('/invoices/' + id + '/refund', { method: 'POST', body: '{}' });
    if (res && res.invoice && res.invoice.status === 'refunded') toast('Refunded');
    else toast('Refund submitted');
    renderInvoicing();
  } catch (e) { toast(e.message, 'error'); }
}

async function markClubInvoiceRefunded(id) {
  if (!confirm('Mark this offline payment as refunded? No card refund will be sent.')) return;
  try {
    await api('/invoices/' + id + '/mark-refunded', { method: 'POST', body: '{}' });
    toast('Marked refunded');
    renderInvoicing();
  } catch (e) { toast(e.message, 'error'); }
}

function onInvoiceScopeChange() {
  const scope = document.getElementById('inv-scope')?.value;
  document.getElementById('inv-team-wrap')?.classList.toggle('hidden', scope !== 'team');
  document.getElementById('inv-players-wrap')?.classList.toggle('hidden', scope !== 'players');
}

async function saveInvoiceIdentity(e) {
  e.preventDefault();
  const oid = adminOrgFilterId();
  const body = {
    fromName: document.getElementById('inv-from-name')?.value?.trim() || '',
    replyTo: document.getElementById('inv-reply-to')?.value?.trim() || ''
  };
  if (oid) body.orgId = oid;
  try {
    await api('/invoices/settings', { method: 'POST', body: JSON.stringify(body) });
    toast('Invoice sender saved');
  } catch (err) { toast(err.message, 'error'); }
}

async function submitClubInvoices(e) {
  e.preventDefault();
  const title = document.getElementById('inv-title')?.value?.trim();
  const amount = document.getElementById('inv-amount')?.value;
  const kind = document.getElementById('inv-kind')?.value;
  const dueAt = document.getElementById('inv-due')?.value || null;
  const note = document.getElementById('inv-note')?.value?.trim() || '';
  const scope = document.getElementById('inv-scope')?.value || 'org';
  const send = !!document.getElementById('inv-send')?.checked;
  const body = { title, amount, kind, dueAt, note, scope, send };
  const oid = adminOrgFilterId();
  if (oid) body.orgId = oid;
  if (scope === 'team') body.teamId = document.getElementById('inv-team')?.value;
  if (scope === 'players') {
    body.playerIds = Array.from(document.querySelectorAll('#inv-players-wrap input[type=checkbox]:checked')).map(el => el.value);
  }
  try {
    if (typeof collectInvoiceDocuments === 'function') {
      body.documents = await collectInvoiceDocuments();
    }
    const res = await api('/invoices', { method: 'POST', body: JSON.stringify(body) });
    const n = (res.created || []).length;
    const emailed = res.emailed || 0;
    let msg = 'Created ' + n + ' invoice' + (n === 1 ? '' : 's');
    if (send) msg += ' · emailed ' + emailed;
    if ((res.skipped || []).length) msg += ' · skipped ' + res.skipped.length + ' without email';
    toast(msg);
    if ((res.emailErrors || []).length) toast((res.emailErrors[0].error) || 'Some emails failed', 'error');
    renderInvoicing();
  } catch (err) { toast(err.message, 'error'); }
}

async function renderInvoicing() {
  document.body.classList.remove('auth-screen');
  const content = pageContentEl();
  const family = state.user && (state.user.role === 'parent' || state.user.role === 'player');
  if (state.user && state.user.role === 'player' && !playerMaySeeInvoices(state.user)) {
    goHomeDashboard();
    return;
  }
  if (!orgHasFeature('invoicing')) {
    content.innerHTML = `<div class="card p-6 max-w-lg"><h1 class="font-display text-2xl font-bold mb-2">${family ? 'Invoices' : 'Invoicing'}</h1><p class="text-sm" style="color:var(--muted)">${family ? 'Your club has not enabled invoicing.' : 'Invoicing is not on this club’s plan. Ask a system admin to enable the add-on. It applies on the next invoice.'}</p></div>`;
    return;
  }

  if (family) {
    content.innerHTML = `<div class="text-center py-12"><div class="inline-block w-8 h-8 border-4 border-pitch-500 border-t-transparent rounded-full animate-spin"></div></div>`;
    try {
      const data = await api('/invoices');
      const rows = data.invoices || [];
      window._invoiceRows = rows;
      const canPay = !!(data.connect && data.connect.canPay);
      content.innerHTML = `
        <div class="mb-4">
          <h1 class="font-display text-2xl font-bold">Invoices</h1>
          <p class="text-sm mt-1" style="color:var(--muted)">Pay club invoices on this website. Each line is for one child. If two parents are linked to the same player, both see the same bill — paying once clears it for both.</p>
        </div>
        ${rows.length ? (() => {
          const groups = {};
          rows.forEach(inv => {
            const key = inv.playerId || inv.playerName || 'player';
            if (!groups[key]) groups[key] = { name: inv.playerName || 'Player', rows: [] };
            groups[key].rows.push(inv);
          });
          return `<div class="space-y-6 max-w-xl">${Object.keys(groups).map(k => {
            const g = groups[k];
            return `<div>
              <h2 class="font-display text-sm font-bold uppercase tracking-wide mb-2">${invEsc(g.name)}</h2>
              <div class="space-y-3">${g.rows.map(inv => {
          const open = inv.status === 'open' || inv.status === 'draft';
          const needSign = !!(open && inv.needsSignature);
          const payCtl = !open ? '' : (needSign
            ? `<p class="text-sm mt-3" style="color:#c2410c">Sign the attached documents, then pay.</p>`
            : (canPay
            ? `<button type="button" class="btn btn-primary mt-3" onclick="payClubInvoice('${inv.id}')">Pay</button>`
            : `<p class="text-sm mt-3" style="color:#dc2626">Club has not connected payouts.</p>`));
          return `<div class="card p-4" style="border-radius:8px">
            <p class="font-display font-bold">${invEsc(inv.title)}</p>
            <p class="text-sm mt-1" style="color:var(--muted)">${invEsc(inv.kindLabel || invoiceKindLabel(inv.kind))}${inv.dueAt ? ' · due ' + invEsc(String(inv.dueAt).slice(0, 10)) : ''}</p>
            <p class="font-display text-xl mt-2">${moneyUsd(inv.amount)}</p>
            <p class="text-xs mt-1" style="color:var(--muted)">${inv.status === 'paid' ? 'Paid' : (inv.status === 'void' ? 'Void' : (inv.status === 'refunded' ? 'Refunded' : 'Due'))}</p>
            ${typeof invoiceDocumentsFamilyHtml === 'function' ? invoiceDocumentsFamilyHtml(inv) : ''}
            ${payCtl}
          </div>`;
        }).join('')}</div></div>`;
          }).join('')}</div>`;
        })() : `<div class="card p-5 max-w-lg"><p class="text-sm" style="color:var(--muted)">No invoices yet.</p></div>`}`;
    } catch (e) {
      content.innerHTML = `<div class="card p-6"><p class="text-red-600">${invEsc(e.message)}</p></div>`;
    }
    return;
  }

  content.innerHTML = `<div class="text-center py-12"><div class="inline-block w-8 h-8 border-4 border-pitch-500 border-t-transparent rounded-full animate-spin"></div></div>`;
  try {
    const q = invoiceOrgQuery();
    const [opts, list] = await Promise.all([
      api('/invoices/options' + q).catch(err => { throw err; }),
      api('/invoices' + q)
    ]);
    const clubStaff = state.user.role === 'admin' || state.user.role === 'org_admin';
    const connect = (opts && opts.connect) || (list && list.connect) || {};
    let teams = (opts && opts.teams) || [];
    if (state.user && state.user.role === 'coach') {
      const mine = await loadTeams().catch(() => []);
      const byId = new Map();
      teams.forEach((t) => { if (t && t.id) byId.set(t.id, t); });
      (mine || []).forEach((t) => {
        if (!t || !t.id) return;
        const prev = byId.get(t.id) || {};
        byId.set(t.id, {
          id: t.id,
          name: t.name || prev.name || 'Team',
          orgName: prev.orgName || t.orgName || ''
        });
      });
      teams = [...byId.values()].sort((a, b) => String(a.name || '').localeCompare(String(b.name || '')));
    }
    const players = (opts && opts.players) || [];
    const rows = (list && list.invoices) || [];
    window._invoiceRows = rows;
    if (opts && opts.needOrg) {
      content.innerHTML = `<div class="card p-6 max-w-lg"><h1 class="font-display text-2xl font-bold mb-2">Invoicing</h1><p class="text-sm" style="color:var(--muted)">Pick an organization from the switcher at the top, then open Invoicing again.</p></div>`;
      return;
    }
    const identity = (opts && opts.identity) || {};
    const disconnectBtn = `<button type="button" class="btn btn-secondary mt-2" onclick="disconnectInvoiceStripe()">Disconnect</button>`;
    const connectCta = `<button type="button" class="btn btn-primary" onclick="startInvoiceConnect()">Connect Stripe to receive parent payments</button>`;
    let connectBanner;
    if (connect.ready) {
      connectBanner = `<div class="mb-4">
          <p class="text-sm" style="color:#16a34a">Stripe is connected. Parent cards pay out to this club’s Stripe account.</p>
          ${connect.canPay ? '' : `<p class="text-sm mt-1" style="color:#c2410c">Transfers is not active yet. Finish Stripe onboarding so parent payments can pay out.</p>`}
          ${disconnectBtn}
        </div>`;
    } else if (connect.stale) {
      connectBanner = `<div class="card p-4 mb-4" style="border-color:#dc2626;border-radius:8px">
          <p class="font-semibold mb-1" style="color:#dc2626">Payouts not set up</p>
          <p class="text-sm mb-2" style="color:var(--muted)">This club was marked connected without a Stripe Connect account. Parent cards cannot pay out until you connect Stripe.</p>
          ${connectCta}
          ${disconnectBtn}
        </div>`;
    } else {
      connectBanner = `<div class="card p-4 mb-4" style="border-color:#c2410c;border-radius:8px">
          <p class="font-semibold mb-1">Receive payments (Stripe)</p>
          <p class="text-sm mb-2" style="color:var(--muted)">Click Connect Stripe. Stripe will ask the club to verify identity and add a bank account. After that, parent cards go to the club — not the Foundation XI subscription. Use the same Stripe login the treasurer already has, or create one for the club.</p>
          ${connectCta}
        </div>`;
    }
    const identityCard = clubStaff ? `<form class="card p-5 mb-6 max-w-2xl" onsubmit="saveInvoiceIdentity(event); return false;">
        <h2 class="font-display font-bold uppercase mb-3">How families see the email</h2>
        <p class="text-sm mb-5" style="color:var(--muted)">Mail still sends from Foundation XI’s authenticated address so it is less likely to be spam. The <strong>from name</strong> is your club. Replies go to the club email you set. A true @yourclub.com From address needs DNS on your domain — ask Foundation XI if you want that later.</p>
        <label class="label">From name</label>
        <input id="inv-from-name" class="input mb-3" maxlength="80" placeholder="${invEsc((opts.org && opts.org.name) || 'Club name')}" value="${invEsc(identity.fromName || '')}" />
        <label class="label">Reply-to (club email)</label>
        <input id="inv-reply-to" class="input mb-3" type="email" placeholder="treasurer@yourclub.com" value="${invEsc(identity.replyTo || '')}" />
        <button type="submit" class="btn btn-secondary">Save sender</button>
      </form>` : '';
    content.innerHTML = `
      <div class="mb-4">
        <h1 class="font-display text-2xl font-bold">Invoicing</h1>
        <p class="text-sm mt-1" style="color:var(--muted)">Send club fees, tournament fees, and other charges by email. Families pay on this website. That money is separate from your $395 / $95 club plan.</p>
      </div>
      ${clubStaff ? connectBanner : `<p class="text-sm mb-4" style="color:var(--muted)">Stripe payouts are set up by the club admin. You can send invoices for your team.</p>`}
      ${identityCard}
      <form class="card p-5 mb-6 max-w-2xl" onsubmit="submitClubInvoices(event); return false;">
        <h2 class="font-display font-bold uppercase mb-4">New invoice</h2>
        <label class="label">Title</label>
        <input id="inv-title" class="input mb-3" required placeholder="Spring club fees" />
        <div class="grid sm:grid-cols-3 gap-3 mb-3">
          <div>
            <label class="label">Type</label>
            <select id="inv-kind" class="input">
              <option value="club_fee">Club fees</option>
              <option value="tournament">Tournament fees</option>
              <option value="event_fee">Event fee</option>
              <option value="other">Other</option>
            </select>
          </div>
          <div>
            <label class="label">Amount per player (USD)</label>
            <input id="inv-amount" class="input" type="number" min="0.50" step="0.01" required placeholder="250.00" />
          </div>
          <div>
            <label class="label">Due (optional)</label>
            <input id="inv-due" class="input" type="date" />
          </div>
        </div>
        <label class="label">Note (optional)</label>
        <input id="inv-note" class="input mb-3" maxlength="500" placeholder="Dallas Cup hotel and entry" />
        <label class="label">Send to</label>
        <select id="inv-scope" class="input mb-3" onchange="onInvoiceScopeChange()">
          ${clubStaff ? '<option value="org">Every player in the club</option>' : ''}
          <option value="team" ${clubStaff ? '' : 'selected'}>One team</option>
          <option value="players">Selected players</option>
        </select>
        <div id="inv-team-wrap" class="${clubStaff ? 'hidden' : ''} mb-3">
          <label class="label">Team</label>
          <select id="inv-team" class="input">${teams.map(t => `<option value="${invEsc(t.id)}">${invEsc(t.name)}${t.orgName ? ' · ' + invEsc(t.orgName) : ''}</option>`).join('')}</select>
        </div>
        <div id="inv-players-wrap" class="hidden mb-3 max-h-48 overflow-auto border rounded p-2">
          ${players.map(p => `<label class="flex items-center gap-2 text-sm py-0.5"><input type="checkbox" value="${invEsc(p.id)}" /> ${invEsc(p.name)}${p.teamName ? ' · ' + invEsc(p.teamName) : ''}${p.hasEmail ? '' : ' (no email)'}</label>`).join('') || '<p class="text-sm" style="color:var(--muted)">No players</p>'}
        </div>
        <div class="mb-4">
          <p class="label">Documents on this fee</p>
          <p class="text-xs mb-2" style="color:var(--muted)">Attach a contract or NTX-style application. Families fill and sign in Foundation XI. Pay is blocked until required signatures are in. PDF or image, 5MB each, up to 4 files.</p>
          <div id="inv-doc-rows"></div>
          <button type="button" class="btn btn-secondary text-sm" onclick="addInvoiceDocRow()">+ Add document</button>
        </div>
        <label class="flex items-center gap-2 text-sm mb-4"><input id="inv-send" type="checkbox" checked /> Email pay links now</label>
        <button type="submit" class="btn btn-primary">Create invoices</button>
      </form>
      <div class="card overflow-x-auto">
        <table class="w-full text-sm">
          <thead><tr class="text-left" style="color:var(--muted)"><th class="p-3">Player</th><th class="p-3">Invoice</th><th class="p-3">Amount</th><th class="p-3">Status</th><th class="p-3"></th></tr></thead>
          <tbody>
            ${rows.length ? rows.map(inv => `<tr class="border-t">
              <td class="p-3">${invEsc(inv.playerName)}<div class="text-xs" style="color:var(--muted)">${invEsc(inv.email)}</div></td>
              <td class="p-3">${invEsc(inv.title)}<div class="text-xs" style="color:var(--muted)">${invEsc(inv.kindLabel || invoiceKindLabel(inv.kind))}${inv.dueAt ? ' · due ' + invEsc(String(inv.dueAt).slice(0, 10)) : ''}</div>${typeof invoiceDocumentsStaffHtml === 'function' ? invoiceDocumentsStaffHtml(inv) : ''}</td>
              <td class="p-3">${moneyUsd(inv.amount)}</td>
              <td class="p-3">${invEsc(inv.status === 'refunded' ? 'Refunded' : inv.status)}${inv.emailedAt ? '<div class="text-xs" style="color:var(--muted)">Emailed</div>' : ''}</td>
              <td class="p-3 whitespace-nowrap">${inv.status === 'paid'
                ? (inv.canStripeRefund
                  ? `<button type="button" class="btn btn-secondary text-xs" onclick="refundClubInvoice('${inv.id}')">Refund</button>`
                  : (inv.canMarkRefunded
                    ? `<button type="button" class="btn btn-secondary text-xs" onclick="markClubInvoiceRefunded('${inv.id}')">Mark refunded (offline)</button>`
                    : ''))
                : (inv.status === 'void' || inv.status === 'refunded' ? '' : `<button type="button" class="btn btn-secondary text-xs mr-1" onclick="resendClubInvoice('${inv.id}')">Resend</button><button type="button" class="btn btn-secondary text-xs" onclick="voidClubInvoice('${inv.id}')">Void</button>`)}</td>
            </tr>`).join('') : `<tr><td class="p-4" colspan="5" style="color:var(--muted)">No invoices yet.</td></tr>`}
          </tbody>
        </table>
      </div>`;
    document.querySelectorAll('#content select').forEach(sel => { try { enhanceSelect(sel); } catch (_) {} });
    if (!clubStaff) try { onInvoiceScopeChange(); } catch (_) {}
  } catch (e) {
    content.innerHTML = `<div class="card p-6"><p class="text-red-600">${invEsc(e.message)}</p></div>`;
  }
}
window.renderInvoicing = renderInvoicing;
window.startInvoiceConnect = startInvoiceConnect;
window.disconnectInvoiceStripe = disconnectInvoiceStripe;
window.payClubInvoice = payClubInvoice;
window.voidClubInvoice = voidClubInvoice;
window.resendClubInvoice = resendClubInvoice;
window.refundClubInvoice = refundClubInvoice;
window.markClubInvoiceRefunded = markClubInvoiceRefunded;
window.submitClubInvoices = submitClubInvoices;
window.saveInvoiceIdentity = saveInvoiceIdentity;
window.onInvoiceScopeChange = onInvoiceScopeChange;

async function renderTeams() {
  const content = document.getElementById('content');
  content.innerHTML = `<div class="text-center py-12"><div class="inline-block w-8 h-8 border-4 border-pitch-500 border-t-transparent rounded-full animate-spin"></div></div>`;
  try {
    const teams = await loadTeams();
    // Collect unique filter values
    const ageGroups = [...new Set(teams.map(t => t.ageGroup).filter(Boolean))].sort();
    const regions = [...new Set(teams.map(t => t.region).filter(Boolean))].sort();
    const leagues = [...new Set(teams.flatMap(t => t.leagues || []))].sort();
    state._teamsView = state._teamsView || loadPrefs().teamsView || 'tiles';
    const view = state._teamsView;

    content.innerHTML = `
      ${clubPlanBannerHtml()}
      <div class="page-toolbar mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 class="text-2xl font-bold">Teams</h1>
          <p class="text-slate-500 text-sm mt-1">Filter by age group, region, or league. Click a team to view roster and charts.</p>
        </div>
        <div class="page-actions flex gap-2">
          <button type="button" class="btn text-xs ${view==='tiles'?'btn-primary':'btn-secondary'}" onclick="setLayoutView('teamsView','tiles')">Tiles</button>
          <button type="button" class="btn text-xs ${view==='list'?'btn-primary':'btn-secondary'}" onclick="setLayoutView('teamsView','list')">List</button>
        </div>
      </div>

      <div class="card p-4 mb-6">
        <div class="grid sm:grid-cols-3 gap-3">
          <div>
            <label class="label">Age Group</label>
            <select id="filter-age" class="input" onchange="filterTeams()">
              <option value="">All ages</option>
              ${ageGroups.map(a => `<option value="${a}">${a}</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="label">Region</label>
            <select id="filter-region" class="input" onchange="filterTeams()">
              <option value="">All regions</option>
              ${regions.map(r => `<option value="${r}">${r}</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="label">League</label>
            <select id="filter-league" class="input" onchange="filterTeams()">
              <option value="">All leagues</option>
              ${leagues.map(l => `<option value="${l}">${l}</option>`).join('')}
            </select>
          </div>
        </div>
      </div>

      <div id="teams-host">${teamsPaintHTML(teams)}</div>
    `;
    // Store for filtering
    window._allTeams = teams;
    const saved = state._teamsFilters || {};
    const ageEl = document.getElementById('filter-age');
    const regionEl = document.getElementById('filter-region');
    const leagueEl = document.getElementById('filter-league');
    if (ageEl && saved.age) ageEl.value = saved.age;
    if (regionEl && saved.region) regionEl.value = saved.region;
    if (leagueEl && saved.league) leagueEl.value = saved.league;
    if (saved.age || saved.region || saved.league) filterTeams();
  } catch (e) {
    content.innerHTML = `<div class="card p-8 text-center text-red-500">${e.message}</div>`;
  }
}

function teamCardHTML(t) {
  const leagues = (t.leagues || []).join(', ') || '—';
  return `
    <div class="card p-5 hover:shadow-md transition cursor-pointer group team-card"
         data-age="${t.ageGroup || ''}" data-region="${t.region || ''}" data-leagues="${(t.leagues || []).join('|')}"
         onclick="navigate('team',{id:'${t.id}'})">
      <div class="flex items-start justify-between mb-4">
        ${teamLogoHtml(t, 'w-12 h-12 rounded-2xl object-cover')}
        <div class="text-right">
          <span class="age-chip">${t.ageGroup || '—'}</span>
        </div>
      </div>
      <h3 class="font-bold text-lg group-hover:text-pitch-600 transition">${t.name}</h3>
      <p class="text-sm text-slate-500 mt-1">${t.coachName} · ${t.region || ''}</p>
      <p class="text-xs text-slate-400 mt-1 truncate">${leagues}</p>
      <div class="mt-4 flex items-center justify-between">
        <span class="text-xs text-slate-400">${t.playerCount} players</span>
        <span class="font-bold text-pitch-600">${t.avgOverall || '—'}</span>
      </div>
    </div>`;
}

function teamsPaintHTML(teams) {
  if (!teams.length) {
    return '<p class="text-slate-500 text-center py-8">No teams match these filters.</p>';
  }
  const view = state._teamsView || 'tiles';
  if (view === 'list') {
    return `
      <div class="card overflow-x-auto">
        <table class="w-full text-sm min-w-[640px]">
          <thead>
            <tr>
              <th class="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide" style="color:var(--muted)">Team</th>
              <th class="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide" style="color:var(--muted)">Coach</th>
              <th class="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide" style="color:var(--muted)">Region</th>
              <th class="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide" style="color:var(--muted)">League</th>
              <th class="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide" style="color:var(--muted)">Players</th>
              <th class="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide" style="color:var(--muted)">Overall</th>
              <th class="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide" style="color:var(--muted)">Age</th>
            </tr>
          </thead>
          <tbody>
            ${teams.map(t => {
              const leagues = (t.leagues || []).join(', ') || '—';
              return `<tr class="cursor-pointer team-card" data-age="${t.ageGroup || ''}" data-region="${t.region || ''}" data-leagues="${(t.leagues || []).join('|')}" onclick="navigate('team',{id:'${t.id}'})">
                <td class="px-4 py-3">
                  <div class="flex items-center gap-3 min-w-0">
                    ${teamLogoHtml(t, 'w-9 h-9 shrink-0 rounded-xl object-cover')}
                    <span class="font-semibold truncate">${t.name}</span>
                  </div>
                </td>
                <td class="px-4 py-3" style="color:var(--muted)">${t.coachName || '—'}</td>
                <td class="px-4 py-3" style="color:var(--muted)">${t.region || '—'}</td>
                <td class="px-4 py-3 truncate" style="color:var(--muted)">${leagues}</td>
                <td class="px-4 py-3 text-right">${t.playerCount != null ? t.playerCount : '—'}</td>
                <td class="px-4 py-3 text-right font-bold text-pitch-600">${t.avgOverall || '—'}</td>
                <td class="px-4 py-3 text-right"><span class="age-chip">${t.ageGroup || '—'}</span></td>
              </tr>`;
            }).join('')}
          </tbody>
        </table>
      </div>`;
  }
  return `<div id="teams-grid" class="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">${teams.map(t => teamCardHTML(t)).join('')}</div>`;
}

function filterTeams() {
  const age = document.getElementById('filter-age')?.value || '';
  const region = document.getElementById('filter-region')?.value || '';
  const league = document.getElementById('filter-league')?.value || '';
  state._teamsFilters = { age, region, league };
  const host = document.getElementById('teams-host');
  if (!host || !window._allTeams) return;
  const filtered = window._allTeams.filter(t => {
    if (age && t.ageGroup !== age) return false;
    if (region && t.region !== region) return false;
    if (league && !(t.leagues || []).includes(league)) return false;
    return true;
  });
  host.innerHTML = teamsPaintHTML(filtered);
}

async function renderTeamDetail(teamId) {
  const content = document.getElementById('content');
  content.innerHTML = `<div class="text-center py-12"><div class="inline-block w-8 h-8 border-4 border-pitch-500 border-t-transparent rounded-full animate-spin"></div></div>`;
  try {
    const [teams, players] = await Promise.all([loadTeams(), loadPlayers(teamId)]);
    const team = teams.find(t => t.id === teamId);
    if (!team) throw new Error('Team not found');

    // Averages
    const avgs = {};
    activeAttrKeys().forEach(a => {
      avgs[a] = players.length ? players.reduce((s, p) => s + (p.attributes?.[a] || 0), 0) / players.length : 0;
    });

    content.innerHTML = `
      <button onclick="navigate('teams')" class="text-sm text-pitch-600 hover:underline mb-4 inline-flex items-center gap-1">← All Teams</button>
      <div class="page-toolbar flex flex-wrap items-start justify-between gap-4 mb-6">
        <div class="flex items-center gap-4 min-w-0">
          ${teamLogoHtml(team, 'w-14 h-14 shrink-0 rounded-2xl object-cover')}
          <div>
            <h1 class="text-2xl font-bold">${team.name}</h1>
            <p class="text-slate-500 text-sm">${team.coachName} · ${players.length} players</p>
          </div>
        </div>
      </div>

      <div class="grid lg:grid-cols-3 gap-6 mb-8">
        <div class="lg:col-span-2 card p-6">
          <h2 class="font-bold mb-4">Squad Attribute Profile</h2>
          <div class="chart-container dash-chart"><canvas id="teamRadar"></canvas></div>
        </div>
        <div class="card p-6">
          <h2 class="font-bold mb-4">Match Production</h2>
          <div class="player-match-tiles">
            <div class="snap-tile"><div class="lab">Goals</div><div class="val">${players.reduce((s,p)=>s+(p.matchStats?.goals||0),0)}</div></div>
            <div class="snap-tile"><div class="lab">Assists</div><div class="val">${players.reduce((s,p)=>s+(p.matchStats?.assists||0),0)}</div></div>
            <div class="snap-tile"><div class="lab">Clean sheets</div><div class="val">${players.reduce((s,p)=>s+(p.matchStats?.cleanSheets||0),0)}</div></div>
            <div class="snap-tile"><div class="lab">Avg overall</div><div class="val">${(players.reduce((s,p)=>s+(p.overallRating||0),0)/(players.length||1)).toFixed(1)}</div></div>
          </div>
        </div>
      </div>

      <div class="card overflow-hidden">
        <div class="px-6 py-4 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between">
          <h2 class="font-bold">Roster</h2>
          <button onclick="navigate('rate')" class="text-sm text-pitch-600 hover:underline">Rate players →</button>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-sm">
            <thead class="bg-slate-50 dark:bg-slate-800/50 text-left text-slate-500">
              <tr>
                <th class="px-4 py-3 font-medium">#</th>
                <th class="px-4 py-3 font-medium">Player</th>
                <th class="px-4 py-3 font-medium">Pos</th>
                <th class="px-4 py-3 font-medium text-center">Overall</th>
                <th class="px-4 py-3 font-medium text-center">G</th>
                <th class="px-4 py-3 font-medium text-center">A</th>
                <th class="px-4 py-3 font-medium text-center">Apps</th>
                <th class="px-4 py-3 font-medium"></th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100 dark:divide-slate-800">
              ${players.sort((a,b)=>(b.overallRating||0)-(a.overallRating||0)).map(p => `
                <tr class="cursor-pointer" onclick="navigate('player',{id:'${p.id}'})">
                  <td class="px-4 py-3 font-mono text-slate-500">${p.number || '—'}</td>
                  <td class="px-4 py-3 font-semibold">
                    <div class="flex items-center gap-2 min-w-0">${playerPhotoHtml(p, 'w-8 h-8 rounded-full object-cover shrink-0')}<span class="truncate">${p.name}</span></div>
                  </td>
                  <td class="px-4 py-3 text-slate-500">${p.position}</td>
                  <td class="px-4 py-3 text-center font-bold text-pitch-600">${p.overallRating?.toFixed(1) || '—'}</td>
                  <td class="px-4 py-3 text-center">${p.matchStats?.goals || 0}</td>
                  <td class="px-4 py-3 text-center">${p.matchStats?.assists || 0}</td>
                  <td class="px-4 py-3 text-center">${p.matchStats?.matches || 0}</td>
                  <td class="px-4 py-3 text-right text-pitch-600 text-xs">View →</td>
                </tr>
              `).join('') || '<tr><td colspan="8" class="px-4 py-8 text-center text-slate-500">No players yet</td></tr>'}
            </tbody>
          </table>
        </div>
      </div>
    `;

    // Team radar
    const ctx = document.getElementById('teamRadar');
    if (ctx && window.Chart && chartsOn()) {
      state.charts.teamRadar = new Chart(ctx, {
        type: 'radar',
        data: {
          labels: activeAttrKeys().map(a => attrLabel(a)),
          datasets: [{
            label: team.shortName,
            data: activeAttrKeys().map(a => Math.round(avgs[a])),
            borderColor: '#22c55e',
            backgroundColor: 'rgba(34,197,94,0.32)',
            pointBackgroundColor: '#86efac',
            borderWidth: 2
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          scales: ssRadarScale(),
          plugins: { legend: { display: false } }
        }
      });
    }
  } catch (e) {
    content.innerHTML = `<div class="card p-8 text-center text-red-500">${e.message}</div>`;
  }
}

function playerGameEventsForSchedule(player, g) {
  const events = (player && player.gameEvents) || {};
  const keys = new Set((typeof scheduleGameKeys === 'function' ? scheduleGameKeys(g) : []).map(String));
  const mid = typeof matchDayGameId === 'function' ? matchDayGameId(g) : '';
  if (mid) keys.add(String(mid));
  const merged = {
    goals: 0, assists: 0, shots: 0, shotsOnTarget: 0,
    passesCompleted: 0, incompletePasses: 0, turnovers: 0, offsides: 0,
    yellows: 0, reds: 0, saves: 0, goalsAgainst: 0, cleanSheets: 0, actedAsSweeper: 0, clearances: 0
  };
  Object.keys(events).forEach((k) => {
    if (!keys.has(String(k))) return;
    const ev = events[k] || {};
    Object.keys(merged).forEach((f) => {
      merged[f] += Number(ev[f]) || 0;
    });
  });
  const hit = Object.values(merged).some((n) => Number(n) > 0);
  if (!hit && typeof scheduleGameLocalDay === 'function') {
    const day = scheduleGameLocalDay(g);
    if (day != null) {
      Object.keys(events).forEach((k) => {
        const t = parseScheduleInstant(k);
        if (t == null || startOfLocalDay(t) !== day) return;
        const ev = events[k] || {};
        Object.keys(merged).forEach((f) => {
          merged[f] += Number(ev[f]) || 0;
        });
      });
    }
  }
  return merged;
}

function playerDashGameOptionsHtml(games, selectedId) {
  const ordered = typeof sortGamesForMatchDaySelect === 'function'
    ? sortGamesForMatchDaySelect(games)
    : (games || []);
  return ordered.map((x) => {
    const id = matchDayGameId(x);
    const when = x.dateTime || x.date || '';
    const vs = x.opponent || ((x.homeTeam || '?') + ' vs ' + (x.awayTeam || '?'));
    return `<option value="${htmlEsc(id)}"${id === selectedId ? ' selected' : ''}>${htmlEsc(when ? when + ' · ' + vs : vs)}</option>`;
  }).join('');
}

function findScheduleGameBySelectId(games, rawId) {
  const want = String(rawId || '');
  if (!want) return null;
  return (games || []).find((g) => matchDayGameId(g) === want
    || (typeof scheduleGameKeys === 'function' && scheduleGameKeys(g).includes(want))
    || (typeof scheduleGameIdentity === 'function' && scheduleGameIdentity(g) === want)) || null;
}

function matchDayDisplayStat(row, k) {
  if (typeof FXISports !== 'undefined' && FXISports.derivedDefs(viewingSport()).some((d) => d.key === k)) {
    const shown = FXISports.formatDerived(viewingSport(), k, row || {});
    return shown == null ? '—' : shown;
  }
  const gk = typeof playerIsGK === 'function' ? playerIsGK(row) : false;
  const cap = (n) => {
    const v = Number(n) || 0;
    return v > 99 ? 0 : v;
  };
  if (row && row._teamTotals) return cap(row[k]);
  if (k === 'clearances' && !gk) return cap(row && row.clearances) || cap(row && row.saves);
  if ((k === 'saves' || k === 'goalsAgainst' || k === 'cleanSheets' || k === 'actedAsSweeper') && !gk) return 0;
  return cap(row && row[k]);
}

function sumMatchDayTeamStats(rows) {
  const sport = viewingSport();
  const fields = (typeof FXISports !== 'undefined' && sport !== 'soccer')
    ? FXISports.rawKeys(sport)
    : ['shots', 'shotsOnTarget', 'goals', 'assists', 'incompletePasses', 'turnovers', 'offsides', 'yellows', 'reds', 'saves', 'goalsAgainst', 'actedAsSweeper', 'clearances'];
  const tot = { _teamTotals: true };
  fields.forEach((k) => { tot[k] = 0; });
  (rows || []).forEach((r) => {
    fields.forEach((k) => { tot[k] += matchDayDisplayStat(r, k); });
  });
  return tot;
}

function matchDayStatTilesHtml(statRow, playerLike) {
  const sport = (playerLike && playerLike.sport) || viewingSport();
  const fields = (typeof FXISports !== 'undefined')
    ? FXISports.displayKeys(sport, playerLike || statRow)
    : (typeof matchDayFieldsFor === 'function'
      ? matchDayFieldsFor(playerLike || statRow)
      : ['shots', 'shotsOnTarget', 'goals', 'assists', 'incompletePasses', 'turnovers', 'offsides', 'yellows', 'reds']);
  return fields.map((k) => {
    const lab = typeof matchDayFieldLabel === 'function' ? matchDayFieldLabel(k) : k;
    const val = matchDayDisplayStat(statRow, k);
    return `<div class="snap-tile"><div class="lab">${lab}</div><div class="val">${val}</div></div>`;
  }).join('');
}

function matchDayRowHasStats(row) {
  if (!row) return false;
  const keys = (typeof FXISports !== 'undefined')
    ? FXISports.rawKeys((row && row.sport) || viewingSport())
    : ['shots', 'shotsOnTarget', 'goals', 'assists', 'incompletePasses', 'turnovers', 'offsides', 'yellows', 'reds', 'saves', 'goalsAgainst', 'clearances', 'cleanSheets', 'actedAsSweeper'];
  return keys.some((k) => Number(row[k]) > 0);
}

async function loadTeamGameStatRows(teamId, gameId) {
  if (!teamId || !gameId) return [];
  try {
    const data = await api('/teams/' + teamId + '/game-stats?gameId=' + encodeURIComponent(gameId));
    return data.players || [];
  } catch (_) {
    return [];
  }
}

function pickDefaultPlayerMatchGame(games, player) {
  const ordered = typeof sortGamesForMatchDaySelect === 'function'
    ? sortGamesForMatchDaySelect(games)
    : (games || []);
  if (!ordered.length) return '';
  const today = typeof pickMatchDayGame === 'function' ? pickMatchDayGame(ordered) : null;
  if (today) return matchDayGameId(today);
  const withStats = ordered.filter((g) => {
    const ev = playerGameEventsForSchedule(player, g);
    return Object.values(ev).some((n) => Number(n) > 0);
  });
  if (withStats[0]) return matchDayGameId(withStats[0]);
  return matchDayGameId(ordered[0]);
}

function playerMatchDayStatsHtml(player, games, selectedId, statRow, allRows, ownOnly) {
  const ordered = typeof sortGamesForMatchDaySelect === 'function'
    ? sortGamesForMatchDaySelect(games)
    : (games || []);
  if (!ordered.length) {
    return `<div class="card p-4 mb-4" id="player-match-stats">
      <h2 class="font-display text-sm font-semibold uppercase tracking-widest mb-1">Match stats</h2>
      <p class="text-sm" style="color:var(--muted)">No scheduled matches yet.</p>
    </div>`;
  }
  const gid = selectedId || pickDefaultPlayerMatchGame(ordered, player);
  const g = findScheduleGameBySelectId(ordered, gid) || ordered[0];
  const teamRow = !ownOnly && Array.isArray(allRows) ? sumMatchDayTeamStats(allRows) : null;
  const ev = ownOnly
    ? (statRow || playerGameEventsForSchedule(player, g))
    : (teamRow || statRow || playerGameEventsForSchedule(player, g));
  const us = g.homeScore != null ? g.homeScore : (g.usScore != null ? g.usScore : g.goalsFor);
  const them = g.awayScore != null ? g.awayScore : (g.themScore != null ? g.themScore : g.goalsAgainst);
  const scoreLine = (us != null && us !== '' && them != null && them !== '')
    ? `<p class="text-xs mb-2" style="color:var(--muted)">Score ${us}–${them}</p>`
    : '';
  return `<div class="card p-4 mb-4" id="player-match-stats">
    <div class="player-match-head">
      <h2 class="font-display text-sm font-semibold uppercase tracking-widest" style="color:var(--muted)">Match stats</h2>
      <select id="player-match-select" class="input" onchange="onPlayerDashMatchChange(event)">
        ${playerDashGameOptionsHtml(ordered, matchDayGameId(g))}
      </select>
    </div>
    ${scoreLine}
    <p class="text-xs mb-2" style="color:var(--muted)">${ownOnly ? 'Your stats for this match' : 'Team totals from Match day'}</p>
    <div class="player-match-tiles">${matchDayStatTilesHtml(ev, ev._teamTotals ? ev : player)}</div>
    ${(!ev._teamTotals && statRow && statRow.videoStats) ? `<p class="text-xs mt-3 mb-1" style="color:var(--muted)">From video</p><div class="player-match-tiles">${videoStatTilesHtml(statRow.videoStats)}</div>` : ''}
  </div>`;
}

function playerContribPanelHtml(games, selectedId, rows) {
  const ordered = typeof sortGamesForMatchDaySelect === 'function'
    ? sortGamesForMatchDaySelect(games)
    : (games || []);
  const gid = selectedId || (ordered[0] ? matchDayGameId(ordered[0]) : '');
  const q = String((window._playerDashMatch && window._playerDashMatch.contribQuery) || '');
  const contributors = (rows || []).filter(matchDayRowHasStats);
  const list = contributors.length
    ? contributors.map((p) => {
        const search = [p.name, p.number != null && p.number !== '' ? String(p.number) : '']
          .filter(Boolean).join(' ').toLowerCase();
        return `
        <div class="contrib-player" data-search="${htmlEsc(search)}">
          <div class="contrib-name">${p.number != null && p.number !== '' ? '#' + htmlEsc(p.number) + ' ' : ''}${htmlEsc(p.name || 'Player')}</div>
          <div class="player-match-tiles">${matchDayStatTilesHtml(p, p)}</div>
          ${p.videoStats ? `<p class="text-xs mt-2 mb-1" style="color:var(--muted)">From video</p><div class="player-match-tiles">${videoStatTilesHtml(p.videoStats)}</div>` : ''}
        </div>`;
      }).join('')
    : `<p class="text-sm" style="color:var(--muted)">No match-day stats logged for this game yet.</p>`;
  const filterBar = contributors.length
    ? `<input id="player-contrib-filter" class="input contrib-filter" type="search" autocomplete="off"
         placeholder="Search player" value="${htmlEsc(q)}"
         oninput="filterPlayerContrib(this.value)" />
       <p id="player-contrib-filter-empty" class="text-sm" style="color:var(--muted);display:none">No matching players.</p>`
    : '';
  return `<div class="card team-panel p-4 mb-3" id="player-contrib-panel" style="border-radius:8px">
    <h2 class="font-display text-sm font-semibold uppercase tracking-widest" style="color:#22d3ee">Match contributions</h2>
    <p class="text-xs mt-1 mb-2" style="color:var(--muted)">Individual stats from Match day</p>
    ${ordered.length
      ? `<select id="player-contrib-select" class="input mb-3" onchange="onPlayerDashMatchChange(event)">
          ${playerDashGameOptionsHtml(ordered, gid)}
        </select>`
      : ''}
    ${filterBar}
    ${list}
  </div>`;
}

function filterPlayerContrib(raw) {
  const q = String(raw || '').trim().toLowerCase();
  if (window._playerDashMatch) window._playerDashMatch.contribQuery = q;
  const panel = document.getElementById('player-contrib-panel');
  if (!panel) return;
  const cards = panel.querySelectorAll('.contrib-player');
  let shown = 0;
  cards.forEach((el) => {
    const hay = String(el.getAttribute('data-search') || '').toLowerCase();
    const ok = !q || hay.indexOf(q) !== -1;
    el.classList.toggle('is-hidden', !ok);
    if (ok) shown += 1;
  });
  const empty = document.getElementById('player-contrib-filter-empty');
  if (empty) empty.style.display = (cards.length && !shown) ? '' : 'none';
}
window.filterPlayerContrib = filterPlayerContrib;

async function refreshPlayerDashGame(gameId) {
  const ctx = window._playerDashMatch;
  if (!ctx) return;
  const gid = gameId || ctx.selectedId;
  ctx.selectedId = gid;
  ctx.rows = await loadTeamGameStatRows(ctx.teamId, gid);
  const me = (ctx.rows || []).find((r) => r.playerId === ctx.player.id);
  const statsHost = document.getElementById('player-match-stats-host');
  if (statsHost) statsHost.innerHTML = playerMatchDayStatsHtml(ctx.player, ctx.games, gid, me, ctx.rows, !!ctx.ownOnly);
  if (typeof levelTeamHubColumns === 'function') levelTeamHubColumns();
  const contribHost = document.getElementById('player-contrib-host');
  if (contribHost) contribHost.innerHTML = playerContribPanelHtml(ctx.games, gid, ctx.rows);
  if (ctx.contribQuery) filterPlayerContrib(ctx.contribQuery);
}

function onPlayerDashMatchChange(ev) {
  const el = (ev && ev.target) || document.getElementById('player-match-select') || document.getElementById('player-contrib-select');
  if (!el) return;
  refreshPlayerDashGame(el.value);
}
window.onPlayerDashMatchChange = onPlayerDashMatchChange;

const PDASH_POS = {
  goalkeeper: ['GK', 50, 86], gk: ['GK', 50, 86],
  defender: ['DEF', 50, 74], 'center back': ['CB', 50, 72], cb: ['CB', 50, 72],
  'right back': ['RB', 78, 72], rb: ['RB', 78, 72],
  'left back': ['LB', 22, 72], lb: ['LB', 22, 72],
  'right wing back': ['RWB', 84, 60], rwb: ['RWB', 84, 60],
  'left wing back': ['LWB', 16, 60], lwb: ['LWB', 16, 60],
  'defensive midfielder': ['CDM', 50, 56], cdm: ['CDM', 50, 56],
  'central midfielder': ['CM', 50, 46], cm: ['CM', 50, 46],
  'attacking midfielder': ['CAM', 50, 34], cam: ['CAM', 50, 34],
  'right wing': ['RW', 80, 24], rw: ['RW', 80, 24],
  'left wing': ['LW', 20, 24], lw: ['LW', 20, 24],
  striker: ['ST', 50, 16], st: ['ST', 50, 16],
  forward: ['FWD', 50, 20], fwd: ['FWD', 50, 20],
  pg: ['PG', 50, 78], sg: ['SG', 22, 58], sf: ['SF', 78, 58], pf: ['PF', 34, 34], c: ['C', 66, 30],
  setter: ['S', 50, 62], outside: ['OH', 22, 36], middle: ['MB', 50, 28],
  opposite: ['OPP', 78, 36], libero: ['L', 14, 78]
};

function playerDashPosMark(player, slotLabel) {
  const slot = String(slotLabel || '').trim();
  const fromSlot = PDASH_POS[slot.toLowerCase()];
  if (fromSlot) return { code: fromSlot[0], x: fromSlot[1], y: fromSlot[2] };
  const positions = playerPositionList(player);
  for (let i = 0; i < positions.length; i++) {
    const hit = PDASH_POS[String(positions[i] || '').trim().toLowerCase()];
    if (hit) return { code: hit[0], x: hit[1], y: hit[2] };
  }
  if (slot) return { code: slot, x: 50, y: 50 };
  return null;
}

function playerDashPitchHtml(mark) {
  const sport = viewingSport();
  const dot = mark
    ? `<span class="pdash-player-dot" style="left:${mark.x}%;top:${mark.y}%"></span>`
    : '';
  if (sport === 'basketball') {
    return `<div class="pdash-pitch is-bball" aria-hidden="true"><span class="pdash-key"></span>${dot}</div>`;
  }
  if (sport === 'volleyball') {
    return `<div class="pdash-pitch is-vball" aria-hidden="true"><span class="pdash-net"></span>${dot}</div>`;
  }
  return `<div class="pdash-pitch is-soccer" aria-hidden="true">
    <span class="pdash-box top"></span><span class="pdash-box bot"></span>
    <span class="pdash-six top"></span><span class="pdash-six bot"></span>
    <span class="pdash-mid"></span><span class="pdash-circle"></span>
    ${dot}
  </div>`;
}

function playerDashWhenParts(raw) {
  const t = parseScheduleInstant(raw);
  if (t == null) return { date: raw ? String(raw) : 'TBD', weekday: '', time: '' };
  const d = new Date(t);
  const hasClock = /\d{1,2}:\d{2}/.test(String(raw || ''));
  return {
    date: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
    weekday: d.toLocaleDateString('en-US', { weekday: 'long' }),
    time: hasClock ? d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }) : ''
  };
}

function playerDashSeasonTiles(player, gk) {
  const sport = viewingSport();
  const ms = (player && player.matchStats) || {};
  const tile = (lab, val, icon) => `<div class="stat-tile pdash-season-tile">${ssIcon(icon)}<span class="pdash-season-lab">${lab}</span><span class="pdash-season-num">${val}</span><span class="pdash-season-sub">This Season</span></div>`;
  if (sport === 'basketball' && typeof FXISports !== 'undefined') {
    const fg = FXISports.formatDerived('basketball', 'fgPct', ms);
    const tp = FXISports.formatDerived('basketball', 'threePct', ms);
    return [
      tile('Points', FXISports.basketballPoints(ms), 'goal'),
      fg ? tile('FG%', fg, 'crosshair') : '',
      tp ? tile('3P%', tp, 'crosshair') : '',
      tile('Rebounds', ms.rebounds || 0, 'activity'),
      tile('Assists', ms.assists || 0, 'handshake'),
      tile('Steals', ms.steals || 0, 'activity'),
      tile('Blocks', ms.blocks || 0, 'shield')
    ].join('');
  }
  if (sport === 'volleyball' && typeof FXISports !== 'undefined') {
    return [
      tile('Kills', ms.kills || 0, 'goal'),
      tile('Blocks', ms.blocks || 0, 'shield'),
      tile('Digs', ms.digs || 0, 'activity'),
      tile('Aces', ms.aces || 0, 'goal'),
      tile('Assists', ms.assists || 0, 'handshake')
    ].join('');
  }
  return [
    tile('Goals', ms.goals || 0, 'goal'),
    tile('Assists', ms.assists || 0, 'handshake'),
    tile('Shots', ms.shots || 0, 'crosshair'),
    tile('Appearances', ms.matches || 0, 'activity'),
    gk ? tile('Clean sheets', ms.cleanSheets || 0, 'shield') : '',
    gk ? tile('Saves', ms.saves || 0, 'save') : '',
    gk ? tile('Goals against', ms.goalsAgainst || 0, 'ga') : ''
  ].join('');
}

function playerDashCalendarHtml(games, monthKey, highlightTs) {
  const base = monthKey ? new Date(monthKey + '-01T12:00:00') : new Date();
  const year = base.getFullYear();
  const month = base.getMonth();
  const label = base.toLocaleString('en-US', { month: 'long', year: 'numeric' });
  const firstDow = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const prevDays = new Date(year, month, 0).getDate();
  const gameDays = new Set();
  (games || []).forEach((g) => {
    const t = parseScheduleInstant(g.dateTime || g.datetime || g.date || g.gameDate);
    if (t == null) return;
    const d = new Date(t);
    if (d.getFullYear() === year && d.getMonth() === month) gameDays.add(d.getDate());
  });
  let hiDay = null;
  if (highlightTs != null) {
    const h = new Date(highlightTs);
    if (h.getFullYear() === year && h.getMonth() === month) hiDay = h.getDate();
  }
  const cells = [];
  for (let i = 0; i < firstDow; i++) {
    cells.push(`<span class="pdash-day is-out"><span class="pdash-day-num">${prevDays - firstDow + 1 + i}</span><span class="pdash-dot is-empty"></span></span>`);
  }
  for (let day = 1; day <= daysInMonth; day++) {
    const cls = ['pdash-day'];
    if (day === hiDay) cls.push('is-next');
    else if (gameDays.has(day)) cls.push('has-game');
    const dot = (day === hiDay || gameDays.has(day))
      ? '<span class="pdash-dot"></span>'
      : '<span class="pdash-dot is-empty"></span>';
    cells.push(`<span class="${cls.join(' ')}"><span class="pdash-day-num">${day}</span>${dot}</span>`);
  }
  let trail = 1;
  while (cells.length % 7) {
    cells.push(`<span class="pdash-day is-out"><span class="pdash-day-num">${trail}</span><span class="pdash-dot is-empty"></span></span>`);
    trail += 1;
  }
  const heads = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
    .map((d) => `<span>${d}</span>`).join('');
  return `<div class="card pdash-cal-card">
    <div class="pdash-cal-head">
      <button type="button" class="pdash-cal-arrow" onclick="pdashCalShift(-1)" aria-label="Previous month">‹</button>
      <div class="pdash-cal-title">${label}</div>
      <button type="button" class="pdash-cal-arrow" onclick="pdashCalShift(1)" aria-label="Next month">›</button>
    </div>
    <div class="pdash-cal-dow">${heads}</div>
    <div class="pdash-cal-grid">${cells.join('')}</div>
    <button type="button" class="pdash-cal-more" onclick="navigate('schedule')">
      <span>View full calendar</span><span aria-hidden="true">→</span>
    </button>
  </div>`;
}

function playerTeamPickerHtml(player) {
  const teams = (player && player.teams) || [];
  if (teams.length < 2) return '';
  const current = player.viewTeamId || player.teamId || '';
  return `<label class="pdash-team-pick">Team
    <select class="input" aria-label="Team" onchange="selectPlayerViewTeam('${htmlEsc(player.id)}', this.value)">
      ${teams.map(t => `<option value="${htmlEsc(t.id)}" ${t.id === current ? 'selected' : ''}>${htmlEsc(t.name || 'Team')}${t.ageGroup ? ' · ' + htmlEsc(t.ageGroup) : ''}</option>`).join('')}
    </select>
  </label>`;
}

function selectPlayerViewTeam(playerId, teamId) {
  if (!state._playerViewTeam) state._playerViewTeam = {};
  state._playerViewTeam[playerId] = teamId;
  navigate('player', { id: playerId });
}
window.selectPlayerViewTeam = selectPlayerViewTeam;

function pdashCalShift(delta) {
  const ctx = window._pdashCal;
  if (!ctx) return;
  const d = new Date(ctx.month + '-01T12:00:00');
  d.setMonth(d.getMonth() + delta);
  ctx.month = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
  const host = document.getElementById('pdash-cal-host');
  if (host) host.innerHTML = playerDashCalendarHtml(ctx.games, ctx.month, ctx.highlight);
}
window.pdashCalShift = pdashCalShift;

function playerPaceFillerHtml(player, roster) {
  const raw = player && player.attributes ? player.attributes.pace : null;
  const shown = raw != null && raw !== '' && !Number.isNaN(Number(raw)) ? Math.round(Number(raw)) : '—';
  let rank = '';
  try {
    const r = typeof rosterSpeedRank === 'function' ? rosterSpeedRank(player, roster || []) : null;
    if (r) rank = ordinalPlace(r.place) + ' of ' + r.of;
  } catch (_) {}
  return `<div class="card pdash-filler pdash-pace-card">
    <div class="pdash-kicker">Pace</div>
    <div class="pdash-pace-num">${htmlEsc(shown)}</div>
    ${rank ? `<div class="pdash-pace-rank">${htmlEsc(rank)}</div>` : ''}
  </div>`;
}

function playerDashBoardHtml(opts) {
  const player = opts.player;
  const team = opts.team || {};
  const bio = player.bio || {};
  const positions = playerPositionList(player);
  const posLine = positions.join(' · ') || player.position || '';
  const region = String(team.region || '').trim();
  const academy = String(opts.orgName || team.orgName || team.name || '').trim();
  const ageVal = ageFromBirthdate(bio.birthdate) ?? player.age;
  const bioBits = [
    ageVal ? 'Age ' + ageVal : '',
    bio.gender,
    bio.heightIn != null && bio.heightIn !== '' ? bio.heightIn + ' in' : '',
    bio.weightLb != null && bio.weightLb !== '' ? bio.weightLb + ' lb' : '',
    bio.preferredFoot
  ].filter(Boolean);
  const social = socialShareButtonsHtml(playerSocialsMap(player));
  const overall = opts.overall != null ? opts.overall : '—';
  const num = player.number != null && player.number !== '' ? String(player.number) : '—';
  const photo = player.photoUrl
    ? `<img src="${htmlEsc(player.photoUrl)}" class="pdash-photo" alt="" />`
    : `<div class="pdash-photo pdash-photo-ph" style="background:${htmlEsc(opts.accent || '#1fa33e')}">${htmlEsc(num === '—' ? '?' : num)}</div>`;
  const photoEdit = opts.canEditPhoto ? `
    <label class="pdash-photo-edit">
      <input type="file" accept="image/png,image/jpeg,image/webp" class="hidden" onchange="uploadPlayerPhoto('${player.id}', this)" />
      ${player.photoUrl ? 'Change photo' : 'Add photo'}
    </label>` : '';
  const next = opts.next || null;
  const when = next ? playerDashWhenParts(next.rawWhen) : null;
  const mark = playerDashPosMark(player, next && next.slotLabel);
  const posTitle = next && next.role === 'substitute' ? 'Substitute' : 'Starting position';
  const posCode = mark ? mark.code : '—';
  const filler = `<div class="card pdash-filler" aria-hidden="true"></div>`;
  const paceFiller = playerPaceFillerHtml(player, opts.roster);
  let nextCard = `<div class="card pdash-next">
      <div class="pdash-kicker">${ssIcon('calendar')} Next game</div>
      <p class="pdash-next-title">No upcoming match</p>
      <p class="text-sm" style="color:var(--muted)">Nothing is on the schedule yet.</p>
    </div>`;
  if (next) {
    const crest = teamLogoHtml(team, 'pdash-crest');
    const opp = next.opponent ? 'vs. ' + next.opponent : 'Upcoming match';
    nextCard = `<div class="card pdash-next">
      <div class="pdash-kicker">${ssIcon('calendar')} Next game</div>
      <div class="pdash-next-match">
        ${crest}
        <div class="min-w-0">
          <div class="pdash-next-title">${htmlEsc(opp)}</div>
          ${next.league ? `<div class="pdash-next-league">${htmlEsc(next.league)}</div>` : ''}
        </div>
      </div>
      <div class="pdash-next-meta">
        <div><span class="pdash-kicker">${ssIcon('calendar')}</span><div><div>${htmlEsc(when.date)}</div>${when.weekday ? `<div class="pdash-meta-sub">${htmlEsc(when.weekday)}</div>` : ''}</div></div>
        <div><span class="pdash-kicker">${ssIcon('clock')}</span><div><div>${when.time ? htmlEsc(when.time) : 'Time TBD'}</div><div class="pdash-meta-sub">Local time</div></div></div>
        <div><span class="pdash-kicker">${ssIcon('pin')}</span><div><div>${next.location ? htmlEsc(next.location) : 'Location TBD'}</div></div></div>
      </div>
    </div>`;
  }
  const hi = next && next.rawWhen ? parseScheduleInstant(next.rawWhen) : null;
  const monthDate = hi != null ? new Date(hi) : new Date();
  const monthKey = monthDate.getFullYear() + '-' + String(monthDate.getMonth() + 1).padStart(2, '0');
  window._pdashCal = { games: opts.games || [], month: monthKey, highlight: hi };
  return `<div class="pdash-board">
    <article class="card pdash-profile">
      <div class="pdash-profile-main">
        <div class="pdash-photo-wrap">${photo}${photoEdit}</div>
        <div class="pdash-profile-copy">
          <div class="pdash-num">${htmlEsc(num)}</div>
          <div class="pdash-name">${htmlEsc(player.name || 'Player')}</div>
          ${playerTeamPickerHtml(player)}
          ${posLine ? `<div class="pdash-role">${htmlEsc(posLine)}</div>` : ''}
          ${region ? `<div class="pdash-loc">${ssIcon('pin')}<span>${htmlEsc(region)}</span></div>` : ''}
        </div>
      </div>
      <div class="pdash-profile-foot">
        <div class="pdash-overall-row">
          <span class="pdash-overall-num">${htmlEsc(overall)}</span>
          <span class="pdash-overall-lab">Overall</span>
        </div>
        ${social}
        ${bioBits.length ? `<p class="pdash-bio">${htmlEsc(bioBits.join(' · '))}</p>` : ''}
        ${academy ? `<div class="pdash-teamline">${ssIcon('shield')}<span>${htmlEsc(academy)}</span></div>` : ''}
      </div>
    </article>
    <div class="pdash-stack pdash-next-col">${nextCard}${paceFiller}</div>
    <div class="pdash-stack pdash-pos-col">
      <article class="card pdash-pos">
        <div class="pdash-kicker">${posTitle}</div>
        ${playerDashPitchHtml(mark)}
        <div class="pdash-pos-code">${htmlEsc(posCode)}</div>
      </article>
      ${filler}
    </div>
    <article class="card pdash-season">
      <h2 class="pdash-kicker">Season stats</h2>
      <div class="pdash-season-tiles">${playerDashSeasonTiles(player, opts.gk)}</div>
    </article>
    <div id="pdash-cal-host" class="pdash-cal">${playerDashCalendarHtml(opts.games || [], monthKey, hi)}</div>
  </div>`;
}

async function renderPlayerDetail(playerId) {
  if (state.user && state.user.role === 'parent') {
    const teamId = getScopedTeamId();
    const kids = ((state.user.children || []).filter(c => !teamId || childOnTeam(c, teamId)));
    if (kids.length && !kids.some(c => c.id === playerId)) {
      navigate('player', { id: kids[0].id });
      return;
    }
  }
  const content = document.getElementById('content');
  content.innerHTML = `<div class="text-center py-12"><div class="inline-block w-8 h-8 border-4 border-pitch-500 border-t-transparent rounded-full animate-spin"></div></div>`;
  try {
    const viewTeam = (state._playerViewTeam && state._playerViewTeam[playerId]) || getScopedTeamId() || '';
    const q = viewTeam ? ('?teamId=' + encodeURIComponent(viewTeam)) : '';
    const { player, team } = await api(`/players/${playerId}` + q);
    const ratings = player.publicRatings || [];
    window._viewPlayer = player;
    window._viewTeam = team || {};
    state._sport = team && team.sport;
    try {
      if (team?.orgId && !team.orgName) {
        const orgs = await api('/orgs').catch(() => null);
        const o = (orgs?.organizations || orgs?.orgs || []).find(x => x.id === team.orgId);
        if (o) { team.orgName = o.name; window._viewOrgName = o.name; }
      } else if (team?.orgName) window._viewOrgName = team.orgName;
    } catch (_) {}
    let teammates = [];
    let rosterForSpeed = [player];
    try {
      const roster = await loadPlayers(player.teamId);
      teammates = roster.filter(p => p.id !== player.id);
      rosterForSpeed = roster.length ? roster : [player];
    } catch (_) {}

    const canShare = ['parent', 'player', 'team_manager', 'coach', 'admin', 'org_admin'].includes(state.user?.role);
    const linkedPlayer = state.user && (
      state.user.playerId === player.id
      || (state.user.playerIds || []).includes(player.id)
      || (state.user.children || []).some(c => c.id === player.id)
      || player.parentUserId === state.user.id
      || (player.parentUserIds || []).includes(state.user.id)
    );
    const canNutrition = orgHasFeature('nutrition') && (linkedPlayer || roleCanCoachTools(state.user?.role));
    const lowAttrs = getLowAttributes(player.attributes);
    const overall = player.overallRating != null ? Number(player.overallRating).toFixed(1) : '—';
    const accent = team?.color || '#16a34a';
    const squadPower = computeSquadUnitPower(rosterForSpeed.length ? rosterForSpeed : [player]);
    const squadTotal = (squadPower && typeof squadPower === 'object') ? (squadPower.total ?? 0) : (Number(squadPower) || 0);

    let schedGames = [];
    let teamRec = null;
    let teamPrevRec = null;
    if (player.teamId) {
      try {
        const sch = await api('/teams/' + player.teamId + '/schedule');
        schedGames = sch.games || [];
        teamRec = sch.record || null;
        const archived = (sch.sources || []).filter((s) => s.archived && s.record);
        teamPrevRec = archived.length ? archived[archived.length - 1].record : null;
      } catch (_) {}
    }
    const upcomingGames = schedGames
      .filter((g) => scheduleGameIsCurrentMatchDay(g))
      .sort((a, b) => {
        const ta = parseScheduleInstant(a.dateTime || a.datetime || a.date);
        const tb = parseScheduleInstant(b.dateTime || b.datetime || b.date);
        return (ta ?? 0) - (tb ?? 0);
      });
    let nextSlot = null;
    try {
      const na = await api('/players/' + playerId + '/next-assignment');
      if (na && na.next && scheduleGameIsCurrentMatchDay({ dateTime: na.next.gameDate })) nextSlot = na.next;
    } catch (_) {}
    let nextGame = upcomingGames[0] || null;
    if (nextSlot) {
      const want = parseScheduleInstant(nextSlot.gameDate);
      const hit = upcomingGames.find((g) => {
        const keys = typeof scheduleGameKeys === 'function' ? scheduleGameKeys(g) : [];
        if (nextSlot.gameId && keys.indexOf(String(nextSlot.gameId)) !== -1) return true;
        const t = parseScheduleInstant(g.dateTime || g.datetime || g.date);
        return want != null && t != null && Math.abs(t - want) < 36e5 * 18;
      });
      if (hit) nextGame = hit;
    }
    let nextDash = null;
    if (nextGame || nextSlot) {
      const g = nextGame || {};
      let opponent = '';
      let league = '';
      if (nextGame) {
        try {
          const row = formatGameRow(g, teamScheduleHints(team, [team && team.orgName, window._viewOrgName]));
          opponent = row && row.opponent && row.opponent !== '—' ? row.opponent : '';
        } catch (_) {}
        const ics = parseIcsSummaryLineClient(g.summary || g.label || '');
        league = ics.league || g.division || '';
      }
      if (!opponent) opponent = (nextSlot && nextSlot.opponent) || g.opponent || g.label || (nextSlot && nextSlot.gameLabel) || '';
      if (!league) {
        const leagues = Array.isArray(team.leagues) ? team.leagues.filter(Boolean) : [];
        league = leagues[0] || '';
      }
      nextDash = {
        rawWhen: (nextGame && (nextGame.dateTime || nextGame.datetime || nextGame.date)) || (nextSlot && nextSlot.gameDate) || '',
        opponent,
        league,
        location: nextGame ? scheduleGameLocation(nextGame) : '',
        slotLabel: (nextSlot && (nextSlot.slotLabel || nextSlot.slotId)) || '',
        role: (nextSlot && nextSlot.role) || ''
      };
    }

    const attrBars = (compareIds) => {
      const others = (compareIds || []).map(id => teammates.find(t => t.id === id) || rosterForSpeed.find(t => t.id === id)).filter(Boolean);
      return activeAttrKeys().map(a => {
        const v = Math.max(0, Math.min(100, Number(player.attributes?.[a]) || 0));
        const cmp = others.map((o, i) => {
          const pal = ssRadarFill(i + 1);
          const cv = Math.max(0, Math.min(100, Number(o.attributes?.[a]) || 0));
          return `<div class="ss-meter-track mt-1" style="height:4px" title="${o.name}: ${cv}">
            <div class="ss-meter-fill" style="width:${cv}%;background:${pal.stroke}"></div>
          </div>`;
        }).join('');
        return `<div class="ss-meter" style="align-items:start;margin-bottom:0.7rem">
          <div class="ss-meter-lab" style="padding-top:1px">${attrLabel(a)}</div>
          <div>
            <div class="ss-meter-track"><div class="ss-meter-fill" style="width:${v}%;background:${attrBandColor(v)}"></div></div>
            ${cmp}
          </div>
          <div class="ss-meter-val" style="padding-top:1px;color:${attrBandColor(v)}">${Math.round(v)}</div>
        </div>`;
      }).join('');
    };

    const teammateOpts = teammates.map(t =>
      `<option value="${t.id}">#${t.number || '—'} ${t.name}</option>`
    ).join('');
    const bio = player.bio || {};
    const ageVal = ageFromBirthdate(bio.birthdate) ?? player.age;
    const orgAhead = (team?.orgName || window._viewOrgName || '').trim();
    const isOwnDash = !!(state.user && (state.user.playerId === player.id || (roleIsPlayerLike(state.user.role) && !roleCanCoachTools(state.user.role))));
    const familyDash = !!(state.user && (state.user.role === 'player' || state.user.role === 'parent'));
    const gk = playerIsGK(player);

    const dashGameId = pickDefaultPlayerMatchGame(schedGames, player);
    const dashGameRows = (player.teamId && dashGameId)
      ? await loadTeamGameStatRows(player.teamId, dashGameId)
      : [];
    const dashMe = dashGameRows.find((r) => r.playerId === player.id);

    content.innerHTML = `
      ${playerDashBoardHtml({
        player,
        team,
        orgName: orgAhead,
        gk,
        accent,
        games: schedGames,
        next: nextDash,
        canEditPhoto: canEditThisPlayerPhoto(player),
        overall,
        roster: rosterForSpeed
      })}
      ${isOwnDash ? `<div class="player-dash-actions">
        <button type="button" class="card text-left" onclick="playerDashLogMeal('${player.id}')">
          <div class="font-display text-xs font-semibold uppercase tracking-widest" style="color:#16a34a">Log meal</div>
          <p class="text-sm mt-1">Search food or scan a barcode</p>
        </button>
        <button type="button" class="card text-left" onclick="navigate('development',{id:'${player.id}'})">
          <div class="font-display text-xs font-semibold uppercase tracking-widest" style="color:#16a34a">Work on This</div>
          <p class="text-sm mt-1">${lowAttrs[0] ? (attrLabel(lowAttrs[0].key) + ' drill checklist') : 'Open your drill checklist'}</p>
        </button>
        <button type="button" class="card text-left" onclick="exportMyRecord('${player.id}')">
          <div class="font-display text-xs font-semibold uppercase tracking-widest" style="color:#16a34a">Export my record</div>
          <p class="text-sm mt-1">One-page stats card (PDF)</p>
        </button>
      </div>` : ''}
      <div id="player-match-stats-host">${playerMatchDayStatsHtml(player, schedGames, dashGameId, dashMe, dashGameRows, familyDash)}</div>

      ${lowAttrs.length ? `
      <div class="help-amber mb-4 p-3 text-sm font-medium flex items-start gap-3">
        <span class="alert-dot mt-1" aria-hidden="true"></span>
        <div>
          ${lowAttrs.length} attribute${lowAttrs.length > 1 ? 's' : ''} need work:
          ${lowAttrs.map(a => attrLabel(a.key) + ' (' + a.val + ')').join(', ')}.
          <a href="#" class="font-bold" onclick="event.preventDefault();navigate('development',{id:'${player.id}'})">Open Development →</a>
        </div>
      </div>` : ''}

      <div class="pdash-attr-split">
        <section class="card p-4 min-w-0">
          <h2 class="font-display text-sm font-semibold uppercase tracking-widest mb-3" style="color:var(--muted)">Attribute snapshot</h2>
          <div id="attr-bars">${attrBars([])}</div>
        </section>
        <section class="card p-4 min-w-0">
          <h2 class="font-display text-sm font-semibold uppercase tracking-widest mb-3" style="color:var(--muted)">Attribute chart</h2>
          <div id="playerRadar" class="pdash-radar-box"></div>
          <div class="mt-3 grid grid-cols-1 gap-2 border-t pt-3 sm:grid-cols-3" style="border-color:var(--border)">
            ${[0,1,2].map(i => `
              <select id="inline-cmp-${i}" class="ss-select" aria-label="Compare teammate ${i + 1}" onchange="updateInlineCompare()">
                <option value="">Compare…</option>
                ${teammateOpts}
              </select>
            `).join('')}
          </div>
          <div id="cmp-legend" class="text-xs mt-2" style="color:var(--muted)"></div>
        </section>
      </div>
      ${player.videoStats && viewingSport() === 'soccer' ? `
      <div class="card p-4 mb-4">
        <h2 class="mb-2 font-display text-sm font-semibold uppercase tracking-widest" style="color:var(--muted)">From video</h2>
        <div class="player-match-tiles">${videoStatTilesHtml(player.videoStats)}</div>
      </div>` : ''}
      <div class="player-ident-grid${familyDash ? ' is-player-only' : ''}">
        <section class="flex flex-col gap-3 min-w-0">
          ${ratings.length ? `
          <div class="card p-4">
            <h3 class="font-display font-bold uppercase tracking-wide mb-2">Recent ratings (${ratings.length})</h3>
            <div class="space-y-2 max-h-40 overflow-y-auto">
              ${ratings.slice().reverse().slice(0, 5).map(r => {
                const avg = (Object.values(r.scores || {}).reduce((a,b)=>a+Number(b),0) / Math.max(1, Object.values(r.scores || {}).length)).toFixed(1);
                return `<div class="flex justify-between text-sm"><span>${r.rater || 'Rater'} <span class="text-xs" style="color:var(--muted)">${sentenceCase(r.raterRole || '')}</span></span><span class="font-bold" style="color:#16a34a">${avg}</span></div>`;
              }).join('')}
            </div>
          </div>` : ''}
        </section>

        ${familyDash ? '' : `<aside class="min-w-0">
          <div id="player-contrib-host">${playerContribPanelHtml(schedGames, dashGameId, dashGameRows)}</div>
          ${teamSeasonPanelHtml(teamRec, schedGames, rosterForSpeed, teamPrevRec)}
          <details class="card team-panel p-4 mb-3" style="border-radius:8px">
            <summary class="font-display text-sm font-semibold uppercase tracking-widest cursor-pointer" style="color:#22d3ee">Team snapshot</summary>
            ${teamSnapshotPanelHtml(rosterForSpeed, teamRec, { nested: true })}
          </details>
        </aside>`}
      </div>
    `;

    window._playerDashMatch = {
      player,
      games: schedGames,
      teamId: player.teamId,
      selectedId: dashGameId,
      rows: dashGameRows,
      ownOnly: familyDash
    };
    window._inlineCmpBase = player;
    window._inlineCmpTeammates = teammates;
    window._inlineCmpRoster = rosterForSpeed;
    window._attrBarsFn = attrBars;

    const paintRadar = (extraPlayers = []) => {
      const host = document.getElementById('playerRadar');
      if (!host) return;
      if (state.charts.playerRadar) { try { state.charts.playerRadar.destroy(); } catch (_) {} state.charts.playerRadar = null; }
      const keys = activeAttrKeys();
      const series = [{
        color: '#1fa33e',
        values: keys.map(a => player.attributes?.[a] || 0)
      }];
      (extraPlayers || []).forEach((op, i) => {
        series.push({
          color: ssRadarFill(i + 1).stroke,
          values: keys.map(a => op.attributes?.[a] || 0)
        });
      });
      host.innerHTML = playerTraitRadarSvg(series);
    };
    paintRadar([]);
    window._paintPlayerRadar = paintRadar;
    try { renderSpeedCharts(); } catch (_) {}
    loadPeerPowerBar(player.teamId);
  } catch (e) {
    content.innerHTML = `<div class="card p-8 text-center text-red-500">${e.message}</div>`;
  }
}

function updateInlineCompare() {
  const ids = [0,1,2].map(i => document.getElementById('inline-cmp-' + i)?.value).filter(Boolean);
  const unique = [...new Set(ids)];
  const others = unique.map(id =>
    (window._inlineCmpTeammates || []).find(t => t.id === id) ||
    (window._inlineCmpRoster || []).find(t => t.id === id)
  ).filter(Boolean);
  const bars = document.getElementById('attr-bars');
  if (bars && typeof window._attrBarsFn === 'function') {
    bars.innerHTML = window._attrBarsFn(unique);
  }
  if (typeof window._paintPlayerRadar === 'function') window._paintPlayerRadar(others);
  const legend = document.getElementById('cmp-legend');
  if (legend) {
    legend.innerHTML = others.map((o, i) =>
      `<span class="inline-flex items-center gap-1 mr-3"><span class="w-2.5 h-2.5 rounded-full" style="background:${ssRadarFill(i + 1).stroke}"></span>${o.name}</span>`
    ).join('') || 'Select teammates to overlay.';
  }
}

async function renderDevelopment(playerId) {
  const content = document.getElementById('content');
  if (!playerId) playerId = activeLinkedPlayerId();
  content.innerHTML = `<div class="text-center py-12"><div class="inline-block w-8 h-8 border-4 border-pitch-500 border-t-transparent rounded-full animate-spin"></div></div>`;
  try {
    if (!playerId) {
      content.innerHTML = `<div class="card p-8 text-center text-slate-600">No player selected.</div>`;
      return;
    }
    const { player, team } = await api(`/players/${playerId}`);
    let work = {
      pin: null, teamNote: null, activeSession: null, history: [], monthMinutes: {},
      defaultTrait: null, lowestTrait: null, canAct: false, canCoach: false
    };
    try { work = Object.assign(work, await api('/development/player/' + playerId)); } catch (_) {}
    const snapshot = typeof window.renderDevSnapshot === 'function'
      ? window.renderDevSnapshot(player, work)
      : activeAttrKeys().map(a => ssMeter(attrLabel(a), player.attributes?.[a] ?? 0)).join('');
    const workBlocks = typeof window.renderDevWorkBlocks === 'function' ? window.renderDevWorkBlocks(player, work) : '';
    const awardPack = player.attributeAwards || { recent: [], latestUnseen: null };
    const fit = player.fitness || {};
    const testLine = fit.testedOn
      ? `Fitness test ${fit.testedOn} · 40 yd ${fit.sprint40YdSec != null ? fit.sprint40YdSec + 's' : '—'} · 100 yd ${fit.sprint100YdSec != null ? fit.sprint100YdSec + 's' : '—'} · mile 1 ${fit.mile1Min != null ? fit.mile1Min : '—'}`
      : '';
    const ownDev = !!(state.user && (state.user.playerId === player.id || (roleIsPlayerLike(state.user.role) && !roleCanCoachTools(state.user.role))));
    const unseen = ownDev ? awardPack.latestUnseen : null;
    const awardBanner = unseen ? `
      <div class="award-banner mb-4 p-3 text-sm font-medium">
        ${unseen.banner || ('Coach added +' + unseen.delta + ' ' + (unseen.traitLabel || '') + '.')}
      </div>` : '';
    const awardItems = (awardPack.recent || []).map((a) => `
      <li>${(a.createdAt || '').slice(0, 10)} · ${a.coachName || 'Coach'} · +${a.delta} ${a.traitLabel || a.traitKey} · ${a.source === 'game' ? 'game' : 'session'}${a.sourceLabel ? ' · ' + a.sourceLabel : ''}</li>
    `).join('');
    const awardLog = (awardItems || testLine) ? `
      <div class="card p-4">
        <h2 class="font-display text-sm font-semibold uppercase tracking-widest mb-3" style="color:var(--muted)">Recent awards and tests</h2>
        <ul class="space-y-2 text-sm">
          ${awardItems}
          ${testLine ? `<li>${testLine}</li>` : ''}
        </ul>
      </div>` : '';
    if (unseen) {
      api('/development/awards/seen', { method: 'POST', body: JSON.stringify({ playerId: player.id }) }).catch(() => {});
    }
    content.innerHTML = `
      <div class="mb-5">
        <h1 class="text-2xl font-extrabold" style="color:var(--fg)">Development — ${player.name}</h1>
        <p class="text-sm" style="color:var(--muted)">${team?.name || ''} · Focus areas, drills, and training plan</p>
      </div>
      ${awardBanner}
      <div class="grid lg:grid-cols-3 gap-5">
        <div class="lg:col-span-2 space-y-4">
          ${workBlocks}
          ${renderDrillRecommendations(player.attributes, {
            title: 'Recommended drills',
            subtitle: `Attributes at or below ${DRILL_THRESHOLD} get automatic drill suggestions for practice or home.`
          })}
        </div>
        <div class="space-y-4">
          ${awardLog}
          <div class="card team-panel p-5">
            <div class="font-display text-sm font-semibold uppercase tracking-widest mb-3" style="color:#22d3ee">Attribute snapshot</div>
            ${snapshot}
          </div>
          <div class="card team-panel p-5">
            <div class="font-display text-xs font-semibold uppercase tracking-widest" style="color:#86efac">Tip</div>
            <p class="text-sm mt-1.5" style="color:var(--muted)">Work the lowest attributes first, or the trait your coach pinned. Completing a session does not raise these scores — only a coach award of +1 / +2 / +3 does. <a href="/guide#guide-attrs" class="underline" onclick="event.preventDefault();location.hash='guide-attrs';navigate('guide')">How each bar is built</a>.</p>
          </div>
        </div>
      </div>
    `;
  } catch (e) {
    content.innerHTML = `<div class="card p-8 text-center text-red-500">${e.message}</div>`;
  }
}

async function renderMyTeam() {
  if (!state.user || !roleCanCoachTools(state.user.role)) {
    navigate('home');
    return;
  }
  const content = document.getElementById('content');
  content.innerHTML = `<div class="text-center py-12"><div class="inline-block w-8 h-8 border-4 border-pitch-500 border-t-transparent rounded-full animate-spin"></div></div>`;
  try {
    const teamId = state.user.role === 'coach' ? getCoachActiveTeamId() : resolveUserTeamId();
    if (!teamId) {
      content.innerHTML = `<div class="card p-8 text-center text-slate-600">Pick a team in the header to open the team dashboard.</div>`;
      return;
    }
    const [teams, players, sched, pending, lineupsRes] = await Promise.all([
      loadTeams(),
      loadPlayers(teamId),
      api('/teams/' + teamId + '/schedule').catch(() => ({ games: [], record: null })),
      loadPendingRegistrations(),
      api('/teams/' + teamId + '/lineups').catch(() => ({ lineups: [] }))
    ]);
    const team = teams.find(t => t.id === teamId);
    state._sport = team && team.sport;
    const teamHints = teamScheduleHints(team, [
      state.user?.orgName, state._orgName, sched.orgName, sched.teamNameOnSource,
      ...((sched.sources || []).map((s) => s.confirmedGotSportName || s.teamNameOnSource))
    ]);
    const rec = liveScheduleRecord(sched.games || [], teamHints);
    const lineups = lineupsRes.lineups || [];
    const upcomingGames = (sched.games || [])
      .filter(g => scheduleGameOnOrAfterToday(g) || (scheduleGameLocalDay(g) != null && scheduleGameLocalDay(g) >= startOfLocalDay()))
      .sort((a, b) => {
        const ta = parseScheduleInstant(a.dateTime || a.datetime || a.date) || scheduleGameLocalDay(a) || 0;
        const tb = parseScheduleInstant(b.dateTime || b.datetime || b.date) || scheduleGameLocalDay(b) || 0;
        return ta - tb;
      });
    const nextG = pickMatchDayGame(sched.games || []) || upcomingGames[0];
    const nextLineup = nextG
      ? lineups.find(l => String(l.gameId || '') === String(nextG.id || nextG.matchNumber || '')) || lineups.find(l => l.active)
      : lineups.find(l => l.active);
    let formLine = 'Formation not set';
    if (nextLineup && nextLineup.slots) {
      const vals = Object.values(nextLineup.slots);
      const starters = vals.filter(s => s && (s.playerId || s.player)).length;
      const subs = vals.filter(s => s && (s.subPlayerId || s.sub)).length;
      const need = Math.max(1, Object.keys(nextLineup.slots || {}).length || starters);
      formLine = starters >= need
        ? `${need} starters + ${subs} subs locked`
        : (starters ? `${starters} of ${need} starters set · formation incomplete` : 'Formation not set');
    }
    const nextRow = nextG ? formatGameRow(nextG, teamHints) : null;
    const nextWhen = nextG ? (scheduleGameWhen(nextG) || 'TBD') : 'No upcoming match';
    const nextOpp = nextRow ? nextRow.opponent : '';
    const nextSide = nextRow && nextRow.side ? nextRow.side : '';
    const nextLoc = nextG ? scheduleGameLocation(nextG) : '';
    const nextMatchup = nextRow && nextRow.home && nextRow.away ? `${nextRow.home} vs ${nextRow.away}` : '';

    // Team averages + focus areas (lowest attributes)
    const avgs = {};
    activeAttrKeys().forEach(a => {
      avgs[a] = players.length
        ? players.reduce((s, p) => s + (p.attributes?.[a] || 0), 0) / players.length
        : 0;
    });
    const sortedAttrs = activeAttrKeys().map(a => ({ key: a, val: avgs[a] })).sort((a, b) => a.val - b.val);
    const focusAreas = sortedAttrs.slice(0, 3);
    const coachDashPlayer = players[0] || null;
    const coachDashGameId = coachDashPlayer ? pickDefaultPlayerMatchGame(sched.games || [], coachDashPlayer) : '';
    const coachDashRows = (teamId && coachDashGameId)
      ? await loadTeamGameStatRows(teamId, coachDashGameId)
      : [];

    content.innerHTML = `
      ${renderCoachTeamSwitcher(teams, teamId)}
      ${clubPlanBannerHtml()}
      <div class="page-toolbar flex flex-wrap items-center justify-between gap-4 mb-6">
        <div class="page-ident flex items-center gap-3 min-w-0">
          ${teamLogoHtml(team, 'team-dash-crest')}
          <div class="min-w-0">
            <h1 class="text-xl sm:text-2xl font-bold truncate">Dashboard — ${team?.name || 'Roster'}</h1>
            <p class="text-slate-500 text-sm">${team?.ageGroup || ''} · ${team?.region || ''} · ${sentenceCase(viewingSport())} · Click a player for full stats
              ${rec?.played ? ` · League <strong class="text-slate-800">${rec.record}</strong>` : ''}
              ${sched.autoRefreshed ? ' · Schedule auto-synced just now' : (sched.lastImportedAt ? ' · Schedule synced ' + formatDateTime(sched.lastImportedAt) : '')}
              ${sched.autoError ? ' · ' + sched.autoError : ''}
            </p>
            <label class="inline-flex items-center gap-1 text-xs text-pitch-600 cursor-pointer mt-1">
              <input type="file" accept="image/png,image/jpeg,image/webp" class="hidden" onchange="uploadTeamLogo('${teamId}', this)" />
              ${team?.logoUrl ? 'Change team logo' : 'Upload team logo'}
            </label>
          </div>
        </div>
      </div>
      ${coachFieldMapsCardHtml(teamId, sched.games || [])}
      ${teamSectionTopHtml({
        roster: players,
        games: sched.games || [],
        rec,
        prev: ((sched.sources || []).filter((s) => s.archived && s.record).slice(-1)[0] || {}).record || null,
        player: coachDashPlayer,
        showSpeed: !!coachDashPlayer,
        matchHtml: coachDashPlayer
          ? `<div id="player-match-stats-host">${playerMatchDayStatsHtml(coachDashPlayer, sched.games || [], coachDashGameId, null, coachDashRows, false)}</div>`
          : ''
      })}
      <div id="coach-dash-stack" class="coach-dash-stack">
      ${wrapDashSec('next', 'Next match', `
      <div class="dash-hero next-game-hero">
        <div class="min-w-0">
          <div class="when truncate">${nextWhen}${nextOpp ? ' vs ' + nextOpp : ''}</div>
          <p class="text-sm mt-1" style="color:var(--muted)">${nextSide ? nextSide + ' · ' : ''}${formLine}</p>
          ${nextMatchup ? `<p class="text-xs mt-1" style="color:var(--muted)">${nextMatchup}</p>` : ''}
          ${nextLoc ? `<p class="text-xs" style="color:var(--muted)">${nextLoc}</p>` : ''}
        </div>
        <button type="button" class="btn btn-primary" onclick="navigate('matchday')">Match</button>
      </div>`)}
      <div id="invite-box" class="hidden card p-4 mb-4 text-sm"></div>

      ${renderPendingBox(pending, 'Pending parent / player registrations')}

      ${wrapDashSec('focus', 'Focus areas & drills', `
      <div class="card team-panel p-5">
        <p class="text-xs mt-1 mb-4" style="color:#94a3b8">Lowest team averages — use these drills in practice.</p>
        <div class="grid sm:grid-cols-3 gap-3 mb-4 drill-rec-list" style="display:grid">
          ${focusAreas.map(f => `
            <div class="focus-tile">
              <div class="lab">${attrLabel(f.key)}</div>
              <div class="flex items-center gap-2 mt-1">
                <div class="ss-meter-track flex-1"><div class="ss-meter-fill" style="width:${Math.max(0, Math.min(100, Math.round(f.val)))}%"></div></div>
                <div class="val">${Math.round(f.val)}</div>
              </div>
            </div>
          `).join('') || '<p class="text-sm" style="color:#94a3b8">Add players to see focus areas.</p>'}
        </div>
        ${focusAreas.length ? `
        <div class="drill-rec-list pt-2" style="border-top:1px solid rgba(34,211,238,0.18)">
          ${focusAreas.map(f => `
            <div>
              <div class="lab mb-2" style="font-family:Oswald,sans-serif;font-size:10px;letter-spacing:0.08em;text-transform:uppercase;color:#22d3ee">${attrLabel(f.key)} drills</div>
              <ul class="text-sm space-y-2">
                ${(DRILLS[f.key] || []).slice(0, 2).map(d => `
                  <li class="pl-3" style="border-left:2px solid rgba(34,197,94,0.55)">
                    <span class="font-medium" style="color:#f1f5f9">${d.name}</span>
                    <span class="text-xs" style="color:#94a3b8"> — ${d.detail}</span>
                    ${ytLink(d.youtube)}
                  </li>
                `).join('')}
              </ul>
            </div>
          `).join('')}
        </div>` : ''}
      </div>`)}

      ${(() => {
        const nameKey = (n) => String(n || '').toLowerCase().replace(/[^a-z0-9]/g, '');
        const groups = {};
        players.forEach(p => {
          const k = nameKey(p.name);
          if (!k) return;
          if (!groups[k]) groups[k] = [];
          groups[k].push(p);
        });
        const dupGroups = Object.values(groups).filter(g => g.length > 1);
        return dupGroups.length ? wrapDashSec('dups', 'Possible duplicates', `
        <div class="card p-4 border-2 border-amber-400 bg-amber-50">
          <p class="text-sm text-amber-900 mb-2">Same or similar names found. Check two rows below and merge so the registered login links to the coach roster entry.</p>
          ${dupGroups.map(g => `<div class="text-xs text-amber-800 mb-1">• ${g.map(p => p.name + (p.number ? ' #' + p.number : '')).join(' · ')}</div>`).join('')}
        </div>`) : '';
      })()}

      ${wrapDashSec('profile', 'Squad profile', `
      <div class="grid lg:grid-cols-2 gap-6">
        <div class="card team-panel p-5">
          <div class="font-display text-sm font-semibold uppercase tracking-widest" style="color:#22d3ee">Squad attribute profile</div>
          <p class="text-xs mb-4" style="color:#94a3b8">Team average across the eight ratings — same green wash as unit power.</p>
          ${players.length
            ? activeAttrKeys().map(a => ssMeter(attrLabel(a), avgs[a])).join('')
            : '<p class="text-sm" style="color:#94a3b8">Add players to see the squad profile.</p>'}
        </div>
        <div class="card team-panel p-5">
          <div class="font-display text-sm font-semibold uppercase tracking-widest" style="color:#22d3ee">Attack / midfield / defense</div>
          <p class="text-xs mb-4" style="color:#94a3b8">Attack / midfield / defense for each player. Tap a row for the full card.</p>
          <div class="space-y-2">
            ${players.slice().sort((a,b)=>(b.overallRating||0)-(a.overallRating||0)).map(p => {
              const u = playerUnitScores(p);
              const ovr = p.overallRating != null ? Number(p.overallRating).toFixed(1) : '—';
              return `<button type="button" class="player-power-row" onclick="navigate('player',{id:'${p.id}'})">
                ${playerPhotoHtml(p, 'w-9 h-9 rounded-full object-cover shrink-0')}
                <span class="min-w-0 flex-1">
                  <span class="flex items-baseline justify-between gap-2">
                    <span class="font-display text-sm font-semibold truncate">${p.name.split(' ')[0]}</span>
                    <span class="font-display text-xs" style="color:#22d3ee">Overall ${ovr}</span>
                  </span>
                  <span class="flex gap-1.5 mt-1.5">
                    <span class="unit-chip"><em>ATT</em><b>${u.attack}</b></span>
                    <span class="unit-chip"><em>MID</em><b>${u.midfield}</b></span>
                    <span class="unit-chip"><em>DEF</em><b>${u.defense}</b></span>
                  </span>
                </span>
              </button>`;
            }).join('') || '<p class="text-sm" style="color:#94a3b8">No players yet.</p>'}
          </div>
        </div>
      </div>`)}
      </div>
    `;
    applyCoachDashOrder();
    refreshCoachFieldMapStatuses();
    if (players[0]) {
      window._playerDashMatch = {
        player: players[0],
        games: sched.games || [],
        teamId,
        selectedId: coachDashGameId,
        rows: coachDashRows,
        ownOnly: false
      };
    }
    loadPeerPowerBar(teamId).then(levelTeamHubColumns);
    levelTeamHubColumns();
  } catch (e) {
    content.innerHTML = `<div class="card p-8 text-center text-red-500">${e.message}</div>`;
  }
}



function pickMatchDayGame(games) {
  const list = (games || []).filter((g) => g && !scheduleGameIsCancelled(g));
  const todayStart = startOfLocalDay();
  const tagged = list.map((g) => {
    const day = scheduleGameLocalDay(g);
    const t = parseScheduleInstant(g.dateTime || g.datetime || g.date) || day || 0;
    return { g, day, t };
  });
  const today = tagged.filter((x) => x.day === todayStart).sort((a, b) => a.t - b.t);
  if (today[0]) return today[0].g;
  const next = tagged.filter((x) => x.day != null && x.day > todayStart).sort((a, b) => a.t - b.t);
  return (next[0] && next[0].g) || null;
}

function sortGamesForMatchDaySelect(games) {
  const todayStart = startOfLocalDay();
  const tagged = (games || []).filter((g) => g && !scheduleGameIsCancelled(g)).map((g) => {
    const day = scheduleGameLocalDay(g);
    const t = parseScheduleInstant(g.dateTime || g.datetime || g.date) || day || 0;
    return { g, day, t };
  });
  const upcoming = tagged.filter((x) => x.day != null && x.day >= todayStart).sort((a, b) => a.t - b.t);
  const past = tagged.filter((x) => x.day == null || x.day < todayStart).sort((a, b) => b.t - a.t);
  return upcoming.concat(past).map((x) => x.g);
}

function matchDayGameId(g) {
  if (!g) return '';
  return String(g.id || g.matchNumber || g.dateTime || '');
}

function scheduleGameIdentity(g) {
  if (!g) return '';
  return String(g.id || g.matchNumber || g.gameId || ((g.dateTime || '') + '-' + (g.awayTeam || g.homeTeam || '')));
}

function scheduleGameKeys(g) {
  if (!g) return [];
  const dt = String(g.dateTime || g.datetime || g.date || '');
  const home = String(g.homeTeam || '');
  const away = String(g.awayTeam || '');
  return [
    g.id,
    g.matchNumber,
    g.gameId,
    dt,
    dt + '-' + (away || home),
    dt + '-' + home,
    dt + '-' + home + '-' + away
  ].filter((x) => x != null && String(x) !== '' && String(x) !== '-').map(String);
}

function lineupForScheduledGame(lineups, g) {
  if (!g) return null;
  const keys = new Set(scheduleGameKeys(g));
  const hit = (lineups || []).find((l) => {
    if (keys.has(String(l.gameId || ''))) return true;
    return (l.gameKeys || []).some((k) => keys.has(String(k)));
  });
  if (hit) return hit;
  const gt = parseScheduleInstant(g.dateTime || g.datetime || g.date);
  if (gt == null) return null;
  const day = startOfLocalDay(gt);
  const opp = String(g.awayTeam || g.homeTeam || g.opponent || '').toLowerCase();
  return (lineups || []).find((l) => {
    const lt = parseScheduleInstant(l.gameDate || l.gameLabel);
    if (lt == null || startOfLocalDay(lt) !== day) return false;
    const lab = String(l.gameLabel || l.name || '').toLowerCase();
    if (opp && lab.indexOf(opp.slice(0, 14)) !== -1) return true;
    return false;
  }) || null;
}

function scheduleGameIsCurrentMatchDay(g) {
  const raw = g && (g.dateTime || g.datetime || g.date || g.gameDate || '');
  const t = parseScheduleInstant(raw);
  if (t == null) return false;
  if (startOfLocalDay(t) === startOfLocalDay()) return true;
  if (scheduleGameLooksFinal(g)) return false;
  return scheduleGameOnOrAfterToday(g);
}

function lineupGameBySelectValue(games, rawId) {
  const want = String(rawId || '');
  if (!want) return null;
  return (games || []).find((x) => scheduleGameKeys(x).includes(want) || scheduleGameIdentity(x) === want) || null;
}

function pickDefaultLineupGame(games) {
  const list = games || [];
  const today = list.filter((g) => {
    const t = parseScheduleInstant(g.dateTime || g.datetime || g.date);
    return t != null && startOfLocalDay(t) === startOfLocalDay();
  }).sort((a, b) => (parseScheduleInstant(a.dateTime || a.date) || 0) - (parseScheduleInstant(b.dateTime || b.date) || 0));
  if (today[0]) return today[0];
  const up = list.filter((g) => scheduleGameOnOrAfterToday(g)).sort((a, b) => (parseScheduleInstant(a.dateTime || a.date) || 0) - (parseScheduleInstant(b.dateTime || b.date) || 0));
  return up[0] || null;
}

function canEditThisPlayerPhoto(player) {
  const u = state.user;
  if (!u || !player) return false;
  if (roleCanCoachTools(u.role)) return true;
  return !!(u.playerId && u.playerId === player.id);
}

function teamStreakLine(form) {
  const arr = Array.isArray(form) ? form : [];
  if (!arr.length) return '';
  const last = arr[arr.length - 1];
  let n = 0;
  if (last === 'L') {
    for (let i = arr.length - 1; i >= 0; i--) {
      if (arr[i] !== 'L') break;
      n++;
    }
    return n ? 'Lost ' + n : '';
  }
  for (let i = arr.length - 1; i >= 0; i--) {
    if (arr[i] === 'L') break;
    n++;
  }
  if (!n) return '';
  if (arr.slice(-n).every((x) => x === 'W')) return 'Won ' + n;
  return 'Unbeaten ' + n;
}

function teamSeasonPanelHtml(rec, games, roster, prev) {
  if (!rec) {
    return `<div class="card team-panel p-4 mb-3" style="border-radius:8px">
      <h2 class="font-display text-sm font-semibold uppercase tracking-widest" style="color:#22d3ee">Team stats</h2>
      <p class="text-sm mt-2" style="color:var(--muted)">No final scores yet this season.</p>
    </div>`;
  }
  const played = Number(rec.played) || 0;
  const schedN = (games || []).length;
  const teamCs = (rec.results || []).filter((r) => Number(r.scoreAgainst) === 0).length;
  const y = (roster || []).reduce((s, p) => s + (Number(p.matchStats?.yellows) || 0), 0);
  const rds = (roster || []).reduce((s, p) => s + (Number(p.matchStats?.reds) || 0), 0);
  const shotsFor = (roster || []).reduce((s, p) => s + (Number(p.matchStats?.shots) || 0), 0);
  const streak = teamStreakLine(rec.form);
  const tile = (lab, val) => `<div class="snap-tile"><div class="lab">${lab}</div><div class="val">${val}</div></div>`;
  const sport = viewingSport();
  if (sport === 'basketball' || sport === 'volleyball') {
    const sum = (k) => (roster || []).reduce((s, p) => s + (Number(p.matchStats && p.matchStats[k]) || 0), 0);
    const noun = FXISports.scoreNoun(sport);
    const fg = sport === 'basketball' ? FXISports.pct(sum('fgMade'), sum('fgAtt')) : null;
    const tp = sport === 'basketball' ? FXISports.pct(sum('threeMade'), sum('threeAtt')) : null;
    const prevHtml = prev && prev.played
      ? `<div class="mt-3 pt-3" style="border-top:1px solid var(--border)"><p class="text-xs font-semibold uppercase tracking-wide" style="color:var(--muted)">Previous season</p><p class="text-xs mt-1" style="color:var(--muted)">Record ${prev.record || '—'}</p></div>`
      : '';
    const tiles = sport === 'basketball'
      ? [
        tile('Record', rec.record || '0-0'),
        tile(noun.for, rec.goalsFor || 0),
        tile(noun.against, rec.goalsAgainst || 0),
        fg != null ? tile('FG%', fg + '%') : '',
        tp != null ? tile('3P%', tp + '%') : '',
        tile('Rebounds', sum('rebounds')),
        tile('Assists', sum('assists'))
      ]
      : [
        tile('Record', rec.record || '0-0'),
        tile('Sets won', rec.goalsFor || 0),
        tile('Kills', sum('kills')),
        tile('Blocks', sum('blocks')),
        tile('Digs', sum('digs')),
        tile('Aces', sum('aces'))
      ];
    return `<div class="card team-panel p-4 mb-3" style="border-radius:8px">
      <h2 class="font-display text-sm font-semibold uppercase tracking-widest" style="color:#22d3ee">Team stats</h2>
      <p class="text-xs mt-1" style="color:var(--muted)">Current season</p>
      <div class="player-match-tiles">${tiles.join('')}</div>
      ${prevHtml}
    </div>`;
  }
  let shotsLine = '';
  if (shotsFor > 0) shotsLine = tile('Shots for', shotsFor);
  const prevHtml = prev && (prev.played || prev.goalsFor)
    ? `<div class="mt-3 pt-3" style="border-top:1px solid var(--border)">
        <p class="text-xs font-semibold uppercase tracking-wide" style="color:var(--muted)">Previous season</p>
        <p class="text-xs mt-1" style="color:var(--muted)">Record ${prev.record || '—'} · Goals for ${prev.goalsFor || 0} · Goals against ${prev.goalsAgainst || 0} · Clean sheets ${(prev.results || []).filter((x) => Number(x.scoreAgainst) === 0).length}</p>
      </div>`
    : '';
  return `<div class="card team-panel p-4 mb-3" style="border-radius:8px">
    <h2 class="font-display text-sm font-semibold uppercase tracking-widest" style="color:#22d3ee">Team stats</h2>
    <p class="text-xs mt-1" style="color:var(--muted)">Current season</p>
    <div class="player-match-tiles">
      ${tile('Record', rec.record || '0-0-0')}
      ${tile('Goals for', rec.goalsFor || 0)}
      ${tile('Goals against', rec.goalsAgainst || 0)}
      ${tile('Goal difference', (rec.goalDiff > 0 ? '+' : '') + (rec.goalDiff || 0))}
      ${tile('Clean sheets', teamCs)}
      ${streak ? tile('Current streak', streak) : ''}
      ${shotsLine}
      ${tile('Yellow cards', y)}
      ${tile('Red cards', rds)}
      ${tile('Games played', played + (schedN ? ' of ' + schedN : ''))}
    </div>
    ${prevHtml}
  </div>`;
}

function teamSnapshotPanelHtml(players, rec, opts) {
  const list = players || [];
  if (viewingSport() !== 'soccer') {
    const tile = (lab, val) => `<div class="snap-tile"><div class="lab">${lab}</div><div class="val">${val}</div></div>`;
    const sum = (k) => list.reduce((s, p) => s + (Number(p.matchStats && p.matchStats[k]) || 0), 0);
    const inner = viewingSport() === 'basketball'
      ? `<div class="player-match-tiles">${tile('Players', list.length)}${tile('Points', FXISports.basketballPoints({ fgMade: sum('fgMade'), threeMade: sum('threeMade'), ftMade: sum('ftMade') }))}${tile('Rebounds', sum('rebounds'))}${tile('Assists', sum('assists'))}</div>`
      : `<div class="player-match-tiles">${tile('Players', list.length)}${tile('Kills', sum('kills'))}${tile('Blocks', sum('blocks'))}${tile('Digs', sum('digs'))}${tile('Aces', sum('aces'))}</div>`;
    if (opts && opts.nested) return inner;
    return `<div class="card team-panel p-4 mb-3" style="border-radius:8px"><h2 class="font-display text-sm font-semibold uppercase tracking-widest" style="color:#22d3ee">Team snapshot</h2>${inner}</div>`;
  }
  const nested = !!(opts && opts.nested);
  const totalGoals = list.reduce((s, p) => s + (p.matchStats?.goals || 0), 0);
  const totalAssists = list.reduce((s, p) => s + (p.matchStats?.assists || 0), 0);
  const totalCS = list.reduce((s, p) => s + (p.matchStats?.cleanSheets || 0), 0);
  const totalYellows = list.reduce((s, p) => s + (p.matchStats?.yellows || 0), 0);
  const totalReds = list.reduce((s, p) => s + (p.matchStats?.reds || 0), 0);
  const topScorer = list.slice().sort((a, b) => (b.matchStats?.goals || 0) - (a.matchStats?.goals || 0))[0];
  const topAssist = list.slice().sort((a, b) => (b.matchStats?.assists || 0) - (a.matchStats?.assists || 0))[0];
  const played = rec?.played || 0;
  const winPct = played ? Math.round(((rec.wins || 0) / played) * 100) : null;
  const gfpg = played ? (rec.goalsFor / played).toFixed(1) : null;
  const gapg = played ? (rec.goalsAgainst / played).toFixed(1) : null;
  const ppg = played ? (rec.points / played).toFixed(2) : null;
  const needDev = list.filter((p) => {
    const vals = Object.values(p.attributes || {});
    return vals.some((v) => Number(v) <= 55);
  }).length;
  const ovrAvg = list.length ? (list.reduce((s, p) => s + (p.overallRating || 0), 0) / list.length).toFixed(1) : '—';
  const tile = (lab, val, sub) => `<div class="snap-tile"><div class="lab">${lab}</div><div class="val">${val}</div>${sub ? `<div class="sub">${sub}</div>` : ''}</div>`;
  const inner = `<div class="player-match-tiles">
      ${tile('Players', list.length)}
      ${tile('Team overall', ovrAvg)}
      ${tile('Goals', totalGoals)}
      ${tile('Assists', totalAssists)}
      ${tile('Win %', winPct != null ? winPct + '%' : '—', played ? (rec.wins || 0) + 'W / ' + played + ' played' : 'From schedule')}
      ${tile('GF / game', gfpg ?? '—')}
      ${tile('GA / game', gapg ?? '—')}
      ${tile('Pts / game', ppg ?? '—', rec?.points != null ? rec.points + ' total pts' : '')}
      ${tile('Clean sheets', totalCS, 'Player-logged')}
      ${tile('Top scorer', topScorer && (topScorer.matchStats?.goals || 0) ? String(topScorer.name || '').split(' ')[0] : '—', (topScorer?.matchStats?.goals || 0) + ' goals')}
      ${tile('Top playmaker', topAssist && (topAssist.matchStats?.assists || 0) ? String(topAssist.name || '').split(' ')[0] : '—', (topAssist?.matchStats?.assists || 0) + ' assists')}
      ${tile('Discipline', totalYellows + 'Y / ' + totalReds + 'R')}
      ${tile('Needs work', needDev, 'Players with a rating of 55 or under')}
      ${tile('Goals + assists', totalGoals + totalAssists)}
    </div>`;
  if (nested) return inner;
  return `<div class="card team-panel p-4 mb-3" style="border-radius:8px">
    <h2 class="font-display text-sm font-semibold uppercase tracking-widest" style="color:#22d3ee">Team snapshot</h2>
    ${inner}
  </div>`;
}

function playerUnitScoresPanelHtml(players) {
  const sortKey = resolveUnitScoreSort();
  const opt = (val, label) => `<option value="${val}"${sortKey === val ? ' selected' : ''}>${label}</option>`;
  return `<div class="card team-panel p-4 mb-3" style="border-radius:8px">
    <h2 class="font-display text-sm font-semibold uppercase tracking-widest" style="color:#22d3ee">Attack / midfield / defense</h2>
    <p class="text-xs mt-1" style="color:var(--muted)">Attack / midfield / defense. Tap a row for the full card.</p>
    <label class="block text-[10px] uppercase font-semibold tracking-wide mt-3 mb-1" style="color:var(--muted)">Sort by</label>
    <select id="player-unit-sort" class="ss-select w-full" onchange="setPlayerUnitScoreSort(this.value)">
      ${opt('overall', 'Overall score')}
      ${opt('attack', 'Attack')}
      ${opt('midfield', 'Midfield')}
      ${opt('defense', 'Defense')}
    </select>
    <div id="player-unit-list" class="space-y-2 mt-3">${playerUnitScoreRowsHtml(players, sortKey)}</div>
  </div>`;
}

const VIDEO_STAT_DEFS = [
  { k: 'touches', lab: 'Touches' },
  { k: 'passesCompleted', lab: 'Pass' },
  { k: 'passesIncomplete', lab: 'Inc. pass' },
  { k: 'possessionSeconds', lab: 'Poss. s' },
  { k: 'possessionShare', lab: 'Poss %' },
  { k: 'tackles', lab: 'Tackles' },
  { k: 'recoveries', lab: 'Recoveries' },
  { k: 'interceptions', lab: 'Interceptions' },
  { k: 'duelsWon', lab: 'Duels won' },
  { k: 'duelsLost', lab: 'Duels lost' }
];

function videoStatTilesHtml(row) {
  if (!row) return '';
  return VIDEO_STAT_DEFS.map((d) => {
    if (d.k === 'possessionShare' && (row[d.k] == null || row[d.k] === '')) return '';
    const val = d.k === 'possessionShare' ? (Number(row[d.k]) || 0) : (Number(row[d.k]) || 0);
    const shown = d.k === 'possessionShare' ? val : val;
    return `<div class="snap-tile"><div class="lab">${d.lab}</div><div class="val">${shown}</div></div>`;
  }).join('');
}

function stopMatchVideoPoll() {
  if (window._videoPoll) {
    clearInterval(window._videoPoll);
    window._videoPoll = null;
  }
}

function openMatchVideo(teamId, gameId) {
  state._gsJumpGame = gameId;
  navigate('matchday');
}
window.openMatchVideo = openMatchVideo;

function videoJerseyNumber(job, playerId, fallback) {
  const map = (job && job.jerseyMap) || {};
  const hit = Object.keys(map).find((n) => map[n] === playerId);
  if (hit) return hit;
  return String(fallback || '').replace(/\D/g, '');
}

function matchVideoStatusLabel(job) {
  if (!job) return 'No video yet.';
  if (job.status === 'draft') return 'Video saved. Confirm jersey numbers to queue analysis.';
  if (job.status === 'queued') return 'Queued. Waiting for the video worker…';
  if (job.status === 'running') return 'Running (worker). The site is not analyzing the file.';
  if (job.status === 'done' && job.accepted) return 'Accepted. Players see these as From video.';
  if (job.status === 'done') return 'Dummy results ready. Accept to show players, or discard (keeps the file).';
  if (job.status === 'failed') return job.error || 'Analysis failed.';
  return job.status;
}

function renderMatchVideoPanel(data) {
  const host = document.getElementById('gs-video-host');
  const ctx = state._gameStatsCtx;
  if (!host || !ctx) return;
  const job = data && data.job;
  const roster = (data && data.roster) || [];
  const canEdit = !!(ctx.canStats || ctx.isCoach);
  const results = (job && job.results) || {};
  const busy = job && (job.status === 'queued' || job.status === 'running');
  const fileBit = job && job.hasFile
    ? `${escMd(job.originalName || 'match.mp4')} · ${Math.max(1, Math.round((job.size || 0) / (1024 * 1024)))} MB`
    : '';
  const jerseyRows = canEdit ? roster.map((p) => {
    const num = videoJerseyNumber(job, p.playerId, p.number);
    return `<div class="vid-jersey-row">
      <span class="vid-name">${escMd(p.name)}</span>
      <input class="input" type="number" min="0" max="99" inputmode="numeric" data-jersey-pid="${escMd(p.playerId)}" value="${escMd(num)}" ${busy ? 'disabled' : ''} />
    </div>`;
  }).join('') : '';
  const resultBlocks = Object.keys(results).length
    ? roster.filter((p) => results[p.playerId]).map((p) => `
        <div class="vid-player-block">
          <div class="vid-name">${p.number ? '#' + escMd(p.number) + ' ' : ''}${escMd(p.name)}</div>
          <div class="player-match-tiles">${videoStatTilesHtml(results[p.playerId])}</div>
        </div>`).join('')
    : '';
  host.innerHTML = `
    <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
      <h2 class="font-display text-sm font-semibold uppercase tracking-widest" style="color:var(--muted)">Match video</h2>
      ${canEdit ? `<label class="btn btn-secondary text-xs">${job && job.hasFile ? 'Replace MP4' : 'Upload video'}<input id="gs-video-file" type="file" accept="video/mp4,.mp4" class="hidden" onchange="onMatchVideoPicked(this)" ${busy ? 'disabled' : ''} /></label>` : ''}
    </div>
    <p class="text-xs mb-2" style="color:var(--muted)">${escMd(matchVideoStatusLabel(job))}${fileBit ? ' · ' + fileBit : ''}</p>
    ${canEdit && job && job.hasFile && !busy && job.status !== 'done' ? `
      <p class="text-xs mb-2" style="color:var(--muted)">Jersey numbers for this match (prefilled from profiles). Confirm to queue.</p>
      ${jerseyRows}
      <button type="button" class="btn btn-primary text-xs mt-2" onclick="confirmMatchVideoJerseys()">Confirm numbers</button>
    ` : ''}
    ${resultBlocks ? `<p class="text-xs mt-3 mb-1" style="color:var(--muted)">From video</p>${resultBlocks}` : ''}
    ${canEdit && job && job.status === 'done' && job.results ? `
      <div class="flex flex-wrap gap-2 mt-3">
        ${job.accepted ? '' : `<button type="button" class="btn btn-primary text-xs" onclick="acceptMatchVideo()">Accept</button>`}
        <button type="button" class="btn btn-secondary text-xs" onclick="discardMatchVideo()">Discard results</button>
      </div>
    ` : ''}
  `;
  stopMatchVideoPoll();
  if (busy) {
    window._videoPoll = setInterval(() => { loadMatchVideoPanel({ silent: true }); }, 2500);
  }
}

async function loadMatchVideoPanel(opts) {
  const host = document.getElementById('gs-video-host');
  const ctx = state._gameStatsCtx;
  const gameId = document.getElementById('gs-game')?.value;
  if (!host || !ctx || !gameId) return;
  try {
    const data = await api('/teams/' + ctx.teamId + '/video?gameId=' + encodeURIComponent(gameId));
    renderMatchVideoPanel(data);
  } catch (e) {
    if (!(opts && opts.silent)) host.innerHTML = `<p class="text-sm" style="color:var(--muted)">Video: ${escMd(e.message)}</p>`;
  }
}
window.loadMatchVideoPanel = loadMatchVideoPanel;

window.onMatchVideoPicked = async function (input) {
  const file = input && input.files && input.files[0];
  const ctx = state._gameStatsCtx;
  const gameId = document.getElementById('gs-game')?.value;
  if (!file || !ctx || !gameId) return;
  const host = document.getElementById('gs-video-host');
  if (host) host.innerHTML = `<p class="text-sm" style="color:var(--muted)">Uploading ${escMd(file.name)}…</p>`;
  try {
    const headers = {};
    if (state.token) headers.Authorization = 'Bearer ' + state.token;
    headers['Content-Type'] = 'video/mp4';
    headers['X-Filename'] = file.name;
    const res = await fetch(API + '/teams/' + ctx.teamId + '/video?gameId=' + encodeURIComponent(gameId), {
      method: 'POST',
      headers,
      body: file
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || 'Upload failed');
    renderMatchVideoPanel(data);
    toast('Video saved. Confirm jersey numbers.');
  } catch (e) {
    toast(e.message, 'error');
    loadMatchVideoPanel();
  }
};

window.confirmMatchVideoJerseys = async function () {
  const ctx = state._gameStatsCtx;
  const gameId = document.getElementById('gs-game')?.value;
  if (!ctx || !gameId) return;
  const jerseyMap = {};
  document.querySelectorAll('#gs-video-host [data-jersey-pid]').forEach((inp) => {
    const pid = inp.getAttribute('data-jersey-pid');
    const num = String(inp.value || '').replace(/\D/g, '');
    if (pid && num) jerseyMap[num] = pid;
  });
  try {
    const data = await api('/teams/' + ctx.teamId + '/video/confirm', {
      method: 'POST',
      body: JSON.stringify({ gameId, jerseyMap })
    });
    renderMatchVideoPanel(data);
    toast('Queued for the video worker');
  } catch (e) {
    toast(e.message, 'error');
  }
};

window.acceptMatchVideo = async function () {
  const ctx = state._gameStatsCtx;
  const gameId = document.getElementById('gs-game')?.value;
  if (!ctx || !gameId) return;
  try {
    const data = await api('/teams/' + ctx.teamId + '/video/accept', {
      method: 'POST',
      body: JSON.stringify({ gameId })
    });
    renderMatchVideoPanel(data);
    await loadGameStatsPanel();
    toast('Video stats accepted');
  } catch (e) {
    toast(e.message, 'error');
  }
};

window.discardMatchVideo = async function () {
  const ctx = state._gameStatsCtx;
  const gameId = document.getElementById('gs-game')?.value;
  if (!ctx || !gameId) return;
  if (!confirm('Discard video results? The file stays. Coach-entered goals and cards are unchanged.')) return;
  try {
    const data = await api('/teams/' + ctx.teamId + '/video/discard', {
      method: 'POST',
      body: JSON.stringify({ gameId })
    });
    renderMatchVideoPanel(data);
    await loadGameStatsPanel();
  } catch (e) {
    toast(e.message, 'error');
  }
};

async function renderMatchDay() {
  const content = document.getElementById('content');
  content.innerHTML = `<div class="text-center py-12"><div class="inline-block w-8 h-8 border-4 border-pitch-500 border-t-transparent rounded-full animate-spin"></div></div>`;
  try {
    const teamId = resolveUserTeamId();
    if (!teamId) {
      content.innerHTML = `<div class="card p-8 text-center">No team linked.</div>`;
      return;
    }
    const isCoach = roleCanCoachTools(state.user?.role);
    const canStats = roleCanMatchDayStats(state.user?.role, teamId);
    if (!canStats) {
      content.innerHTML = `<div class="card p-8 text-center">Match Day is for the coach or an appointed scorekeeper.</div>`;
      return;
    }
    const [teams, sched, luRes] = await Promise.all([
      loadTeams(),
      api('/teams/' + teamId + '/schedule').catch(() => ({ games: [] })),
      api('/teams/' + teamId + '/lineups').catch(() => ({ lineups: [] }))
    ]);
    const team = (teams || []).find(t => t.id === teamId);
    state._sport = team && team.sport;
    const games = sortGamesForMatchDaySelect(sched.games || []);
    const suggested = pickMatchDayGame(sched.games || []);
    const suggestedId = matchDayGameId(suggested);
    const jump = String(state._gsJumpGame || '');
    state._gsJumpGame = '';
    if (!games.length) {
      content.innerHTML = (typeof withMatchHub === 'function' ? withMatchHub(`<div class="card p-6"><h1 class="font-display text-2xl font-bold mb-2">Match</h1><p class="text-sm" style="color:var(--muted)">No game on the schedule. Add one under Schedule.</p><button type="button" class="btn btn-secondary mt-3" onclick="navigate('schedule')">Open Schedule</button></div>`, 'stats') : `<div class="card p-6"><h1 class="font-display text-2xl font-bold mb-2">Match</h1><p class="text-sm" style="color:var(--muted)">No game on the schedule. Add one under Schedule.</p><button type="button" class="btn btn-secondary mt-3" onclick="navigate('schedule')">Open Schedule</button></div>`);
      return;
    }
    const jumpOk = jump && games.some((g) => matchDayGameId(g) === jump);
    const gameId = jumpOk ? jump : (suggestedId || matchDayGameId(games[0]));
    state._gsSelectedGame = gameId;
    state._matchDayGameId = gameId;
    state._gsView = 'tiles';
    const lineups = luRes.lineups || luRes || [];
    const lu = lineupForScheduledGame(Array.isArray(lineups) ? lineups : [], games.find((g) => matchDayGameId(g) === gameId))
      || (Array.isArray(lineups) ? lineups : []).find(l => String(l.gameId || '') === gameId) || null;
    let starters = 0;
    if (lu && lu.slots) {
      Object.keys(lu.slots).forEach((sid) => {
        const v = lu.slots[sid];
        const pid = typeof v === 'string' ? v : (v && (v.playerId || v.starter));
        if (pid) starters += 1;
      });
    }
    state._gameStatsCtx = { teamId, team, games, isCoach, canStats, canAward: isCoach, lineups: Array.isArray(lineups) ? lineups : [] };
    const canVoice = typeof roleCanLiveCall === 'function' ? roleCanLiveCall(state.user?.role) : false;
    content.innerHTML = (typeof withMatchHub === 'function' ? withMatchHub : (h) => h)(`
      <div class="roster-head mb-3">
        <div class="roster-head-copy">
          <h1 class="text-2xl font-bold" style="color:var(--fg)">Match</h1>
          <p class="text-sm" style="color:var(--muted)">${escMd(team && team.name)} · tap +/− to log stats · <a href="/guide#guide-stats" class="underline" onclick="event.preventDefault();location.hash='guide-stats';navigate('guide')">How we stat</a> · <a href="/guide#guide-attrs" class="underline" onclick="event.preventDefault();location.hash='guide-attrs';navigate('guide')">How bars move</a></p>
        </div>
        <div class="roster-head-tools">
          ${canVoice ? `<button type="button" id="lc-latch" class="btn btn-secondary" onclick="toggleMatchDayVoice()">Voice</button>` : ''}
          <button type="button" class="btn btn-primary" onclick="finishMatchDayStay()">Done</button>
        </div>
      </div>
      <div id="gs-voice-dock" class="card p-4 mb-3 hidden gs-voice-dock">
        <div id="lc-pulse" class="hidden mx-auto mb-2 w-3 h-3 rounded-full" style="background:#f97316;box-shadow:0 0 0 0 rgba(249,115,22,0.6);animation:lcPulse 1.2s ease-out infinite"></div>
        <p id="lc-stt-status" class="text-xs" style="color:var(--muted)">Tap Voice, then speak a call and pause. Stats write to this game after a short pause.</p>
        <p id="lc-heard" class="mt-2 text-sm font-medium" style="color:var(--fg)">…</p>
        <p id="lc-voice" class="text-xs mt-1" style="color:var(--muted)"></p>
        <div class="flex flex-wrap gap-2 mt-3">
          <button type="button" class="btn btn-secondary text-xs" onclick="liveCallUseHeard()">Use what I just said</button>
          <button type="button" class="btn btn-secondary text-xs" onclick="liveCallUndo()">Undo last log</button>
        </div>
        <div id="lc-pending" class="mt-3"></div>
      </div>
      <div class="card p-3 mb-3">
        <label class="label">Game</label>
        <select id="gs-game" class="input" onchange="onMatchDayGameChange()">
          ${games.map((g) => {
            const id = matchDayGameId(g);
            const label = `${g.dateTime || g.date || ''} · ${g.opponent || ((g.homeTeam || '?') + ' vs ' + (g.awayTeam || '?'))}`;
            return `<option value="${escMd(id)}"${id === gameId ? ' selected' : ''}>${escMd(label)}</option>`;
          }).join('')}
        </select>
        <div id="gs-scoreboard" class="gs-scoreboard mt-3">
          <div><span class="gs-score-lab">${escMd((team && team.name) || 'Us')}</span><strong id="gs-score-us">0</strong></div>
          <span class="gs-score-mid">–</span>
          <div><span class="gs-score-lab">Opponent</span><strong id="gs-score-them">0</strong></div>
        </div>
        <input id="gs-player-filter" class="input mt-3" type="search" placeholder="Filter players…" oninput="filterMatchDayPlayers(this.value)" />
        <p class="text-xs mt-2" id="gs-form-note" style="color:var(--muted)">${lu
          ? escMd((lu.formation || lu.name || 'Formation') + ' · ' + starters + ' starters')
          : 'No formation for this game yet. Stats still save here.'}${viewingSport() === 'basketball' ? ' FG includes 3-pointers.' : ''}</p>
      </div>
      <div id="gs-panel" class="text-sm">Loading stats…</div>
    `, 'stats');
    await loadGameStatsPanel();
  } catch (e) {
    content.innerHTML = `<div class="card p-8 text-center text-red-500">${e.message}</div>`;
  }
}

window.onMatchDayGameChange = function () {
  const gameId = document.getElementById('gs-game')?.value || '';
  state._gsSelectedGame = gameId;
  state._matchDayGameId = gameId;
  const note = document.getElementById('gs-form-note');
  const ctx = state._gameStatsCtx;
  if (note && ctx) {
    const gSel = (ctx.games || []).find((x) => matchDayGameId(x) === gameId);
    const lu = lineupForScheduledGame(ctx.lineups || [], gSel)
      || (ctx.lineups || []).find((l) => String(l.gameId || '') === gameId) || null;
    let starters = 0;
    if (lu && lu.slots) {
      Object.keys(lu.slots).forEach((sid) => {
        const v = lu.slots[sid];
        const pid = typeof v === 'string' ? v : (v && (v.playerId || v.starter));
        if (pid) starters += 1;
      });
    }
    note.textContent = lu
      ? ((lu.formation || lu.name || 'Formation') + ' · ' + starters + ' starters')
      : 'No formation for this game yet. Stats still save here.';
  }
  loadGameStatsPanel();
};

async function renderGameStats() {
  return renderMatchDay();
}

function escMd(s) {
  return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
}

function gsAwardSlotHtml(p, slotIdx, canEdit) {
  const awards = p.awards || [];
  const cur = awards[slotIdx] || { traitKey: '', delta: 0 };
  const remain = p.awardCaps && p.awardCaps.weeklyRemain != null ? p.awardCaps.weeklyRemain : 6;
  const seasonMap = (p.awardCaps && p.awardCaps.seasonByTrait) || {};
  const traitRemain = cur.traitKey && seasonMap[cur.traitKey] ? seasonMap[cur.traitKey].remain : 8;
  const maxN = Math.min(remain, traitRemain, 3);
  const capHit = remain <= 0;
  const opts = ['<option value="">Trait</option>'].concat(activeAttrKeys().map((k) =>
    `<option value="${k}" ${cur.traitKey === k ? 'selected' : ''}>${attrLabel(k)}</option>`
  )).join('');
  const btns = [1, 2, 3].map((n) => {
    const dis = !canEdit || capHit || n > maxN;
    const on = cur.delta === n && cur.traitKey;
    return `<button type="button" class="award-pt-btn${on ? ' on' : ''}" data-award-delta="${n}" ${dis ? 'disabled' : ''} title="${n === 3 ? 'High bar — this was real work' : '+' + n}" onclick="gsSetAwardDelta(this,${n})">+${n}</button>`;
  }).join('');
  return `<div class="gs-award-slot flex flex-wrap items-center gap-1">
    ${canEdit
      ? `<select class="input" data-award-trait style="min-width:7rem;max-width:9.5rem" onchange="gsAwardChanged(this)">${opts}</select>`
      : `<span class="text-xs">${cur.traitKey ? (attrLabel(cur.traitKey) || cur.traitKey) : ''}</span>`}
    ${canEdit ? btns : (cur.delta ? '<span class="text-xs font-semibold">+' + cur.delta + '</span>' : '')}
  </div>`;
}

function gsAwardRowHtml(p, canEdit) {
  if (!canEdit && !(p.awards && p.awards.length)) return '';
  const capHit = p.awardCaps && p.awardCaps.weeklyRemain <= 0;
  return `<div class="gs-award-row">
    <p class="gs-award-lab">Awards (up to 2)</p>
    <div class="gs-award-slots">
      ${gsAwardSlotHtml(p, 0, canEdit)}
      ${gsAwardSlotHtml(p, 1, canEdit)}
    </div>
    ${capHit ? '<p class="text-xs font-semibold mt-1" style="color:var(--muted)">Weekly award cap reached</p>' : ''}
  </div>`;
}

function collectCardAwards(card) {
  const slots = [];
  const seen = new Set();
  card.querySelectorAll('.gs-award-slot').forEach((slot) => {
    const sel = slot.querySelector('[data-award-trait]');
    const trait = sel ? sel.value : '';
    const on = slot.querySelector('[data-award-delta].on');
    const delta = on ? Number(on.getAttribute('data-award-delta')) : 0;
    if (!trait || !(delta === 1 || delta === 2 || delta === 3)) return;
    if (seen.has(trait)) return;
    seen.add(trait);
    if (slots.length < 2) slots.push({ traitKey: trait, delta });
  });
  return slots;
}

window.gsSetAwardDelta = function (btn, n) {
  const slot = btn.closest('.gs-award-slot');
  if (!slot) return;
  const sel = slot.querySelector('[data-award-trait]');
  if (sel && !sel.value) {
    toast('Pick a trait first', 'error');
    return;
  }
  slot.querySelectorAll('[data-award-delta]').forEach((b) => b.classList.toggle('on', b === btn));
  gsAwardChanged(btn);
};

window.gsAwardChanged = function (el) {
  const slot = el.closest('.gs-award-slot');
  if (slot) {
    const sel = slot.querySelector('[data-award-trait]');
    if (sel && sel.value && !slot.querySelector('[data-award-delta].on')) {
      const b = slot.querySelector('[data-award-delta="1"]');
      if (b && !b.disabled) b.classList.add('on');
    }
  }
  const card = el.closest('[data-pid]');
  const dummy = card && card.querySelector('input[data-field]');
  if (!dummy) return;
  const gameId = document.getElementById('gs-game') && document.getElementById('gs-game').value;
  const playerId = card.getAttribute('data-pid');
  if (gameId && playerId) savePlayerGameStat(gameId, playerId, dummy);
};

function matchDayFieldsFor(p) {
  const sport = (p && p.sport) || viewingSport();
  if (typeof FXISports !== 'undefined' && sport !== 'soccer') {
    const like = Object.assign({}, p, { _editing: true });
    return FXISports.entryKeys(sport, like);
  }
  if (p && p._teamTotals) {
    return ['shots', 'shotsOnTarget', 'goals', 'assists', 'incompletePasses', 'turnovers', 'offsides', 'yellows', 'reds', 'saves', 'goalsAgainst', 'clearances'];
  }
  const gk = playerIsGK(p) || !!p.isGK;
  const fields = ['shots', 'shotsOnTarget', 'goals', 'assists', 'incompletePasses', 'turnovers', 'offsides', 'yellows', 'reds'];
  if (gk) fields.push('saves', 'goalsAgainst', 'actedAsSweeper');
  if (!gk || playerIsOutfield(p)) fields.push('clearances');
  return fields;
}

function matchDayFieldLabel(k) {
  if (typeof FXISports !== 'undefined') {
    const meta = FXISports.fieldMeta(viewingSport(), k);
    if (meta && meta.label && meta.label !== k) return meta.label;
  }
  const gsLabels = {
    shots: 'Shots', shotsOnTarget: 'On goal', goals: 'Goals', assists: 'Assists',
    passesCompleted: 'Pass', incompletePasses: 'Inc. pass', turnovers: 'Dispossessed', offsides: 'Offsides', saves: 'Saves',
    goalsAgainst: 'GA', yellows: 'Yellow', reds: 'Red', clearances: 'Clearance', cleanSheets: 'CS',
    actedAsSweeper: 'Acted as sweeper'
  };
  return gsLabels[k] || k;
}

function updateMatchDayScoreboard(players) {
  let us = 0;
  let them = 0;
  if (viewingSport() === 'basketball' && typeof FXISports !== 'undefined') {
    (players || []).forEach((p) => { us += FXISports.basketballPoints(p); });
    const usEl = document.getElementById('gs-score-us');
    const themEl = document.getElementById('gs-score-them');
    if (usEl) usEl.textContent = String(us);
    if (themEl) themEl.textContent = '—';
    return { us, them: null };
  }
  if (viewingSport() === 'volleyball') {
    const usEl = document.getElementById('gs-score-us');
    const themEl = document.getElementById('gs-score-them');
    if (usEl) usEl.textContent = '—';
    if (themEl) themEl.textContent = '—';
    return { us: null, them: null };
  }
  (players || []).forEach((p) => {
    us += Number(p.goals) || 0;
    if (playerIsGK(p)) them += Number(p.goalsAgainst) || 0;
  });
  const usEl = document.getElementById('gs-score-us');
  const themEl = document.getElementById('gs-score-them');
  if (usEl) usEl.textContent = String(us);
  if (themEl) themEl.textContent = String(them);
  return { us, them };
}

function updateMatchDayScoreboardFromDom() {
  let us = 0;
  let them = 0;
  document.querySelectorAll('#gs-panel .gs-player-card').forEach((card) => {
    const goalInp = card.querySelector('input[data-field="goals"]');
    let goals = 0;
    if (goalInp) goals = Number(goalInp.value) || 0;
    else {
      const steps = card.querySelectorAll('.gs-step');
      steps.forEach((st) => {
        const lab = (st.querySelector('.gs-stat-lab')?.textContent || '').trim();
        const val = Number(st.querySelector('.gs-step-val')?.textContent) || 0;
        if (lab === 'Goals') goals = val;
      });
    }
    us += goals;
    if (card.getAttribute('data-gk') === '1') {
      const gaInp = card.querySelector('input[data-field="goalsAgainst"]');
      if (gaInp) them += Number(gaInp.value) || 0;
      else {
        card.querySelectorAll('.gs-step').forEach((st) => {
          const lab = (st.querySelector('.gs-stat-lab')?.textContent || '').trim();
          if (lab === 'GA') them += Number(st.querySelector('.gs-step-val')?.textContent) || 0;
        });
      }
    }
  });
  const usEl = document.getElementById('gs-score-us');
  const themEl = document.getElementById('gs-score-them');
  if (usEl) usEl.textContent = String(us);
  if (themEl) themEl.textContent = String(them);
  return { us, them };
}

window.filterMatchDayPlayers = function (q) {
  const needle = String(q || '').trim().toLowerCase();
  document.querySelectorAll('#gs-panel .gs-player-card').forEach((card) => {
    const name = (card.querySelector('.gs-player-name')?.textContent || '').toLowerCase();
    const guestName = (card.querySelector('.gs-guest-name')?.value || '').toLowerCase();
    const guestNum = (card.querySelector('.gs-guest-num')?.value || '').toLowerCase();
    const hay = name + ' ' + guestName + ' ' + guestNum + ' ' + (card.getAttribute('data-guest') === '1' ? 'guest' : '');
    card.style.display = !needle || hay.indexOf(needle) !== -1 ? '' : 'none';
  });
};

async function syncMatchDayScoreToSchedule(us, them) {
  const ctx = state._gameStatsCtx;
  const gameId = document.getElementById('gs-game')?.value;
  if (!ctx || !gameId) return;
  const g = (ctx.games || []).find((x) => matchDayGameId(x) === gameId);
  if (!g) return;
  const hints = [ctx.team && ctx.team.name, ctx.team && ctx.team.shortName].filter(Boolean);
  const row = typeof formatGameRow === 'function' ? formatGameRow(g, hints) : null;
  const homeAway = row && (row.side === 'A' || row.side === 'Away') ? 'A' : 'H';
  try {
    await patchScheduleGame(ctx.teamId, gameId, { scoreUs: us, scoreThem: them, homeAway }, { silent: true });
  } catch (_) {}
}

function gsPlayerCardHtml(p, opts) {
  const canEdit = !!(opts && opts.canEdit);
  const canAward = !!(opts && opts.canAward) && !p.guest;
  const gidJs = (opts && opts.gidJs) || '';
  const pid = String(p.playerId || '').replace(/'/g, '');
  const gk = playerIsGK(p) || !!p.isGK;
  const gsFields = matchDayFieldsFor(p);
  const posLabel = (Array.isArray(p.positions) && p.positions.length ? p.positions : [p.position]).filter(Boolean).join(', ');
  const photo = p.photoUrl
    ? `<img src="${escMd(p.photoUrl)}" class="gs-player-photo" alt="" />`
    : `<div class="gs-player-photo gs-player-photo-ph">${escMd(p.number || (p.guest ? 'G' : '?'))}</div>`;
  const head = p.guest
    ? `<div class="gs-player-head">
        ${photo}
        <div class="gs-player-meta gs-guest-meta">
          <div class="gs-guest-id-row">
            <input type="text" inputmode="numeric" maxlength="4" class="input gs-guest-num" placeholder="#" value="${escMd(p.number == null ? '' : p.number)}" ${canEdit ? '' : 'disabled'} onchange="saveMatchGuestIdentity(this)" />
            <input type="text" maxlength="40" class="input gs-guest-name" placeholder="Guest name" value="${escMd(p.name === 'Guest' ? '' : p.name)}" ${canEdit ? '' : 'disabled'} onchange="saveMatchGuestIdentity(this)" />
          </div>
          <div class="gs-guest-tools">
            <label class="gs-guest-gk-lab"><input type="checkbox" class="gs-guest-gk" ${gk ? 'checked' : ''} ${canEdit ? '' : 'disabled'} onchange="saveMatchGuestIdentity(this,true)" /> GK</label>
            ${canEdit ? `<button type="button" class="gs-guest-remove" onclick="removeMatchGuest('${escMd(p.playerId)}')">Remove</button>` : ''}
          </div>
        </div>
      </div>`
    : `<div class="gs-player-head">
        ${photo}
        <div class="gs-player-meta">
          <div class="gs-player-name">${p.number != null ? '#' + escMd(p.number) + ' ' : ''}${escMd(p.name)}</div>
          <div class="gs-player-pos">${escMd(posLabel)}</div>
        </div>
      </div>`;
  return `<div class="card gs-player-card theme-panel" data-pid="${escMd(p.playerId)}" data-gk="${gk ? '1' : '0'}" data-guest="${p.guest ? '1' : '0'}">
    ${head}
    <div class="gs-stat-grid">
      ${gsFields.map((k) => {
        const val = matchDayDisplayStat(p, k);
        const wide = k === 'actedAsSweeper' ? ' is-wide' : '';
        const derived = typeof FXISports !== 'undefined' && FXISports.derivedDefs(viewingSport()).some((d) => d.key === k);
        if (!canEdit || derived) {
          return `<div class="gs-step${wide}"><span class="gs-stat-lab">${matchDayFieldLabel(k)}</span><div class="gs-step-val">${val}</div></div>`;
        }
        return `<div class="gs-step${wide}">
          <span class="gs-stat-lab">${matchDayFieldLabel(k)}</span>
          <div class="gs-step-row">
            <button type="button" class="gs-step-btn" aria-label="Decrease ${matchDayFieldLabel(k)}" onclick="gsBumpStat(this,-1)">−</button>
            <input type="number" min="0" max="99" inputmode="numeric" class="input gs-stat" data-field="${k}" value="${val}" onchange="savePlayerGameStat('${gidJs}','${pid}',this)" />
            <button type="button" class="gs-step-btn" aria-label="Increase ${matchDayFieldLabel(k)}" onclick="gsBumpStat(this,1)">+</button>
          </div>
        </div>`;
      }).join('')}
    </div>
    ${canAward ? gsAwardRowHtml(p, true) : ''}
    ${p.videoStats ? `<p class="text-xs mt-2" style="color:var(--muted)">From video</p><div class="player-match-tiles">${videoStatTilesHtml(p.videoStats)}</div>` : ''}
  </div>`;
}

async function loadGameStatsPanel() {
  const gameId = document.getElementById('gs-game')?.value;
  const panel = document.getElementById('gs-panel');
  const ctx = state._gameStatsCtx;
  if (!gameId || !panel || !ctx) return;
  state._gsSelectedGame = gameId;
  panel.innerHTML = `<div class="text-center py-8"><div class="inline-block w-8 h-8 border-4 border-pitch-500 border-t-transparent rounded-full animate-spin"></div></div>`;
  try {
    const data = await api('/teams/' + ctx.teamId + '/game-stats?gameId=' + encodeURIComponent(gameId));
    const players = data.players || [];
    const canEdit = !!(ctx.canStats || ctx.isCoach);
    const canAward = !!ctx.canAward;
    const hint = canEdit ? '<p class="text-xs mt-2" style="color:var(--muted)">+/− saves immediately. Live call also writes to this game. Guest boxes count toward team totals and are not added to the roster.</p>' : '';
    const gidJs = String(gameId).replace(/\\/g, '\\\\').replace(/'/g, "\\'");
    panel.innerHTML = `
      <div class="gs-player-grid">
        ${players.map((p) => gsPlayerCardHtml(p, { canEdit, canAward, gidJs })).join('') || '<p class="text-slate-500">No roster players.</p>'}
      </div>
      ${canEdit ? `<div class="gs-guest-add-row"><button type="button" class="btn btn-secondary" onclick="addMatchGuest()">+ Guest player</button></div>` : ''}
      ${hint}
    `;
    const tot = updateMatchDayScoreboard(players);
    syncMatchDayScoreToSchedule(tot.us, tot.them);
    const filter = document.getElementById('gs-player-filter');
    if (filter && filter.value) filterMatchDayPlayers(filter.value);
  } catch (e) {
    panel.innerHTML = `<div class="text-red-400">${e.message}</div>`;
  }
}

window.addMatchGuest = async function () {
  const ctx = state._gameStatsCtx;
  const gameId = document.getElementById('gs-game')?.value;
  if (!ctx || !gameId) return;
  try {
    await api('/teams/' + ctx.teamId + '/game-guests', {
      method: 'POST',
      body: JSON.stringify({ gameId, name: 'Guest' })
    });
    await loadGameStatsPanel();
    const cards = document.querySelectorAll('#gs-panel .gs-player-card[data-guest="1"]');
    const last = cards[cards.length - 1];
    const nameInp = last && last.querySelector('.gs-guest-name');
    if (nameInp) nameInp.focus();
  } catch (e) {
    toast(e.message, 'error');
  }
};

window.saveMatchGuestIdentity = async function (el, reload) {
  const card = el && el.closest('[data-pid]');
  const ctx = state._gameStatsCtx;
  const gameId = document.getElementById('gs-game')?.value;
  if (!card || !ctx || !gameId) return;
  const guestId = card.getAttribute('data-pid');
  const name = card.querySelector('.gs-guest-name')?.value || '';
  const number = card.querySelector('.gs-guest-num')?.value || '';
  const isGK = !!(card.querySelector('.gs-guest-gk') && card.querySelector('.gs-guest-gk').checked);
  try {
    await api('/teams/' + ctx.teamId + '/game-guests/update', {
      method: 'POST',
      body: JSON.stringify({ gameId, guestId, name, number, isGK })
    });
    card.setAttribute('data-gk', isGK ? '1' : '0');
    const ph = card.querySelector('.gs-player-photo-ph');
    if (ph) ph.textContent = number || 'G';
    if (reload) await loadGameStatsPanel();
  } catch (e) {
    toast(e.message, 'error');
  }
};

window.removeMatchGuest = async function (guestId) {
  const ctx = state._gameStatsCtx;
  const gameId = document.getElementById('gs-game')?.value;
  if (!ctx || !gameId || !guestId) return;
  if (!window.confirm('Remove this guest player box? Stats logged for them on this game will be deleted.')) return;
  try {
    await api('/teams/' + ctx.teamId + '/game-guests/remove', {
      method: 'POST',
      body: JSON.stringify({ gameId, guestId })
    });
    await loadGameStatsPanel();
  } catch (e) {
    toast(e.message, 'error');
  }
};

window.gsBumpStat = function (btn, dir) {
  const wrap = btn.closest('.gs-step');
  const inp = wrap && wrap.querySelector('input.gs-stat');
  if (!inp) return;
  let n = Number(inp.value) || 0;
  n = Math.max(0, Math.min(99, n + Number(dir)));
  inp.value = String(n);
  const card = inp.closest('[data-pid]');
  const gameId = document.getElementById('gs-game') && document.getElementById('gs-game').value;
  const playerId = card && card.getAttribute('data-pid');
  if (gameId && playerId) savePlayerGameStat(gameId, playerId, inp, true);
};

async function savePlayerGameStat(gameId, playerId, inputEl, quiet) {
  const card = inputEl.closest('[data-pid]');
  const body = { playerId };
  card.querySelectorAll('input[data-field]').forEach(inp => {
    if (inp.type === 'checkbox') {
      body[inp.dataset.field] = inp.checked ? 1 : 0;
      return;
    }
    let n = Number(inp.value) || 0;
    if (n > 99) n = 0;
    inp.value = String(n);
    body[inp.dataset.field] = n;
  });
  if (state._gameStatsCtx && state._gameStatsCtx.canAward) body.awards = collectCardAwards(card);
  try {
    const res = await api('/games/' + encodeURIComponent(gameId) + '/player-stats', {
      method: 'POST',
      body: JSON.stringify(body)
    });
    const tot = updateMatchDayScoreboardFromDom();
    syncMatchDayScoreToSchedule(tot.us, tot.them);
    if (res && res.awardCaps && res.awardCaps.weeklyRemain <= 0) {
      const msg = card.querySelector('.gs-award-row p.text-xs.font-semibold');
      if (!msg) {
        const row = card.querySelector('.gs-award-row');
        if (row) row.insertAdjacentHTML('beforeend', '<p class="text-xs font-semibold mt-2" style="color:var(--muted)">Weekly award cap reached</p>');
      }
    }
    if (!quiet) toast('Saved');
  } catch (e) {
    toast(e.message, 'error');
  }
}

async function renderRoster() {
  const content = document.getElementById('content');
  content.innerHTML = `<div class="text-center py-12"><div class="inline-block w-8 h-8 border-4 border-pitch-500 border-t-transparent rounded-full animate-spin"></div></div>`;
  try {
    const teamId = resolveUserTeamId();
    if (!teamId) {
      const staff = state.user && (state.user.role === 'admin' || state.user.role === 'org_admin');
      content.innerHTML = `<div class="card p-8 text-center" style="color:var(--muted)">${staff ? 'Pick a team in the header. Players from other teams stay off this page.' : 'No team linked to your account.'}</div>`;
      return;
    }
    const isCoach = roleCanCoachTools(state.user?.role);
    const [teams, players] = await Promise.all([loadTeams(), loadPlayers(teamId)]);
    const team = (teams || []).find(t => t.id === teamId);
    if (team && window.FXISports) state._sport = FXISports.normalizeSport(team.sport);
    const sortKey = isCoach ? 'rating' : resolvePlayerRosterSort(players);
    const sorted = isCoach
      ? (players || []).slice().sort((a, b) => (b.overallRating || 0) - (a.overallRating || 0))
      : sortRosterPlayers(players, sortKey);
    state._rosterPlayers = sorted;
    state._rosterView = state._rosterView || loadPrefs().rosterView || 'tiles';
    if (!isCoach) state._rosterSort = sortKey;
    const view = state._rosterView;
    const sortSelect = isCoach ? '' : `
          <label class="roster-sort">
            <span>Sort by</span>
            <select class="input text-xs roster-sort-select" aria-label="Sort by" onchange="setPlayerRosterSort(this.value)">
              <option value="name"${sortKey === 'name' ? ' selected' : ''}>Name</option>
              <option value="number"${sortKey === 'number' ? ' selected' : ''}>Number</option>
              <option value="position"${sortKey === 'position' ? ' selected' : ''}>Position</option>
              <option value="age"${sortKey === 'age' ? ' selected' : ''}>Age</option>
              <option value="overall"${sortKey === 'overall' || sortKey === 'rating' ? ' selected' : ''}>Overall score</option>
              <option value="attack"${sortKey === 'attack' ? ' selected' : ''}>Attack</option>
              <option value="midfield"${sortKey === 'midfield' ? ' selected' : ''}>Midfield</option>
              <option value="defense"${sortKey === 'defense' ? ' selected' : ''}>Defense</option>
              <option value="games"${sortKey === 'games' ? ' selected' : ''}>Games played</option>
              <option value="goals"${sortKey === 'goals' ? ' selected' : ''}>Goals</option>
              <option value="ga"${sortKey === 'ga' ? ' selected' : ''}>Goals + assists</option>
            </select>
          </label>`;
    content.innerHTML = `
      <div class="roster-head">
        <div class="roster-head-copy">
          <h1 class="text-2xl font-bold" style="color:var(--fg)">Roster${team ? ' — ' + team.name : ''}</h1>
          <div class="roster-legend">
            <p class="text-sm text-slate-400">${sorted.length} players · tap for full stats${isCoach ? ' · Edit from cards' : ''} · <span class="rate-dot rated"></span>Already rated · <span class="rate-dot unrated"></span>Not rated</p>
          </div>
        </div>
        <div class="roster-head-tools">
          ${sortSelect}
          <button type="button" class="btn text-xs ${view==='tiles'?'btn-primary':'btn-secondary'}" onclick="setLayoutView('rosterView','tiles')">Tiles</button>
          <button type="button" class="btn text-xs ${view==='list'?'btn-primary':'btn-secondary'}" onclick="setLayoutView('rosterView','list')">List</button>
          ${isCoach ? `<button type="button" class="btn btn-primary text-xs" onclick="openPlayerForm(null, '${teamId}')">+ Add player</button>
          <button type="button" class="btn btn-secondary text-xs" onclick="openAccessCodeModal()">Get join code</button>
          <button type="button" class="btn btn-secondary text-xs" onclick="exportRosterCsv('${teamId}')">Export roster CSV</button>
          <button type="button" class="btn btn-secondary text-xs" onclick="openAcceptTransfer('${teamId}')">Accept transfer</button>` : ''}
        </div>
      </div>
      ${(isCoach && (sorted.length === 0 || state._rosterSetup === teamId)) ? `
      <div class="card p-4 mb-4">
        <p class="font-semibold" style="color:var(--fg)">Set up this ${sentenceCase((team && team.sport) || 'soccer')} roster</p>
        <p class="text-sm mt-1" style="color:var(--muted)">Add players, then get a join code. The code includes a signup link. On that page each person chooses whether they are a parent.</p>
        <button type="button" class="btn btn-secondary text-xs mt-3" onclick="openAccessCodeModal()">Get join code</button>
      </div>` : ''}
      ${view === 'tiles' ? `
      <div class="roster-tile-grid">
        ${sorted.map(p => {
          const nm = JSON.stringify(p.name || 'player');
          return `
          <div class="roster-tile" ${isCoach ? `onclick="navigate('player',{id:'${p.id}'})"` : ''}>
            <div class="roster-tile-head">
              ${p.photoUrl
                ? `<img src="${p.photoUrl}" class="roster-tile-photo" alt="" onclick="event.stopPropagation();openPlayerStatCard('${p.id}')" />`
                : `<div class="roster-tile-photo ph" onclick="event.stopPropagation();openPlayerStatCard('${p.id}')">${p.number || '?'}</div>`}
              <div class="min-w-0">
                <button type="button" class="roster-tile-name roster-tile-name-btn" onclick="event.stopPropagation();navigate('player',{id:'${p.id}'})">${p.number != null ? '#' + p.number + ' ' : ''}${p.name}</button>
                <div class="roster-tile-meta">${htmlEsc(playerPositionList(p).join(' · ') || p.position || '')}</div>
                <div class="roster-tile-ovr">${p.overallRating != null ? Number(p.overallRating).toFixed(1) : '—'}</div>
              </div>
            </div>
            <div class="roster-tile-stats">
              <div><b>${p.matchStats?.goals || 0}</b>G</div>
              <div><b>${p.matchStats?.assists || 0}</b>A</div>
              <div><b>${p.matchStats?.matches || 0}</b>Apps</div>
              <div><b>${p.matchStats?.shots || 0}</b>Sh</div>
            </div>
            ${(isCoach || canEditRoster()) ? `<div class="roster-tile-actions">
              <button type="button" class="btn btn-secondary" onclick="event.stopPropagation();openPlayerForm('${p.id}','${teamId}')">Edit</button>
              ${isCoach ? `<button type="button" class="btn btn-secondary" onclick="event.stopPropagation();openMovePlayer('${p.id}')">Move</button>
              <button type="button" class="btn btn-secondary" onclick="event.stopPropagation();releasePlayer('${p.id}')">Release</button>
              <button type="button" class="btn btn-secondary" onclick='event.stopPropagation();deletePlayer(${JSON.stringify(p.id)}, ${nm})'>Remove</button>
              <button type="button" class="btn btn-secondary" onclick="event.stopPropagation();openInvitePlayerLogin('${p.id}','${teamId}')">${p.hasLogin ? (p.loginReady ? 'Has login' : 'Resend invite') : 'Invite'}</button>` : ''}
              <span class="rate-dot ${p.ratedByMe ? 'rated' : 'unrated'}" title="${p.ratedByMe ? 'Already rated' : 'Not rated yet'}"></span>
              ${p.ratedLocked ? '' : `<button type="button" class="btn btn-secondary" onclick="event.stopPropagation();openRateModal('${p.id}','${String(p.name || '').replace(/'/g, "\\'")}')">${p.ratedByMe ? 'Rate again' : 'Rate'}</button>`}
            </div>` : (p.id !== state.user?.playerId ? `<div class="roster-tile-actions">
              <span class="rate-dot ${p.ratedByMe ? 'rated' : 'unrated'}" title="${p.ratedByMe ? 'Already rated' : 'Not rated yet'}"></span>
              ${p.ratedLocked ? '<span class="text-xs font-semibold" style="color:#16a34a">Rated</span>' : `<button type="button" class="btn btn-secondary" onclick="event.stopPropagation();openRateModal('${p.id}','${String(p.name || '').replace(/'/g, "\\'")}')">${p.ratedByMe ? 'Rate again' : 'Rate'}</button>`}
            </div>` : '')}
          </div>`;
        }).join('') || '<p class="text-slate-400">No players</p>'}
      </div>` : `
      <div class="card overflow-x-auto theme-panel">
        <table class="w-full text-sm min-w-[640px]">
          <thead class="text-left" style="background:#f8fafc;color:#0f172a" style="background:rgba(0,0,0,0.25)">
            <tr>
              <th class="px-4 py-3">#</th><th class="px-4 py-3">Player</th><th class="px-4 py-3">Position</th>
              <th class="px-4 py-3 text-center">Overall</th><th class="px-4 py-3 text-center">Goals</th>
              <th class="px-4 py-3 text-center">Assists</th><th class="px-4 py-3 text-center">Apps</th><th class="px-4 py-3 text-center">Shots</th>
              <th class="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody class="divide-y divide-white/5">
            ${sorted.map(p => {
              const nm = JSON.stringify(p.name || 'player');
              return `
              <tr class="${isCoach ? 'cursor-pointer hover:bg-white/5' : ''}" ${isCoach ? `onclick="navigate('player',{id:'${p.id}'})"` : ''}>
                <td class="px-4 py-3 font-mono text-slate-400">${p.number||'—'}</td>
                <td class="px-4 py-3">
                  <div class="flex items-center gap-2 min-w-0">
                    <button type="button" class="shrink-0" onclick="event.stopPropagation();openPlayerStatCard('${p.id}')">${playerPhotoHtml(p, 'w-8 h-8 rounded-full object-cover shrink-0 cursor-pointer')}</button>
                    <button type="button" class="font-semibold truncate roster-tile-name-btn" onclick="event.stopPropagation();navigate('player',{id:'${p.id}'})">${p.name}</button>
                  </div>
                </td>
                <td class="px-4 py-3 text-slate-400">${htmlEsc(playerPositionList(p).join(' · ') || '—')}</td>
                <td class="px-4 py-3 text-center font-bold roster-accent">${p.overallRating!=null?Number(p.overallRating).toFixed(1):'—'}</td>
                <td class="px-4 py-3 text-center">${p.matchStats?.goals||0}</td>
                <td class="px-4 py-3 text-center">${p.matchStats?.assists||0}</td>
                <td class="px-4 py-3 text-center">${p.matchStats?.matches||0}</td>
                <td class="px-4 py-3 text-center">${p.matchStats?.shots||0}</td>
                <td class="px-4 py-3 text-right">${isCoach?`<button type="button" class="text-xs roster-accent mr-2" onclick="event.stopPropagation();openPlayerForm('${p.id}','${teamId}')">Edit</button><button type="button" class="text-xs roster-accent mr-2" onclick="event.stopPropagation();openInvitePlayerLogin('${p.id}','${teamId}')">${p.hasLogin ? (p.loginReady ? 'Has login' : 'Resend invite') : 'Invite to login'}</button><button type="button" class="text-xs text-red-400" onclick='event.stopPropagation();deletePlayer(${JSON.stringify(p.id)}, ${nm})'>Remove</button>`: (canEditRoster() ? `<button type="button" class="text-xs roster-accent mr-2" onclick="event.stopPropagation();openPlayerForm('${p.id}','${teamId}')">Edit</button>` : '')}<span class="rate-dot ${p.ratedByMe ? 'rated' : 'unrated'}" title="${p.ratedByMe ? 'Already rated' : 'Not rated yet'}"></span>${(p.id !== state.user?.playerId && !p.ratedLocked) ? `<button type="button" class="text-xs roster-accent ml-2" onclick="event.stopPropagation();openRateModal('${p.id}','${String(p.name || '').replace(/'/g, "\\'")}')">${p.ratedByMe ? 'Rate again' : 'Rate'}</button>` : (p.ratedLocked ? '<span class="text-xs roster-accent">Rated</span>' : '')}</td>
              </tr>`;
            }).join('') || '<tr><td colspan="9" class="px-4 py-8 text-center text-slate-500">No players</td></tr>'}
          </tbody>
        </table>
      </div>`}
    `;
  } catch (e) {
    content.innerHTML = `<div class="card p-8 text-center text-red-400">${e.message}</div>`;
  }
}

function levelTeamHubColumns() {
  const grid = document.querySelector('.team-hub-grid');
  if (!grid) return;
  const main = grid.querySelector('.team-hub-main');
  const side = grid.querySelector('.team-hub-side');
  if (!main || !side) return;
  grid.querySelectorAll('.team-hub-filler').forEach((el) => el.remove());
  if (window.innerWidth < 980) return;
  const diff = main.getBoundingClientRect().height - side.getBoundingClientRect().height;
  if (Math.abs(diff) < 12) return;
  const shorter = diff > 0 ? side : main;
  const gap = parseFloat(getComputedStyle(shorter).rowGap) || 0;
  const h = Math.abs(diff) - gap;
  if (h < 28) return;
  const filler = document.createElement('div');
  filler.className = 'card team-hub-filler';
  filler.setAttribute('aria-hidden', 'true');
  filler.style.height = h + 'px';
  shorter.appendChild(filler);
}
if (!window._teamHubLevelBound) {
  window._teamHubLevelBound = true;
  window.addEventListener('resize', () => {
    if (document.querySelector('.team-hub-grid')) levelTeamHubColumns();
  });
}

function teamSectionTopHtml(opts) {
  const roster = (opts && opts.roster) || [];
  const games = (opts && opts.games) || [];
  const rec = (opts && opts.rec) || null;
  const prev = (opts && opts.prev) || null;
  const player = (opts && opts.player) || null;
  const showSpeed = !!(opts && opts.showSpeed && player);
  const matchHtml = (opts && opts.matchHtml) || '';
  const power = computeSquadUnitPower(roster);
  window._squadPower = power;
  const speed = showSpeed
    ? `<div class="team-hub-side"><div id="speed-card-host">${formatSpeedCard(player, roster)}</div></div>`
    : '';
  return `<div class="team-section-top">
    ${scheduleSeasonStripHtml(rec, games, roster, prev)}
    <div class="team-hub-grid${showSpeed ? '' : ' is-single'}">
      <div class="team-hub-main">
        <div class="card team-panel squad-power-panel p-5">
          <div class="font-display text-sm font-semibold uppercase tracking-widest" style="color:#22d3ee">Attack, midfield, defense</div>
          <div class="font-display text-4xl font-extrabold leading-none mt-1" style="color:#22d3ee">${power.total}</div>
          <p class="text-xs mt-2" style="color:var(--muted)">${roster.length} players on roster · avg ${power.avg}</p>
          <div class="mt-4 flex justify-start dash-chart">${unitPowerTriangleSVG(power)}</div>
          <div class="player-match-tiles mt-3">
            <div class="snap-tile"><div class="lab">ATT</div><div class="val">${power.attack ?? '—'}</div></div>
            <div class="snap-tile"><div class="lab">MID</div><div class="val">${power.midfield ?? '—'}</div></div>
            <div class="snap-tile"><div class="lab">DEF</div><div class="val">${power.defense ?? '—'}</div></div>
          </div>
        </div>
        ${peerPowerPanelHtml()}
        ${teamSnapshotPanelHtml(roster, rec)}
        ${matchHtml}
      </div>
      ${speed}
    </div>
  </div>`;
}

async function renderTeamHub() {
  if (!state.user || (state.user.role !== 'player' && state.user.role !== 'parent')) {
    navigate('home');
    return;
  }
  const content = document.getElementById('content');
  content.innerHTML = `<div class="text-center py-12"><div class="inline-block w-8 h-8 border-4 border-pitch-500 border-t-transparent rounded-full animate-spin"></div></div>`;
  try {
    const players = await loadPlayers().catch(() => []);
    let playerId = activeLinkedPlayerId() || state._teamHubPlayerId || (players[0] && players[0].id);
    if (playerId && players.length && !players.some((p) => p.id === playerId)) playerId = players[0] && players[0].id;
    if (!playerId) {
      content.innerHTML = `<div class="card p-6 max-w-lg"><h1 class="text-xl font-bold mb-2">Team</h1><p class="text-sm" style="color:var(--muted)">No player is linked yet, so there is no team to show.</p></div>`;
      return;
    }
    state._teamHubPlayerId = playerId;
    const { player, team } = await api('/players/' + playerId);
    state._sport = team && team.sport;
    const roster = await loadPlayers(player.teamId).catch(() => [player]);
    const rosterForSpeed = roster.length ? roster : [player];
    let schedGames = [];
    let teamRec = null;
    let teamPrevRec = null;
    if (player.teamId) {
      try {
        const sch = await api('/teams/' + player.teamId + '/schedule');
        schedGames = sch.games || [];
        teamRec = sch.record || null;
        const archived = (sch.sources || []).filter((s) => s.archived && s.record);
        teamPrevRec = archived.length ? archived[archived.length - 1].record : null;
      } catch (_) {}
    }
    const dashGameId = pickDefaultPlayerMatchGame(schedGames, player);
    const dashGameRows = (player.teamId && dashGameId)
      ? await loadTeamGameStatRows(player.teamId, dashGameId)
      : [];
    const liveRec = liveScheduleRecord(schedGames, teamScheduleHints(team, [team && team.orgName, window._viewOrgName])) || teamRec;
    content.innerHTML = `
      <div class="mb-4">
        <h1 class="text-2xl font-bold" style="color:var(--fg)">Team${team ? ' — ' + htmlEsc(team.name) : ''}</h1>
        <p class="text-sm" style="color:var(--muted)">${team?.ageGroup ? htmlEsc(team.ageGroup) + ' · ' : ''}${sentenceCase(viewingSport())}</p>
      </div>
      ${teamSectionTopHtml({
        roster: rosterForSpeed,
        games: schedGames,
        rec: liveRec || teamRec,
        prev: teamPrevRec,
        player,
        showSpeed: true,
        matchHtml: `<div id="player-match-stats-host">${playerMatchDayStatsHtml(player, schedGames, dashGameId, null, dashGameRows, false)}</div>`
      })}
    `;
    window._playerDashMatch = {
      player,
      games: schedGames,
      teamId: player.teamId,
      selectedId: dashGameId,
      rows: dashGameRows,
      ownOnly: false
    };
    loadPeerPowerBar(player.teamId).then(levelTeamHubColumns);
    levelTeamHubColumns();
  } catch (e) {
    content.innerHTML = `<div class="card p-8 text-center text-red-500">${htmlEsc(e.message)}</div>`;
  }
}
window.renderTeamHub = renderTeamHub;

async function renderParent() {
  if (!state.user || !roleIsPlayerLike(state.user.role)) {
    navigate('home');
    return;
  }
  const content = document.getElementById('content');
  content.innerHTML = `<div class="text-center py-12"><div class="inline-block w-8 h-8 border-4 border-pitch-500 border-t-transparent rounded-full animate-spin"></div></div>`;
  try {
    let teamName = null;
    try {
      const teams = await loadTeams();
      const t = teams.find(x => x.id === state.user.teamId) || teams[0];
      teamName = t ? `${t.name}${t.ageGroup ? ' · ' + t.ageGroup : ''}` : null;
    } catch {}
    const loaded = await loadPlayers();
    const teamId = getScopedTeamId();
    const linkedIds = new Set([state.user.playerId, ...(state.user.playerIds || []), ...((state.user.children || []).map(c => c.id))].filter(Boolean));
    let players = loaded.filter(p => !linkedIds.size || linkedIds.has(p.id) || p.parentUserId === state.user.id);
    if (!players.length) players = (state.user.children || []).map(c => ({ id: c.id, name: c.name, teamId: c.teamId, teamIds: c.teamIds, position: '' }));
    if (teamId) players = players.filter(p => p.teamId === teamId || (p.teamIds || []).includes(teamId) || childOnTeam(p, teamId));
    const linked = state.user.playerId ? players.find(x => x.id === state.user.playerId) : null;

    if (!players.length) {
      content.innerHTML = `
        <div class="card p-6 max-w-lg mx-auto">
          <h1 class="text-xl font-bold mb-2 text-slate-900">Your account</h1>
          <div class="text-sm space-y-1 mb-4 text-slate-700">
            <div><span class="text-slate-500">Role:</span> <strong>${roleLabel(state.user.role)}</strong></div>
            <div><span class="text-slate-500">Login:</span> ${state.user.username || state.user.email || '—'}</div>
            <div><span class="text-slate-500">Team:</span> <strong>${teamName || 'Not assigned'}</strong></div>
            <div><span class="text-slate-500">Player:</span> <span class="text-amber-700 font-medium">Not linked yet</span></div>
          </div>
          <p class="text-sm text-slate-500">Ask your coach or club admin to link this login to a roster player.</p>
        </div>`;
      return;
    }
    // If single player linked, show detail; else list
    if (state.user.playerId || players.length === 1) {
      const p = players.find(x => x.id === state.user.playerId) || players[0];
      navigate('player', { id: p.id });
      return;
    }
    content.innerHTML = `
      <div class="card p-4 mb-4 text-sm">
        <div class="font-semibold text-slate-900 mb-1">Account</div>
        <div class="text-slate-600">${state.user.role.toUpperCase()} · ${state.user.username || ''} · Team: <strong>${teamName || '—'}</strong>
          ${linked ? ` · Linked player: <strong>${linked.name}</strong>` : ''}</div>
      </div>
      <h1 class="text-2xl font-bold mb-4">Your players</h1>
      <div class="grid sm:grid-cols-2 gap-4">
        ${players.map(p => `
          <div class="card p-4 cursor-pointer hover:shadow-md" onclick="navigate('player',{id:'${p.id}'})">
            <div class="font-bold">${p.name}</div>
            <div class="text-sm text-slate-500">#${p.number || '—'} · ${p.position}</div>
            <div class="text-pitch-600 font-bold mt-2">${p.overallRating?.toFixed(1) || '—'} overall</div>
          </div>
        `).join('')}
      </div>
    `;
  } catch (e) {
    content.innerHTML = `<div class="card p-8 text-center text-red-500">${e.message}</div>`;
  }
}

async function openPlayerForm(playerId = null, preferredTeamId = null) {
  let player = null;
  if (playerId) {
    try {
      const res = await api(`/players/${playerId}`);
      player = res.player;
    } catch { toast('Could not load player', 'error'); return; }
  }

  let coachTeams = [];
  try {
    const teams = await loadTeams();
    if (state.user?.role === 'coach') {
      const allowed = [state.user.teamId, ...(state.user.teamIds || [])].filter(Boolean);
      coachTeams = teams.filter(t => allowed.includes(t.id));
      // Prefer active team order
      const active = getCoachActiveTeamId();
      coachTeams.sort((a, b) => (a.id === active ? -1 : b.id === active ? 1 : 0));
    } else if (state.user?.role === 'org_admin' || state.user?.role === 'admin') {
      coachTeams = teams;
    } else {
      coachTeams = teams;
    }
  } catch {}

  const existing = document.getElementById('player-modal');
  if (existing) existing.remove();

  const bio = player?.bio || {};
  const fit = player?.fitness || {};
  const defaultTeam = preferredTeamId
    || (state.user?.role === 'coach' ? getCoachActiveTeamId() : null)
    || state.user?.teamId
    || (coachTeams[0] && coachTeams[0].id);
  const selectedTeams = new Set(
    player?.teamIds?.length ? player.teamIds
      : (player?.teamId ? [player.teamId] : [defaultTeam].filter(Boolean))
  );
  const formTeam = coachTeams.find((t) => t.id === ([...selectedTeams][0] || defaultTeam)) || coachTeams[0];
  state._sport = formTeam && formTeam.sport;
  state._playerFormTeams = coachTeams;
  const posOpts = (typeof FXISports !== 'undefined') ? FXISports.positionsFor(viewingSport()) : POSITION_OPTIONS;

  // Parent accounts for linking (coach/admin)
  window._parentUsersForForm = [];
  try {
    if (roleCanCoachTools(state.user?.role)) {
      const adminish = await api('/admin/users').catch(() => null);
      let list = adminish?.users || [];
      if (!list.length && state._adminUsers) list = state._adminUsers;
      window._parentUsersForForm = (list || []).filter(u => userHasRole(u, 'parent'));
    }
  } catch (_) {}

  const modal = document.createElement('div');
  modal.id = 'player-modal';
  modal.innerHTML = `
    <div class="player-modal-panel">
      <div class="player-modal-head">
        <h2 class="text-xl font-bold">${player ? 'Edit Player' : 'Add Player'}</h2>
      </div>
      <form id="player-form" class="player-modal-body space-y-4">
        <div class="grid sm:grid-cols-3 gap-3">
          <div class="sm:col-span-2">
            <label class="label">Full Name</label>
            <input type="text" id="p-name" class="input" required value="${player?.name || ''}" />
          </div>
          <div>
            <label class="label">Number</label>
            <input type="number" id="p-number" class="input" min="0" max="99" value="${player?.number || ''}" />
          </div>
        </div>
        <div>
          <label class="label">Age</label>
          <input type="number" id="p-age" class="input" min="5" max="18" value="${player?.age || ''}" />
        </div>
        <div>
          <label class="label mb-1">Positions (check all that apply)</label>
          <p class="text-xs mb-2" style="color:#94a3b8">Players can play multiple roles. Primary position is the first checked (used on roster).</p>
          <div class="ss-choice-grid">
            ${posOpts.map(pos => {
              const selected = playerPositionList(player);
              const checked = selected.includes(pos) || (!selected.length && pos === 'Central Midfielder');
              return `
              <label class="ss-choice">
                <input type="checkbox" class="p-position-cb" value="${pos}" ${checked ? 'checked' : ''} />
                <span class="ss-choice-tick"></span>
                <span>${pos}</span>
              </label>`;
            }).join('')}
          </div>
        </div>

        ${coachTeams.length ? `
        <div>
          <label class="label mb-2">Teams (check every team this player is on)</label>
          <div class="ss-choice-grid" style="grid-template-columns:1fr;max-height:none">
            ${coachTeams.map(t => `
              <label class="ss-choice">
                <input type="checkbox" class="p-team-id" value="${t.id}" ${selectedTeams.has(t.id) ? 'checked' : ''} />
                <span class="ss-choice-tick"></span>
                <span>${t.name}${t.ageGroup ? ' · ' + t.ageGroup : ''}</span>
              </label>
            `).join('')}
          </div>
        </div>` : ''}

        <div>
          <label class="label mb-2">Biographical</label>
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <div><label class="label text-xs land-muted">Birthdate</label>
              <input type="date" id="p-birthdate" class="input" value="${bio.birthdate || ''}" onchange="document.getElementById('p-age').value = (function(v){if(!v)return '';const d=new Date(v);const n=new Date();let a=n.getFullYear()-d.getFullYear();const m=n.getMonth()-d.getMonth();if(m<0||(m===0&&n.getDate()<d.getDate()))a--;return a;})(this.value)" />
            </div>
            <div><label class="label text-xs land-muted">Gender</label>
              <select id="p-gender" class="input">
                <option value="">—</option>
                <option value="female" ${bio.gender === 'female' ? 'selected' : ''}>Female</option>
                <option value="male" ${bio.gender === 'male' ? 'selected' : ''}>Male</option>
              </select>
            </div>
            <div><label class="label text-xs land-muted">Height (in)</label><input type="number" id="p-height" class="input" min="40" max="84" value="${bio.heightIn ?? ''}" /></div>
            <div><label class="label text-xs land-muted">Weight (lb)</label><input type="number" id="p-weight" class="input" min="50" max="250" value="${bio.weightLb ?? ''}" /></div>
            <div><label class="label text-xs land-muted">Preferred foot</label>
              <select id="p-foot" class="input">
                <option value="">—</option>
                <option value="right" ${bio.preferredFoot === 'right' ? 'selected' : ''}>Right</option>
                <option value="left" ${bio.preferredFoot === 'left' ? 'selected' : ''}>Left</option>
                <option value="both" ${bio.preferredFoot === 'both' ? 'selected' : ''}>Both</option>
              </select>
            </div>
          </div>
        </div>

        ${roleCanCoachTools(state.user?.role) ? `
        <div>
          <label class="label mb-1">Linked parent accounts</label>
          <p class="text-xs mb-2" style="color:var(--muted)">Check every parent login that should open this player. More than one parent can be linked.</p>
          <div class="ss-choice-grid" style="grid-template-columns:1fr;max-height:11rem;overflow:auto">
            ${(window._parentUsersForForm || []).map(pu => {
              const linkedParents = new Set([...(player?.parentUserIds || []), player?.parentUserId, ...((pu.playerIds || []).includes(player?.id) || pu.playerId === player?.id ? [pu.id] : [])].filter(Boolean));
              const on = linkedParents.has(pu.id);
              return `<label class="ss-choice">
                <input type="checkbox" class="p-parent-user" value="${pu.id}" ${on ? 'checked' : ''} />
                <span class="ss-choice-tick"></span>
                <span>${htmlEsc(pu.name || pu.username || 'Parent')}</span>
              </label>`;
            }).join('') || '<p class="text-sm" style="color:var(--muted)">No parent logins yet.</p>'}
          </div>
        </div>` : ''}

        <div>
          <label class="label mb-1">Fitness times (track testing)</label>
          <p class="alert-chip text-xs p-3 mb-2">Run a continuous <strong>3-mile</strong> after warm-up. Enter minutes and seconds for the 3-mile total and each mile split. Pace and Stamina stay on the coach number until a test is saved. Faster times raise those bars. 40 yd and 100 yd also feed Pace. Mile 3 fade vs mile 1 feeds Stamina. Ratings mix in only after a test.</p>
          <div class="grid grid-cols-2 sm:grid-cols-3 gap-2">
            ${minSecInputHtml('p-mile1', fit.mile1Min, 'Mile 1 split')}
            ${minSecInputHtml('p-mile2', fit.mile2Min, 'Mile 2 split')}
            ${minSecInputHtml('p-mile3', fit.mile3Min, '3-mile total')}
            <div><label class="label text-xs land-muted">100 yd (sec)</label><input type="number" step="0.01" id="p-100yd" class="input" value="${fit.sprint100YdSec ?? ''}" /></div>
            <div><label class="label text-xs land-muted">40 yd (sec)</label><input type="number" step="0.01" id="p-40yd" class="input" value="${fit.sprint40YdSec ?? ''}" /></div>
            <div>
              <label class="label text-xs land-muted">Beep test level</label>
              <input type="number" step="0.1" id="p-beep" class="input" value="${fit.beepTestLevel ?? ''}" placeholder="e.g. 8.5" />
              <p class="text-[10px] mt-1" style="color:#64748b">Multi-stage fitness test (bleep test): level when you stop (e.g. 7.2, 9.5). Higher = better endurance.</p>
            </div>
          </div>
        </div>

        <div>
          <label class="label mb-2">Attributes (0–100)</label>
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
            ${activeAttrKeys().map(a => `
              <div>
                <label class="label text-xs land-muted">${attrLabel(a)}</label>
                <input type="number" min="0" max="100" data-attr="${a}" class="input p-attr" value="${player?.attributes?.[a] ?? 70}" />
              </div>
            `).join('')}
          </div>
        </div>

        <div>
          <label class="label mb-2">Match Stats</label>
          <div class="grid grid-cols-3 sm:grid-cols-6 gap-2">
            ${['goals','assists','matches','yellows','reds','cleanSheets'].map(k => `
              <div>
                <label class="label text-xs capitalize">${k === 'cleanSheets' ? 'CS' : k}</label>
                <input type="number" min="0" data-stat="${k}" class="input p-stat" value="${player?.matchStats?.[k] ?? 0}" />
              </div>
            `).join('')}
          </div>
        </div>

        <div>
          <label class="label">Notes</label>
          <textarea id="p-notes" class="input" rows="2">${player?.notes || ''}</textarea>
        </div>

      </form>
      <div class="player-modal-foot">
        <button type="submit" form="player-form" class="btn btn-primary flex-1">${player ? 'Save Changes' : 'Create Player'}</button>
        <button type="button" onclick="document.getElementById('player-modal').remove()" class="btn btn-secondary">Cancel</button>
      </div>
    </div>
  `;
  document.body.appendChild(attachModalBackdropClose(modal));

  document.getElementById('player-form').onsubmit = async (e) => {
    e.preventDefault();
    const attributes = {};
    document.querySelectorAll('.p-attr').forEach(inp => { attributes[inp.dataset.attr] = parseInt(inp.value) || 0; });
    const matchStats = {};
    document.querySelectorAll('.p-stat').forEach(inp => { matchStats[inp.dataset.stat] = parseInt(inp.value) || 0; });
    const teamIds = [...document.querySelectorAll('.p-team-id:checked')].map(el => el.value);
    const numOrNull = (id) => {
      const v = document.getElementById(id)?.value;
      return v === '' || v == null ? null : Number(v);
    };

    const positions = [...document.querySelectorAll('.p-position-cb:checked')].map(el => el.value);
    const destId = teamIds[0] || defaultTeam;
    const dest = (state._playerFormTeams || state.teams || []).find((t) => t.id === destId);
    const destSport = (typeof FXISports !== 'undefined') ? FXISports.normalizeSport(dest) : 'soccer';
    const allowed = (typeof FXISports !== 'undefined') ? FXISports.positionsFor(destSport) : null;
    if (allowed && positions.some((p) => allowed.indexOf(p) < 0)) {
      toast('Choose a ' + destSport + ' position for this team.', 'error');
      return;
    }
    if (!positions.length) {
      toast('Select at least one position', 'error');
      return;
    }
    const payload = {
      name: document.getElementById('p-name').value.trim(),
      number: parseInt(document.getElementById('p-number').value) || 0,
      position: positions[0],
      positions,
      age: parseInt(document.getElementById('p-age').value) || null,
      attributes,
      matchStats,
      notes: document.getElementById('p-notes').value.trim(),
      bio: {
        birthdate: document.getElementById('p-birthdate')?.value || null,
        gender: document.getElementById('p-gender').value || null,
        heightIn: numOrNull('p-height'),
        weightLb: numOrNull('p-weight'),
        preferredFoot: document.getElementById('p-foot').value || null
      },
      fitness: {
        mile1Min: readMinSecDecimal('p-mile1'),
        mile2Min: readMinSecDecimal('p-mile2'),
        mile3Min: readMinSecDecimal('p-mile3'),
        sprint100YdSec: numOrNull('p-100yd'),
        sprint40YdSec: numOrNull('p-40yd'),
        beepTestLevel: numOrNull('p-beep'),
        testedOn: new Date().toISOString().slice(0, 10)
      }
    };
    if (teamIds.length) {
      payload.teamIds = teamIds;
      payload.teamId = teamIds[0];
    } else if (!player) {
      payload.teamId = preferredTeamId
        || (state.user?.role === 'coach' ? getCoachActiveTeamId() : null)
        || state.user?.teamId
        || defaultTeam;
      if (payload.teamId) payload.teamIds = [payload.teamId];
    }

    try {
      let savedId = player?.id;
      if (player) {
        await api(`/players/${player.id}`, { method: 'PUT', body: JSON.stringify(payload) });
        toast('Player updated');
      } else {
        let created;
        try {
          created = await api('/players', { method: 'POST', body: JSON.stringify(payload) });
        } catch (conflictErr) {
          if (conflictErr.data && conflictErr.data.code === 'ORG_ROSTER_CONFLICT') {
            const choice = await askOrgDualRosterPrompt(conflictErr.data);
            if (!choice) return;
            created = await api('/players', {
              method: 'POST',
              body: JSON.stringify({
                ...payload,
                rosterAction: choice,
                existingPlayerId: conflictErr.data.playerId
              })
            });
          } else {
            throw conflictErr;
          }
        }
        savedId = created?.player?.id;
        toast(created?.roster === 'move' ? 'Player moved to this roster' : created?.roster === 'dual' ? 'Player added to both rosters' : 'Player added');
      }
      const parentBoxes = [...document.querySelectorAll('.p-parent-user')];
      if (parentBoxes.length && savedId && roleCanCoachTools(state.user?.role)) {
        try {
          const shown = new Set((window._parentUsersForForm || []).map(pu => pu.id));
          const already = [...(player?.parentUserIds || []), player?.parentUserId].filter(id => id && !shown.has(id));
          const parentIds = [...parentBoxes.filter(box => box.checked).map(box => box.value), ...already];
          await api('/players/link-parent-user', {
            method: 'POST',
            body: JSON.stringify({ playerId: savedId, parentIds })
          });
        } catch (linkErr) { console.warn(linkErr); }
      }
      modal.remove();
      if (state.currentView === 'roster') renderRoster();
      else if (state.currentView === 'player' && savedId) navigate('player', { id: savedId });
      else if (state.user?.role === 'admin' || state.user?.role === 'org_admin') {
        reloadAdmin();
        setTimeout(() => {
          const orgSel = document.getElementById('adm-org');
          const teamSel = document.getElementById('adm-team');
          if (orgSel && preferredTeamId) {
            const t = (state._adminTeams || []).find(x => x.id === preferredTeamId);
            if (t) orgSel.value = t.orgId;
            adminOnOrgChange();
            if (teamSel) {
              teamSel.value = preferredTeamId;
              adminOnTeamChange();
            }
          }
        }, 50);
      } else if (state.currentView === 'myteam') navigate('myteam');
      else renderRoster();
    } catch (err) {
      toastApiError(err);
    }
  };
}

function onMergeCheckChange() {
  const boxes = [...document.querySelectorAll('.merge-player-cb:checked')];
  const hint = document.getElementById('merge-hint');
  if (!hint) return;
  if (boxes.length === 0) {
    hint.classList.add('hidden');
    return;
  }
  if (boxes.length === 1) {
    hint.classList.remove('hidden');
    hint.textContent = 'Select one more player to merge with this one.';
    return;
  }
  if (boxes.length === 2) {
    hint.classList.remove('hidden');
    hint.innerHTML = `Ready to merge <strong>${boxes[0].dataset.name}</strong> and <strong>${boxes[1].dataset.name}</strong>. Click <strong>Merge selected</strong> — you will choose which record to keep.`;
    return;
  }
  // more than 2 — uncheck extras
  boxes.slice(2).forEach(b => { b.checked = false; });
  onMergeCheckChange();
}

function playerUnitPower(player) {
  const vals = Object.values(player?.attributes || {});
  if (!vals.length) return 0;
  return Math.round(vals.reduce((a, b) => a + (Number(b) || 0), 0));
}

const POSITION_OPTIONS = [
  'Goalkeeper',
  'Defender',
  'Center Back',
  'Right Back',
  'Left Back',
  'Right Wing Back',
  'Left Wing Back',
  'Defensive Midfielder',
  'Central Midfielder',
  'Attacking Midfielder',
  'Right Wing',
  'Left Wing',
  'Striker'
];

function positionLine(pos) {
  return (typeof FXIPositions !== 'undefined' ? FXIPositions.positionLine : function (raw) {
    const p = String(raw || '').toLowerCase();
    if (/goalkeeper|keeper|^gk$/.test(p)) return 'gk';
    if (/defen|center back|centre back|wing back|right back|left back|^cb$|^lb$|^rb$|^rwb$|^lwb$/.test(p)) return 'defense';
    if (/midfield|^cm$|^cdm$|^cam$|^dm$/.test(p)) return 'midfield';
    if (/striker|right wing|left wing|attack|^st$|^cf$|^lw$|^rw$/.test(p)) return 'attack';
    return 'midfield';
  })(pos);
}

function playerPositionList(player) {
  return (typeof FXIPositions !== 'undefined' ? FXIPositions.playerPositionList : function (p) {
    if (Array.isArray(p?.positions) && p.positions.length) return p.positions;
    if (p?.position) return [p.position];
    return [];
  })(player);
}

function playerLines(player) {
  return (typeof FXIPositions !== 'undefined' ? FXIPositions.playerLines : function (p) {
    const lines = new Set(playerPositionList(p).map(positionLine));
    if (!lines.size) lines.add('midfield');
    return [...lines];
  })(player);
}

function avgAttrs(players, keys) {
  if (!players.length) return 0;
  let sum = 0;
  let n = 0;
  players.forEach(p => {
    keys.forEach(k => {
      const v = Number(p.attributes?.[k]);
      if (!Number.isNaN(v)) { sum += v; n++; }
    });
  });
  return n ? Math.round(sum / n) : 0;
}


function nameInitials(name) {
  return String(name || '')
    .split(/\s+/).filter(Boolean).slice(0, 2)
    .map(w => w[0]).join('').toUpperCase() || '?';
}

function ssMeter(label, value) {
  const v = Math.max(0, Math.min(100, Math.round(Number(value) || 0)));
  const col = attrBandColor(v);
  return `<div class="ss-meter">
    <div class="ss-meter-lab">${label}</div>
    <div class="ss-meter-track"><div class="ss-meter-fill" style="width:${v}%;background:${col}"></div></div>
    <div class="ss-meter-val" style="color:${col}">${v}</div>
  </div>`;
}

function playerUnitScores(p) {
  return {
    attack: avgAttrs([p], ['shooting', 'pace', 'dribbling']),
    midfield: avgAttrs([p], ['passing', 'dribbling', 'physical']),
    defense: avgAttrs([p], ['defending', 'physical', 'pace'])
  };
}

function playerTraitRadarSvg(series) {
  const keys = activeAttrKeys();
  const n = keys.length;
  if (!n) return '';
  const W = 520;
  const H = 460;
  const cx = W / 2;
  const cy = H / 2 + 6;
  const R = 108;
  const ang = (i) => -Math.PI / 2 + (i * 2 * Math.PI) / n;
  const xy = (i, r) => [cx + Math.cos(ang(i)) * r, cy + Math.sin(ang(i)) * r];
  const ring = (frac) => keys.map((_, i) => xy(i, R * frac).map((v) => v.toFixed(1)).join(',')).join(' ');
  const poly = (vals) => keys.map((_, i) => {
    const v = Math.max(0, Math.min(100, Number(vals[i]) || 0)) / 100;
    return xy(i, Math.max(4, R * v)).map((p) => p.toFixed(1)).join(',');
  }).join(' ');
  const spokes = keys.map((_, i) => {
    const [x, y] = xy(i, R);
    return `<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="rgba(148,163,184,0.45)" stroke-dasharray="3 4" />`;
  }).join('');
  const fills = (series || []).map((s, si) => {
    const col = s.color || '#1fa33e';
    return `<polygon points="${poly(s.values || [])}" fill="${col}" fill-opacity="${si === 0 ? 0.5 : 0.22}" stroke="${col}" stroke-width="1.6" />`;
  }).join('');
  const primary = (series && series[0] && series[0].values) || [];
  const labels = keys.map((k, i) => {
    const [x, y] = xy(i, R + 46);
    const v = Math.round(Math.max(0, Math.min(100, Number(primary[i]) || 0)));
    const cos = Math.cos(ang(i));
    const anchor = cos > 0.4 ? 'start' : cos < -0.4 ? 'end' : 'middle';
    const name = attrLabel(k) || k;
    return `<text class="trait-radar-lab" x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="${anchor}">
      <tspan class="trait-radar-name" x="${x.toFixed(1)}">${htmlEsc(name)}</tspan>
      <tspan class="trait-radar-pct" x="${x.toFixed(1)}" dy="18">${v}%</tspan>
    </text>`;
  }).join('');
  return `<svg class="trait-radar" viewBox="0 0 ${W} ${H}" role="img" aria-label="Player traits">
    <polygon points="${ring(1)}" fill="none" stroke="rgba(148,163,184,0.55)" />
    <polygon points="${ring(0.66)}" fill="none" stroke="rgba(148,163,184,0.4)" stroke-dasharray="4 4" />
    <polygon points="${ring(0.33)}" fill="none" stroke="rgba(148,163,184,0.35)" stroke-dasharray="4 4" />
    ${spokes}${fills}${labels}
  </svg>`;
}

function ssRadarScale() {
  return {
    r: {
      min: 0,
      max: 100,
      ticks: { display: false, backdropColor: 'transparent' },
      grid: { color: 'rgba(148,163,184,0.22)' },
      angleLines: { color: 'rgba(148,163,184,0.18)' },
      pointLabels: { color: '#94a3b8', font: { size: 11, family: 'Oswald, sans-serif' } }
    }
  };
}

function ssRadarFill(i) {
  const palette = [
    { stroke: '#22c55e', fill: 'rgba(34,197,94,0.32)', point: '#86efac' },
    { stroke: '#22d3ee', fill: 'rgba(34,211,238,0.22)', point: '#67e8f9' },
    { stroke: '#4ade80', fill: 'rgba(74,222,128,0.18)', point: '#bbf7d0' },
    { stroke: '#5eead4', fill: 'rgba(94,234,212,0.16)', point: '#99f6e4' }
  ];
  return palette[i % palette.length];
}

function ssChartTheme() {
  const light = document.documentElement.getAttribute('data-theme') === 'light';
  const cs = getComputedStyle(document.documentElement);
  const ink = (cs.getPropertyValue('--ink') || '').trim() || (light ? '#0f172a' : '#e2e8f0');
  const muted = (cs.getPropertyValue('--muted') || '').trim() || '#64748b';
  return {
    light,
    ink,
    muted,
    grid: light ? 'rgba(15,23,42,0.08)' : 'rgba(148,163,184,0.16)',
    pitch: '#16a34a',
    tickFont: { family: 'Oswald, system-ui, sans-serif', size: 11, weight: '600' }
  };
}

function adminPagesRankHtml(pages) {
  const rows = (pages || []).slice(0, 10);
  if (!rows.length) {
    return '<p class="text-sm" style="color:var(--muted)">No page analytics yet.</p>';
  }
  const max = Math.max(1, ...rows.map(p => Number(p.count) || 0));
  return `<div class="space-y-3">${rows.map(p => {
    const n = Number(p.count) || 0;
    const pct = Math.max(6, Math.round((n / max) * 100));
    const label = String(p.path || '—').replace(/</g, '');
    return `<div>
      <div class="flex justify-between gap-3 items-baseline mb-1">
        <span class="font-display text-sm font-semibold uppercase tracking-wide truncate">${label}</span>
        <span class="text-xs tabular-nums shrink-0" style="color:var(--muted)">${n}</span>
      </div>
      <div class="h-2 rounded-full overflow-hidden" style="background:rgba(22,163,74,0.16)">
        <div class="h-full rounded-full" style="width:${pct}%;background:#16a34a"></div>
      </div>
    </div>`;
  }).join('')}</div>`;
}

function unitPowerTriangleSVG(power) {
  const d = Math.max(0, Math.min(100, Number(power?.defense) || 0));
  const m = Math.max(0, Math.min(100, Number(power?.midfield) || 0));
  const a = Math.max(0, Math.min(100, Number(power?.attack) || 0));
  // Equilateral-ish triangle: top=ATT, bottom-left=DEF, bottom-right=MID
  const cx = 100, cy = 90, R = 70;
  const top = [cx, cy - R];
  const bl = [cx - R * 0.866, cy + R * 0.5];
  const br = [cx + R * 0.866, cy + R * 0.5];
  // Scale from center by score/100
  const pt = (base, score) => {
    const t = score / 100;
    return [cx + (base[0] - cx) * t, cy + (base[1] - cy) * t];
  };
  const pAtt = pt(top, a);
  const pDef = pt(bl, d);
  const pMid = pt(br, m);
  const poly = `${pAtt[0]},${pAtt[1]} ${pMid[0]},${pMid[1]} ${pDef[0]},${pDef[1]}`;
  const outer = `${top[0]},${top[1]} ${br[0]},${br[1]} ${bl[0]},${bl[1]}`;
  return `<svg class="unit-power-svg" viewBox="0 0 200 180" width="180" height="160" aria-label="Unit power triangle">
    <polygon points="${outer}" fill="none" stroke="rgba(148,163,184,0.35)" stroke-width="1.5"/>
    <line x1="${cx}" y1="${cy}" x2="${top[0]}" y2="${top[1]}" stroke="rgba(148,163,184,0.25)" />
    <line x1="${cx}" y1="${cy}" x2="${bl[0]}" y2="${bl[1]}" stroke="rgba(148,163,184,0.25)" />
    <line x1="${cx}" y1="${cy}" x2="${br[0]}" y2="${br[1]}" stroke="rgba(148,163,184,0.25)" />
    <polygon points="${poly}" fill="rgba(34,197,94,0.35)" stroke="#22c55e" stroke-width="2"/>
    <text x="${top[0]}" y="${top[1] - 8}" text-anchor="middle" fill="#fca5a5" font-size="11" font-weight="700">ATT ${a}</text>
    <text x="${bl[0] - 4}" y="${bl[1] + 16}" text-anchor="middle" fill="#93c5fd" font-size="11" font-weight="700">DEF ${d}</text>
    <text x="${br[0] + 4}" y="${br[1] + 16}" text-anchor="middle" fill="#86efac" font-size="11" font-weight="700">MID ${m}</text>
  </svg>`;
}

function computeSquadUnitPower(players) {
  const list = players || [];
  let total = 0;
  let top = 0;
  let topName = '';
  list.forEach(p => {
    const up = playerUnitPower(p);
    total += up;
    if (up >= top) { top = up; topName = p.name; }
  });
  const defenders = list.filter(p => playerLines(p).includes('defense'));
  const mids = list.filter(p => playerLines(p).includes('midfield'));
  const attackers = list.filter(p => playerLines(p).includes('attack'));
  // Fall back to whole squad if a line has no players so the triangle still renders
  const defPool = defenders.length ? defenders : list;
  const midPool = mids.length ? mids : list;
  const attPool = attackers.length ? attackers : list;
  const defense = avgAttrs(defPool, ['defending', 'physical', 'pace']);
  const midfield = avgAttrs(midPool, ['passing', 'dribbling', 'physical']);
  const attack = avgAttrs(attPool, ['shooting', 'pace', 'dribbling']);
  return {
    total,
    avg: list.length ? Math.round(total / list.length) : 0,
    top,
    topName,
    defense,
    midfield,
    attack,
    counts: { defense: defenders.length, midfield: mids.length, attack: attackers.length }
  };
}

function confirmTypeDialog({ title, message, confirmWord, onConfirm }) {
  const existing = document.getElementById('type-confirm-modal');
  if (existing) existing.remove();
  const word = String(confirmWord || 'CONFIRM').toUpperCase();
  const modal = document.createElement('div');
  modal.id = 'type-confirm-modal';
  modal.className = 'fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4';
  modal.innerHTML = `
    <div class="card w-full max-w-md p-6 shadow-2xl">
      <h2 class="text-lg font-bold mb-2" style="color:var(--fg)">${title}</h2>
      <p class="text-sm mb-4" style="color:#334155">${message}</p>
      <p class="text-sm font-semibold mb-2" style="color:var(--fg)">Type <span class="font-mono text-red-600">${word}</span> to confirm</p>
      <input id="type-confirm-input" class="input mb-4" autocomplete="off" placeholder="${word}" />
      <div class="flex gap-2">
        <button type="button" class="btn btn-danger flex-1" id="type-confirm-go">Confirm</button>
        <button type="button" class="btn btn-secondary" onclick="document.getElementById('type-confirm-modal').remove()">Cancel</button>
      </div>
    </div>`;
  document.body.appendChild(attachModalBackdropClose(modal));
  const input = document.getElementById('type-confirm-input');
  input.focus();
  const go = () => {
    if (input.value.trim().toUpperCase() !== word) {
      toast(`Type ${word} exactly to continue`, 'error');
      input.focus();
      return;
    }
    modal.remove();
    onConfirm();
  };
  document.getElementById('type-confirm-go').onclick = go;
  input.onkeydown = (e) => { if (e.key === 'Enter') go(); };
}

async function mergeSelectedPlayers() {
  const boxes = [...document.querySelectorAll('.merge-player-cb:checked')];
  if (boxes.length !== 2) {
    toast('Check exactly two players to merge', 'error');
    return;
  }
  const a = { id: boxes[0].value, name: boxes[0].dataset.name };
  const b = { id: boxes[1].value, name: boxes[1].dataset.name };
  const choice = prompt(
    `Which player should be KEPT?\n\nType 1 to keep "${a.name}"\nType 2 to keep "${b.name}"`,
    '1'
  );
  if (choice !== '1' && choice !== '2') {
    toast('Merge cancelled');
    return;
  }
  const keepId = choice === '1' ? a.id : b.id;
  const removeId = choice === '1' ? b.id : a.id;
  const keepName = choice === '1' ? a.name : b.name;
  const removeName = choice === '1' ? b.name : a.name;
  confirmTypeDialog({
    title: 'Merge players',
    message: `Keep <strong>${keepName}</strong> and remove <strong>${removeName}</strong>. Linked logins move to the kept player. This cannot be undone.`,
    confirmWord: 'MERGE',
    onConfirm: async () => {
      try {
        const res = await api('/players/merge', {
          method: 'POST',
          body: JSON.stringify({ keepId, removeId })
        });
        toast(res.message || 'Players merged');
        navigate('myteam');
      } catch (e) {
        toast(e.message, 'error');
      }
    }
  });
}

async function deletePlayer(id, name) {
  confirmTypeDialog({
    title: 'Delete player',
    message: `Permanently delete <strong>${name}</strong> from the roster? Linked logins will be unlinked. This cannot be undone.`,
    confirmWord: 'DELETE',
    onConfirm: async () => {
      try {
        await api(`/players/${id}`, { method: 'DELETE' });
        toast('Player deleted');
        if (state._orgRosterTeamId) openOrgTeamPlayers(state._orgRosterTeamId);
        else if (state.currentView === 'roster') renderRoster();
        else navigate('myteam');
      } catch (e) {
        toast(e.message, 'error');
      }
    }
  });
}

async function playerDashLogMeal(playerId) {
  if (!orgHasFeature('nutrition')) {
    toast('Nutrition not on for this club', 'error');
    navigate('nutrition', { id: playerId });
    return;
  }
  navigate('nutrition', { id: playerId });
}

function exportMyRecord(playerId) {
  openStatCardExportPopup(playerId);
}

function closeStatCardExportPopup() {
  const el = document.getElementById('stat-card-export-modal');
  if (window._statCardPdfUrl) {
    try { URL.revokeObjectURL(window._statCardPdfUrl); } catch (_) {}
    window._statCardPdfUrl = '';
  }
  window._statCardPdfName = '';
  if (el) el.remove();
  document.body.classList.remove('stat-card-export-open');
}

function saveStatCardPdfExport() {
  const url = window._statCardPdfUrl;
  if (!url) { toast('Nothing to save yet', 'error'); return; }
  const a = document.createElement('a');
  a.href = url;
  a.download = window._statCardPdfName || 'stat-card.pdf';
  document.body.appendChild(a);
  a.click();
  a.remove();
  toast('Saving PDF');
}

async function openStatCardExportPopup(playerId) {
  if (!playerId) return;
  try {
    toast('Loading card…');
    const token = state.token || localStorage.getItem('ss_token') || '';
    const headers = {};
    if (token) headers.Authorization = 'Bearer ' + token;
    const theme = window._statCardTheme || ((loadPrefs().theme === 'light') ? 'light' : 'dark');
    window._statCardTheme = theme;
    window._statCardPlayerId = playerId;
    const res = await fetch(API + '/players/' + encodeURIComponent(playerId) + '/export.pdf?theme=' + encodeURIComponent(theme) + '&token=' + encodeURIComponent(token), { headers });
    if (!res.ok) {
      let msg = 'Could not load PDF';
      try {
        const j = await res.json();
        if (j && j.error) msg = j.error;
      } catch (_) {}
      throw new Error(msg);
    }
    const blob = await res.blob();
    closeStatCardExportPopup();
    const objectUrl = URL.createObjectURL(blob);
    window._statCardPdfUrl = objectUrl;
    const player = window._viewPlayer;
    const label = (player && player.id === playerId && player.name) ? player.name : 'Player';
    window._statCardPdfName = String(label).replace(/\s+/g, '-') + '-card.pdf';
    const modal = document.createElement('div');
    modal.id = 'stat-card-export-modal';
    modal.className = 'stat-card-export-modal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-label', 'Stat card');
    modal.innerHTML = `
      <div class="stat-card-export-bar">
        <div class="min-w-0">
          <p class="stat-card-export-kicker">Stat card</p>
          <h2 class="stat-card-export-title">${escMd(label)}</h2>
        </div>
        <div class="stat-card-export-actions">
          <button type="button" class="btn btn-secondary" onclick="setStatCardPdfTheme('dark')">Dark</button>
          <button type="button" class="btn btn-secondary" onclick="setStatCardPdfTheme('light')">Light</button>
          <button type="button" class="btn btn-primary" onclick="saveStatCardPdfExport()">Save / Export</button>
          <button type="button" class="btn btn-secondary" onclick="closeStatCardExportPopup()">Close</button>
        </div>
      </div>
      <div class="stat-card-export-socials">${socialShareButtonsHtml(playerSocialsMap(player))}</div>
      <iframe class="stat-card-export-frame" title="Stat card PDF preview" src="${objectUrl}"></iframe>
    `;
    document.body.classList.add('stat-card-export-open');
    document.body.appendChild(modal);
  } catch (e) {
    toast(e.message || 'Could not open stat card', 'error');
  }
}

function exportRosterCsv(teamId) {
  const token = state.token || localStorage.getItem('ss_token') || '';
  window.open('/api/teams/' + teamId + '/roster.csv?token=' + encodeURIComponent(token), '_blank');
}

async function openMovePlayer(playerId) {
  try {
    const teams = await loadTeams();
    const orgTeams = (teams || []).filter((t) => true);
    const opts = orgTeams.map((t) => `<option value="${t.id}">${t.name}${t.ageGroup ? ' · ' + t.ageGroup : ''}</option>`).join('');
    const existing = document.getElementById('move-player-modal');
    if (existing) existing.remove();
    const modal = document.createElement('div');
    modal.id = 'move-player-modal';
    modal.className = 'fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4';
    modal.innerHTML = `
      <div class="card w-full max-w-md p-6">
        <h2 class="font-bold mb-2">Move to team</h2>
        <p class="text-sm mb-3" style="color:var(--muted)">Same club only. History stays labeled. They leave the old formation.</p>
        <label class="label">Team</label>
        <select id="move-team" class="input mb-4">${opts}</select>
        <div class="flex gap-2">
          <button type="button" class="btn btn-primary flex-1" onclick="confirmMovePlayer('${playerId}')">Move</button>
          <button type="button" class="btn btn-secondary" onclick="document.getElementById('move-player-modal').remove()">Cancel</button>
        </div>
      </div>`;
    document.body.appendChild(modal);
  } catch (e) { toast(e.message, 'error'); }
}

async function confirmMovePlayer(playerId) {
  const teamId = document.getElementById('move-team')?.value;
  if (!teamId) return;
  try {
    await api('/players/' + playerId + '/move', { method: 'POST', body: JSON.stringify({ teamId }) });
    document.getElementById('move-player-modal')?.remove();
    toast('Moved — same person, new membership');
    renderRoster();
  } catch (e) { toast(e.message, 'error'); }
}

async function releasePlayer(playerId) {
  if (!confirm('Release this player from the club? They keep their login and can export. You get a 14-day code for the next club. Notes do not copy unless you include them.')) return;
  const includeCoachNotes = confirm('Include coach notes with the transfer?');
  try {
    const res = await api('/players/' + playerId + '/release', { method: 'POST', body: JSON.stringify({ includeCoachNotes }) });
    toast('Release code: ' + res.code + ' (14 days)');
    alert('One-time code (14 days): ' + res.code);
    renderRoster();
  } catch (e) { toast(e.message, 'error'); }
}

function openAcceptTransfer(teamId) {
  const existing = document.getElementById('accept-transfer-modal');
  if (existing) existing.remove();
  const modal = document.createElement('div');
  modal.id = 'accept-transfer-modal';
  modal.className = 'fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4';
  modal.innerHTML = `
    <div class="card w-full max-w-md p-6">
      <h2 class="font-bold mb-2">Accept transfer</h2>
      <label class="label">14-day code</label>
      <input id="xfer-code" class="input mb-3" autocomplete="off" />
      <label class="label">Login email (optional, merge if it exists)</label>
      <input id="xfer-email" class="input mb-4" type="email" />
      <input type="hidden" id="xfer-team" value="${teamId}" />
      <div class="flex gap-2">
        <button type="button" class="btn btn-primary flex-1" onclick="confirmAcceptTransfer()">Accept</button>
        <button type="button" class="btn btn-secondary" onclick="document.getElementById('accept-transfer-modal').remove()">Cancel</button>
      </div>
    </div>`;
  document.body.appendChild(modal);
}

async function confirmAcceptTransfer() {
  const code = document.getElementById('xfer-code')?.value?.trim();
  const teamId = document.getElementById('xfer-team')?.value;
  const email = document.getElementById('xfer-email')?.value?.trim();
  try {
    await api('/transfers/accept', { method: 'POST', body: JSON.stringify({ code, teamId, email }) });
    document.getElementById('accept-transfer-modal')?.remove();
    toast('Transfer accepted');
    renderRoster();
  } catch (e) { toast(e.message, 'error'); }
}

async function generateRaterInvite() {
  try {
    const { link } = await api('/invite-rater', { method: 'POST', body: JSON.stringify({ label: 'Guest Rater' }) });
    const full = location.origin + link;
    document.getElementById('rater-invite-modal')?.remove();
    const modal = document.createElement('div');
    modal.id = 'rater-invite-modal';
    modal.className = 'fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4';
    modal.innerHTML = `<div class="card w-full max-w-md p-5">
      <h2 class="font-bold mb-1">Invite Rater</h2>
      <p class="text-sm mb-3" style="color:var(--muted)">Share this link with another coach or rater. It is valid for 14 days.</p>
      <div class="flex gap-2 items-center">
        <input class="input flex-1 text-xs" readonly value="${htmlEsc(full)}" id="invite-link-input" />
        <button class="btn btn-primary text-sm" type="button" id="invite-link-copy">Copy</button>
      </div>
      <div class="flex justify-end mt-4">
        <button type="button" class="btn btn-secondary" id="invite-link-close">Close</button>
      </div>
    </div>`;
    document.body.appendChild(typeof attachModalBackdropClose === 'function' ? attachModalBackdropClose(modal) : modal);
    modal.querySelector('#invite-link-close').onclick = () => modal.remove();
    modal.querySelector('#invite-link-copy').onclick = () => {
      const val = document.getElementById('invite-link-input')?.value || full;
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(val).then(() => toast('Copied!')).catch(() => toast('Copy the link from the field'));
      else toast('Copy the link from the field');
    };
    const box = document.getElementById('invite-box');
    if (box) box.classList.add('hidden');
    toast('Invite link created');
  } catch (e) {
    toast(e.message, 'error');
  }
}

async function openInvitePlayerLogin(playerId, teamId) {
  let player = (state._rosterPlayers || []).find(p => p.id === playerId) || null;
  if (!player) {
    try {
      const res = await api('/players/' + playerId);
      player = res.player;
    } catch (_) {}
  }
  if (!player) { toast('Player not found', 'error'); return; }
  const tid = teamId || player.teamId;
  if (!tid) { toast('No team on this player', 'error'); return; }
  document.getElementById('invite-player-modal')?.remove();
  const modal = document.createElement('div');
  modal.id = 'invite-player-modal';
  modal.className = 'fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4';
  const safeName = String(player.name || '').replace(/</g, '');
  const emailVal = String(player.loginEmail || player.email || (player.bio && player.bio.email) || '').replace(/"/g, '&quot;');
  modal.innerHTML = `
    <div class="card w-full max-w-md p-6 shadow-2xl">
      <h2 class="text-lg font-bold mb-1" style="color:var(--fg)">Invite ${safeName} to login</h2>
      <p class="text-sm mb-4" style="color:#e2e8f0">${player.hasLogin
        ? (player.loginReady
          ? 'This roster player already has a login. Change the email if they did not get the invite, then resend.'
          : 'An invite was already sent. You can type a different email and resend if they did not get it.')
        : 'Creates a login linked to this roster player. They pick their own password from the email.'}</p>
      <label class="label">Email</label>
      <input id="inv-pl-email" class="input mb-4" type="email" required value="${emailVal}" placeholder="player@email.com" autocomplete="email" />
      <div class="flex gap-2">
        <button type="button" class="btn btn-primary flex-1" id="inv-pl-save">${player.hasLogin ? 'Resend invite' : 'Send invite'}</button>
        <button type="button" class="btn btn-secondary" onclick="document.getElementById('invite-player-modal')?.remove()">Cancel</button>
      </div>
    </div>`;
  document.body.appendChild(attachModalBackdropClose(modal));
  document.getElementById('inv-pl-save').onclick = async () => {
    const email = document.getElementById('inv-pl-email')?.value?.trim() || '';
    if (!email || email.indexOf('@') < 0) { toast('Email is required', 'error'); return; }
    try {
      const res = await api('/accounts', {
        method: 'POST',
        body: JSON.stringify({
          accountType: 'player',
          playerId: player.id,
          teamId: tid,
          email,
          username: email,
          name: player.name
        })
      });
      toast(res.message || ('Invite sent to ' + email));
      modal.remove();
      if (state.currentView === 'roster') renderRoster();
      else if (state.currentView === 'myteam') navigate('myteam');
      else if (state.currentView === 'admin') {
        if (typeof adminOnTeamChange === 'function') adminOnTeamChange();
      }
    } catch (e) { toast(e.message, 'error'); }
  };
}

async function openCreateAccountModal(preferredTeamId = null) {
  const isSysAdmin = state.user?.role === 'admin';
  const isOrgAdmin = state.user?.role === 'org_admin';
  let teams = [];
  try { teams = await loadTeams(); } catch {}
  let orgs = [];
  if (isSysAdmin) {
    try {
      const r = await api('/orgs');
      orgs = r.orgs || [];
    } catch (_) {}
  }
  let defaultTeamId = preferredTeamId
    || (state.user?.role === 'coach' ? getCoachActiveTeamId() : null)
    || state.user?.teamId
    || (teams[0] && teams[0].id)
    || null;
  if (!defaultTeamId && !teams.length && !isSysAdmin) {
    toast('No teams available — create a team first', 'error');
    return;
  }
  if (!defaultTeamId && teams[0]) defaultTeamId = teams[0].id;

  const loadPlayersForTeam = async (tid) => {
    if (!tid) return [];
    try { return await loadPlayers(tid); } catch { return []; }
  };
  let players = await loadPlayersForTeam(defaultTeamId);

  const existing = document.getElementById('acct-modal');
  if (existing) existing.remove();
  const modal = document.createElement('div');
  modal.id = 'acct-modal';
  modal.className = 'fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4';
  const teamOptions = teams.map(t =>
    `<option value="${t.id}" ${t.id === defaultTeamId ? 'selected' : ''}>${t.name}${t.ageGroup ? ' · ' + t.ageGroup : ''}</option>`
  ).join('');
  const orgOptions = orgs.map(o => `<option value="${o.id}">${String(o.name || '').replace(/</g, '')}</option>`).join('');
  modal.innerHTML = `
    <div class="card w-full max-w-md p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
      <h2 class="text-lg font-bold mb-1" style="color:var(--fg)">${isSysAdmin ? 'Add a login' : 'Login access'}</h2>
      <p class="text-sm mb-4" style="color:#e2e8f0 !important">${isSysAdmin ? 'Invite a club admin, or a parent, player, coach, or team manager on a team. For Player, pick the roster name so this login is that card — no merge later. If the email already has a login in this club, the extra role is added on the same password.' : 'Creates a login, or adds a role on an existing email in this club. They keep one password and switch in the profile menu. For Player, pick the name already on the roster so they log in as that player.'}</p>
      <div class="space-y-3">
        <div>
          <label class="label">Account type</label>
          <select id="acct-type" class="input">
            ${isSysAdmin || isOrgAdmin ? '<option value="org_admin">Club / Facility</option>' : ''}
            <option value="player">Player</option>
            <option value="parent">Parent</option>
            <option value="coach">Coach</option>
            <option value="team_manager">Team manager</option>
          </select>
        </div>
        <div id="acct-org-wrap" class="${isSysAdmin ? '' : 'hidden'}">
          <label class="label">Organization</label>
          <select id="acct-org" class="input">${orgOptions || '<option value="">No organizations yet</option>'}</select>
        </div>
        <div id="acct-team-wrap">
          <label class="label">Team</label>
          <select id="acct-team" class="input">
            ${teamOptions || (defaultTeamId ? `<option value="${defaultTeamId}">Current team</option>` : '<option value="">No teams yet</option>')}
          </select>
        </div>
        <div id="acct-player-wrap">
          <label class="label" id="acct-player-label">Roster player (required)</label>
          <select id="acct-player" class="input">
            <option value="">Select roster player…</option>
            ${players.map(p => `<option value="${p.id}">#${p.number || '—'} ${p.name}${p.hasLogin ? ' · has login' : ''}</option>`).join('')}
          </select>
          <p class="text-xs mt-1" id="acct-player-hint" style="color:#e2e8f0 !important">Pick the name already on the roster. This login becomes that player — no second card, no merge.</p>
        </div>
        <div>
          <label class="label">Display name</label>
          <input id="acct-name" class="input" placeholder="Player name" />
        </div>
        <div>
          <label class="label">Email</label>
          <input id="acct-user" class="input" type="email" required placeholder="name@email.com" />
        </div>
      </div>
      <div class="flex gap-2 mt-4">
        <button type="button" class="btn btn-primary flex-1" id="acct-save">Send invite</button>
        <button type="button" class="btn btn-secondary" onclick="document.getElementById('acct-modal').remove()">Cancel</button>
      </div>
    </div>`;
  document.body.appendChild(attachModalBackdropClose(modal));

  const fillPlayerSelect = (list) => {
    const sel = document.getElementById('acct-player');
    if (!sel) return;
    const t = document.getElementById('acct-type')?.value;
    const blank = t === 'player' ? 'Select roster player…' : 'Team access only (no specific player)';
    sel.innerHTML = `<option value="">${blank}</option>` +
      (list || []).map(p => `<option value="${p.id}">#${p.number || '—'} ${p.name}${p.hasLogin ? ' · has login' : ''}</option>`).join('');
  };

  const syncAcctTypeFields = () => {
    const t = document.getElementById('acct-type').value;
    const club = t === 'org_admin';
    const orgWrap = document.getElementById('acct-org-wrap');
    const teamWrap = document.getElementById('acct-team-wrap');
    const wrap = document.getElementById('acct-player-wrap');
    const lab = document.getElementById('acct-player-label');
    const hint = document.getElementById('acct-player-hint');
    if (orgWrap) orgWrap.style.display = club ? '' : 'none';
    if (teamWrap) teamWrap.style.display = club ? 'none' : '';
    if (wrap) wrap.style.display = (club || t === 'coach' || t === 'team_manager') ? 'none' : '';
    if (lab) lab.textContent = t === 'player' ? 'Roster player (required)' : 'Link to player';
    if (hint) {
      hint.textContent = t === 'player'
        ? 'Pick the name already on the roster. This login becomes that player — no second card, no merge.'
        : 'Parents pick their child here.';
    }
    const nameEl = document.getElementById('acct-name');
    if (nameEl && !nameEl.value) {
      nameEl.placeholder = t === 'org_admin' ? 'Club / Facility name' : (t === 'coach' ? 'Coach name' : (t === 'player' ? 'Player name' : (t === 'team_manager' ? 'Team manager name' : 'Parent of Madelyn')));
    }
    const sel = document.getElementById('acct-player');
    if (sel && !sel.value) {
      const first = sel.querySelector('option');
      if (first) first.textContent = t === 'player' ? 'Select roster player…' : 'Team access only (no specific player)';
    }
  };
  document.getElementById('acct-type').onchange = syncAcctTypeFields;
  syncAcctTypeFields();

  const teamSel = document.getElementById('acct-team');
  if (teamSel) teamSel.onchange = async () => {
    fillPlayerSelect(await loadPlayersForTeam(document.getElementById('acct-team').value));
  };
  const playerSel = document.getElementById('acct-player');
  if (playerSel) playerSel.onchange = () => {
    const t = document.getElementById('acct-type')?.value;
    const nameEl = document.getElementById('acct-name');
    if (t !== 'player' || !nameEl || nameEl.value.trim()) return;
    const opt = playerSel.options[playerSel.selectedIndex];
    if (!opt || !opt.value) return;
    nameEl.value = String(opt.textContent || '').replace(/^\s*#\S+\s*/, '').replace(/\s·\s*has login\s*$/i, '').trim();
  };

  document.getElementById('acct-save').onclick = async () => {
    const accountType = document.getElementById('acct-type').value;
    const email = document.getElementById('acct-user').value.trim();
    if (!email || email.indexOf('@') < 0) { toast('Email is required', 'error'); return; }
    try {
      let payload;
      if (accountType === 'org_admin') {
        const orgId = document.getElementById('acct-org')?.value || state.user?.orgId || '';
        if (!orgId) { toast('Pick an organization', 'error'); return; }
        payload = {
          accountType,
          orgId,
          name: document.getElementById('acct-name').value.trim(),
          username: email,
          email
        };
      } else {
        const teamId = document.getElementById('acct-team')?.value;
        const hideLink = accountType === 'coach' || accountType === 'team_manager';
        const playerId = hideLink ? null : (document.getElementById('acct-player')?.value || null);
        if (!teamId) { toast('Select a team', 'error'); return; }
        if (accountType === 'player' && !playerId) {
          toast('Pick the roster player this login belongs to', 'error');
          return;
        }
        payload = {
          accountType,
          playerId,
          name: document.getElementById('acct-name').value.trim(),
          username: email,
          email,
          teamId
        };
      }
      const res = await api('/accounts', {
        method: 'POST',
        body: JSON.stringify(payload)
      });
      const uid = res.user && res.user.id;
      const box = modal.querySelector('.card');
      if (box) {
        box.innerHTML = `
          <h2 class="text-lg font-bold mb-2" style="color:var(--fg)">${/existing login/i.test(res.message || '') ? 'Login updated' : ('Invite sent to ' + email)}</h2>
          <p class="text-sm mb-4">${res.message || ('Invite sent to ' + email + '. They will choose their own password.')}</p>
          ${uid ? `<button type="button" class="btn btn-primary w-full mb-2" onclick="resendInvite('${uid}', '${email.replace(/'/g, '')}')">Resend invite</button>` : ''}
          <button type="button" class="btn btn-secondary w-full" onclick="document.getElementById('acct-modal').remove()">Done</button>
        `;
      }
      toast(res.message || ('Invite sent to ' + email + '. They will choose their own password.'));
      if (state.currentView === 'admin') reloadAdmin();
      else if (state.currentView === 'myteam') navigate('myteam');
    } catch (e) { toast(e.message, 'error'); }
  };
}

// ---------- Coach rating moderation ----------
function formatRatingScores(scores) {
  if (!scores || typeof scores !== 'object') return '';
  const keys = (typeof ATTRS !== 'undefined' ? ATTRS : Object.keys(scores));
  return keys.map((k) => {
    if (scores[k] == null || scores[k] === '') return '';
    const lab = (typeof ATTR_LABELS !== 'undefined' && attrLabel(k)) ? attrLabel(k) : k;
    return `${lab} ${scores[k]}`;
  }).filter(Boolean).join(' · ');
}

async function renderRatingReview() {
  if (!state.user || !roleCanCoachTools(state.user.role)) {
    navigate('home');
    return;
  }
  const content = document.getElementById('content');
  content.innerHTML = `<div class="text-center py-12"><div class="inline-block w-8 h-8 border-4 border-pitch-500 border-t-transparent rounded-full animate-spin"></div></div>`;
  try {
    const isSysAdmin = state.user.role === 'admin';
    const isClubStaff = isSysAdmin || state.user.role === 'org_admin';
    const orgId = isSysAdmin ? (typeof adminOrgFilterId === 'function' ? adminOrgFilterId() : '') : '';
    const teamId = isClubStaff
      ? (state._clubTeamId || null)
      : ((typeof resolveUserTeamId === 'function' ? resolveUserTeamId() : null) || state.user.teamId);
    const qs = [];
    if (orgId) qs.push('orgId=' + encodeURIComponent(orgId));
    if (teamId) qs.push('teamId=' + encodeURIComponent(teamId));
    const data = await api('/team-ratings' + (qs.length ? '?' + qs.join('&') : ''));
    const ratings = data.ratings || [];
    const flagged = ratings.filter(r => r.flagged);
    const abusive = ratings.filter(r => r.abusive);
    const peerOnly = ratings.filter(r => r.raterRole === 'peer' || r.raterRole === 'player');
    const coachOnly = ratings.filter(r => r.raterRole === 'coach' || r.raterRole === 'admin' || r.raterRole === 'org_admin');
    const parentOnly = ratings.filter(r => r.raterRole === 'parent');
    const cooldownDays = data.peerRatingCooldownDays ?? 14;
    const [teams, playersRaw] = await Promise.all([
      loadTeams().catch(() => []),
      loadPlayers(teamId).catch(() => [])
    ]);
    let players = playersRaw || [];
    if (isSysAdmin && orgId && !teamId) {
      const orgTeamIds = new Set((teams || []).filter(t => t.orgId === orgId).map(t => t.id));
      players = players.filter(p => orgTeamIds.has(p.teamId) || (p.teamIds || []).some(id => orgTeamIds.has(id)));
    }
    const showTeamCols = isClubStaff && !teamId;
    const showCoverage = players.length > 1 && players.length <= 36;
    const scopeLabel = teamId
      ? ((teams || []).find(t => t.id === teamId)?.name || 'This team')
      : (orgId ? (state._orgName || 'This club') : (isSysAdmin ? 'All clubs' : 'All teams'));
    const colCount = 9 + (showTeamCols ? 2 : 0);
    content.innerHTML = `
      <div class="roster-head mb-6">
        <div class="roster-head-copy">
          <h1 class="text-2xl font-bold" style="color:var(--fg)">Ratings</h1>
          <p class="text-sm mt-1" style="color:var(--muted)">${isSysAdmin ? 'Every player and coach rating' : (data.note || '')} · ${htmlEsc(scopeLabel)}</p>
          <p class="text-sm mt-1" style="color:var(--muted)">${ratings.length} ratings · ${coachOnly.length} coach · ${peerOnly.length} player · ${parentOnly.length} parent · <span class="font-semibold" style="color:#f87171">${flagged.length} flagged</span> · <span class="font-semibold" style="color:#f87171">${abusive.length} possible abusive</span></p>
        </div>
        ${rateViewToggleHtml()}
      </div>

      <div class="card p-4 mb-4">
        <h2 class="font-bold text-sm mb-2" style="color:var(--fg)">Peer rating cooldown</h2>
        <p class="text-xs mb-2" style="color:var(--muted)">How long a rating stays green before the teammate needs to be re-rated (1–365 days). Default is 90 (about 3 months).</p>
        <div class="flex flex-wrap items-end gap-2">
          <div>
            <label class="label">Days</label>
            <input type="number" id="cooldown-days" class="input w-24" min="1" max="365" value="${cooldownDays}" />
          </div>
          <button type="button" class="btn btn-primary" onclick="saveCooldownDays()">Save cooldown</button>
        </div>
      </div>

      <div class="mb-6">
        <h2 class="font-display text-lg font-bold mb-1">Rate your players</h2>
        <p class="text-sm text-slate-500 mb-2">Same 1–10 sliders teammates use. Coach ratings count 3×.</p>
        ${ratePlayersPanelHtml(players, teams || [])}
      </div>

      ${showCoverage ? ratingCoverageHtml(players, ratings, cooldownDays) : (isClubStaff && !teamId ? `<p class="text-xs mb-4" style="color:var(--muted)">Pick a team in the header to see the who-rated-whom matrix. The log below lists every rating${isSysAdmin ? ' across clubs' : ''}.</p>` : '')}

      <div class="card overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full text-sm rate-log">
            <thead class="text-left">
              <tr>
                <th class="px-3 py-2">#</th>
                <th class="px-3 py-2">Rated player</th>
                ${showTeamCols ? '<th class="px-3 py-2">Club</th><th class="px-3 py-2">Team</th>' : ''}
                <th class="px-3 py-2">Rater</th>
                <th class="px-3 py-2">Role</th>
                <th class="px-3 py-2 text-center">Avg</th>
                <th class="px-3 py-2 text-center">Weight</th>
                <th class="px-3 py-2">Flag</th>
                <th class="px-3 py-2">Date</th>
                <th class="px-3 py-2 text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              ${ratings.map(r => {
                const pl = (players || []).find(p => p.id === r.playerId);
                const num = r.playerNumber != null && r.playerNumber !== '' ? r.playerNumber : (pl && pl.number);
                const scoreLine = formatRatingScores(r.scores);
                return `
                <tr class="${r.abusive ? 'abusive' : r.flagged ? 'flagged' : ''}">
                  <td class="px-3 py-2 font-mono">${num != null && num !== '' ? num : '—'}</td>
                  <td class="px-3 py-2 font-medium cursor-pointer hover:underline" onclick="navigate('player',{id:'${r.playerId}'})">${htmlEsc(r.playerName)}${scoreLine ? `<div class="text-[10px] font-normal rate-log-muted">${htmlEsc(scoreLine)}</div>` : ''}${r.comment ? `<div class="text-[10px] font-normal rate-log-muted">${htmlEsc(r.comment)}</div>` : ''}</td>
                  ${showTeamCols ? `<td class="px-3 py-2 text-xs">${htmlEsc(r.orgName || '—')}</td><td class="px-3 py-2 text-xs">${htmlEsc(r.teamName || '—')}</td>` : ''}
                  <td class="px-3 py-2">${htmlEsc(r.rater)}</td>
                  <td class="px-3 py-2 rate-log-muted">${sentenceCase(r.raterRole)}</td>
                  <td class="px-3 py-2 text-center font-mono font-bold">${r.avg}</td>
                  <td class="px-3 py-2 text-center">${r.weight}×</td>
                  <td class="px-3 py-2 text-xs">
                    ${r.abusive ? `<span class="rate-log-flag">⚠ Abusive</span>` : r.flagged ? `<span class="rate-log-flag">⚑ Flagged</span>` : '—'}
                    ${r.flagReason ? `<div class="rate-log-muted">${htmlEsc(r.flagReason)}${r.flagDelta != null ? ' (Δ' + r.flagDelta + ')' : ''}</div>` : ''}
                  </td>
                  <td class="px-3 py-2 text-xs rate-log-muted">${formatDate(r.date)}</td>
                  <td class="px-3 py-2 text-right">
                    <button type="button" class="rate-log-remove" onclick="deleteRating('${r.ratingId}')">Remove</button>
                  </td>
                </tr>
              `;
              }).join('') || `<tr><td colspan="${colCount}" class="px-4 py-8 text-center rate-log-muted">No ratings yet.</td></tr>`}
            </tbody>
          </table>
        </div>
      </div>
      <p class="text-xs mt-3" style="color:var(--muted)">All player, parent, and coach ratings for this scope. Abusive = extreme low scores from a teammate. Remove bad ratings; overall recalculates automatically.</p>
    `;
    if (showCoverage) paintRatingReviewCharts(players, ratings);
  } catch (e) {
    content.innerHTML = `<div class="card p-8 text-center text-red-500">${e.message}</div>`;
  }
}

async function saveCooldownDays() {
  const days = parseInt(document.getElementById('cooldown-days')?.value, 10);
  if (isNaN(days) || days < 1 || days > 365) {
    toast('Enter a number from 1 to 365', 'error');
    return;
  }
  try {
    await api('/settings', { method: 'PUT', body: JSON.stringify({ peerRatingCooldownDays: days }) });
    toast(`Peer rating cooldown set to ${days} day(s)`);
  } catch (e) { toast(e.message, 'error'); }
}

async function deleteRating(ratingId) {
  if (!confirm('Remove this rating? Overall score will recalculate.')) return;
  try {
    await api('/ratings/' + ratingId, { method: 'DELETE' });
    toast('Rating removed');
    navigate('ratings');
  } catch (e) { toast(e.message, 'error'); }
}

function resolveRaterPlayerId(r, players) {
  if (r.raterPlayerId) return r.raterPlayerId;
  const name = String(r.rater || '').trim().toLowerCase();
  if (!name) return null;
  const hit = (players || []).find((p) => String(p.name || '').trim().toLowerCase() === name);
  return hit ? hit.id : null;
}

function ratingCoverageHtml(players, ratings, cooldownDays) {
  const roster = (players || []).slice().sort((a, b) => String(a.name).localeCompare(String(b.name)));
  const peer = (ratings || []).filter((r) => r.raterRole === 'peer');
  const days = Math.max(1, parseInt(cooldownDays, 10) || 90);
  const coolMs = days * 24 * 60 * 60 * 1000;
  const lastAt = {};
  peer.forEach((r) => {
    const rid = resolveRaterPlayerId(r, roster);
    if (!rid) return;
    const key = rid + '>' + r.playerId;
    const t = Date.parse(r.date || r.createdAt || 0);
    if (!lastAt[key] || t > lastAt[key]) lastAt[key] = t;
  });
  const fresh = (raterId, rateeId) => {
    const t = lastAt[raterId + '>' + rateeId];
    return !!(t && (Date.now() - t) < coolMs);
  };
  const missing = [];
  roster.forEach((rater) => {
    roster.forEach((ratee) => {
      if (rater.id === ratee.id) return;
      if (!fresh(rater.id, ratee.id)) missing.push({ rater, ratee });
    });
  });
  const head = `<tr><th class="px-2 py-1 text-[10px] text-left sticky left-0 rate-matrix-sticky">Rater \\ Rated</th>${roster.map((p) => `<th class="px-1 py-1 text-[10px]" title="${(p.name || '').replace(/"/g, '')}">${(p.name || '?').split(' ')[0]}</th>`).join('')}</tr>`;
  const body = roster.map((rater) => {
    const cells = roster.map((ratee) => {
      if (rater.id === ratee.id) return '<td class="px-1 py-1 text-center text-slate-300">—</td>';
      const ok = fresh(rater.id, ratee.id);
      return `<td class="px-1 py-1 text-center" title="${rater.name} → ${ratee.name}">${ok ? '<span class="rate-dot rate-dot-yes"></span>' : '<span class="rate-dot rate-dot-no"></span>'}</td>`;
    }).join('');
    return `<tr><td class="px-2 py-1 text-xs font-medium sticky left-0 rate-matrix-sticky whitespace-nowrap">${(rater.name || '').split(' ')[0]}</td>${cells}</tr>`;
  }).join('');
  return `
    <div class="grid lg:grid-cols-2 gap-4 mb-6">
      <div class="card p-4"><h2 class="font-bold text-sm mb-2">Ratings received</h2><canvas id="chart-ratings-received" height="180"></canvas></div>
      <div class="card p-4"><h2 class="font-bold text-sm mb-2">Peer ratings given</h2><canvas id="chart-ratings-given" height="180"></canvas></div>
    </div>
    <div class="card p-4 mb-6"><h2 class="font-bold text-sm mb-2">Ratings coming in</h2><canvas id="chart-ratings-time" height="120"></canvas></div>
    <div class="card p-4 mb-6 overflow-x-auto">
      <h2 class="font-bold text-sm mb-1">Who has rated whom</h2>
      <p class="text-xs text-slate-500 mb-3">Green = rated within the last ${days} days. Red = missing or due for a re-rate.</p>
      <table class="text-xs border-collapse min-w-full">${head}<tbody>${body || ''}</tbody></table>
    </div>
    <div class="card p-4 mb-6">
      <h2 class="font-bold text-sm mb-2">Missing peer ratings (${missing.length})</h2>
      ${missing.length
        ? `<ul class="text-sm" style="columns:2;gap:1.5rem">${missing.slice(0, 80).map((m) => `<li class="mb-1">${m.rater.name} has not rated ${m.ratee.name}</li>`).join('')}</ul>${missing.length > 80 ? '<p class="text-xs mt-2 text-slate-500">Showing first 80.</p>' : ''}`
        : '<p class="text-sm text-slate-500">Every teammate has a current rating of every other teammate, or the roster is empty.</p>'}
    </div>`;
}

function paintRatingReviewCharts(players, ratings) {
  if (typeof Chart === 'undefined') return;
  const roster = (players || []).slice().sort((a, b) => String(a.name).localeCompare(String(b.name)));
  const labels = roster.map((p) => (p.name || '').split(' ')[0]);
  const rec = roster.map((p) => (ratings || []).filter((r) => r.playerId === p.id).length);
  const given = roster.map((p) => (ratings || []).filter((r) => r.raterRole === 'peer' && resolveRaterPlayerId(r, roster) === p.id).length);
  const barOpts = {
    responsive: true,
    plugins: { legend: { display: false } },
    scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } }
  };
  const c1 = document.getElementById('chart-ratings-received');
  const c2 = document.getElementById('chart-ratings-given');
  const c3 = document.getElementById('chart-ratings-time');
  if (c1) {
    if (state.charts.rateRec) try { state.charts.rateRec.destroy(); } catch (_) {}
    state.charts.rateRec = new Chart(c1, {
      type: 'bar',
      data: { labels, datasets: [{ data: rec, backgroundColor: 'rgba(34,197,94,0.7)' }] },
      options: barOpts
    });
  }
  if (c2) {
    if (state.charts.rateGiven) try { state.charts.rateGiven.destroy(); } catch (_) {}
    state.charts.rateGiven = new Chart(c2, {
      type: 'bar',
      data: { labels, datasets: [{ data: given, backgroundColor: 'rgba(6,182,212,0.7)' }] },
      options: barOpts
    });
  }
  if (c3) {
    const byDay = {};
    (ratings || []).forEach((r) => {
      const d = String(r.date || '').slice(0, 10);
      if (!d) return;
      byDay[d] = (byDay[d] || 0) + 1;
    });
    const days = Object.keys(byDay).sort();
    if (state.charts.rateTime) try { state.charts.rateTime.destroy(); } catch (_) {}
    state.charts.rateTime = new Chart(c3, {
      type: 'line',
      data: {
        labels: days.length ? days : ['—'],
        datasets: [{
          data: days.length ? days.map((d) => byDay[d]) : [0],
          borderColor: '#16a34a',
          backgroundColor: 'rgba(22,163,74,0.15)',
          fill: true,
          tension: 0.25
        }]
      },
      options: {
        responsive: true,
        plugins: { legend: { display: false } },
        scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } }
      }
    });
  }
}

function renderGuide() {
  document.body.classList.remove('auth-screen');
  const content = document.getElementById('content');
  const role = state.user && state.user.role;
  const show = {
    sys: role === 'admin',
    org: role === 'admin' || role === 'org_admin',
    coach: role === 'admin' || role === 'org_admin' || role === 'coach' || role === 'team_manager',
    player: true
  };
  const jump = (id, label) =>
    `<a class="btn btn-secondary" href="#${id}" onclick="event.preventDefault();document.getElementById('${id}').scrollIntoView({behavior:'smooth'})">${label}</a>`;
  const sec = (id, title, html) => `
    <section id="${id}" class="card p-5 mb-4" style="border-radius:8px">
      <h2 class="font-display text-xl font-bold mb-3">${title}</h2>
      ${html}
    </section>`;
  let audience = 'This is the player guide.';
  if (role === 'admin') audience = 'You see every role’s guide.';
  else if (role === 'org_admin') audience = 'Organization admin, coach, and player.';
  else if (role === 'coach' || role === 'team_manager') audience = 'Coach and player.';
  else if (role === 'parent') audience = 'Player guide (parents see the same player surfaces as their child).';
  else if (role === 'player') audience = 'Player guide.';
  else audience = 'Player guide. Sign in to see the sections for your role.';

  content.innerHTML = `
    <div class="mb-4">
      <h1 class="font-display text-3xl font-bold">Foundation XI guide</h1>
      <p class="mt-2 text-sm max-w-3xl" style="color:var(--muted)">${audience}</p>
      <nav class="flex flex-wrap gap-2 mt-4 text-sm">
        ${show.sys ? jump('guide-sys', 'System admin') : ''}
        ${show.org ? jump('guide-org', 'Organization admin') : ''}
        ${show.coach ? jump('guide-coach', 'Coach') : ''}
        ${jump('guide-stats', 'Match statting')}
        ${jump('guide-attrs', 'Player attributes')}
        ${jump('guide-player', 'Player')}
      </nav>
    </div>
    ${show.sys ? sec('guide-sys', 'System admin', `
      <ul class="text-sm space-y-2 list-disc pl-5">
        <li><strong>Organization</strong> dropdown at the top: All organizations (default), then every club by name. The choice is remembered for this admin session and filters users, teams, logins, contact inbox, and billing.</li>
        <li>Per org: Founding, Messages, Nutrition, Invoicing, and Events checkboxes save immediately, recompute the monthly total, and sync Stripe subscription items (next invoice, no same-day proration). Founding seats used: N / 10 — you cannot check Founding if 10 are taken unless that org already has it. Caps: 25 teams or 400 players (same on Founding). Override caps, scale blocks ($150 each), and Enterprise (custom monthly / no self-checkout) are on the org billing card. Also: trial end date, Suspend, Lift, free mode (skips charging).</li>
        <li><strong>Ratings</strong> — full log of every player, parent, and coach rating across clubs (filter with Organization / Team at the top).</li>
        <li><strong>Users</strong> — rename or delete organizations. Pick an existing organization and add a club admin (invite a new email, or attach club admin to a login that already exists). Extra roles also live under Account.</li>
        <li>Contact inbox lists issues and feature requests from footer Contact Us.</li>
      </ul>
    `) : ''}
    ${show.org ? sec('guide-org', 'Organization admin', `
      <ul class="text-sm space-y-2 list-disc pl-5">
        <li>Add players on the roster first. Invite a login from that row — it does not create a second player.</li>
        <li><strong>Users</strong> — edit accounts. Reset access with send-reset-email, not by typing a new password. Link parent ↔ player. Merge two accounts: empty fields fill from each other.</li>
        <li>Waiting on a login is <strong>pending coach approval</strong> if someone self-registered. Invited users set a password from email.</li>
        <li><strong>Dashboard</strong> — top pages pie chart is this org only. Logins are this org only.</li>
        <li><strong>Invoicing</strong> — Connect Stripe so parent cards pay the club. Set from name and reply-to on Invoicing. Send club-fee and tournament invoices by email; families pay on the website.</li>
        <li><strong>Messages</strong> — email everyone in the club, one team, or one player. Include families, coaches, and/or team managers. Replies show on the Messages board when inbound mail is on. Team chat stays in the iOS and Android apps.</li>
        <li><strong>Events</strong> — host tournaments/leagues. Visiting teams pay the host org ($0 Foundation XI cut). $100/mo add-on for the host only.</li>
        <li><strong>Billing</strong> — the club pays Core Club ($395/mo, 8 teams included) or Founding ($95/mo for life while in good standing, first 10 clubs, still 8 teams). Extra team $35/mo (9–16) then $25/mo (17+). Add-ons: Messages $30, Nutrition $30, Invoicing $100, or those three $140, plus Events $100. ACH is primary; add a card as backup. Extra teams snapshot before invoice. Parent tournament invoices (Invoicing add-on) and event entry fees are separate Connect charges — not this subscription. The club pays; coaches do not.</li>
      </ul>
    `) : ''}
    ${show.coach ? sec('guide-coach', 'Coach', `
      <ul class="text-sm space-y-2 list-disc pl-5">
        <li><strong>Roster</strong> — add and edit players. On player edit, link a parent to that player. <strong>Invite player to login</strong> on a roster row sends the email for that same player — it does not create a second roster entry. The club cannot add a player (or a team) past the Club plan cap (25 teams or 400 players unless a scale block or override is set).</li>
        <li><strong>Schedule</strong> — calendar and imports: .ics or Excel/CSV, ECNL, or a manual game. Scores belong on Match.</li>
        <li><strong>Match</strong> — Formation, Stats, and Live call for the same game. Compact player cards take shots, goals, assists, cards, and awards. How to credit each stat is in <a href="#guide-stats" class="underline">Match statting</a>. How those logs move Pace, Shooting, and the other bars is in <a href="#guide-attrs" class="underline">Player attributes</a>.</li>
        <li><strong>Appearances</strong> — credited only after the game date/time has passed. Starters and listed subs count. Clean sheet if the team was not scored on.</li>
        <li><strong>Rate / Rating review</strong> — peer ratings and coach review.</li>
        <li><strong>Nutrition</strong> — roster health bars on the dashboard when the club has the Nutrition add-on. Best score at the top, unlogged last. Tap a row for that player’s page (read-only). Ranking uses today’s Nutrition Score only.</li>
        <li><strong>Messages</strong> — when the add-on is on, email your team or one player. Club-wide send and the signature stay with the club admin.</li>
        <li><strong>Create logins</strong> — Login Access can invite a player, parent, coach, or manager. For Player, pick the roster name so the login is that card (no merge). Email is required. There is no password field; Foundation XI sends an invite through Listmonk. Use Resend invite if they missed it.</li>
      </ul>
      <p class="text-sm mt-3" style="color:var(--muted)">Do not expect to set someone else’s password, or to browse another organization’s teams.</p>
    `) : ''}
    ${sec('guide-stats', 'Match statting', `
      <p class="text-sm mb-3">Use +/− on Match, or Voice with the player’s number or name. One action gets one set of credits. Cards, not season totals.</p>
      <ul class="text-sm space-y-2 list-disc pl-5">
        <li><strong>Shots</strong> — any attempt at goal: on target, miss, wide, over the bar, or a goal. A goal also counts as a shot.</li>
        <li><strong>On goal</strong> — the shot would have gone in without the keeper or a defender: saved, on the frame if you treat it as on target, or a goal. A miss, wide, or over the bar is a shot only, not on goal.</li>
        <li><strong>Goals</strong> — the ball is in the net for your team, credited to the finisher. That player also gets shot + on goal. Own goals for the other team are not this player’s goal.</li>
        <li><strong>Assists</strong> — the last pass that led directly to that goal. The passer also gets a completed pass. Do not give an assist for a rebound with no pass, or a pass that was not the last touch before the goal.</li>
        <li><strong>Pass</strong> — a pass that reached a teammate. Also added automatically on an assist.</li>
        <li><strong>Inc. pass</strong> — a pass that did not find a teammate (intercepted, overhit, cut out).</li>
        <li><strong>Dispossessed</strong> — they had the ball and lost it: tackled, stripped, giveaway. Not a bad pass you already logged as incomplete.</li>
        <li><strong>Yellow / Red</strong> — the referee booked them. Manual on Match (Voice does not auto-log cards).</li>
        <li><strong>Saves</strong> (keepers) — they stopped a shot that was on goal.</li>
        <li><strong>GA</strong> (keepers) — a goal the other team scored while this keeper was in net.</li>
        <li><strong>CS</strong> (keepers) — they finished the game without conceding (you tap it; it is not inferred from GA = 0).</li>
        <li><strong>Clearance</strong> (outfield) — they kicked or headed the ball away under pressure in your defensive third. Not a normal pass up the field.</li>
        <li><strong>Appearances</strong> — they started or came on as a sub (formation), or they have any logged stats that game. That is season apps, not a Match +/− tile.</li>
      </ul>
      <p class="text-sm mt-3" style="color:var(--muted)">Do not double-count. Example: “10 scores from 7” = 10 gets shot, on goal, and goal; 7 gets assist and completed pass. A miss is not on goal. A save is the keeper’s save, not a goal.</p>
    `)}
    ${sec('guide-attrs', 'Player attributes', `
      <p class="text-sm mb-3">The eight bars are club scores (about 0–99). New players start at 70 until a test, match log, or coach award moves them. Completing a Development session does not raise a bar — only a coach award of +1 / +2 / +3 does. Ratings (1–10) change Overall; they only mix into Pace and Stamina after a track test is saved.</p>
      <ul class="text-sm space-y-2 list-disc pl-5">
        <li><strong>Pace</strong> — from timed tests only: 40-yard, 100-yard, and mile / 3-mile vs a competitive club age/gender target. Faster still raises the score, but 99 is rare (strong travel times usually land in the 70s–80s). No test on file leaves Pace at the coach number (often 70). After a test, Pace ratings mix in (tests 55%, ratings 45%) if they exist. Speed &amp; fitness lists teammates by actual times (40, then 100, then mile) and shows a roster place such as “3rd of 14 (40-yard).” The 0–99 is not ranked vs teammates.</li>
        <li><strong>Stamina</strong> — from endurance tests only: 3-mile total, whether mile 3 fades vs mile 1, and optional bleep-test level. Same stretch as Pace so the bar does not pin at 99. No test, no automatic move. Ratings mix in only after a test is saved.</li>
        <li><strong>Shooting</strong> — coach score first. Match logs pull it only after at least 3 shots (goals count as shots). Then shots volume, shots on goal, and goals (smallest share) mix in. Light pull at first (about 25% match / 75% coach), up to half-and-half once there are plenty of shots. A striker with no shots logged stays on the coach bar.</li>
        <li><strong>Passing</strong> — coach score first. Match logs pull it after at least 5 pass attempts (completed + incomplete), or 2 assists if passes were not logged. Completed-pass rate is the main match piece; volume next; assists last. Same light-then-stronger coach share as Shooting.</li>
        <li><strong>Dribbling</strong> — coach-entered score, plus coach awards after a session or match. No automatic match formula.</li>
        <li><strong>Defending</strong> — coach-entered score, plus awards. Clearances and other Match tiles do not move this bar.</li>
        <li><strong>Physical</strong> — coach-entered score, plus awards. Not inferred from fitness tests (those feed Pace and Stamina).</li>
        <li><strong>Vision</strong> — coach-entered score, plus awards. Not inferred from assists (those feed Passing).</li>
      </ul>
      <p class="text-sm mt-3" style="color:var(--muted)">Overall on the stat card is the average of these eight, shown on a 1–10 scale, mixed with teammate and coach ratings (1–10). Every saved rating counts. Coach ratings weigh more than peer. Two or more ratings start to pull Overall; four or more pull harder (up to about 75% ratings / 25% bars). Saving fitness or match stats does not wipe those ratings off Overall.</p>
    `)}
    ${sec('guide-player', 'Player', `
      <p class="text-sm mb-3">Your home is <strong>Dashboard</strong>. Next game, your overall, and what to work on come first. Team snapshot is a tap in the side column.</p>
      ${role === 'parent' || show.sys || show.org || show.coach ? `<p class="text-sm mb-3" style="color:var(--muted)">Parents are linked to a child and see this same player dashboard — not a separate stats world. Parents do not get Live call mic tools or coach roster edit.</p>` : ''}
      <ul class="text-sm space-y-2 list-disc pl-5">
        <li><strong>Upcoming game</strong> — an alert appears when a match is next, including your position if you are slotted in formation.</li>
        <li><strong>Seasons</strong> — the current season is full width. Previous season sits under it. Stat names are written out: Goals, Assists, Appearances, Shots, Clean sheets. Clean sheets on your player card only if you are a goalkeeper, or if a coach slotted you as GK. Keepers also see saves and clean sheets extras.</li>
        <li><strong>Formation</strong> — same name as the coach page. Pick a game, see first names on the dots. Click a starter or sub for a stat card popup (you stay on the pitch). Notes open by click, or (i) on mobile. Coach drawings stay visible if they saved them.</li>
        <li><strong>Schedule, Ratings, Development</strong> — rate peers; development shows attribute snapshot colors: under 65 red, mid yellow, over 80 green. Drill suggestions follow low attributes. How each bar is built is in <a href="#guide-attrs" class="underline">Player attributes</a>.</li>
        <li><strong>Edit profile</strong> — bio, birthdate (age is calculated), measurements, photo under the picture, 3-mile splits (mile 1 / 2 / 3). 40-yd and 100-yd feed Pace only after those tests are saved. Stamina uses the 3-mile and bleep test the same way. Mile comparison is a club age/gender target. Teammate Pace is vs this roster.</li>
        <li><strong>Nutrition</strong> — if the club has the Nutrition add-on: log meals, scan a barcode, or add a custom item. Tap a day (or a 30-day chart bar) to see that log. Missing a log today ranks as 0. Guide only — not medical advice.</li>
        <li><strong>Roster</strong> — open a teammate’s full stat page. On a phone, scroll the roster horizontally if needed.</li>
        <li><strong>Invite</strong> — you get an email and set your own password. Forgot password is on the login screen. Coaches never choose your password.</li>
        <li>Footer: <strong>Guide</strong> · <strong>Contact Us</strong> (report an issue or request a feature). Light mode is the default until you switch in the profile menu.</li>
      </ul>
      <p class="text-sm mt-3" style="color:var(--muted)">Do not expect a public scouting board, chat, or access to another club’s data.</p>
    `)}
  `;
  const hash = (location.hash || '').replace(/^#/, '');
  if (hash) {
    const el = document.getElementById(hash);
    if (el) setTimeout(() => el.scrollIntoView({ behavior: 'smooth' }), 50);
  }
}

// ---------- Admin ----------
async function renderAdmin(params = {}) {
  if (!state.user || (state.user.role !== 'admin' && state.user.role !== 'org_admin')) {
    navigate('home');
    return;
  }
  const content = document.getElementById('content');
  content.innerHTML = `<div class="text-center py-12"><div class="inline-block w-8 h-8 border-4 border-pitch-500 border-t-transparent rounded-full animate-spin"></div></div>`;
  try {
    const oid = adminOrgFilterId();
    const q = oid ? '?orgId=' + encodeURIComponent(oid) : '';
    const [{ teams }, { users }, orgsRes, analyticsRes, foundingRes, invRes, bugsRes, mailStatus] = await Promise.all([
      api('/teams' + q),
      api('/users' + q),
      api('/orgs').catch(() => ({ orgs: [] })),
      api('/analytics' + q).catch(() => null),
      state.user.role === 'admin' ? fetch(API + '/public/founding').then(r => r.json()).catch(() => null) : Promise.resolve(null),
      orgHasFeature('invoicing') ? api('/invoices' + q).catch(() => ({ invoices: [] })) : Promise.resolve({ invoices: [] }),
      state.user.role === 'admin' ? api('/bugs' + q).catch(() => ({ bugs: [] })) : Promise.resolve({ bugs: [] }),
      state.user.role === 'admin' ? api('/admin/mail-status').catch(() => null) : Promise.resolve(null)
    ]);
    const orgs = orgsRes.orgs || [];
    state._adminTeams = teams;
    state._adminUsers = users;
    let coachPool = users.filter(u => userHasRole(u, 'coach'));
    if (state.user.role === 'admin' && oid) {
      try {
        const allUsers = await api('/users');
        const extras = (allUsers.users || []).filter(u => userHasRole(u, 'coach') && !coachPool.some(x => x.id === u.id));
        coachPool = coachPool.concat(extras);
      } catch (_) {}
    }
    state._coachPool = coachPool;
    state._adminOrgs = orgs;
    window._chromeTeams = teams;
    renderChromeTeam();

    const orgOptions = orgs.map(o => `<option value="${o.id}">${o.name} (${o.teamCount || 0} teams)</option>`).join('');

    const selectedOrg = state.user.role === 'admin'
      ? (orgs.find(o => o.id === adminOrgFilterId()) || null)
      : (orgs[0] || null);
    const orgName = selectedOrg
      ? selectedOrg.name
      : (state.user.role === 'admin' ? 'All organizations' : (state._orgName || 'Your club'));
    const coaches = users.filter(u => u.role === 'coach').length;
    const parents = users.filter(u => u.role === 'parent').length;
    const pending = (window._pendingRegs && window._pendingRegs.length) || 0;
    const noCoach = teams.filter(t => !t.coachName && !t.coachUsername);
    const tab = normalizeAdminTab((params && params.tab) || state._adminTab);
    state._adminTab = tab;
    const pageTitle = tab === 'users' ? 'Users' : tab === 'analytics' ? 'Usage analytics' : orgName;
    const pageSub = tab === 'users'
      ? 'Assign coaches, parent and player logins. System admin can add a club admin to an existing organization.'
      : tab === 'analytics'
        ? 'This club only · live tracked events'
        : 'Club operations · live roster and usage';
    const bill = state.billing || {};
    const fsAdmin = formatFoundingSeats(foundingRes || state._founding);
    if (foundingRes) state._foundingSeats = foundingRes;
    const growthDash = (isSystemAdmin(state.user) && tab === 'dashboard')
      ? `<div class="card p-4 mb-4 fxi-fade-card" style="border-radius:8px">
          <p class="text-xs font-semibold uppercase tracking-widest" style="color:#45A04E">Markets</p>
          <h2 class="font-display text-xl font-bold mt-1">Growth &amp; Venues</h2>
          <p class="text-sm mt-1 mb-3" style="color:var(--muted)">City adoption, onboarding funnel, and weekend hub traffic from scheduled games. No GPS.</p>
          <button type="button" class="btn btn-primary fxi-pill" onclick="navigate('growth')">Open Growth &amp; Venues</button>
        </div>`
      : '';
    const foundingDash = (state.user.role === 'admin' && tab === 'dashboard')
      ? `<div class="card p-4 mb-4" style="border-color:${fsAdmin.closed ? '#c2410c' : 'rgba(22,163,74,0.45)'};border-radius:8px">
          <p class="text-xs font-semibold uppercase tracking-widest" style="color:#16a34a">Founding pricing</p>
          <p class="font-display text-2xl font-bold mt-1">${fsAdmin.closed ? 'Closed' : fsAdmin.remaining + ' remaining'}</p>
          <p class="text-sm mt-1" style="color:var(--muted)">${fsAdmin.used} of ${fsAdmin.cap} seats used · $95/mo for life while in good standing. <button type="button" class="underline" onclick="navigate('billing')">Open Billing</button></p>
        </div>`
      : '';
    const mailBanner = (state.user.role === 'admin' && mailStatus && (tab === 'users' || tab === 'dashboard'))
      ? (mailStatus.configured
        ? `<div class="card p-3 mb-4" style="border-radius:8px"><p class="text-sm">Password emails: Listmonk at <strong>${String(mailStatus.host || '').replace(/</g, '')}</strong>${mailStatus.usingInternal ? ' (internal URL)' : ''}. Delivery is Listmonk → Resend SMTP. Foundation XI does not call Resend.</p></div>`
        : `<div class="card p-3 mb-4" style="border-color:#dc2626;border-radius:8px"><p class="text-sm">Password emails are off on this container. Set <code>LISTMONK_INTERNAL_URL=http://listmonk_app:9000</code> (or <code>LISTMONK_URL</code>) and <code>LISTMONK_API_TOKEN</code>, then Restart. SMTP stays in Listmonk (Resend). Forgot-password will look successful even when nothing is sent.</p></div>`)
      : '';
    const billingBanner = (state.user.role === 'org_admin')
      ? `<div class="card p-3 mb-4" style="border-color:#f97316;border-radius:8px"><p class="text-sm" style="color:var(--muted)">Billing: <strong>${bill.billingStatus || bill.subscriptionStatus || 'trial'}</strong>${bill.trialEndsAt ? ' · trial until ' + bill.trialEndsAt.slice(0, 10) : ''}. <button type="button" class="underline" onclick="navigate('billing')">Open Billing</button> · <button type="button" class="underline" onclick="startOrgCheckout()">Pay with card</button>${bill.hasStripeCustomer ? ' · <button type="button" class="underline" onclick="openBillingPortal()">Billing portal</button>' : ''}.</p></div>`
      : '';
    const emptyClub = (tab === 'dashboard' && !teams.length && state.user.role === 'org_admin')
      ? `<div class="card p-5 mb-4"><h2 class="font-display font-bold uppercase mb-2">Create your first team</h2><p class="text-sm mb-3 land-muted">Your club is ready. Add a team to start the roster, schedule, and game stats.</p><button type="button" class="btn btn-primary" onclick="navigate('teams')">Go to Teams</button></div>`
      : '';
    const plan = (selectedOrg && selectedOrg.clubPlan) || bill.clubPlan || {};
    const statusLabel = bill.billingStatus || bill.subscriptionStatus || (selectedOrg && (selectedOrg.billingStatus || selectedOrg.subscriptionStatus)) || 'trial';
    const unpaidInv = (invRes.invoices || []).filter(i => {
      const st = String(i.status || '').toLowerCase();
      return st && st !== 'paid' && st !== 'void' && st !== 'refunded' && st !== 'canceled';
    });
    const clubHero = tab === 'dashboard' ? `<div class="dash-hero next-game-hero">
      <div class="club-hero-mark">${selectedOrg ? orgLogoHtml(selectedOrg, teams, 'w-14 h-14 rounded-2xl object-contain shrink-0') : (teams[0] ? teamLogoHtml(teams[0], 'w-14 h-14 rounded-2xl object-contain shrink-0') : '')}</div>
      <div class="min-w-0 flex-1">
        <div class="kicker">Club status</div>
        <div class="when">${statusLabel}</div>
        <p class="text-sm mt-1" style="color:var(--muted)">Billed units · ${plan.teams != null ? plan.teams + '/' + plan.capTeams + ' teams' : teams.length + ' teams'} · ${plan.players != null ? plan.players + '/' + plan.capPlayers + ' players' : ''}</p>
      </div>
    </div>` : '';
    const unpaidCard = (tab === 'dashboard' && orgHasFeature('invoicing')) ? `<div class="card p-4 mb-4">
      <h2 class="font-display text-sm font-bold uppercase tracking-wide mb-2">Unpaid parent invoices</h2>
      <p class="font-display text-2xl font-bold">${unpaidInv.length}</p>
      <button type="button" class="btn btn-secondary text-xs mt-2" onclick="navigate('invoicing')">Open Invoicing</button>
    </div>` : '';
    const dashPie = (tab === 'dashboard') ? `<div class="card p-4 mb-4">
      <h2 class="font-display text-sm font-bold uppercase tracking-wide mb-2">Top pages viewed</h2>
      <p class="text-xs mb-3" style="color:var(--muted)">${state.user.role === 'org_admin' || oid ? 'This organization only' : 'All organizations (or pick one above)'}</p>
      ${adminPagesRankHtml(analyticsRes && analyticsRes.topPages)}
    </div>` : '';
    const bugsBox = (tab === 'dashboard' && state.user.role === 'admin') ? `<div class="card p-4 mb-4">
      <h2 class="font-display text-sm font-bold uppercase tracking-wide mb-3">Bugs</h2>
      <div class="space-y-2 max-h-72 overflow-y-auto">
        ${(bugsRes.bugs || []).slice(0, 20).map(b => feedbackCardHtml(b)).join('') || '<p class="text-sm" style="color:var(--muted)">No reports.</p>'}
      </div>
    </div>` : '';
    const fieldMapsBox = (tab === 'dashboard' && state.user.role === 'admin')
      ? `<div class="card p-4 mb-4" id="admin-field-maps"><h2 class="font-display text-sm font-bold uppercase tracking-wide mb-3">Field map review</h2><p class="text-sm" style="color:var(--muted)">Loading…</p></div>`
      : '';

    const picker = orgDashUsesPicker() && tab === 'dashboard';
    if (picker && state._orgDashAction && !orgDashActionItems().some(item => item.id === state._orgDashAction)) {
      state._orgDashAction = '';
    }

    content.innerHTML = `
      ${adminOrgSwitcherHtml(orgs)}
      ${picker ? orgDashPickerHtml() : `
      <div class="mb-4">
        <h1 class="font-display text-2xl font-bold">${pageTitle}</h1>
        <p class="text-sm mt-1" style="color:#94a3b8">${pageSub}</p>
      </div>
      ${billingBanner}
      ${clubPlanBannerHtml(selectedOrg && selectedOrg.clubPlan)}
      ${foundingDash}
      ${growthDash}
      ${mailBanner}
      ${emptyClub}
      ${clubHero}
      ${unpaidCard}`}
      ${tab === 'dashboard' && !picker ? `
      <div class="count-strip mb-4">
        <div><span class="font-display text-lg font-bold">${teams.length}</span> <span class="text-xs" style="color:#94a3b8">Teams</span></div>
        <div><span class="font-display text-lg font-bold">${users.filter(x=>x.role==='player').length || teams.reduce((s,t)=>s+(t.playerCount||0),0)}</span> <span class="text-xs" style="color:#94a3b8">Players</span></div>
        <div><span class="font-display text-lg font-bold">${coaches}</span> <span class="text-xs" style="color:#94a3b8">Coaches</span></div>
        <div><span class="font-display text-lg font-bold">${parents}</span> <span class="text-xs" style="color:#94a3b8">Parents</span></div>
        ${state.user.role === 'admin' ? `<div><span class="font-display text-lg font-bold" style="color:#16a34a">${fsAdmin.remaining}</span> <span class="text-xs" style="color:#94a3b8">Founding remaining</span></div>` : ''}
        <div><span class="font-display text-lg font-bold" style="color:#f97316">${pending}</span> <span class="text-xs" style="color:#94a3b8">Pending approvals</span></div>
      </div>
      <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 mb-4">
        <div class="kpi-tile">${ssIcon('shield')}<p class="font-display text-2xl font-bold mt-2">${teams.length}</p><p class="text-xs" style="color:#94a3b8">Teams</p></div>
        <div class="kpi-tile">${ssIcon('users')}<p class="font-display text-2xl font-bold mt-2">${teams.reduce((s,t)=>s+(t.playerCount||0),0)}</p><p class="text-xs" style="color:#94a3b8">Rostered players</p></div>
        <div class="kpi-tile">${ssIcon('calendar')}<p class="font-display text-2xl font-bold mt-2">—</p><p class="text-xs" style="color:#94a3b8">Games this season</p></div>
        <div class="kpi-tile">${ssIcon('users')}<p class="font-display text-2xl font-bold mt-2">${coaches}</p><p class="text-xs" style="color:#94a3b8">Coaches</p></div>
        <div class="kpi-tile">${ssIcon('userplus')}<p class="font-display text-2xl font-bold mt-2" style="color:#f97316">${pending}</p><p class="text-xs" style="color:#94a3b8">Pending registrations</p></div>
        ${state.user.role === 'admin' ? `<div class="kpi-tile">${ssIcon('shield')}<p class="font-display text-2xl font-bold mt-2" style="color:#16a34a">${fsAdmin.remaining}</p><p class="text-xs" style="color:#94a3b8">Founding seats left (${fsAdmin.used}/${fsAdmin.cap} used)</p></div>` : ''}
      </div>
      <div class="grid lg:grid-cols-5 gap-4 mb-4">
        <div class="card lg:col-span-3 overflow-hidden">
          <div class="flex items-center justify-between px-4 py-3 border-b" style="border-color:#2e3d55">
            <h2 class="font-display text-sm font-bold uppercase tracking-wide">Teams snapshot</h2>
            <button type="button" class="text-xs font-medium" style="color:#16a34a;background:none;border:0" onclick="navigate('teams')">View all</button>
          </div>
          <ul class="admin-snap-list">
            ${teams.slice(0,8).map(t => `
              <li>
                <button type="button" class="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-slate-800/40" onclick="selectChromeTeam('${t.id}')">
                  ${teamLogoHtml(t, 'w-9 h-9 rounded-md shrink-0 object-contain')}
                  <span class="min-w-0 flex-1">
                    <span class="block font-display text-sm font-semibold truncate">${t.name}</span>
                    <span class="block text-xs" style="color:#94a3b8">${t.ageGroup||''} · ${t.coachName || '<span style=color:#f97316>No coach</span>'}</span>
                  </span>
                  <span class="text-right shrink-0">
                    <span class="block font-display font-bold">${t.playerCount||0}</span>
                    <span class="block text-[10px] uppercase" style="color:#94a3b8">players</span>
                  </span>
                </button>
              </li>`).join('') || '<li class="px-4 py-6 text-sm" style="color:#94a3b8">No teams yet</li>'}
          </ul>
        </div>
        <div class="card lg:col-span-2 overflow-hidden">
          <div class="flex items-center gap-2 px-4 py-3 border-b" style="border-color:#2e3d55">
            <span style="color:#f97316">${ssIcon('ga')}</span>
            <h2 class="font-display text-sm font-bold uppercase tracking-wide">Needs attention</h2>
          </div>
          <ul>
            ${pending ? `<li class="px-4 py-3 text-sm"><div class="font-medium">${pending} pending approval${pending>1?'s':''}</div><div class="text-xs" style="color:#94a3b8">Parent / player registrations</div></li>` : ''}
            ${noCoach.map(t => `<li class="px-4 py-3 text-sm"><div class="font-medium">${t.name} — no coach</div><div class="text-xs" style="color:#94a3b8"><button type="button" class="underline" style="color:#16a34a;background:none;border:0" onclick="navigate('admin',{tab:'users'})">Assign a coach in Users</button></div></li>`).join('')}
            ${!pending && !noCoach.length ? '<li class="px-4 py-6 text-sm" style="color:#94a3b8">Nothing needs attention</li>' : ''}
          </ul>
        </div>
      </div>
      <div class="card p-4 mb-4 dash-chart">
        <h2 class="font-display text-sm font-bold uppercase tracking-wide mb-2">Teams by organization</h2>
        <div class="relative" style="height:220px"><canvas id="adminOrgChart"></canvas></div>
      </div>
      ${dashPie}
      ${bugsBox}
      ${fieldMapsBox}` : ''}
      ${tab === 'analytics' ? `
      <div class="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
        <div class="kpi-tile">${ssIcon('login')}<p class="font-display text-2xl font-bold mt-2">${analyticsRes ? (analyticsRes.totalLogins || 0) : '—'}</p><p class="text-xs" style="color:#94a3b8">Logins · tracked</p></div>
        <div class="kpi-tile">${ssIcon('activity')}<p class="font-display text-2xl font-bold mt-2">${analyticsRes ? (analyticsRes.totalPageViews || 0) : '—'}</p><p class="text-xs" style="color:#94a3b8">Page views</p></div>
        <div class="kpi-tile">${ssIcon('eye')}<p class="font-display text-2xl font-bold mt-2">${analyticsRes ? (analyticsRes.totalEvents || 0) : '—'}</p><p class="text-xs" style="color:#94a3b8">Tracked events</p></div>
        <div class="kpi-tile">${ssIcon('users')}<p class="font-display text-2xl font-bold mt-2">${analyticsRes && analyticsRes.topUsers ? analyticsRes.topUsers.length : '—'}</p><p class="text-xs" style="color:#94a3b8">Accounts with logins</p></div>
      </div>
      <div id="analytics" class="grid lg:grid-cols-5 gap-4 mb-6">
        <div class="card p-4 lg:col-span-3">
          <div class="flex items-center justify-between mb-1">
            <h2 class="font-display text-sm font-bold uppercase tracking-wide">Top pages viewed</h2>
          </div>
          <p class="text-xs mb-3" style="color:#94a3b8">${oid ? 'This organization only' : (state.user.role === 'org_admin' ? 'This club only' : 'All organizations (or pick one above)')}</p>
          ${analyticsRes && analyticsRes.topPages?.length ? adminPagesRankHtml(analyticsRes.topPages) : '<p class="text-sm" style="color:var(--muted)">No page analytics yet. Browse the app after login to collect data.</p>'}
        </div>
        <div class="card p-4 lg:col-span-2">
          <h2 class="font-display text-sm font-bold uppercase tracking-wide mb-3">Most logins</h2>
          ${analyticsRes && analyticsRes.topUsers?.length ? analyticsRes.topUsers.slice(0,6).map(u => `
            <div class="flex justify-between text-sm py-1.5 border-b" style="border-color:#2e3d55"><span>${u.username}</span><span class="font-display">${u.count}</span></div>
          `).join('') : '<p class="text-sm" style="color:#94a3b8">No login stats yet.</p>'}
        </div>
      </div>` : ''}
      ${picker && state._orgDashAction === 'teams' ? orgTeamBoardHtml(teams) : ''}
      ${(tab === 'users' || (picker && state._orgDashAction === 'users')) ? `
      <div id="${tab === 'users' ? 'users' : 'org-dash-tools'}">
      ${tab === 'users' ? roleAssignCardHtml(users) : ''}
      ${tab === 'users' && state.user.role === 'admin' ? `
      <div class="card p-5 mb-6">
        <h2 class="font-bold mb-1 text-slate-900">Create organization</h2>
        <p class="text-xs mb-3" style="color:#cbd5e1">Add a new club/academy, then create teams under it.</p>
        <form id="create-org-form" class="grid sm:grid-cols-4 gap-3 items-end">
          <div class="sm:col-span-2">
            <label class="label">Organization name</label>
            <input type="text" id="org-name" class="input" required placeholder="e.g. Plano Premier FC" />
          </div>
          <div>
            <label class="label">Short name</label>
            <input type="text" id="org-short" class="input" placeholder="PPFC" maxlength="6" />
          </div>
          <div>
            <button type="submit" class="btn btn-primary w-full">+ Add organization</button>
          </div>
        </form>
      </div>
      <div class="card p-5 mb-6">
        <h2 class="font-bold mb-1 text-slate-900">Organizations</h2>
        <p class="text-xs mb-3" style="color:#cbd5e1">Pick a club to rename or delete. Delete removes that club’s teams, players, and logins. It cannot be undone.</p>
        ${orgs.length ? `
        <label class="label">Organization</label>
        <select id="org-manage-pick" class="input mb-3" onchange="onOrgManageChange()">
          <option value="">Select organization…</option>
          ${orgs.map(o => `<option value="${o.id}" ${adminOrgFilterId() === o.id ? 'selected' : ''}>${String(o.name || '').replace(/</g, '')} (${o.teamCount || 0} teams)</option>`).join('')}
        </select>
        <div id="org-manage-panel" class="hidden p-3 rounded-lg border border-white/10" style="background:rgba(15,23,42,0.45)">
          <div class="grid sm:grid-cols-4 gap-2 items-end">
            <div class="sm:col-span-2">
              <label class="label">Name</label>
              <input class="input" id="org-rename" />
            </div>
            <div>
              <label class="label">Short name</label>
              <input class="input" id="org-short-edit" maxlength="12" />
            </div>
            <div class="flex gap-2">
              <button type="button" class="btn btn-primary flex-1 text-sm" onclick="saveOrgName()">Save</button>
              <button type="button" class="btn btn-secondary text-sm text-red-500" onclick="deleteOrganization()">Delete</button>
            </div>
          </div>
          <p id="org-manage-meta" class="text-xs mt-2" style="color:#94a3b8"></p>
        </div>` : '<p class="text-sm" style="color:#94a3b8">No organizations yet.</p>'}
      </div>
      <div class="card p-5 mb-6">
        <h2 class="font-bold mb-1 text-slate-900">Add organization admin</h2>
        <p class="text-xs mb-3" style="color:#cbd5e1">Pick an existing club, then invite a club admin. If that email already has a login, club admin is added on the same password (Use as in the profile menu).</p>
        ${orgs.length ? `
        <form id="add-org-admin-form" class="grid sm:grid-cols-2 gap-3 items-end">
          <div class="sm:col-span-2">
            <label class="label">Organization</label>
            <select id="oa-org" class="input" required>
              <option value="">Select organization…</option>
              ${orgs.map(o => `<option value="${o.id}" ${adminOrgFilterId() === o.id ? 'selected' : ''}>${String(o.name || '').replace(/</g, '')} (${o.teamCount || 0} teams)</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="label">Name</label>
            <input type="text" id="oa-name" class="input" placeholder="Club admin name" />
          </div>
          <div>
            <label class="label">Email</label>
            <input type="email" id="oa-email" class="input" required placeholder="admin@club.com" />
          </div>
          <div class="sm:col-span-2">
            <button type="submit" class="btn btn-primary">Send club admin invite</button>
          </div>
        </form>
        <div class="mt-4 pt-4 border-t border-white/10">
          <h3 class="font-semibold text-sm mb-2">Club admins now</h3>
          <div class="space-y-1 text-sm">
            ${users.filter(u => userHasRole(u, 'org_admin')).map(u => `
              <div class="flex justify-between gap-2 p-2 rounded-lg" style="background:rgba(15,23,42,0.45)">
                <span class="truncate">${(u.name || u.username || '').replace(/</g, '')} · ${(u.email || u.username || '').replace(/</g, '')}</span>
                <span class="text-xs shrink-0" style="color:#94a3b8">${(u.orgName || '').replace(/</g, '')}</span>
              </div>
            `).join('') || '<p class="text-slate-500 text-xs">None yet — add one above.</p>'}
          </div>
        </div>` : '<p class="text-sm" style="color:#94a3b8">Create an organization above first, then you can add a club admin here.</p>'}
      </div>` : ''}

      ${tab === 'users' ? `
      <div class="card p-5 mb-6">
        <h2 class="font-bold mb-2">Assign teams to coaches</h2>
        <p class="text-sm mb-4" style="color:var(--muted)">Select a coach, then check the teams they can manage. Primary team is the first checked (or their current team).</p>
        <div class="grid sm:grid-cols-2 gap-4">
          <div>
            <label class="label">Coach</label>
            <select id="assign-coach" class="input" onchange="renderCoachTeamChecks()">
              <option value="">Select coach…</option>
              ${(state._coachPool || users).filter(u => userHasRole(u, 'coach')).map(u => `
                <option value="${u.id}">${u.name || u.username} (${u.teamName || 'no team'})</option>
              `).join('')}
            </select>
          </div>
          <div id="coach-team-checks" class="text-sm text-slate-500">Select a coach to see team checkboxes.</div>
        </div>
        <button type="button" class="btn btn-primary mt-3" onclick="saveCoachTeams()">Save coach teams</button>
      </div>

      <div class="card p-4 mb-6">
        <h2 class="font-bold mb-4">${state.user.role === 'org_admin' ? 'Browse teams' : 'Browse by organization'}</h2>
        <div class="grid sm:grid-cols-3 gap-3 mb-4">
          ${state.user.role === 'org_admin' ? `
          <input type="hidden" id="adm-org" value="${state.user.orgId || ''}" />
          <div class="text-sm self-end pb-2" style="color:var(--muted)">Your organization</div>
          ` : `
          <div>
            <label class="label">Organization</label>
            <select id="adm-org" class="input" onchange="adminOnOrgChange()">
              <option value="">Select organization…</option>
              ${orgOptions}
            </select>
          </div>`}
          <div>
            <label class="label">Team</label>
            <select id="adm-team" class="input" onchange="adminOnTeamChange()" disabled>
              <option value="">Select team…</option>
            </select>
          </div>
          <div class="flex items-end">
            <button type="button" id="adm-edit-team-btn" class="btn btn-secondary w-full text-sm" disabled onclick="openEditTeamModal()">Edit team</button>
          </div>
        </div>
        <div id="adm-players" class="text-sm text-slate-500">Select an organization and team to view players.</div>
      </div>
      ` : ''}

      ${tab === 'users' ? '<div class="grid lg:grid-cols-2 gap-6">' : ''}
      ${tab === 'users' ? `
        <div class="card p-5">
          <h2 class="font-bold mb-2">Add a team to your organization</h2>
          <p class="text-sm mb-4" style="color:var(--muted)">You can add as many teams as you need (U12, U13, U14, girls/boys, etc.). Submit this form again for each new team.</p>
          <form id="create-team-form" class="space-y-4">
            ${state.user.role === 'admin' ? `
            <div>
              <label class="label text-slate-800">Organization</label>
              <select id="t-org" class="input" required>
                <option value="">Select…</option>
                ${orgOptions}
              </select>
            </div>` : `
            <div class="text-sm p-2 rounded-lg bg-pitch-50 text-pitch-800 border border-pitch-200">
              Adding to: <strong>${(orgs[0] && orgs[0].name) || 'Your organization'}</strong>
            </div>
            <input type="hidden" id="t-org" value="${state.user.orgId || (orgs[0] && orgs[0].id) || ''}" />`}
            <div>
              <label class="label text-slate-800">Team Name</label>
              <input type="text" id="t-name" class="input" required placeholder="e.g. TeamName U## Gender" placeholder="e.g. TeamName U## Gender" />
            </div>
            <div class="grid grid-cols-2 gap-2">
              <div>
                <label class="label text-slate-800">Age Group</label>
                <input type="text" id="t-age" class="input" placeholder="U13" />
              </div>
              <div>
                <label class="label text-slate-800">Color</label>
                <input type="color" id="t-color" class="input h-10 p-1" value="#16a34a" />
              </div>
              <div>
                <label class="label text-slate-800">Sport</label>
                <select id="t-sport" class="input"><option value="soccer">Soccer</option><option value="basketball">Basketball</option><option value="volleyball">Volleyball</option></select>
              </div>
            </div>
            <div class="grid grid-cols-2 gap-2">
              <div>
                <label class="label text-slate-800">Coach name (optional)</label>
                <input type="text" id="t-coach-name" class="input" placeholder="Coach name" autocomplete="off" />
              </div>
              <div>
                <label class="label text-slate-800">Coach email (optional)</label>
                <input type="email" id="t-user" class="input" placeholder="coach@club.com" autocomplete="off" />
              </div>
            </div>
            <button type="submit" class="btn btn-primary w-full">+ Add another team</button>
          </form>
          <div class="mt-4 pt-4 border-t border-slate-200">
            <h3 class="font-semibold text-sm mb-2">Teams already in your org (${teams.length})</h3>
            <div class="space-y-1 max-h-40 overflow-y-auto text-sm">
              ${teams.map(t => `
                <div class="flex justify-between gap-2 p-2 rounded-lg bg-slate-50">
                  <span class="flex items-center gap-2 min-w-0">${teamLogoHtml(t, 'org-team-list-crest')}<span class="truncate">${t.name} <span class="text-slate-400">${t.ageGroup || ''}</span></span></span>
                  <span class="text-xs text-slate-500">${t.playerCount || 0} players</span>
                </div>
              `).join('') || '<p class="text-slate-500 text-xs">No teams yet — add your first above.</p>'}
            </div>
          </div>
        </div>
      ` : ''}
      ${(tab === 'users' || (picker && state._orgDashAction === 'users')) ? `
        ${picker && state._orgDashAction === 'users' ? roleAssignCardHtml(users) : ''}
        <div class="mb-6">
          <div class="org-section-head">
            <div>
              <h2 class="font-display">Users</h2>
              <p>Add, remove, and manage user access.</p>
            </div>
            <button type="button" class="btn btn-primary" onclick="openCreateAccountModal()">${state.user.role === 'admin' ? '+ Add user' : '+ Add user'}</button>
          </div>
          <input id="admin-user-search" class="input mb-3" type="search" autocomplete="off" placeholder="Search users…" value="${htmlEsc(state._adminUserQuery || '')}" oninput="filterAdminUsersList()" />
          <p id="admin-users-count" class="text-xs mb-2" style="color:var(--muted)"></p>
          <div id="admin-users-list" class="admin-users-list org-row-stack text-sm">
            ${users.filter(u => adminUserMatchesQuery(u, state._adminUserQuery || '')).map(adminUserRowHtml).join('') || '<p class="text-slate-500">No users</p>'}
          </div>
          ${state.user.role === 'admin' ? `
          <button onclick="reseedDB()" class="btn btn-secondary w-full text-sm mt-4">Reseed Demo Data</button>
          <p class="text-[11px] text-slate-400 mt-1 text-center">Resets orgs, teams, and demo accounts.</p>` : ''}
        </div>
      ` : ''}
      ${tab === 'users' ? '</div>' : ''}
      </div>
      ` : ''}
    `;

    if (picker && (state._orgDashAction === 'billing' || state._orgDashAction === 'invoicing' || state._orgDashAction === 'events')) {
      try {
        if (state._orgDashAction === 'billing') {
          if (state.user.role === 'org_admin') await renderClubBilling();
          else await renderBilling();
        } else if (state._orgDashAction === 'invoicing') await renderInvoicing();
        else if (typeof window.renderOrgEvents === 'function') await window.renderOrgEvents();
      } catch (err) {
        const panel = document.getElementById('org-dash-panel');
        if (panel) panel.innerHTML = `<div class="card p-5"><p class="text-red-500">${htmlEsc(err.message || 'Could not load this section')}</p></div>`;
      }
    }

    if (state.charts.adminPagesPie) { try { state.charts.adminPagesPie.destroy(); } catch (_) {} state.charts.adminPagesPie = null; }
    const teamForm = document.getElementById('create-team-form');
    if (teamForm) {
      teamForm.onsubmit = async (e) => {
        e.preventDefault();
        const orgEl = document.getElementById('t-org');
        const orgId = (orgEl && orgEl.value) || state.user.orgId || (orgs[0] && orgs[0].id) || '';
        if (!orgId) { toast('Organization missing — reseed or contact system admin', 'error'); return; }
        try {
          const teamRes = await api('/teams', {
            method: 'POST',
            body: JSON.stringify({
              orgId,
              name: document.getElementById('t-name').value.trim(),
              ageGroup: document.getElementById('t-age').value.trim() || 'U13',
              color: document.getElementById('t-color').value,
              sport: document.getElementById('t-sport')?.value || 'soccer',
              coachUsername: document.getElementById('t-user').value.trim() || undefined,
              coachName: document.getElementById('t-coach-name')?.value.trim() || undefined
            })
          });
          toast(teamRes.message || 'Team added — you can add another right away');
          reloadAdmin();
        } catch (err) { toastApiError(err); }
      };
    }

    const orgForm = document.getElementById('create-org-form');
    if (orgForm) {
      orgForm.onsubmit = async (e) => {
        e.preventDefault();
        try {
          await api('/orgs', {
            method: 'POST',
            body: JSON.stringify({
              name: document.getElementById('org-name').value.trim(),
              shortName: document.getElementById('org-short').value.trim() || undefined
            })
          });
          toast('Organization created');
          reloadAdmin();
        } catch (err) { toast(err.message, 'error'); }
      };
    }

    try { onOrgManageChange(); } catch (_) {}
    try { filterAdminUsersList(); } catch (_) {}

    const orgAdminForm = document.getElementById('add-org-admin-form');
    if (orgAdminForm) {
      orgAdminForm.onsubmit = async (e) => {
        e.preventDefault();
        await inviteOrgAdminToOrg();
      };
    }

    try { bootOrgAdminBrowse(); } catch (_) {}

    // Org chart — teams count per organization
    const ctx = document.getElementById('adminOrgChart');
    if (ctx && orgs.length && window.Chart && chartsOn()) {
      const orgBars = orgs.map(o => ({
        name: o.name,
        count: teams.filter(t => t.orgId === o.id).length,
        color: o.color || '#16a34a'
      }));
      if (state.charts.adminOrgChart) { try { state.charts.adminOrgChart.destroy(); } catch(_){} }
      const theme = ssChartTheme();
      state.charts.adminOrgChart = new Chart(ctx, {
        type: 'bar',
        data: {
          labels: orgBars.map(o => o.name),
          datasets: [{
            label: 'Teams',
            data: orgBars.map(o => o.count),
            backgroundColor: theme.pitch,
            borderRadius: 6,
            maxBarThickness: 36
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
            tooltip: {
              backgroundColor: theme.light ? '#0f172a' : '#121a28',
              titleFont: { family: 'Oswald, system-ui, sans-serif', size: 12 },
              displayColors: false
            }
          },
          scales: {
            x: { ticks: { color: theme.muted, maxRotation: 45, minRotation: 0, font: theme.tickFont }, grid: { display: false }, border: { display: false } },
            y: { beginAtZero: true, ticks: { stepSize: 1, color: theme.muted }, title: { display: true, text: 'Number of teams', color: theme.muted, font: theme.tickFont }, grid: { color: theme.grid }, border: { display: false } }
          }
        }
      });
    }
    if (tab === 'dashboard' && state.user.role === 'admin') {
      loadAdminFieldMaps();
    }
  } catch (e) {
    content.innerHTML = `<div class="card p-8 text-center text-red-500">${e.message}</div>`;
  }
}

async function loadAdminFieldMaps() {
  const box = document.getElementById('admin-field-maps');
  if (!box) return;
  try {
    const res = await api('/admin/venue-field-maps');
    const requireApproval = res.requireAdminApprovalForCommunityMaps !== false;
    const queue = []
      .concat(res.quarantined || [])
      .concat(res.pending || [])
      .concat((res.maps || []).filter((m) => m.moderationStatus !== 'quarantined' && m.moderationStatus !== 'pending_review'));
    const seen = new Set();
    const maps = queue.filter((m) => {
      if (!m || !m.id || seen.has(m.id)) return false;
      seen.add(m.id);
      return true;
    });
    const rows = maps.map((m) => {
      const name = String(m.venueName || 'Venue').replace(/</g, '');
      const who = String(m.uploadedByName || '').replace(/</g, '');
      const email = String(m.uploaderEmail || '').replace(/</g, '');
      const status = String(m.moderationStatus || '').replace(/_/g, ' ').replace(/</g, '');
      const src = String(m.imageUrl || '').replace(/"/g, '');
      const id = String(m.id).replace(/'/g, '');
      const img = src
        ? `<img src="${src}" alt="${name}" class="rounded object-cover shrink-0" style="width:96px;height:96px;background:#111" />`
        : `<div class="rounded shrink-0" style="width:96px;height:96px;background:#1e293b"></div>`;
      return `<div class="flex items-center gap-3 py-2 border-b" style="border-color:rgba(46,61,85,.4)">
        ${img}
        <div class="min-w-0 flex-1">
          <p class="font-medium truncate">${name}</p>
          <p class="text-xs truncate" style="color:var(--muted)">${who}${email ? ' · ' + email : ''} · ${status}</p>
        </div>
        <div class="flex flex-col sm:flex-row gap-2 shrink-0">
          <button type="button" class="btn btn-primary text-xs" onclick="adminMapAction('${id}','approve')">Approve</button>
          <button type="button" class="btn btn-secondary text-xs" onclick="adminMapAction('${id}','reject')">Deny</button>
        </div>
      </div>`;
    }).join('');
    box.innerHTML = `<h2 class="font-display text-sm font-bold uppercase tracking-wide mb-3">Field map review</h2>
      <p class="text-xs mb-3" style="color:var(--muted)">Thumbnails are the preview — Approve shares across teams, Deny hides it.</p>
      <label class="flex items-start gap-2 text-sm mb-4">
        <input type="checkbox" ${requireApproval ? 'checked' : ''} onchange="saveMapApprovalToggle(this.checked)" />
        <span>Require Admin Approval Before Any Map Shares Across Teams</span>
      </label>
      ${rows || '<p class="text-sm" style="color:var(--muted)">No maps waiting for review.</p>'}`;
  } catch (e) {
    box.innerHTML = `<h2 class="font-display text-sm font-bold uppercase tracking-wide mb-3">Safety &amp; Map Moderation</h2><p class="text-sm" style="color:var(--muted)">${String(e.message || 'Could not load maps').replace(/</g, '')}</p>`;
  }
}

async function saveMapApprovalToggle(on) {
  try {
    await api('/admin/venue-field-maps/settings', { method: 'POST', body: JSON.stringify({ requireAdminApprovalForCommunityMaps: !!on }) });
    toast(on ? 'Community maps need admin approval' : 'Trusted coaches can share maps immediately');
  } catch (e) { toast(e.message || 'Could not save that setting', 'error'); }
}

async function adminMapAction(id, action) {
  try {
    await api('/admin/venue-field-maps/' + encodeURIComponent(id) + '/' + action, { method: 'POST', body: JSON.stringify({}) });
    toast(action === 'approve' ? 'Approved' : action === 'reject' ? 'Denied' : 'Uploader suspended');
    loadAdminFieldMaps();
  } catch (e) { toast(e.message || 'Could not update that map', 'error'); }
}
window.saveMapApprovalToggle = saveMapApprovalToggle;
window.adminMapAction = adminMapAction;

function renderCoachTeamChecks() {
  const coachId = document.getElementById('assign-coach')?.value;
  const box = document.getElementById('coach-team-checks');
  if (!box) return;
  if (!coachId) {
    box.innerHTML = '<span class="text-slate-500">Select a coach to see team checkboxes.</span>';
    return;
  }
  const coach = (state._adminUsers || []).find(u => u.id === coachId);
  if (!coach) return;
  let teams = state._adminTeams || [];
  const scopeOrg = typeof adminOrgFilterId === 'function' ? adminOrgFilterId() : '';
  if (scopeOrg) teams = teams.filter(t => t.orgId === scopeOrg);
  else if (state.user.role === 'org_admin') teams = teams.filter(t => t.orgId === state.user.orgId);
  const assigned = new Set([coach.teamId, ...(coach.teamIds || [])].filter(Boolean));
  box.innerHTML = `
    <label class="label">Teams this coach can access</label>
    <div class="ss-choice-grid" style="grid-template-columns:1fr;max-height:11rem">
      ${teams.map(t => `
        <label class="ss-choice">
          <input type="checkbox" class="coach-team-cb" value="${t.id}" ${assigned.has(t.id) ? 'checked' : ''} />
          <span class="ss-choice-tick"></span>
          <span>${t.name}${t.ageGroup ? ' · ' + t.ageGroup : ''}</span>
        </label>
      `).join('') || '<span class="text-xs" style="color:#94a3b8">No teams in this org</span>'}
    </div>`;
}

async function saveCoachTeams() {
  const coachId = document.getElementById('assign-coach')?.value;
  if (!coachId) { toast('Select a coach first', 'error'); return; }
  const teamIds = [...document.querySelectorAll('.coach-team-cb:checked')].map(cb => cb.value);
  if (!teamIds.length) { toast('Select at least one team', 'error'); return; }
  try {
    const scopeOrg = state.user.role === 'admin' ? (adminOrgFilterId() || '') : (state.user.orgId || '');
    await api('/coaches/assign-teams', {
      method: 'POST',
      body: JSON.stringify({ coachId, teamIds, orgId: scopeOrg || undefined })
    });
    toast('Coach team access updated');
    reloadAdmin();
  } catch (e) { toast(e.message, 'error'); }
}

function bootOrgAdminBrowse() {
  if (state.user?.role === 'org_admin' && document.getElementById('adm-org')) {
    const orgEl = document.getElementById('adm-org');
    if (orgEl && state.user.orgId) orgEl.value = state.user.orgId;
    try { adminOnOrgChange(); } catch (_) {}
    const teamSel = document.getElementById('adm-team');
    if (teamSel) teamSel.disabled = false;
  }
}


async function openUserEditModal(userId) {
  const users = state._adminUsers || [];
  const u = users.find(x => x.id === userId);
  if (!u) { toast('User not found', 'error'); return; }
  let players = [];
  try {
    players = await loadPlayers(u.teamId || resolveUserTeamId()).catch(() => []);
    if (!players.length) players = await loadPlayers().catch(() => []);
  } catch (_) {}
  if (state.user?.role === 'org_admin') {
    try {
      const teams = await loadTeams();
      const orgTeamIds = new Set((teams || []).filter(t => t.orgId === state.user.orgId).map(t => t.id));
      players = players.filter(p => orgTeamIds.has(p.teamId) || (p.teamIds || []).some(id => orgTeamIds.has(id)));
    } catch (_) {}
  }
  const rolesOnUser = u.roles || [u.role];
  const existing = document.getElementById('user-edit-modal');
  if (existing) existing.remove();
  const modal = document.createElement('div');
  modal.id = 'user-edit-modal';
  modal.className = 'fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4';
  modal.innerHTML = `
    <div class="card w-full max-w-md p-6 shadow-2xl max-h-[90vh] overflow-y-auto" style="background:#fff;color:#0f172a">
      <h2 class="text-lg font-bold mb-1">Edit user</h2>
      <p class="text-sm text-slate-500 mb-4">${u.username} / ${rolesOnUser.map(roleLabel).join(', ')}</p>
      <div id="ue-role-host" class="mb-3"></div>
      <button type="button" class="btn btn-secondary w-full mb-3" onclick="sendPasswordResetEmail('${u.id}')">Send password reset email</button>
      ${rolesOnUser.some(r => r === 'parent' || r === 'player') ? `
      <label class="label">Link to player</label>
      <select id="ue-player" class="input mb-3">
        <option value="">-- None --</option>
        ${players.map(pl => `<option value="${pl.id}" ${u.playerId === pl.id ? 'selected' : ''}>#${pl.number || '--'} ${pl.name}</option>`).join('')}
      </select>
      <button type="button" class="btn btn-secondary w-full mb-3" onclick="saveUserEdit('${u.id}','${u.role}')">Save linked player</button>` : ''}
      <div class="flex gap-2 mt-2">
        <button type="button" class="btn btn-secondary flex-1" onclick="document.getElementById('user-edit-modal')?.remove()">Close</button>
      </div>
    </div>`;
  document.body.appendChild(attachModalBackdropClose(modal));
  paintUserRoleChecks('ue-role-host', u.id, players);
}

async function saveUserEdit(userId, role) {
  const playerId = document.getElementById('ue-player')?.value || null;
  try {
    if (document.getElementById('ue-player')) {
      await api('/users/link-parent', { method: 'POST', body: JSON.stringify({ parentId: userId, playerId: playerId || null }) });
    }
    toast('User updated');
    document.getElementById('user-edit-modal')?.remove();
    reloadAdmin();
  } catch (e) { toast(e.message, 'error'); }
}

async function resendInvite(userId, email) {
  try {
    const res = await api('/users/' + userId + '/resend-invite', { method: 'POST', body: '{}' });
    toast(res.message || ('Invite sent to ' + (email || 'them') + '. They will choose their own password.'));
  } catch (e) { toast(e.message, 'error'); }
}

async function sendPasswordResetEmail(userId) {
  try {
    const res = await api('/users/' + userId + '/send-reset', { method: 'POST', body: '{}' });
    toast(res.message || 'Password reset email sent');
  } catch (e) { toast(e.message, 'error'); }
}

async function adminResetPassword(userId, username) {
  await sendPasswordResetEmail(userId);
}

async function coachLinkParent(parentId) {
  const playerId = prompt('Enter player ID to link, or cancel and use the dropdown on the roster page.');
  if (!playerId) return;
  try {
    await api('/users/link-parent', { method: 'POST', body: JSON.stringify({ parentId, playerId }) });
    toast('Parent linked');
  } catch (e) { toast(e.message, 'error'); }
}

function adminOnOrgChange() {
  const orgId = document.getElementById('adm-org').value;
  const teamSel = document.getElementById('adm-team');
  const editBtn = document.getElementById('adm-edit-team-btn');
  const playersBox = document.getElementById('adm-players');
  teamSel.innerHTML = '<option value="">Select team…</option>';
  teamSel.disabled = false; if (!orgId && state.user?.role !== 'org_admin') if (state.user?.role !== 'org_admin') teamSel.disabled = true;
  editBtn.disabled = true;
  playersBox.innerHTML = 'Select a team to view players.';
  if (!orgId) return;
  const teams = (state._adminTeams || []).filter(t => t.orgId === orgId);
  teams.forEach(t => {
    const opt = document.createElement('option');
    opt.value = t.id;
    opt.textContent = `${t.name} (${t.ageGroup || ''})`;
    teamSel.appendChild(opt);
  });
}

async function adminOnTeamChange() {
  const teamId = document.getElementById('adm-team').value;
  const editBtn = document.getElementById('adm-edit-team-btn');
  const playersBox = document.getElementById('adm-players');
  editBtn.disabled = !teamId;
  if (!teamId) {
    playersBox.innerHTML = 'Select a team to view players.';
    return;
  }
  playersBox.innerHTML = '<div class="text-center py-4"><div class="inline-block w-6 h-6 border-4 border-pitch-500 border-t-transparent rounded-full animate-spin"></div></div>';
  try {
    const { players } = await api('/players?teamId=' + teamId);
    const team = (state._adminTeams || []).find(t => t.id === teamId);
    playersBox.innerHTML = `
      <div class="flex flex-wrap justify-between items-center gap-2 mb-2">
        <div class="font-semibold text-slate-900">${team?.name || 'Team'} · ${players.length} players</div>
        <div class="flex flex-wrap gap-2">
          <button type="button" class="btn btn-primary text-xs" onclick="openPlayerForm(null, '${teamId}')">+ Add Player</button>
          <button type="button" class="btn btn-secondary text-xs text-red-600" onclick="deleteTeam('${teamId}','${(team?.name || '').replace(/'/g, "\\'")}')">Delete team</button>
        </div>
      </div>
      <div class="overflow-x-auto">
        <table class="w-full text-sm">
          <thead class="text-left text-slate-500"><tr>
            <th class="py-1 pr-2">#</th><th class="py-1 pr-2">Name</th><th class="py-1 pr-2">Pos</th><th class="py-1 text-center">Overall</th><th class="py-1 text-right">Edit</th>
          </tr></thead>
          <tbody>
            ${players.map(p => `
              <tr class="border-t border-slate-100 dark:border-slate-800">
                <td class="py-2 pr-2 font-mono cursor-pointer" onclick="navigate('player',{id:'${p.id}'})">${p.number || '—'}</td>
                <td class="py-2 pr-2 font-medium cursor-pointer text-pitch-700" onclick="navigate('player',{id:'${p.id}'})">${p.name}</td>
                <td class="py-2 pr-2 text-slate-500">${p.position}</td>
                <td class="py-2 text-center font-bold text-pitch-600">${p.overallRating?.toFixed(1) || '—'}</td>
                <td class="py-2 text-right">
                  <button type="button" class="text-xs text-slate-600 hover:underline" onclick="openPlayerForm('${p.id}', '${teamId}')">Edit</button>
                  <button type="button" class="text-xs text-pitch-600 hover:underline ml-2" onclick="openInvitePlayerLogin('${p.id}', '${teamId}')">${p.hasLogin ? (p.loginReady ? 'Has login' : 'Resend invite') : 'Invite to login'}</button>
                </td>
              </tr>`).join('') || '<tr><td colspan="5" class="py-4 text-center text-slate-500">No players — click Add Player</td></tr>'}
          </tbody>
        </table>
      </div>`;
  } catch (e) {
    playersBox.innerHTML = `<span class="text-red-500">${e.message}</span>`;
  }
}

async function saveTeamSport(teamId, sport) {
  try {
    await api('/teams/' + teamId, { method: 'PUT', body: JSON.stringify({ sport }) });
    state._sport = sport;
    toast('Sport updated');
    if (state.currentView) navigate(state.currentView);
  } catch (e) {
    if (e.status === 409 && confirm((e.message || 'Change sport?') + '\n\nOld stats stay stored and will be hidden.')) {
      try {
        await api('/teams/' + teamId, { method: 'PUT', body: JSON.stringify({ sport, confirmSportChange: true }) });
        state._sport = sport;
        toast('Sport updated');
        navigate(state.currentView || 'myteam');
        return;
      } catch (err) { toast(err.message, 'error'); }
    } else toast(e.message, 'error');
  }
}
window.saveTeamSport = saveTeamSport;

function openAddSportModal(teamId) {
  const teams = window._chromeTeams || [];
  const team = teams.find((t) => t.id === teamId) || {};
  const current = window.FXISports ? FXISports.normalizeSport(team.sport) : (team.sport || 'soccer');
  const sports = ['soccer', 'basketball', 'volleyball'];
  const start = sports.find((s) => s !== current) || 'basketball';
  const suggested = (sport) => `${team.name || 'Team'} ${sentenceCase(sport)}`;
  const modal = document.createElement('div');
  modal.className = 'fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4';
  modal.innerHTML = `<div class="card w-full max-w-md p-5">
    <h2 class="font-bold mb-1">Add a sport</h2>
    <p class="text-sm mb-3" style="color:var(--muted)">This creates a new dashboard for that sport. ${htmlEsc(team.name || 'This team')} stays ${sentenceCase(current)}. Next you will build that roster and share a join link.</p>
    <label class="label">Sport</label>
    <select id="add-sport-pick" class="input mb-3">
      ${sports.map((s) => `<option value="${s}"${s === start ? ' selected' : ''}>${sentenceCase(s)}</option>`).join('')}
    </select>
    <label class="label">Dashboard name</label>
    <input id="add-sport-name" class="input mb-4" value="${htmlEsc(suggested(start))}" />
    <div class="flex gap-2">
      <button type="button" class="btn btn-primary flex-1" id="add-sport-go">Create dashboard</button>
      <button type="button" class="btn btn-secondary" id="add-sport-close">Cancel</button>
    </div>
  </div>`;
  document.body.appendChild(typeof attachModalBackdropClose === 'function' ? attachModalBackdropClose(modal) : modal);
  const pick = modal.querySelector('#add-sport-pick');
  const nameInput = modal.querySelector('#add-sport-name');
  let nameTouched = false;
  nameInput.addEventListener('input', () => { nameTouched = true; });
  pick.addEventListener('change', () => {
    if (!nameTouched) nameInput.value = suggested(pick.value);
  });
  modal.querySelector('#add-sport-close').onclick = () => modal.remove();
  modal.querySelector('#add-sport-go').onclick = async () => {
    const sport = pick.value;
    const name = nameInput.value.trim();
    if (!name) { toast('Name the dashboard', 'error'); return; }
    const btn = modal.querySelector('#add-sport-go');
    btn.disabled = true;
    try {
      const res = await api('/teams', {
        method: 'POST',
        body: JSON.stringify({
          name,
          sport,
          sportProfile: true,
          ageGroup: team.ageGroup || '',
          region: team.region || '',
          state: team.state || '',
          city: team.city || '',
          coachName: team.coachName || (state.user && state.user.name) || '',
          color: team.color || '#16a34a',
          orgId: team.orgId || (state.user && state.user.orgId) || ''
        })
      });
      const created = res.team;
      if (!created || !created.id) throw new Error('Team was not created');
      if (state.user) {
        const ids = new Set([state.user.teamId, ...(state.user.teamIds || []), ...(res.teamIds || []), created.id].filter(Boolean));
        state.user.teamIds = [...ids];
      }
      setCoachActiveTeamId(created.id);
      state._sport = window.FXISports ? FXISports.normalizeSport(created.sport || sport) : sport;
      state._rosterSetup = created.id;
      modal.remove();
      if (typeof refreshChromeTeams === 'function') await refreshChromeTeams();
      toast(sentenceCase(sport) + ' dashboard ready');
      navigate('roster');
    } catch (e) {
      btn.disabled = false;
      toast(e.message || 'Could not add sport', 'error');
    }
  };
}
window.openAddSportModal = openAddSportModal;

const TEAM_GRANT_UI = {
  scorekeeper: {
    title: 'Scorekeeper(s)',
    path: 'scorekeepers',
    flag: 'scorekeeper',
    blurb: 'Appointed parents can enter Match Day stats for this team only. They cannot edit the roster, billing, or team settings.'
  },
  rosterEditor: {
    title: 'Roster Editor(s)',
    path: 'roster-editors',
    flag: 'rosterEditor',
    blurb: 'Appointed parents can add and edit players on this roster. They cannot remove players, change billing, or edit formations.'
  },
  formationEditor: {
    title: 'Formation Editor(s)',
    path: 'formation-editors',
    flag: 'formationEditor',
    blurb: 'Appointed parents can build and update this team’s formations. They cannot edit the roster or Match Day stats.'
  }
};

async function openTeamGrantModal(teamId, kind) {
  const spec = TEAM_GRANT_UI[kind] || TEAM_GRANT_UI.scorekeeper;
  try {
    const data = await api('/teams/' + teamId + '/' + spec.path);
    const rows = data.parents || [];
    const modal = document.createElement('div');
    modal.className = 'fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4';
    modal.innerHTML = `<div class="card w-full max-w-md" onclick="event.stopPropagation()">
      <h2 class="font-bold mb-2">${spec.title}</h2>
      <p class="text-xs mb-3" style="color:var(--muted)">${spec.blurb}</p>
      ${rows.length ? rows.map((p) => `<label class="flex items-center gap-2 text-sm py-1"><input type="checkbox" data-grant="${p.id}" ${p[spec.flag] ? 'checked' : ''}/> ${htmlEsc(p.name || p.email)}</label>`).join('') : '<p class="text-sm">No parents are linked to this team yet.</p>'}
      <div class="flex gap-2 mt-4"><button type="button" class="btn btn-primary flex-1" id="grant-save">Save</button><button type="button" class="btn btn-secondary" id="grant-close">Close</button></div>
    </div>`;
    document.body.appendChild(modal);
    modal.querySelector('#grant-close').onclick = () => modal.remove();
    modal.querySelector('#grant-save').onclick = async () => {
      const boxes = [...modal.querySelectorAll('[data-grant]')];
      try {
        for (const box of boxes) {
          const body = { userId: box.getAttribute('data-grant') };
          body[spec.flag] = box.checked;
          await api('/teams/' + teamId + '/' + spec.path, { method: 'POST', body: JSON.stringify(body) });
        }
        toast(spec.title + ' updated');
        modal.remove();
      } catch (e) { toast(e.message, 'error'); }
    };
  } catch (e) { toast(e.message, 'error'); }
}
async function openScorekeeperModal(teamId) { return openTeamGrantModal(teamId, 'scorekeeper'); }
window.openScorekeeperModal = openScorekeeperModal;
window.openTeamGrantModal = openTeamGrantModal;

function showParentPayModal(message) {
  if (document.getElementById('parent-pay-modal')) return;
  const modal = document.createElement('div');
  modal.id = 'parent-pay-modal';
  modal.className = 'fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4';
  modal.innerHTML = `<div class="card w-full max-w-md p-5">
    <h2 class="font-bold mb-2">Parent subscription</h2>
    <p class="text-sm mb-3">$6.99/mo covers you and every player you have linked on independent teams. Club codes are not charged. There is no automatic free trial.</p>
    <p class="text-sm mb-3" style="color:var(--muted)">${htmlEsc(message || '')}</p>
    <div class="flex gap-2"><button type="button" class="btn btn-primary flex-1" id="pay-go">Add payment method</button><button type="button" class="btn btn-secondary" id="pay-close">Not now</button></div>
  </div>`;
  document.body.appendChild(modal);
  modal.querySelector('#pay-close').onclick = () => modal.remove();
  modal.querySelector('#pay-go').onclick = async () => {
    try {
      const res = await api('/billing/parent-checkout', { method: 'POST', body: '{}' });
      if (res.url) window.location.href = res.url;
    } catch (e) { toast(e.message, 'error'); }
  };
}
window.showParentPayModal = showParentPayModal;

function showIndependentTeamForm() {
  const host = document.getElementById('login-modal');
  if (!host) return;
  host.classList.remove('hidden');
  host.classList.add('flex');
  setLoginModalOpen(true);
  const box = host.querySelector('.card');
  if (!box || document.getElementById('ind-team-form')) return;
  const form = document.createElement('form');
  form.id = 'ind-team-form';
  form.className = 'mt-4 space-y-2';
  form.innerHTML = `
    <h3 class="font-semibold text-sm">Create your free team</h3>
    <p class="text-xs" style="color:var(--muted)">Core tools are free for coaches, players, and families. No pop-up ads.</p>
    <input class="input" name="teamName" placeholder="Team name" required />
    <input class="input" name="coachName" placeholder="Your name" required />
    <input class="input" name="email" type="email" placeholder="Email" required />
    <input class="input" name="password" type="password" placeholder="Password" required />
    <select class="input" name="sport"><option value="soccer">Soccer</option><option value="basketball">Basketball</option><option value="volleyball">Volleyball</option></select>
    <button class="btn btn-primary w-full" type="submit">Create team</button>`;
  form.onsubmit = async (e) => {
    e.preventDefault();
    const fd = new FormData(form);
    try {
      const res = await api('/public/independent-team', { method: 'POST', body: JSON.stringify(Object.fromEntries(fd.entries())) });
      if (res.token) { state.token = res.token; localStorage.setItem('ss_token', res.token); }
      if (res.user) state.user = res.user;
      hideLogin();
      navigate('myteam');
    } catch (err) { toast(err.message, 'error'); }
  };
  box.appendChild(form);
}
window.showIndependentTeamForm = showIndependentTeamForm;

function openEditTeamModal(teamId) {
  closeOrgRowMenus();
  const id = teamId || document.getElementById('adm-team')?.value;
  teamId = id;
  const team = (state._adminTeams || []).find(t => t.id === teamId);
  if (!team) return;
  const existing = document.getElementById('edit-team-modal');
  if (existing) existing.remove();
  const modal = document.createElement('div');
  modal.id = 'edit-team-modal';
  modal.className = 'fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4';
  modal.innerHTML = `
    <div class="card w-full max-w-md p-6 shadow-2xl">
      <h2 class="text-lg font-bold mb-4">Edit Team</h2>
      <div class="space-y-3">
        <div><label class="label">Name</label><input id="et-name" class="input" value="${team.name || ''}" /></div>
        <div class="grid grid-cols-2 gap-2">
          <div><label class="label">Age Group</label><input id="et-age" class="input" value="${team.ageGroup || ''}" /></div>
          <div><label class="label">Region</label><input id="et-region" class="input" value="${team.region || ''}" /></div>
        </div>
        <div><label class="label">Coach Name</label><input id="et-coach" class="input" value="${team.coachName || ''}" /></div>
        <div><label class="label">Leagues (comma-separated)</label><input id="et-leagues" class="input" value="${(team.leagues || []).join(', ')}" /></div>
        <div><label class="label">Color</label><input id="et-color" type="color" class="input h-10 p-1" value="${team.color || '#16a34a'}" /></div>
        <div><label class="label">Sport</label>
          <select id="et-sport" class="input">
            ${['soccer','basketball','volleyball'].map((s) => `<option value="${s}"${(team.sport||'soccer')===s?' selected':''}>${sentenceCase(s)}</option>`).join('')}
          </select>
        </div>
        ${state.user?.role === 'admin' ? `<label class="flex items-center gap-2 text-sm"><input id="et-free" type="checkbox" ${team.adminFreeAccess ? 'checked' : ''}/> Free access for parents on this independent team</label>` : ''}
      </div>
      <div class="flex gap-2 mt-4">
        <button type="button" class="btn btn-primary flex-1" id="et-save">Save</button>
        <button type="button" class="btn btn-secondary" onclick="document.getElementById('edit-team-modal').remove()">Cancel</button>
      </div>
    </div>`;
  document.body.appendChild(attachModalBackdropClose(modal));
  document.getElementById('et-save').onclick = async () => {
    try {
      await api('/teams/' + teamId, {
        method: 'PUT',
        body: JSON.stringify({
          name: document.getElementById('et-name').value.trim(),
          ageGroup: document.getElementById('et-age').value.trim(),
          region: document.getElementById('et-region').value.trim(),
          coachName: document.getElementById('et-coach').value.trim(),
          leagues: document.getElementById('et-leagues').value,
          color: document.getElementById('et-color').value,
          sport: document.getElementById('et-sport')?.value || 'soccer',
          ...(state.user?.role === 'admin' ? { adminFreeAccess: !!document.getElementById('et-free')?.checked } : {})
        })
      });
      toast('Team updated');
      modal.remove();
      reloadAdmin();
    } catch (e) { toast(e.message, 'error'); }
  };
}

async function deleteTeam(id, name) {
  if (!confirm(`Delete team "${name}" and all its players & coach logins?`)) return;
  try {
    await api(`/teams/${id}`, { method: 'DELETE' });
    toast('Team deleted');
    reloadAdmin();
  } catch (e) { toast(e.message, 'error'); }
}

async function deleteUser(id, username) {
  if (!confirm(`Delete user "${username}"?`)) return;
  try {
    await api(`/users/${id}`, { method: 'DELETE' });
    toast('User deleted');
    reloadAdmin();
  } catch (e) { toast(e.message, 'error'); }
}

async function reseedDB() {
  if (!confirm('This will wipe all current data and restore the demo seed. Continue?')) return;
  try {
    await api('/admin/reseed', { method: 'POST' });
    toast('Database reseeded');
    reloadAdmin();
  } catch (e) {
    toast(e.message, 'error');
  }
}

// ---------- Boot ----------

function showContactUs() {
  const existing = document.getElementById('bug-modal');
  if (existing) existing.remove();
  const modal = document.createElement('div');
  modal.id = 'bug-modal';
  modal.className = 'fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4';
  modal.innerHTML = `
    <div class="card w-full max-w-md p-6 shadow-2xl" style="border-radius:8px">
      <h2 class="text-lg font-bold mb-1" style="color:var(--fg)">Contact Us</h2>
      <p class="text-sm mb-3" style="color:var(--muted)">Choose what you need. System admins see this under Issues and Feature Request.</p>
      ${state.user ? '' : `<label class="label" for="bug-email">Email</label>
      <input id="bug-email" class="input mb-3" type="email" required placeholder="name@email.com" />`}
      <label class="label" for="contact-kind">What is this about</label>
      <select id="contact-kind" class="input mb-3">
        <option value="issue">Report an issue</option>
        <option value="feature">Request a feature</option>
      </select>
      <label class="label" for="bug-comment">Details</label>
      <textarea id="bug-comment" class="input mb-3" rows="5" placeholder="What happened, or what you would like added..."></textarea>
      <label class="label" for="bug-photo">Photo (optional)</label>
      <input id="bug-photo" class="input mb-1" type="file" accept="image/jpeg,image/png,.jpg,.jpeg,.png" />
      <p class="text-xs mb-3" style="color:var(--muted)">A screenshot of the problem helps. JPG or PNG.</p>
      <div class="flex gap-2">
        <button type="button" class="btn btn-primary flex-1" onclick="submitContactUs()">Submit</button>
        <button type="button" class="btn btn-secondary" onclick="document.getElementById('bug-modal')?.remove()">Cancel</button>
      </div>
    </div>`;
  document.body.appendChild(attachModalBackdropClose(modal));
}
function showBugReport() { showContactUs(); }
async function submitContactUs() {
  const comment = document.getElementById('bug-comment')?.value?.trim() || '';
  if (comment.length < 5) { toast('Please add more detail', 'error'); return; }
  const email = document.getElementById('bug-email')?.value?.trim() || '';
  const kind = document.getElementById('contact-kind')?.value === 'feature' ? 'feature' : 'issue';
  const file = document.getElementById('bug-photo')?.files?.[0];
  try {
    let image;
    if (file) {
      if (!/^image\/(jpeg|jpg|png)$/i.test(file.type) && !/\.(jpe?g|png)$/i.test(file.name)) {
        toast('Use a JPG or PNG photo', 'error');
        return;
      }
      const payload = await shrinkImageFileForUpload(file, 1600);
      image = payload.contentBase64;
    }
    await api('/bugs', { method: 'POST', body: JSON.stringify({ comment, email, kind, image, path: state.currentView || location.pathname }) });
    toast(kind === 'feature' ? 'Feature request sent — thank you' : 'Report submitted — thank you');
    document.getElementById('bug-modal')?.remove();
  } catch (e) { toast(e.message, 'error'); }
}
async function submitBugReport() { return submitContactUs(); }

async function init() {
  // Bind static splash form (in index.html) so Enter + submit always work
  function bindLoginForm(form) {
    if (!form || form.dataset.boundLogin === '1') return;
    form.dataset.boundLogin = '1';
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      e.stopPropagation();
      doLogin(e);
    });
    form.querySelectorAll('input').forEach((inp) => {
      inp.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          doLogin(e);
        }
      });
    });
  }
  bindLoginForm(document.getElementById('splash-login-form'));
  bindLoginForm(document.getElementById('login-form'));
  document.addEventListener('keydown', (e) => {
    if (e.key !== '[') return;
    const t = e.target;
    if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)) return;
    if (!state.user) return;
    toggleNavCollapsed();
  });
  // Re-bind after home re-renders the splash form
  const _origRenderHome = typeof renderHome === 'function' ? renderHome : null;

  try {
    await checkAuth();
    await refreshChromeTeams();
  } catch (e) {
    console.warn('checkAuth failed', e);
  }
  if (state.user && state.user.mustChangePassword) {
    try { renderNav(); } catch (_) {}
    try { updateAuthUI(); } catch (_) {}
    renderMustChangePassword();
    return;
  }
  if (typeof coachNeedsEmailVerify === 'function' && coachNeedsEmailVerify()) {
    try { renderNav(); } catch (_) {}
    try { updateAuthUI(); } catch (_) {}
    renderVerifyEmail();
    return;
  }
  if (await applyBillingClaim()) return;
  if (await applyInvoiceQuery()) return;
  try { renderNav(); } catch (e) { console.warn(e); }
  try { updateAuthUI(); } catch (e) { console.warn(e); }

  const path = location.pathname || '';
  const shareMatch = path.match(/^\/share\/([a-zA-Z0-9]+)/);
  try {
    if (path === '/reset' || path.startsWith('/reset')) {
      navigate('reset', { token: new URLSearchParams(location.search).get('token') || '' });
    } else if (path === '/forgot-password' || path.startsWith('/forgot')) {
      navigate('forgot');
    } else if (path === '/guide' || path.startsWith('/guide')) {
      const phone = window.matchMedia('(max-width: 900px)').matches;
      if (state.user && phone) {
        try { history.replaceState({}, '', '/'); } catch (_) {}
        goHomeDashboard();
      } else {
        navigate('guide');
      }
    } else if (path === '/events/manage' || path.startsWith('/events/manage')) {
      navigate('eventmanage', { token: new URLSearchParams(location.search).get('token') || '' });
    } else if (path.match(/^\/events\/[^/]+/)) {
      const slug = decodeURIComponent(path.split('/')[2] || '');
      navigate('event', { slug });
    } else if (shareMatch) {
      navigate('share', { token: shareMatch[1] });
    } else if (state.user) {
      let restored = null;
      try { restored = JSON.parse(sessionStorage.getItem('ss_app_view') || 'null'); } catch (_) {}
      const phone = window.matchMedia('(max-width: 900px)').matches;
      if (restored && restored.view && restored.view !== 'home' && !(phone && restored.view === 'guide')) navigate(restored.view, restored.params || {});
      else goHomeDashboard();
    } else {
      // Keep static login gate if present; still call home to refresh
      navigate('home');
      const joinCode = new URLSearchParams(location.search).get('join');
      if (joinCode && typeof openTeamCodeModal === 'function') {
        try { history.replaceState({}, '', location.pathname); } catch (_) {}
        openTeamCodeModal(joinCode);
      }
    }
  } catch (e) {
    console.error('boot navigate', e);
  }
}

// Expose handlers for inline onclick (some browsers / CSP edge cases)
window.navigate = navigate;
window.doLogin = doLogin;
window.togglePwVis = togglePwVis;
window.toggleUserMenu = toggleUserMenu;
window.closeUserMenu = closeUserMenu;
window.closeCardViewModal = closeCardViewModal;
window.exportMyRecord = exportMyRecord;
window.saveStatCardPdfExport = saveStatCardPdfExport;
window.closeStatCardExportPopup = closeStatCardExportPopup;
window.toggleTeamMenu = toggleTeamMenu;
window.enhanceSelects = enhanceSelects;

try {
  enhanceSelects(document);
  new MutationObserver(() => enhanceSelects(document)).observe(document.body, { childList: true, subtree: true });
} catch (_) {}
window.selectChromeTeam = selectChromeTeam;
window.showLogin = showLogin;
window.showLoginForm = showLoginForm;
window.completeLoginSession = completeLoginSession;
window.showForgotForm = showForgotForm;
window.submitForgotPassword = submitForgotPassword;
window.submitResetPassword = submitResetPassword;
window.resendInvite = resendInvite;
window.filterAdminUsersList = filterAdminUsersList;
window.openInvitePlayerLogin = openInvitePlayerLogin;
window.sendPasswordResetEmail = sendPasswordResetEmail;
window.hideLogin = hideLogin;
window.logout = logout;
window.renderGuide = renderGuide;
window.goHomeDashboard = goHomeDashboard;
window.renderNav = renderNav;
window.showRegister = showRegister;
window.showInvitedHelp = showInvitedHelp;
window.toggleMobileNav = toggleMobileNav;
window.openRateModal = openRateModal;
window.submitRate = submitRate;
window.onRateMainInput = onRateMainInput;
window.openRateSubSheet = openRateSubSheet;
window.closeRateSubSheet = closeRateSubSheet;
window.saveRateSubSheet = saveRateSubSheet;
window.runCompareChart = runCompareChart;
window.updateInlineCompare = updateInlineCompare;
window.viewTradingCard = viewTradingCard;
window.openPlayerStatCard = openPlayerStatCard;
window.renderChangelog = renderChangelog;
window.getCoachActiveTeamId = getCoachActiveTeamId;
window.renderCoachTeamSwitcher = renderCoachTeamSwitcher;
window.switchCoachTeam = switchCoachTeam;
window.openBioFitnessEditor = openBioFitnessEditor;
window.renderSpeedCharts = renderSpeedCharts;
window.renderRoster = renderRoster;
window.adminResetPassword = adminResetPassword;
window.coachLinkParent = coachLinkParent;
window.setSlotComment = setSlotComment;
window.openSlotNoteModal = openSlotNoteModal;
window.saveSlotNoteFromModal = saveSlotNoteFromModal;
window.showSlotNote = showSlotNote;
window.renderGameStats = renderGameStats;
window.renderMatchDay = renderMatchDay;
window.roleCanMatchDayStats = roleCanMatchDayStats;
window.updateMatchDayScoreboardFromDom = updateMatchDayScoreboardFromDom;
window.loadGameStatsPanel = loadGameStatsPanel;
window.savePlayerGameStat = savePlayerGameStat;
window.openUserEditModal = openUserEditModal;
window.saveUserEdit = saveUserEdit;
window.uploadPlayerPhoto = uploadPlayerPhoto;
window.showContactUs = showContactUs;
window.submitContactUs = submitContactUs;
window.showBugReport = showBugReport;
window.submitBugReport = submitBugReport;
window.saveAdminPassword = saveAdminPassword;
window.grantExtraRole = grantExtraRole;
window.grantExtraRoleOnUser = grantExtraRoleOnUser;
window.inviteOrgAdminToOrg = inviteOrgAdminToOrg;
window.saveOrgName = saveOrgName;
window.deleteOrganization = deleteOrganization;
window.onOrgManageChange = onOrgManageChange;
window.onGrantRoleChange = onGrantRoleChange;
window.switchActiveRole = switchActiveRole;
window.applySavedLineupToGame = applySavedLineupToGame;
window.deleteSavedLineup = deleteSavedLineup;
window.showPlayerLineupView = showPlayerLineupView;
window.saveGotSportViewerLink = saveGotSportViewerLink;
window.saveScheduleViewerLinks = saveScheduleViewerLinks;
window.addScheduleViewerLinkRow = addScheduleViewerLinkRow;
window.removeScheduleViewerLinkRow = removeScheduleViewerLinkRow;
window.toggleScheduleEdit = toggleScheduleEdit;
window.setScheduleSort = setScheduleSort;
window.cancelScheduleGame = cancelScheduleGame;
window.restoreScheduleGame = restoreScheduleGame;
window.openContactPhoto = openContactPhoto;
window.saveScheduleGameWhen = saveScheduleGameWhen;
window.patchScheduleGame = patchScheduleGame;
window.saveCurrentLineup = saveCurrentLineup;
window.editManualGameScore = editManualGameScore;
window.saveManualGameScore = saveManualGameScore;
window.closeManualScoreModal = closeManualScoreModal;
window.addLineupMarker = addLineupMarker;
window.startMarkerDrag = startMarkerDrag;
window.startArrowAim = startArrowAim;
window.renderLineupMarkers = renderLineupMarkers;
window.loadLineupDrawing = loadLineupDrawing;
window.toggleLineupDraw = toggleLineupDraw;
window.clearLineupDraw = clearLineupDraw;
window.toggleLineupRail = toggleLineupRail;
window.pickCustomPos = pickCustomPos;
window.copyCommentsFromLast = copyCommentsFromLast;
window.renderRate = renderRate;
window.renderCompare = renderCompare;

init();


// ---------- Registration ----------
function showInvitedHelp() {
  const existing = document.getElementById('register-modal');
  if (existing) existing.remove();
  const modal = document.createElement('div');
  modal.id = 'register-modal';
  modal.className = 'fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4';
  modal.innerHTML = `
    <div class="card w-full max-w-md p-6 shadow-2xl">
      <h2 class="text-xl font-bold mb-1">I was invited</h2>
      <p class="text-sm mb-4" style="color:var(--muted)">Open the set-password link in your invite email. If you already chose a password, sign in. Clubs start from Start club — there is no public sign-up quiz.</p>
      <div class="flex flex-col gap-2">
        <button type="button" class="btn btn-primary" onclick="document.getElementById('register-modal').remove();showLogin();">Sign in</button>
        <button type="button" class="btn btn-secondary" onclick="document.getElementById('register-modal').remove();showForgotForm();">Resend password email</button>
        <button type="button" class="btn btn-secondary" onclick="document.getElementById('register-modal').remove()">Close</button>
      </div>
    </div>`;
  document.body.appendChild(attachModalBackdropClose(modal));
}

function showRegister() {
  showInvitedHelp();
}

async function loadRegStates() {
  try {
    const data = await api('/register/options');
    const sel = document.getElementById('reg-state');
    sel.innerHTML = (data.states || ['TX']).map(st => `<option value="${st}">${st}</option>`).join('');
    await loadRegOrgs();
  } catch (e) { console.error(e); }
}

async function loadRegOrgs() {
  const state = document.getElementById('reg-state')?.value;
  const data = await api('/register/options?state=' + encodeURIComponent(state || ''));
  const sel = document.getElementById('reg-org');
  sel.innerHTML = '<option value="">Select club…</option>' + (data.orgs || []).map(o => `<option value="${o.id}">${o.name}</option>`).join('');
  document.getElementById('reg-coach').innerHTML = '';
  document.getElementById('reg-team').innerHTML = '';
}

async function loadRegCoaches() {
  const orgId = document.getElementById('reg-org')?.value;
  if (!orgId) return;
  const data = await api('/register/options?orgId=' + encodeURIComponent(orgId));
  document.getElementById('reg-coach').innerHTML = '<option value="">Select coach…</option>' +
    (data.coaches || []).map(c => `<option value="${c.id}">${c.name}</option>`).join('');
  document.getElementById('reg-team').innerHTML = '<option value="">Select team…</option>' +
    (data.teams || []).map(t => `<option value="${t.id}">${t.name} (${t.ageGroup || ''})</option>`).join('');
  const psel = document.getElementById('reg-player');
  if (psel) psel.innerHTML = '<option value="">Select player…</option>' +
    (data.players || []).map(pl => `<option value="${pl.id}">${pl.name} (#${pl.number || '—'})</option>`).join('');
}

function onRegRoleChange() {
  const role = document.getElementById('reg-role')?.value;
  const coachWrap = document.getElementById('reg-coach-wrap');
  const teamWrap = document.getElementById('reg-team-wrap');
  const playerWrap = document.getElementById('reg-player-wrap');
  if (role === 'coach') {
    coachWrap?.classList.add('hidden');
    teamWrap?.classList.remove('hidden');
    playerWrap?.classList.add('hidden');
  } else if (role === 'parent' || role === 'team_manager') {
    coachWrap?.classList.remove('hidden');
    teamWrap?.classList.remove('hidden');
    playerWrap?.classList.remove('hidden');
  } else {
    coachWrap?.classList.remove('hidden');
    teamWrap?.classList.add('hidden');
    playerWrap?.classList.add('hidden');
  }
}

async function submitRegister() {
  const msg = document.getElementById('reg-msg');
  const payload = {
    role: document.getElementById('reg-role').value,
    name: document.getElementById('reg-name').value.trim(),
    email: document.getElementById('reg-email').value.trim(),
    password: document.getElementById('reg-pass').value,
    orgId: document.getElementById('reg-org').value,
    coachId: document.getElementById('reg-coach')?.value || null,
    teamId: document.getElementById('reg-team')?.value || null,
    playerId: document.getElementById('reg-player')?.value || null
  };
  try {
    const res = await api('/register', { method: 'POST', body: JSON.stringify(payload) });
    msg.innerHTML = `<span class="text-pitch-700">${res.message}</span>`;
    toast(res.message);
    setTimeout(() => document.getElementById('register-modal')?.remove(), 2500);
  } catch (e) {
    msg.innerHTML = `<span class="text-red-600">${e.message}</span>`;
  }
}

async function loadPendingRegistrations() {
  try {
    const res = await api('/registrations/pending');
    return res.pending || [];
  } catch { return []; }
}

async function approveRegistration(id) {
  try {
    await api('/registrations/' + id + '/approve', { method: 'POST', body: '{}' });
    toast('Registration approved');
    if (state.currentView === 'myteam') navigate('myteam');
    else if (state.currentView === 'admin') reloadAdmin();
  } catch (e) { toastApiError(e); }
}

async function rejectRegistration(id) {
  if (!confirm('Reject this registration?')) return;
  try {
    await api('/registrations/' + id + '/reject', { method: 'POST', body: '{}' });
    toast('Rejected');
    if (state.currentView === 'myteam') navigate('myteam');
    else if (state.currentView === 'admin') reloadAdmin();
  } catch (e) { toast(e.message, 'error'); }
}

function renderPendingBox(pending, title) {
  if (!pending?.length) return '';
  return `
    <div class="card p-4 mb-6 border border-amber-300 bg-amber-50">
      <h2 class="font-bold text-amber-900 mb-2">${title} (${pending.length})</h2>
      <div class="space-y-2">
        ${pending.map(p => `
          <div class="flex flex-wrap items-center justify-between gap-2 p-2 rounded-lg bg-white border border-amber-200">
            <div class="text-sm">
              <div class="font-semibold text-slate-900">${p.name} · ${p.role}</div>
              <div class="text-xs text-slate-500">${p.email}</div>
            </div>
            <div class="flex gap-1">
              <button type="button" class="btn btn-primary text-xs" onclick="approveRegistration('${p.id}')">Approve</button>
              <button type="button" class="btn btn-secondary text-xs" onclick="rejectRegistration('${p.id}')">Reject</button>
            </div>
          </div>
        `).join('')}
      </div>
    </div>`;
}

function ordinalPlace(n) {
  const x = Number(n) || 0;
  const v = x % 100;
  if (v >= 11 && v <= 13) return x + 'th';
  const ones = x % 10;
  if (ones === 1) return x + 'st';
  if (ones === 2) return x + 'nd';
  if (ones === 3) return x + 'rd';
  return x + 'th';
}

function playerSpeedSortKey(p) {
  const f = (p && p.fitness) || {};
  const yd40 = Number(f.sprint40YdSec);
  if (Number.isFinite(yd40) && yd40 > 0) return { k: 0, t: yd40 };
  const yd100 = Number(f.sprint100YdSec);
  if (Number.isFinite(yd100) && yd100 > 0) return { k: 1, t: yd100 };
  const mile = Number(f.mile1Min);
  if (Number.isFinite(mile) && mile > 0) return { k: 2, t: mile };
  const pace = Number(p && p.attributes && p.attributes.pace);
  if (Number.isFinite(pace)) return { k: 3, t: -pace };
  return { k: 9, t: 0 };
}

function playerSpeedTimeLabel(p) {
  const f = (p && p.fitness) || {};
  const parts = [];
  if (f.sprint40YdSec != null && Number(f.sprint40YdSec) > 0) {
    parts.push(Number(f.sprint40YdSec).toFixed(2) + 's 40');
  }
  if (f.sprint100YdSec != null && Number(f.sprint100YdSec) > 0) {
    parts.push(Number(f.sprint100YdSec).toFixed(2) + 's 100');
  }
  if (f.mile1Min != null && Number(f.mile1Min) > 0) {
    parts.push(formatMinSec(f.mile1Min) + ' mi');
  }
  return parts.join(' · ');
}

function rosterSpeedRank(player, roster) {
  const mine = playerSpeedSortKey(player);
  if (mine.k > 2) return null;
  const pool = (roster || []).filter((p) => playerSpeedSortKey(p).k === mine.k);
  pool.sort((a, b) => playerSpeedSortKey(a).t - playerSpeedSortKey(b).t);
  const idx = pool.findIndex((p) => p.id === player.id);
  if (idx < 0 || pool.length < 2) return null;
  const metric = mine.k === 0 ? '40-yard' : mine.k === 1 ? '100-yard' : '1-mile';
  return { place: idx + 1, of: pool.length, metric };
}

function formatSpeedCard(player, teamPlayers) {
  const sa = player.speedAnalysis || null;
  const pace = player.attributes?.pace;
  const all = teamPlayers || [];
  const teamPaces = all.map(p => p.attributes?.pace).filter(v => v != null);
  const teamAvg = teamPaces.length ? (teamPaces.reduce((a,b)=>a+b,0)/teamPaces.length) : null;
  const fit = player.fitness || {};
  const bio = player.bio || {};
  const ranked = all
    .filter((p) => playerSpeedSortKey(p).k < 9)
    .map((p) => {
      const sk = playerSpeedSortKey(p);
      return {
        id: p.id,
        name: p.name,
        pace: p.attributes?.pace,
        timeLabel: playerSpeedTimeLabel(p),
        k: sk.k,
        t: sk.t
      };
    })
    .sort((a, b) => (a.k - b.k) || (a.t - b.t));
  const timed = ranked.filter((r) => r.k <= 2);
  const tMin = timed.length ? Math.min(...timed.map((r) => r.t)) : 0;
  const tMax = timed.length ? Math.max(...timed.map((r) => r.t)) : 1;
  window._speedChartData = { player, ranked, sa, teamAvg };

  const paceRows = ranked.length
    ? ranked.map((r) => {
        const you = r.id === player.id;
        const youTag = you && !(state.user && roleCanCoachTools(state.user.role)) ? ' (you)' : '';
        let fill = 50;
        if (r.k <= 2 && tMax > tMin) {
          fill = 38 + 62 * ((tMax - r.t) / (tMax - tMin));
        } else {
          fill = Math.max(0, Math.min(100, Number(r.pace) || 0));
        }
        const lab = (r.name.split(' ')[0] || 'Player') + youTag;
        const timeBit = r.timeLabel || (r.pace != null ? 'Pace ' + Math.round(r.pace) : '—');
        return `<div class="ss-meter">
          <div class="ss-meter-lab" style="${you ? 'color:#86efac' : ''}">${htmlEsc(lab)}<div class="text-[10px] font-normal" style="color:${you ? '#86efac' : 'var(--muted)'}">${htmlEsc(timeBit)}</div></div>
          <div class="ss-meter-track"><div class="ss-meter-fill" style="width:${Math.max(6, Math.min(100, fill))}%;${you ? '' : 'background:rgba(34,211,238,0.45)'}"></div></div>
          <div class="ss-meter-val">${htmlEsc(timeBit.split(' · ')[0] || '—')}</div>
        </div>`;
      }).join('')
    : '<p class="text-xs" style="color:#94a3b8">No teammate pace data yet.</p>';

  let peerHtml = '<p class="text-xs" style="color:#94a3b8">Add a 1-mile time to unlock this comparison.</p>';
  if (sa?.vsPeers) {
    const youMin = Number(sa.vsPeers.playerMin) || 0;
    const typMin = Number(sa.vsPeers.peerAvgMin) || 0;
    const maxMin = Math.max(youMin, typMin, 0.01);
    const row = (lab, min, you) => {
      const pct = Math.max(6, Math.min(100, (min / maxMin) * 100));
      return `<div class="mb-3">
        <div class="flex justify-between gap-2 mb-1">
          <span class="ss-meter-lab" style="width:auto;${you ? 'color:#86efac' : ''}">${lab}</span>
          <span class="ss-meter-val">${min} min</span>
        </div>
        <div class="ss-meter-track"><div class="ss-meter-fill" style="width:${pct}%;${you ? '' : 'background:rgba(34,211,238,0.45)'}"></div></div>
      </div>`;
    };
    const mileWho = (state.user && roleCanCoachTools(state.user.role))
      ? ((player.name || 'Player').split(' ')[0] + ' ' + youMin + ' min')
      : ('you ' + youMin + ' min');
    const mileLab = (state.user && roleCanCoachTools(state.user.role))
      ? ((player.name || 'Player').split(' ')[0] + ' 1-mile')
      : 'Your 1-mile time';
    peerHtml = `
      <p class="text-xs mb-3" style="color:#86efac">${sa.vsPeers.label} · ${mileWho} vs club target ~${typMin} min</p>
      ${row(mileLab, youMin, true)}
      ${row('Club age/gender target', typMin, false)}`;
  }

  const vsTeam = teamAvg != null && pace != null
    ? `<div class="text-xs mt-0.5" style="color:${pace >= teamAvg ? '#86efac' : '#94a3b8'}">${pace >= teamAvg ? 'At/above team' : 'Below team'} (${pace >= teamAvg ? '+' : ''}${(pace - teamAvg).toFixed(0)})</div>`
    : '';
  const rank = rosterSpeedRank(player, all);
  const rankLine = rank
    ? `<div class="text-xs mt-1" style="color:#86efac">${ordinalPlace(rank.place)} of ${rank.of} on this roster (${rank.metric})</div>`
    : '';

  return `
    <div class="card team-panel p-5">
      <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div class="font-display text-sm font-semibold uppercase tracking-widest" style="color:#22d3ee">Speed & fitness</div>
      </div>
      <p class="text-xs mb-4" style="color:#94a3b8">Timed tests on a measured track (400m preferred). Warm up first. Pace and Stamina move only after a test is saved. 99 is rare — strong travel times usually land in the 70s–80s.</p>
      <div class="focus-tile mb-4">
        <div class="lab">Team avg pace</div>
        <div class="val">${teamAvg != null ? Math.round(teamAvg) : '—'}</div>
        ${vsTeam}
        ${rankLine}
      </div>
      <div class="focus-tile mb-3">
        <div class="lab mb-1">Teammate speed (by time)</div>
        <p class="text-xs mb-3" style="color:#94a3b8">Sorted by 40-yard, then 100-yard, then mile. Bar length follows those times, not the Pace 0–99.</p>
        ${paceRows}
      </div>
      <div class="focus-tile mb-3">
        <div class="lab mb-1">1-mile vs club age/gender target</div>
        <p class="text-xs mb-3" style="color:#94a3b8">Foundation XI target for age and gender — not a national table. Time in minutes — lower is faster. Longer bar = more minutes.</p>
        ${peerHtml}
      </div>
      <div class="text-xs grid grid-cols-2 gap-1" style="color:#94a3b8">
        <div>1 mile: ${formatMinSec(fit.mile1Min)}</div>
        <div>2 mile: ${formatMinSec(fit.mile2Min)}</div>
        <div>3 mile: ${formatMinSec(fit.mile3Min)}</div>
        <div>100 yd: ${fit.sprint100YdSec != null ? fit.sprint100YdSec + ' s' : '—'}</div>
        <div>40 yd: ${fit.sprint40YdSec != null ? fit.sprint40YdSec + ' s' : '—'}</div>
        <div>Beep: ${fit.beepTestLevel != null ? fit.beepTestLevel : '—'}</div>
      </div>
      <div class="text-xs mt-2" style="color:#64748b">Bio: ${bio.gender || '—'} · ${bio.heightIn != null ? bio.heightIn + ' in' : '—'} · ${bio.weightLb != null ? bio.weightLb + ' lb' : '—'} · age ${player.age ?? '—'}</div>
    </div>`;
}

function renderSpeedCharts() {
  /* Pace charts are HTML meters in formatSpeedCard — keep as no-op for callers. */
}

async function openBioFitnessEditor(playerId) {
  let player = window._viewPlayer;
  if (!player || player.id !== playerId) {
    try { player = (await api('/players/' + playerId)).player; } catch (e) { toast(e.message, 'error'); return; }
  }
  const bio = player.bio || {};
  const fit = player.fitness || {};
  const existing = document.getElementById('bio-modal');
  if (existing) existing.remove();
  const modal = document.createElement('div');
  modal.id = 'bio-modal';
  modal.innerHTML = `
    <div class="player-modal-panel">
      <div class="player-modal-head">
        <h2 class="text-lg font-bold">Bio & track times</h2>
        <p class="text-xs rounded p-2 mt-2" style="background:#fef3c7;color:#78350f;border:1px solid #f59e0b">3-mile total plus mile splits (min:sec). Pace and Stamina move only after a test is saved. Faster 3-mile times raise both. Optional 100 yd and 40 yd also feed Pace. Ratings mix in only after a test.</p>
      </div>
      <div class="player-modal-body">
      <div class="grid grid-cols-2 gap-2 mb-3">
        <div><label class="label text-xs land-muted">Birthdate</label><input id="bf-birthdate" type="date" class="input" value="${bio.birthdate || ''}" onchange="(function(v){const el=document.getElementById('bf-age');if(!el)return;if(!v){el.value='';return;}const d=new Date(v);const n=new Date();let a=n.getFullYear()-d.getFullYear();const m=n.getMonth()-d.getMonth();if(m<0||(m===0&&n.getDate()<d.getDate()))a--;el.value=a;})(this.value)" /></div>
        <div><label class="label text-xs land-muted">Age (auto)</label><input id="bf-age" type="number" class="input" value="${player.age ?? ''}" readonly /></div>
        <div><label class="label text-xs land-muted">Gender</label>
          <select id="bf-gender" class="input">
            <option value="">—</option>
            <option value="female" ${bio.gender==='female'?'selected':''}>Female</option>
            <option value="male" ${bio.gender==='male'?'selected':''}>Male</option>
          </select>
        </div>
        <div><label class="label text-xs land-muted">Height (in)</label><input id="bf-height" type="number" class="input" value="${bio.heightIn ?? ''}" /></div>
        <div><label class="label text-xs land-muted">Weight (lb)</label><input id="bf-weight" type="number" class="input" value="${bio.weightLb ?? ''}" /></div>
        <div class="sm:col-span-2">${minSecInputHtml('bf-m3', fit.mile3Min, '3-mile total')}</div>
        <div class="sm:col-span-2">
          <label class="flex items-center gap-2 text-sm"><input type="checkbox" id="bf-have-splits" onchange="document.getElementById('bf-splits').classList.toggle('hidden', !this.checked)" ${fit.mile1Min || fit.mile2Min ? 'checked' : ''} /> I have splits</label>
        </div>
        <div id="bf-splits" class="sm:col-span-2 grid grid-cols-2 gap-2 ${fit.mile1Min || fit.mile2Min ? '' : 'hidden'}">
          ${minSecInputHtml('bf-m1', fit.mile1Min, 'Mile 1 split')}
          ${minSecInputHtml('bf-m2', fit.mile2Min, 'Mile 2 split')}
        </div>
        <div><label class="label text-xs land-muted">100 yd (sec)</label><input id="bf-100" type="number" step="0.01" class="input" value="${fit.sprint100YdSec ?? ''}" /></div>
        <div><label class="label text-xs land-muted">40 yd (sec)</label><input id="bf-40" type="number" step="0.01" class="input" value="${fit.sprint40YdSec ?? ''}" /></div>
        <div>
          <label class="label text-xs land-muted">Beep test level</label>
          <input id="bf-beep" type="number" step="0.1" class="input" value="${fit.beepTestLevel ?? ''}" placeholder="e.g. 8.5" />
          <p class="text-[10px] mt-1" style="color:#64748b">Bleep test stage when you stop (higher = better fitness).</p>
        </div>
      </div>
      </div>
      <div class="player-modal-foot">
        <button type="button" class="btn btn-primary flex-1" id="bf-save">Save</button>
        <button type="button" class="btn btn-secondary" onclick="document.getElementById('bio-modal').remove()">Cancel</button>
      </div>
    </div>`;
  document.body.appendChild(attachModalBackdropClose(modal));
  document.getElementById('bf-save').onclick = async () => {
    const n = id => { const v = document.getElementById(id).value; return v === '' ? null : Number(v); };
    try {
      await api('/players/' + playerId, {
        method: 'PUT',
        body: JSON.stringify({
          age: n('bf-age'),
          bio: {
            birthdate: document.getElementById('bf-birthdate')?.value || null,
            gender: document.getElementById('bf-gender').value || null,
            heightIn: n('bf-height'),
            weightLb: n('bf-weight')
          },
          fitness: {
            mile1Min: readMinSecDecimal('bf-m1'), mile2Min: readMinSecDecimal('bf-m2'), mile3Min: readMinSecDecimal('bf-m3'),
            sprint100YdSec: n('bf-100'), sprint40YdSec: n('bf-40'), beepTestLevel: n('bf-beep'),
            testedOn: new Date().toISOString().slice(0, 10)
          }
        })
      });
      toast('Profile updated');
      modal.remove();
      navigate('player', { id: playerId });
    } catch (e) { toast(e.message, 'error'); }
  };
}

function setStatCardPdfTheme(theme) {
  window._statCardTheme = theme === 'light' ? 'light' : 'dark';
  const id = window._statCardPlayerId;
  if (id) openStatCardExportPopup(id);
}

async function openSocialsEditor() {
  const u = state.user;
  if (!u || !u.playerId) return;
  const existing = document.getElementById('socials-edit-modal');
  if (existing) existing.remove();
  const cur = u.socials || {};
  const modal = document.createElement('div');
  modal.id = 'socials-edit-modal';
  modal.className = 'fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4';
  modal.innerHTML = `
    <div class="card w-full max-w-md p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
      <h2 class="text-lg font-bold mb-1">Social links</h2>
      <p class="text-sm mb-3" style="color:var(--muted)">Add the profiles you want on your stat card. Leave a field blank to hide that share button.</p>
      ${SOCIAL_DEFS.map((d) => `
        <label class="label">${d.label}</label>
        <input id="soc-${d.id}" class="input mb-3" value="${htmlEsc(cur[d.id] || '')}" placeholder="${htmlEsc(d.ph)}" />
      `).join('')}
      <div class="flex gap-2">
        <button type="button" class="btn btn-primary flex-1" id="soc-save">Save</button>
        <button type="button" class="btn btn-secondary" onclick="document.getElementById('socials-edit-modal').remove()">Cancel</button>
      </div>
    </div>`;
  document.body.appendChild(typeof attachModalBackdropClose === 'function' ? attachModalBackdropClose(modal) : modal);
  document.getElementById('soc-save').onclick = async () => {
    const socials = {};
    SOCIAL_DEFS.forEach((d) => {
      socials[d.id] = document.getElementById('soc-' + d.id).value.trim();
    });
    try {
      const res = await api('/me', { method: 'PUT', body: JSON.stringify({ socials }) });
      state.user = { ...state.user, ...res.user };
      toast('Social links saved');
      modal.remove();
      if (window._viewPlayer && window._viewPlayer.id === u.playerId) {
        window._viewPlayer.socials = (res.user && res.user.socials) || socials;
      }
      if (typeof renderPlayerDetail === 'function' && (state.view === 'player' || state.view === 'dashboard')) {
        try { renderPlayerDetail(u.playerId); } catch (_) {}
      }
    } catch (e) { toast(e.message, 'error'); }
  };
}

async function openAccountEditor() {
  const u = state.user;
  if (!u) return;
  const existing = document.getElementById('acct-edit-modal');
  if (existing) existing.remove();
  const modal = document.createElement('div');
  modal.id = 'acct-edit-modal';
  modal.className = 'fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4';
  modal.innerHTML = `
    <div class="card w-full max-w-md p-6 shadow-2xl" style="background:#3d4f66;color:#f8fafc">
      <h2 class="text-lg font-bold mb-3" style="color:var(--fg)">Account</h2>
      <p class="text-sm mb-3" style="color:#e2e8f0 !important">Your email is also your login username. Home city is what the phone uses for local sponsors when the team has no city.</p>
      <label class="label">Email (username)</label>
      <input id="ae-email" type="email" class="input mb-3" value="${u.email || u.username || ''}" />
      <label class="label">Display name</label>
      <input id="ae-name" class="input mb-3" value="${u.name || ''}" />
      <label class="label">Home city</label>
      <input id="ae-city" class="input mb-3" value="${u.city || ''}" placeholder="Sunnyvale" />
      <label class="label">State</label>
      <input id="ae-state" class="input mb-3" value="${u.state || ''}" placeholder="TX" maxlength="40" />
      <label class="label">Current password</label>
      <input id="ae-current" type="password" class="input mb-3" autocomplete="current-password" />
      <label class="label">New password (optional)</label>
      <input id="ae-pass" type="password" class="input mb-3" placeholder="Leave blank to keep current" minlength="6" autocomplete="new-password" />
      <div class="flex gap-2">
        <button type="button" class="btn btn-primary flex-1" id="ae-save">Save</button>
        <button type="button" class="btn btn-secondary" onclick="document.getElementById('acct-edit-modal').remove()">Cancel</button>
      </div>
    </div>`;
  document.body.appendChild(attachModalBackdropClose(modal));
  document.getElementById('ae-save').onclick = async () => {
    const email = document.getElementById('ae-email').value.trim();
    const payload = {
      name: document.getElementById('ae-name').value.trim(),
      city: document.getElementById('ae-city').value.trim(),
      state: document.getElementById('ae-state').value.trim()
    };
    const pass = document.getElementById('ae-pass').value;
    const emailChanged = email.toLowerCase() !== String(u.email || u.username || '').trim().toLowerCase();
    if (emailChanged || pass) payload.currentPassword = document.getElementById('ae-current')?.value || '';
    if (emailChanged) payload.email = email;
    if (pass) payload.password = pass;
    try {
      const res = await api('/me', { method: 'PUT', body: JSON.stringify(payload) });
      state.user = { ...state.user, ...res.user };
      toast('Account updated');
      modal.remove();
      updateAuthUI();
    } catch (e) { toast(e.message, 'error'); }
  };
}

function openDeleteAccount() {
  const u = state.user;
  if (!u) return;
  const existing = document.getElementById('acct-delete-modal');
  if (existing) existing.remove();
  const modal = document.createElement('div');
  modal.id = 'acct-delete-modal';
  modal.className = 'fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4';
  modal.innerHTML = `
    <div class="card w-full max-w-md p-6 shadow-2xl" style="max-height:calc(100dvh - 2rem);overflow-y:auto">
      <h2 class="text-lg font-bold mb-2" style="color:var(--fg)">Delete account</h2>
      <p class="text-sm mb-3" style="color:var(--muted)">This removes your login and sessions. Messages you sent stay in the club chat as Deleted account. Club roster records stay with the club.</p>
      <label class="label" for="ad-pass">Password</label>
      <input id="ad-pass" type="password" class="input mb-3" autocomplete="current-password" />
      <label class="flex items-start gap-2 text-sm mb-4" style="color:var(--fg)">
        <input id="ad-confirm" type="checkbox" class="mt-1" />
        <span>I understand this cannot be undone.</span>
      </label>
      <div class="flex gap-2">
        <button type="button" class="btn flex-1" id="ad-go" style="background:#b91c1c;border-color:#b91c1c;color:#fff">Delete account</button>
        <button type="button" class="btn btn-secondary" onclick="document.getElementById('acct-delete-modal').remove()">Cancel</button>
      </div>
    </div>`;
  document.body.appendChild(attachModalBackdropClose(modal));
  document.getElementById('ad-go').onclick = async () => {
    if (!document.getElementById('ad-confirm')?.checked) {
      toast('Check the box to confirm', 'error');
      return;
    }
    const password = document.getElementById('ad-pass')?.value || '';
    if (!password) {
      toast('Enter your password', 'error');
      return;
    }
    try {
      await api('/me', { method: 'DELETE', body: JSON.stringify({ password }) });
      modal.remove();
      state.token = null;
      state.user = null;
      state.org = null;
      state.billing = null;
      state.player = null;
      localStorage.removeItem('ss_token');
      try { sessionStorage.removeItem('ss_app_view'); } catch (_) {}
      applyPrefs();
      updateAuthUI();
      toast('Account deleted');
      navigate('home');
    } catch (e) { toast(e.message || 'Could not delete account', 'error'); }
  };
}

// ---------- Lineup / Formation builder ----------
function slotEntry(v) {
  if (!v) return { playerId: null, subPlayerId: null, comment: '' };
  if (typeof v === 'string') return { playerId: v, subPlayerId: null, comment: '' };
  return { playerId: v.playerId || null, subPlayerId: v.subPlayerId || null, comment: v.comment || '' };
}

function shirtNum(player) {
  if (!player || player.number == null || player.number === '') return '';
  return String(player.number);
}

function lineupPitchChrome() {
  return `
    <div class="lu-line lu-line-halfway"></div>
    <div class="lu-line lu-line-circle"></div>
    <div class="lu-line lu-line-box-n"></div>
    <div class="lu-line lu-line-box-s"></div>
    <div class="lu-line lu-line-six-n"></div>
    <div class="lu-line lu-line-six-s"></div>
    <canvas id="lu-draw" class="absolute inset-0 w-full h-full" style="pointer-events:none;z-index:2"></canvas>
    <div id="lu-slots" class="absolute inset-0" style="z-index:3"></div>
    <div id="lu-markers" class="absolute inset-0" style="z-index:6;pointer-events:none"></div>`;
}

function geoSuggestSchedule(input) {
  const box = input && input.parentElement && input.parentElement.querySelector('.geo-suggest');
  if (!box) return;
  input.dataset.picked = '';
  clearTimeout(input._geoTimer);
  const q = input.value.trim();
  if (q.length < 3) { box.classList.add('hidden'); box.innerHTML = ''; return; }
  input._geoTimer = setTimeout(async () => {
    try {
      const data = await api('/geo/search?q=' + encodeURIComponent(q));
      const rows = data.results || [];
      if (!rows.length) { box.classList.add('hidden'); return; }
      box.classList.remove('hidden');
      box.innerHTML = rows.map((r) =>
        `<button type="button" class="w-full text-left px-2 py-1" data-lat="${String(r.lat)}" data-lng="${String(r.lon)}" data-label="${String(r.label).replace(/"/g, '&quot;')}">${r.label}</button>`
      ).join('');
      box.querySelectorAll('button').forEach((btn) => {
        btn.onmousedown = (e) => {
          e.preventDefault();
          input.value = btn.dataset.label || btn.textContent;
          input.dataset.picked = '1';
          input.dataset.lat = btn.dataset.lat || '';
          input.dataset.lng = btn.dataset.lng || '';
          box.classList.add('hidden');
        };
      });
    } catch (_) {
      box.classList.add('hidden');
    }
  }, 400);
}

function geoBlurSchedule(input, teamId, gameId) {
  const box = input && input.parentElement && input.parentElement.querySelector('.geo-suggest');
  setTimeout(() => {
    if (box) box.classList.add('hidden');
    const patch = { location: input.value.trim() };
    if (input.dataset.picked === '1') {
      patch.latitude = Number(input.dataset.lat);
      patch.longitude = Number(input.dataset.lng);
      patch.resolvedAddress = patch.location;
    }
    patchScheduleGame(teamId, gameId, patch);
  }, 180);
}
window.geoSuggestSchedule = geoSuggestSchedule;
window.geoBlurSchedule = geoBlurSchedule;

function bindGeoLocationSuggest() {
  const input = document.getElementById('manual-game-loc');
  const box = document.getElementById('manual-game-loc-suggest');
  if (!input || !box || input.dataset.geoBound === '1') return;
  input.dataset.geoBound = '1';
  let t = null;
  input.addEventListener('input', () => {
    clearTimeout(t);
    const q = input.value.trim();
    if (q.length < 3) { box.classList.add('hidden'); box.innerHTML = ''; return; }
    t = setTimeout(async () => {
      try {
        const data = await api('/geo/search?q=' + encodeURIComponent(q));
        const rows = data.results || [];
        if (!rows.length) { box.classList.add('hidden'); return; }
        box.classList.remove('hidden');
        box.innerHTML = rows.map(r =>
          `<button type="button" class="w-full text-left px-3 py-2 hover:bg-black/10" data-lat="${escSched(r.lat)}" data-lng="${escSched(r.lon)}" data-label="${String(r.label).replace(/"/g, '&quot;')}">${r.label}</button>`
        ).join('');
        box.querySelectorAll('button').forEach(btn => {
          btn.onclick = () => {
            input.value = btn.dataset.label || btn.textContent;
            input.dataset.picked = '1';
            input.dataset.lat = btn.dataset.lat || '';
            input.dataset.lng = btn.dataset.lng || '';
            box.classList.add('hidden');
          };
        });
      } catch (_) {
        box.classList.add('hidden');
      }
    }, 400);
  });
}

function peerPowerPanelHtml() {
  return `
      <div class="card team-panel peer-power-panel p-5 mb-6">
        <div class="font-display text-sm font-semibold uppercase tracking-widest mb-2" style="color:#22d3ee">Vs same age group</div>
        <div id="peer-power-bar" class="text-sm leading-relaxed" style="color:#94a3b8">Loading…</div>
      </div>`;
}

async function loadPeerPowerBar(teamId) {
  const el = document.getElementById('peer-power-bar');
  if (!el || !teamId) return;
  try {
    const d = await api('/teams/' + teamId + '/peer-power');
    if (!d.ready) {
      const have = d.have != null ? d.have : 0;
      el.textContent = d.reason === 'no_age'
        ? 'Set an age group on this team to compare.'
        : `Hidden until ${d.need || 5} other ${d.ageGroup || ''} teams have ratings (${have} so far).`;
      return;
    }
    const color = d.zone === 'green' ? '#16a34a' : d.zone === 'red' ? '#ef4444' : '#38bdf8';
    el.innerHTML = `
      <div class="font-display text-sm font-semibold mb-1" style="color:${color}">${d.label}</div>
      <div class="h-2 rounded-full overflow-hidden" style="background:#16303a">
        <div class="h-full rounded-full" style="width:${d.barPct}%;background:${color}"></div>
      </div>
      <p class="text-[10px] mt-1">Your squad avg power ${d.myAvg} · vs other Foundation XI ${d.ageGroup} teams (anonymous)</p>`;
  } catch (_) {
    el.textContent = 'Comparison not available.';
  }
}


function closeManualScoreModal() {
  document.getElementById('manual-score-modal')?.remove();
}

async function editManualGameScore(teamId, gameId) {
  try {
    const [teams, sched] = await Promise.all([
      loadTeams(),
      api('/teams/' + teamId + '/schedule?archived=1')
    ]);
    const team = teams.find(t => t.id === teamId);
    const g = (sched.games || []).find(x => String(x.id) === String(gameId) || String(x.matchNumber) === String(gameId));
    if (!g || !isManualScheduleGame(g)) {
      toast('Manual game not found', 'error');
      return;
    }
    const hints = [team?.name, team?.shortName, sched.teamNameOnSource].filter(Boolean);
    const r = formatGameRow(g, hints);
    const isHome = r.side === 'Home' || (!r.side && hints.some(h => nameLooksLike(g.homeTeam, h)));
    const usVal = r.hasScore ? (isHome ? g.scoreHome : g.scoreAway) : '';
    const themVal = r.hasScore ? (isHome ? g.scoreAway : g.scoreHome) : '';
    const opp = (r.opponent || '').replace(/</g, '&lt;');
    closeManualScoreModal();
    const wrap = document.createElement('div');
    wrap.id = 'manual-score-modal';
    wrap.className = 'fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4';
    wrap.onclick = (e) => { if (e.target === wrap) closeManualScoreModal(); };
    wrap.innerHTML = `
      <div class="card w-full max-w-sm p-5" onclick="event.stopPropagation()">
        <h2 class="font-display font-bold uppercase mb-1" style="color:var(--fg)">Game score</h2>
        <p class="text-sm mb-4" style="color:var(--muted)">${opp} · ${String(g.dateTime || '').replace(/</g, '')}</p>
        <div class="grid grid-cols-2 gap-2 mb-4">
          <div><label class="label">Us</label><input id="ms-us" class="input" type="number" min="0" step="1" value="${usVal}" /></div>
          <div><label class="label">Them</label><input id="ms-them" class="input" type="number" min="0" step="1" value="${themVal}" /></div>
        </div>
        <p id="ms-msg" class="text-sm mb-3" style="color:var(--muted)"></p>
        <div class="flex gap-2">
          <button type="button" class="btn btn-primary flex-1" onclick='saveManualGameScore(${JSON.stringify(teamId)}, ${JSON.stringify(String(gameId))}, ${JSON.stringify(isHome ? 'H' : 'A')})'>Save</button>
          <button type="button" class="btn btn-secondary" onclick="closeManualScoreModal()">Cancel</button>
        </div>
      </div>`;
    document.body.appendChild(wrap);
    document.getElementById('ms-us')?.focus();
  } catch (e) {
    toast(e.message, 'error');
  }
}

async function saveManualGameScore(teamId, gameId, homeAway) {
  const msg = document.getElementById('ms-msg');
  const usRaw = document.getElementById('ms-us')?.value;
  const themRaw = document.getElementById('ms-them')?.value;
  if (usRaw === '' || themRaw === '' || usRaw == null || themRaw == null) {
    if (msg) msg.textContent = 'Enter both scores.';
    return;
  }
  const scoreUs = Number(usRaw);
  const scoreThem = Number(themRaw);
  if (Number.isNaN(scoreUs) || Number.isNaN(scoreThem) || scoreUs < 0 || scoreThem < 0) {
    if (msg) msg.textContent = 'Scores must be 0 or higher.';
    return;
  }
  try {
    if (msg) msg.textContent = 'Saving…';
    await api('/teams/' + teamId + '/schedule/manual/' + encodeURIComponent(gameId), {
      method: 'PATCH',
      body: JSON.stringify({ scoreUs, scoreThem, homeAway })
    });
    closeManualScoreModal();
    toast('Score saved');
    navigate('schedule');
  } catch (e) {
    if (msg) msg.textContent = e.message;
    toast(e.message, 'error');
  }
}

async function addManualGame(teamId) {
  const msg = document.getElementById('manual-game-msg');
  const dt = document.getElementById('manual-game-dt')?.value;
  const opponent = document.getElementById('manual-game-opp')?.value?.trim();
  const homeAway = document.getElementById('manual-game-ha')?.value || 'H';
  const competition = document.getElementById('manual-game-comp')?.value?.trim() || 'friendly';
  const location = document.getElementById('manual-game-loc')?.value?.trim() || '';
  const locInput = document.getElementById('manual-game-loc');
  const sf = document.getElementById('manual-game-sf')?.value;
  const sa = document.getElementById('manual-game-sa')?.value;
  if (!dt || !opponent) {
    if (msg) msg.textContent = 'Date/time and opponent are required.';
    return;
  }
  // datetime-local -> readable
  const dateTime = dt.replace('T', ' ');
  const body = {
    dateTime,
    opponent,
    homeAway,
    competition,
    location
  };
  if (locInput && locInput.dataset.picked === '1') {
    body.latitude = Number(locInput.dataset.lat);
    body.longitude = Number(locInput.dataset.lng);
    body.resolvedAddress = location;
  }
  if (sf !== '' && sf != null) body.scoreHome = homeAway === 'H' ? Number(sf) : Number(sa);
  if (sa !== '' && sa != null) body.scoreAway = homeAway === 'H' ? Number(sa) : Number(sf);
  // Re-map: API expects absolute home/away scores
  if (sf !== '' && sf != null && sa !== '' && sa != null) {
    if (homeAway === 'H') { body.scoreHome = Number(sf); body.scoreAway = Number(sa); }
    else { body.scoreHome = Number(sa); body.scoreAway = Number(sf); }
  }
  try {
    if (msg) msg.textContent = 'Saving…';
    await api('/teams/' + teamId + '/schedule/manual', { method: 'POST', body: JSON.stringify(body) });
    toast('Manual game added');
    navigate('schedule');
  } catch (e) {
    if (msg) msg.textContent = e.message;
    toast(e.message, 'error');
  }
}

async function renderLineup() {
  const content = document.getElementById('content');
  content.innerHTML = `<div class="text-center py-12"><div class="inline-block w-8 h-8 border-4 border-pitch-500 border-t-transparent rounded-full animate-spin"></div></div>`;
  try {
    const isCoach = canEditFormation();
    const teamId = resolveUserTeamId();
    if (!teamId) {
      content.innerHTML = `<div class="card p-8 text-center text-slate-600">No team linked to your account. Ask a coach to assign you to a team, then sign out and back in.</div>`;
      return;
    }
    const [teams, players, formationsRes, lineupsRes, sched] = await Promise.all([
      loadTeams(),
      loadPlayers(teamId),
      api('/formations'),
      api('/teams/' + teamId + '/lineups'),
      api('/teams/' + teamId + '/schedule').catch(() => ({ games: [] }))
    ]);
    const team = teams.find(t => t.id === teamId);
    state._sport = team && team.sport;
    const formations = formationsRes.formations || [];
    const lineups = lineupsRes.lineups || [];
    const games = sched.games || [];
    state._lineupCtx = { teamId, players, formations, lineups, games, team };

    if (!isCoach) {
      const hints = [team?.name, team?.shortName].filter(Boolean);
      const linedOf = (g) => lineupForScheduledGame(lineups, g);
      const byTime = (a, b) => (parseScheduleInstant(a.dateTime || a.datetime || a.date) || 0) - (parseScheduleInstant(b.dateTime || b.datetime || b.date) || 0);
      const currentGames = (games || []).filter((g) => scheduleGameIsCurrentMatchDay(g)).slice().sort(byTime);
      const pastLined = (games || []).filter((g) => !scheduleGameIsCurrentMatchDay(g) && linedOf(g))
        .slice().sort((a, b) => -byTime(a, b));
      const usedLu = new Set();
      const rows = [];
      const pushGame = (g, prefix) => {
        const lu = linedOf(g);
        if (lu) usedLu.add(lu.id);
        const when = scheduleGameWhen(g) || g.dateTime || g.date || '';
        const row = formatGameRow(g, hints);
        const tag = lu ? '' : ' — formation not set yet';
        const ident = scheduleGameIdentity(g);
        rows.push({
          value: lu ? lu.id : ('pending:' + ident),
          label: `${prefix}${when}${row.opponent ? ' vs ' + row.opponent : ''}${tag}`
        });
      };
      if (currentGames[0]) {
        const first = currentGames[0];
        const t = parseScheduleInstant(first.dateTime || first.datetime || first.date);
        const today = t != null && startOfLocalDay(t) === startOfLocalDay();
        pushGame(first, today ? 'Today — ' : 'Next game — ');
        currentGames.slice(1).forEach((g) => pushGame(g, ''));
      }
      pastLined.forEach((g) => pushGame(g, ''));
      (lineups || []).forEach((l) => {
        if (usedLu.has(l.id)) return;
        const g = (games || []).find((x) => lineupForScheduledGame([l], x));
        if (g) {
          pushGame(g, '');
          return;
        }
        rows.push({
          value: l.id,
          label: `${l.name || l.gameLabel || l.formation || 'Lineup'}${l.gameDate ? ' · ' + l.gameDate : ''}`
        });
      });
      if (!rows.length) rows.push({ value: '', label: 'No formations yet' });
      content.innerHTML = `
        <div class="mb-4">
          <h1 class="text-2xl font-bold" style="color:var(--fg)">Game formation</h1>
          <p class="text-sm text-slate-600">${team?.name || 'Team'} — today’s game stays listed until midnight; use the dropdown for other matches</p>
        </div>
        <div class="card p-4 mb-4">
          <label class="label">Select game / lineup</label>
          <select id="pl-lineup-pick" class="input" onchange="showPlayerLineupView()">
            ${rows.map((r, i) => `<option value="${String(r.value).replace(/"/g, '&quot;')}"${i === 0 ? ' selected' : ''}>${String(r.label).replace(/</g, '')}</option>`).join('')}
          </select>
        </div>
        <div id="pl-lineup-field"></div>
      `;
      showPlayerLineupView();
      return;
    }

    content.innerHTML = (typeof withMatchHub === 'function' ? withMatchHub : (h) => h)(`
      ${typeof renderCoachTeamSwitcher === 'function' ? renderCoachTeamSwitcher(teams, teamId) : ''}
      <div class="page-toolbar mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 class="text-2xl font-bold" style="color:var(--fg)">Formation</h1>
          <p class="text-sm" style="color:var(--muted)">${team?.name || ''} — tap a ring to assign a starter. Edge handles open tactics and the Starting XI.</p>
        </div>
        <div class="page-actions flex flex-wrap gap-2">
          <button type="button" class="btn btn-primary" onclick="saveCurrentLineup(false)">Publish for this game</button>
          <button type="button" class="btn btn-secondary" onclick="saveCurrentLineup(true)">Save as a new template</button>
        </div>
      </div>
      <div class="lu-board mb-4">
        <div class="lu-board-head">
          <div>
            <h2>Foundation XI</h2>
            <p>Formation map</p>
          </div>
          <div class="lu-form-wraps">
            <div class="lu-form-wrap">
              <label class="label">Surface</label>
              <select id="lu-surface" class="input" onchange="onLineupSurfaceChange()">
                <option value="outdoor">Outdoor</option>
                <option value="indoor">Indoor</option>
              </select>
            </div>
            <div class="lu-form-wrap">
              <label class="label">Game size</label>
              <select id="lu-format" class="input" onchange="onLineupFormatChange()">
                <option value="3v3">3v3</option>
                <option value="5v5">5v5</option>
                <option value="7v7">7v7</option>
                <option value="9v9">9v9</option>
                <option value="11v11" selected>11v11</option>
              </select>
            </div>
            <div class="lu-form-wrap">
              <label class="label">Formation</label>
              <select id="lu-formation" class="input" onchange="onLineupFormationChange()"></select>
            </div>
          </div>
        </div>
        <div class="lu-pitch-dock" id="lu-pitch-dock">
          <aside class="lu-rail lu-rail-left" id="lu-rail-left">
            <div class="lu-rail-panel">
              <h3>Tactics</h3>
              <div class="lu-rail-tools">
                <button type="button" id="lu-draw-btn" class="btn btn-secondary text-xs" onclick="toggleLineupDraw()">Draw</button>
                <button type="button" class="btn btn-secondary text-xs" onclick="clearLineupDraw()">Clear</button>
                <button type="button" class="btn btn-secondary text-xs" onclick="addLineupMarker('opp')">Opp</button>
                <button type="button" class="btn btn-secondary text-xs" onclick="addLineupMarker('ball')">Ball</button>
                <button type="button" class="btn btn-secondary text-xs" onclick="addLineupMarker('arrow')">Arrow</button>
                <button type="button" class="btn btn-secondary text-xs" onclick="addLineupMarker('cone')">Cone</button>
                <button type="button" class="btn btn-secondary text-xs" onclick="addLineupMarker('flag')">Flag</button>
              </div>
              <div id="lu-custom-pal" class="hidden mt-3">
                <h3>Positions</h3>
                <p class="lu-sheet-empty mb-2">Tap a chip, then tap the pitch. Drag rings to move them.</p>
                <div class="lu-pos-pal">
                  ${CUSTOM_POS_LABELS.map(lab => `<button type="button" class="lu-pos-chip" draggable="true" data-pos="${lab}" onclick="pickCustomPos('${lab}')">${lab}</button>`).join('')}
                </div>
                <button type="button" class="btn btn-secondary text-xs mt-2" onclick="clearCustomSlots()">Clear custom</button>
              </div>
            </div>
            <button type="button" class="lu-handle lu-handle-left" onclick="toggleLineupRail('left')" aria-label="Tactics tools" title="Tactics tools">
              <svg viewBox="0 0 12 24" aria-hidden="true"><path d="M3 3l7 9-7 9" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
            </button>
          </aside>
          <div class="lu-pitch-stage">
            <div id="lu-pitch" class="lu-pitch">${lineupPitchChrome()}</div>
          </div>
          <aside class="lu-rail lu-rail-right" id="lu-rail-right">
            <button type="button" class="lu-handle lu-handle-right" onclick="toggleLineupRail('right')" aria-label="Starting XI" title="Starting XI">
              <svg viewBox="0 0 12 24" aria-hidden="true"><path d="M3 3l7 9-7 9" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
            </button>
            <div class="lu-rail-panel">
              <h3 id="lu-xi-title">Starting XI</h3>
              <div id="lu-xi-body"></div>
            </div>
          </aside>
        </div>
        <div class="lu-below">
          <aside class="lu-sheet">
            <div id="lu-bench-body"></div>
          </aside>
          <aside class="lu-sheet">
            <div id="lu-notes-body"></div>
          </aside>
        </div>
        <div class="lu-meta">
          <h3>Publish to a game</h3>
          <p class="text-xs mb-2" style="color:var(--muted)">Players only see the formation for the game selected here. Saving a template named Regular does not publish it until this game is set.</p>
          <label class="label">Game players will see</label>
          <select id="lu-game" class="input mb-2" onchange="onCoachLineupGameChange()">
            ${(() => {
              const def = pickDefaultLineupGame(games);
              const defId = def ? scheduleGameIdentity(def) : '';
              const opts = [`<option value="">Practice only — not on the schedule</option>`];
              (games || []).forEach((g) => {
                const id = scheduleGameIdentity(g);
                const t = parseScheduleInstant(g.dateTime || g.date);
                const today = t != null && startOfLocalDay(t) === startOfLocalDay();
                const label = `${today ? 'Today · ' : ''}${g.dateTime || ''} · ${g.homeTeam || '?'} vs ${g.awayTeam || '?'}`;
                opts.push(`<option value="${String(id).replace(/"/g, '&quot;')}" data-label="${label.replace(/"/g, '&quot;')}" data-date="${(g.dateTime || '').replace(/"/g, '&quot;')}"${id === defId ? ' selected' : ''}>${label.replace(/</g, '')}</option>`);
              });
              return opts.join('');
            })()}
          </select>
          <label class="label">Lineup name</label>
          <input id="lu-name" class="input mb-2" placeholder="e.g. Regular" />
          <label class="label">Start from a saved template</label>
          <select id="lu-saved" class="input" onchange="loadSavedLineup()">
            <option value="">Keep current XI…</option>
            ${lineups.map(l => `<option value="${l.id}">${(l.name || l.gameLabel || l.formation)}${l.active ? ' · active' : ''} (${l.formation})</option>`).join('')}
          </select>
          <p class="text-xs mt-1" style="color:var(--muted)">Loading a template copies players onto the pitch. It will not change the game above.</p>
          <div class="flex flex-wrap gap-2 mt-2">
            <button type="button" class="btn btn-secondary text-xs" onclick="applySavedLineupToGame()">Copy template onto this game</button>
            <button type="button" class="btn btn-secondary text-xs" onclick="deleteSavedLineup()">Remove saved formation</button>
          </div>
          <label class="flex items-center gap-2 text-xs mt-2" style="color:var(--fg)">
            <input type="checkbox" id="lu-active" checked /> Set as the XI players see for this game
          </label>
          <button type="button" class="btn btn-secondary text-xs mt-2" onclick="copyCommentsFromLast()">Copy notes from last game</button>
          <p id="lu-msg" class="text-sm mt-2" style="color:var(--muted)"></p>
        </div>
        <div class="lu-board-bar">
          <p class="lu-board-motto">Build · Control · Create · Score</p>
        </div>
      </div>
      <div id="lu-picker" class="hidden fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 p-4" onclick="if(event.target===this)closeLineupPicker()">
        <div class="card p-4 w-full max-w-md max-h-[70vh] overflow-y-auto">
          <h3 class="font-bold mb-2">Assign <span id="lu-picker-role">starter</span> — <span id="lu-picker-slot"></span></h3>
          <div id="lu-picker-list" class="space-y-2"></div>
          <button type="button" class="btn btn-secondary mt-3 w-full" onclick="closeLineupPicker()">Cancel</button>
        </div>
      </div>
    `, 'formation');
    state._lineupSlots = {};
    state._lineupId = null;
    fillFormationSelect('4-3-3');
    applyLineupPitchSurface();
    applySportCourtChrome();
    rebuildLineupField();
    bindCustomPitch();
    scheduleLineupPitchFit();
    loadLineupForSelectedGame(true);
  } catch (e) {
    content.innerHTML = `<div class="card p-8 text-center text-red-500">${e.message}</div>`;
  }
}


function toggleLineupRail(side) {
  const rail = document.getElementById(side === 'right' ? 'lu-rail-right' : 'lu-rail-left');
  const dock = document.getElementById('lu-pitch-dock');
  if (!rail || !dock) return;
  const open = !rail.classList.contains('is-open');
  rail.classList.toggle('is-open', open);
  dock.classList.toggle(side === 'right' ? 'is-right-open' : 'is-left-open', open);
  const after = () => { fitLineupPitch(); resizeLineupDrawCanvas(); };
  requestAnimationFrame(after);
  setTimeout(after, 240);
}

function bindLineupFitWatch() {
  if (window._luFitBound) return;
  window._luFitBound = true;
  window.addEventListener('resize', () => fitLineupPitch());
  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', () => fitLineupPitch());
  }
}

function scheduleLineupPitchFit() {
  bindLineupFitWatch();
  const run = () => fitLineupPitch();
  run();
  requestAnimationFrame(run);
  setTimeout(run, 50);
  setTimeout(run, 200);
  const dock = document.getElementById('lu-pitch-dock');
  const stage = dock && dock.querySelector('.lu-pitch-stage');
  if (dock && typeof ResizeObserver !== 'undefined' && !dock.dataset.luRo) {
    dock.dataset.luRo = '1';
    const ro = new ResizeObserver(() => fitLineupPitch());
    ro.observe(dock);
    if (stage) ro.observe(stage);
  }
}

function fitLineupPitch() {
  const pitch = document.getElementById('lu-pitch');
  if (!pitch) return;
  bindLineupFitWatch();
  pitch.style.width = '';
  pitch.style.height = '';
  pitch.style.maxWidth = '';
  pitch.style.maxHeight = '';
  delete pitch.dataset.fitW;
  delete pitch.dataset.fitH;
  requestAnimationFrame(() => resizeLineupDrawCanvas());
}

function pickCustomPos(lab) {
  state._pendingCustomPos = lab;
  toast('Tap the pitch to place ' + lab);
}

function lineupDrawOn() {
  return document.getElementById('lu-draw')?.dataset.drawOn === '1';
}

function resizeLineupDrawCanvas() {
  const c = document.getElementById('lu-draw');
  if (!c) return;
  const ctx = c.getContext('2d');
  const r = c.getBoundingClientRect();
  const ratio = window.devicePixelRatio || 1;
  const w = Math.max(1, Math.floor(r.width * ratio));
  const h = Math.max(1, Math.floor(r.height * ratio));
  if (c.width === w && c.height === h) return;
  let snap = null;
  try { if (c.width && c.height) snap = c.toDataURL('image/png'); } catch (_) {}
  c.width = w;
  c.height = h;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  if (snap) {
    const img = new Image();
    img.onload = () => ctx.drawImage(img, 0, 0, r.width, r.height);
    img.src = snap;
  }
}

function syncLineupDrawLocks() {
  const on = lineupDrawOn();
  const c = document.getElementById('lu-draw');
  const slots = document.getElementById('lu-slots');
  const pitch = document.getElementById('lu-pitch');
  const btn = document.getElementById('lu-draw-btn');
  if (c) {
    c.style.pointerEvents = on ? 'auto' : 'none';
    c.style.zIndex = on ? '8' : '2';
  }
  if (slots) slots.style.pointerEvents = on ? 'none' : 'auto';
  if (pitch) pitch.classList.toggle('is-drawing', on);
  if (btn) btn.classList.toggle('is-on', on);
  renderLineupMarkers();
}

function bindLineupDrawCanvas() {
  const c = document.getElementById('lu-draw');
  if (!c || c.dataset.bound === '1') return;
  c.dataset.bound = '1';
  const ctx = c.getContext('2d');
  resizeLineupDrawCanvas();
  if (!window._luDrawResizeBound) {
    window._luDrawResizeBound = true;
    window.addEventListener('resize', () => resizeLineupDrawCanvas());
  }
  let drawing = false;
  const pos = (e) => {
    const r = c.getBoundingClientRect();
    const src = e.touches ? e.touches[0] : e;
    return { x: src.clientX - r.left, y: src.clientY - r.top };
  };
  const start = (e) => {
    if (!lineupDrawOn()) return;
    drawing = true;
    const p = pos(e);
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    e.preventDefault();
  };
  const move = (e) => {
    if (!drawing || !lineupDrawOn()) return;
    const p = pos(e);
    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = 3;
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
    e.preventDefault();
  };
  const end = () => { drawing = false; };
  c.addEventListener('mousedown', start);
  c.addEventListener('mousemove', move);
  c.addEventListener('mouseup', end);
  c.addEventListener('mouseleave', end);
  c.addEventListener('touchstart', start, { passive: false });
  c.addEventListener('touchmove', move, { passive: false });
  c.addEventListener('touchend', end);
}

function toggleLineupDraw() {
  const c = document.getElementById('lu-draw');
  if (!c) return;
  bindLineupDrawCanvas();
  c.dataset.drawOn = lineupDrawOn() ? '0' : '1';
  syncLineupDrawLocks();
  toast(lineupDrawOn() ? 'Draw on — sketch on the pitch (rings locked)' : 'Draw off');
}

function clearLineupDraw() {
  const c = document.getElementById('lu-draw');
  if (c) {
    bindLineupDrawCanvas();
    c.getContext('2d').clearRect(0, 0, c.width, c.height);
  }
  state._lineupMarkers = [];
  renderLineupMarkers();
}

function addLineupMarker(type) {
  if (!state._lineupMarkers) state._lineupMarkers = [];
  const id = 'm' + Date.now() + Math.random().toString(36).slice(2, 6);
  if (type === 'arrow') {
    state._lineupMarkers.push({ id, type: 'arrow', x: 50, y: 50, angle: 0 });
  } else {
    const icons = { opp: '🔴', ball: '⚽', cone: '🔺', flag: '🚩' };
    state._lineupMarkers.push({ id, type, icon: icons[type] || '•', x: 50, y: 50 });
  }
  renderLineupMarkers();
  toast(type === 'arrow' ? 'Drag the shaft to move, gold tip to aim' : 'Drag the marker on the pitch');
}

function lineupMarkerMarkup(m, interactive) {
  if (m.type === 'arrow') {
    const ang = Number(m.angle) || 0;
    const drag = interactive
      ? `onmousedown="startMarkerDrag(event,'${m.id}')" ontouchstart="startMarkerDrag(event,'${m.id}')"`
      : '';
    const aim = interactive
      ? `onmousedown="startArrowAim(event,'${m.id}')" ontouchstart="startArrowAim(event,'${m.id}')"`
      : '';
    return `<div class="lu-arrow" data-mid="${m.id}" style="left:${m.x}%;top:${m.y}%;transform:translate(-50%,-50%) rotate(${ang}deg)">
      <div class="lu-arrow-shaft" ${drag}></div>
      <button type="button" class="lu-arrow-tip" ${aim} aria-label="Aim arrow"></button>
    </div>`;
  }
  const icons = { opp: '🔴', ball: '⚽', cone: '🔺', flag: '🚩' };
  const glyph = m.icon && m.type !== 'arrow' ? m.icon : (icons[m.type] || '•');
  const drag = interactive
    ? `onmousedown="startMarkerDrag(event,'${m.id}')" ontouchstart="startMarkerDrag(event,'${m.id}')"`
    : '';
  return `<div class="absolute text-2xl cursor-grab select-none" data-mid="${m.id}" style="left:${m.x}%;top:${m.y}%;transform:translate(-50%,-50%);pointer-events:${interactive ? 'auto' : 'none'};z-index:7" ${drag}>${glyph}</div>`;
}

function renderLineupMarkers() {
  const pitch = document.getElementById('lu-pitch');
  if (!pitch) return;
  let host = document.getElementById('lu-markers');
  if (!host || host.parentElement !== pitch) {
    if (host) host.remove();
    host = document.createElement('div');
    host.id = 'lu-markers';
    host.className = 'absolute inset-0';
    host.style.zIndex = '6';
    host.style.pointerEvents = 'none';
    pitch.appendChild(host);
  }
  const drawing = lineupDrawOn();
  const interactive = !drawing;
  host.innerHTML = (state._lineupMarkers || []).map(m => lineupMarkerMarkup(m, interactive)).join('');
}

function pitchPercentFromEvent(pitch, ev) {
  const src = ev.touches ? ev.touches[0] : ev;
  const r = pitch.getBoundingClientRect();
  return {
    x: ((src.clientX - r.left) / r.width) * 100,
    y: ((src.clientY - r.top) / r.height) * 100,
    src
  };
}

function startMarkerDrag(e, id) {
  if (lineupDrawOn()) return;
  e.preventDefault();
  e.stopPropagation();
  const pitch = document.getElementById('lu-pitch');
  const host = document.getElementById('lu-markers');
  if (!pitch || !host) return;
  if (host.parentElement !== pitch) pitch.appendChild(host);
  const src0 = e.touches ? e.touches[0] : e;
  const el0 = host.querySelector('[data-mid="' + id + '"]');
  let grabDx = 0;
  let grabDy = 0;
  if (el0 && src0) {
    const er = el0.getBoundingClientRect();
    grabDx = src0.clientX - (er.left + er.width / 2);
    grabDy = src0.clientY - (er.top + er.height / 2);
  }
  const move = (ev) => {
    const src = ev.touches ? ev.touches[0] : ev;
    const r = pitch.getBoundingClientRect();
    let x = ((src.clientX - grabDx - r.left) / r.width) * 100;
    let y = ((src.clientY - grabDy - r.top) / r.height) * 100;
    x = Math.min(92, Math.max(8, x));
    y = Math.min(92, Math.max(8, y));
    const m = (state._lineupMarkers || []).find(mm => mm.id === id);
    if (m) { m.x = x; m.y = y; }
    const el = host.querySelector('[data-mid="' + id + '"]');
    if (el) {
      el.style.left = x + '%';
      el.style.top = y + '%';
    }
    if (ev.cancelable) ev.preventDefault();
  };
  const up = () => {
    document.removeEventListener('mousemove', move);
    document.removeEventListener('mouseup', up);
    document.removeEventListener('touchmove', move);
    document.removeEventListener('touchend', up);
  };
  document.addEventListener('mousemove', move);
  document.addEventListener('mouseup', up);
  document.addEventListener('touchmove', move, { passive: false });
  document.addEventListener('touchend', up);
}

function startArrowAim(e, id) {
  if (lineupDrawOn()) return;
  e.preventDefault();
  e.stopPropagation();
  const pitch = document.getElementById('lu-pitch');
  const host = document.getElementById('lu-markers');
  if (!pitch || !host) return;
  const move = (ev) => {
    const m = (state._lineupMarkers || []).find(mm => mm.id === id);
    if (!m) return;
    const p = pitchPercentFromEvent(pitch, ev);
    m.angle = Math.atan2(p.y - m.y, p.x - m.x) * 180 / Math.PI;
    const el = host.querySelector('[data-mid="' + id + '"]');
    if (el) el.style.transform = 'translate(-50%,-50%) rotate(' + m.angle + 'deg)';
    if (ev.cancelable) ev.preventDefault();
  };
  const up = () => {
    document.removeEventListener('mousemove', move);
    document.removeEventListener('mouseup', up);
    document.removeEventListener('touchmove', move);
    document.removeEventListener('touchend', up);
  };
  document.addEventListener('mousemove', move);
  document.addEventListener('mouseup', up);
  document.addEventListener('touchmove', move, { passive: false });
  document.addEventListener('touchend', up);
}
function copyCommentsFromLast() {
  const ctx = state._lineupCtx;
  const last = (ctx?.lineups || []).slice().sort((a,b) => String(b.gameDate||'').localeCompare(String(a.gameDate||'')))[0];
  if (!last || !last.slots) { toast('No previous lineup notes'); return; }
  Object.entries(last.slots).forEach(([k,v]) => {
    const e = slotEntry(state._lineupSlots[k] || {});
    const prev = slotEntry(v);
    if (prev.comment) e.comment = prev.comment;
    state._lineupSlots[k] = e;
  });
  rebuildLineupField();
  toast('Notes copied from last lineup (this game only)');
}

function lineupFormatId() {
  return document.getElementById('lu-format')?.value || '11v11';
}

function lineupOnFieldMax() {
  const n = { '3v3': 3, '5v5': 5, '7v7': 7, '9v9': 9, '11v11': 11 }[lineupFormatId()];
  return n || 11;
}

function lineupStartingLabel() {
  const sport = viewingSport();
  if (sport === 'basketball') return 'Starting 5';
  if (sport === 'volleyball') return 'Rotation';
  const n = lineupOnFieldMax();
  return n === 11 ? 'Starting XI' : ('Starting ' + n);
}
function applySportCourtChrome() {
  const sport = viewingSport();
  const wraps = document.querySelector('.lu-form-wraps');
  if (wraps) wraps.classList.toggle('hidden', sport !== 'soccer');
  const pitch = document.getElementById('lu-pitch');
  if (!pitch) return;
  pitch.classList.toggle('is-bball', sport === 'basketball');
  pitch.classList.toggle('is-vball', sport === 'volleyball');
}

function formationsForFormat(format) {
  const ctx = state._lineupCtx;
  const want = format || lineupFormatId();
  return (ctx?.formations || []).filter((f) => {
    if (!f || f.id === 'custom') return false;
    const fmt = f.format || (String(f.id).match(/^(3v3|5v5|7v7|9v9|11v11)/) || [])[0] || '11v11';
    return fmt === want;
  });
}

function seedFormationForFormat(format) {
  const list = formationsForFormat(format);
  return list[0] || ((state._lineupCtx && state._lineupCtx.formations) || []).find((f) => f.id === '4-3-3') || null;
}

function fillFormationSelect(preferredId) {
  const sel = document.getElementById('lu-formation');
  if (!sel) return;
  const format = lineupFormatId();
  const list = formationsForFormat(format);
  const keep = preferredId && (preferredId === 'custom' || list.some((f) => f.id === preferredId)) ? preferredId : (list[0] && list[0].id);
  sel.innerHTML = list.map((f) => `<option value="${escMd(f.id)}">${escMd(f.name || f.id)}</option>`).join('')
    + '<option value="custom">Custom</option>';
  if (keep) sel.value = keep;
}

function applyLineupPitchSurface() {
  const pitch = document.getElementById('lu-pitch');
  const indoor = document.getElementById('lu-surface')?.value === 'indoor';
  if (pitch) pitch.classList.toggle('is-indoor', indoor);
  try { fitLineupPitch(); } catch (_) {}
}

function applyLineupFormatFromRow(row) {
  if (!row) return;
  const format = row.format || (String(row.formation || '').match(/^(3v3|5v5|7v7|9v9|11v11)/) || [])[0] || '11v11';
  const surface = row.surface || ((format === '3v3' || format === '5v5') ? 'indoor' : 'outdoor');
  const fmtEl = document.getElementById('lu-format');
  const surfEl = document.getElementById('lu-surface');
  if (fmtEl && format) fmtEl.value = format;
  if (surfEl && surface) surfEl.value = surface;
  fillFormationSelect(row.formation);
  applyLineupPitchSurface();
}

function seedCustomSlotsForFormat() {
  const max = lineupOnFieldMax();
  const seed = seedFormationForFormat();
  const slots = ((seed && seed.slots) || []).slice(0, max).map((s) => ({ id: s.id, label: s.label, x: s.x, y: s.y }));
  state._customSlots = slots;
}

function getActiveFormationSlots() {
  const sport = viewingSport();
  if (sport !== 'soccer' && typeof FXISports !== 'undefined') return FXISports.courtSlots(sport);
  const ctx = state._lineupCtx;
  const fid = document.getElementById('lu-formation')?.value || '4-3-3';
  if (fid === 'custom') {
    if (!Array.isArray(state._customSlots) || !state._customSlots.length) seedCustomSlotsForFormat();
    else if (state._customSlots.length > lineupOnFieldMax()) state._customSlots = state._customSlots.slice(0, lineupOnFieldMax());
    return state._customSlots;
  }
  return ((ctx?.formations || []).find(f => f.id === fid) || {}).slots || [];
}

function onLineupSurfaceChange() {
  applyLineupPitchSurface();
}

function onLineupFormatChange() {
  fillFormationSelect();
  const fid = document.getElementById('lu-formation')?.value;
  if (fid === 'custom') seedCustomSlotsForFormat();
  else state._customSlots = [];
  state._lineupSlots = {};
  rebuildLineupField();
  bindCustomPitch();
}

function onLineupFormationChange() {
  const fid = document.getElementById('lu-formation')?.value;
  if (fid === 'custom') seedCustomSlotsForFormat();
  rebuildLineupField();
  bindCustomPitch();
}

window.onLineupSurfaceChange = onLineupSurfaceChange;
window.onLineupFormatChange = onLineupFormatChange;
window.onLineupFormationChange = onLineupFormationChange;

function clearCustomSlots() {
  state._customSlots = [];
  state._lineupSlots = {};
  rebuildLineupField();
}

function customOnFieldCount() {
  const slots = state._customSlots || [];
  const players = new Set();
  slots.forEach(s => {
    const e = slotEntry(state._lineupSlots && state._lineupSlots[s.id]);
    if (e.playerId) players.add(e.playerId);
  });
  return { rings: slots.length, players: players.size };
}

function showLineupNotice(title, message) {
  document.getElementById('lu-notice-modal')?.remove();
  const modal = document.createElement('div');
  modal.id = 'lu-notice-modal';
  modal.className = 'fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4';
  modal.onclick = (e) => { if (e.target === modal) modal.remove(); };
  modal.innerHTML = `
    <div class="card w-full max-w-sm p-5 shadow-2xl" style="background:#0f172a;color:#f8fafc" onclick="event.stopPropagation()">
      <h3 class="font-bold text-lg mb-2" style="color:var(--fg)">${invEsc(title)}</h3>
      <p class="text-sm mb-4" style="color:#e2e8f0">${invEsc(message)}</p>
      <button type="button" class="btn btn-primary w-full" id="lu-notice-ok">OK</button>
    </div>`;
  document.body.appendChild(attachModalBackdropClose(modal));
  modal.querySelector('#lu-notice-ok').onclick = () => modal.remove();
}

function addCustomSlotAt(label, x, y) {
  if (!state._customSlots) state._customSlots = [];
  const onField = customOnFieldCount();
  const max = lineupOnFieldMax();
  if (state._customSlots.length >= max || onField.players >= max) {
    showLineupNotice(lineupStartingLabel() + ' is full', 'There are already ' + max + ' on the field. Remove one before adding another.');
    return;
  }
  const id = 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  state._customSlots.push({
    id,
    label: String(label || 'POS').toUpperCase().slice(0, 8),
    x: Math.min(92, Math.max(8, x)),
    y: Math.min(92, Math.max(8, y))
  });
  rebuildLineupField();
}

function removeCustomSlot(slotId) {
  state._customSlots = (state._customSlots || []).filter(s => s.id !== slotId);
  if (state._lineupSlots) delete state._lineupSlots[slotId];
  rebuildLineupField();
}

function bindCustomPitch() {
  const pal = document.getElementById('lu-custom-pal');
  const fid = document.getElementById('lu-formation')?.value;
  const custom = fid === 'custom';
  if (pal) pal.classList.toggle('hidden', !custom);
  const pitch = document.getElementById('lu-pitch');
  const rail = document.getElementById('lu-rail-left');
  if (rail && rail.dataset.chipBound !== '1') {
    rail.dataset.chipBound = '1';
    rail.addEventListener('dragstart', (e) => {
      const btn = e.target.closest('.lu-pos-chip');
      if (!btn || !e.dataTransfer) return;
      e.dataTransfer.setData('text/plain', btn.dataset.pos || 'POS');
    });
  }
  if (!pitch || pitch.dataset.customBound === '1') {
    if (pitch && custom) pitch.dataset.dropOn = '1';
    return;
  }
  pitch.dataset.customBound = '1';
  pitch.addEventListener('dragover', (e) => {
    if (document.getElementById('lu-formation')?.value !== 'custom') return;
    e.preventDefault();
  });
  pitch.addEventListener('drop', (e) => {
    if (document.getElementById('lu-formation')?.value !== 'custom') return;
    e.preventDefault();
    const label = e.dataTransfer.getData('text/plain');
    if (!label) return;
    const r = pitch.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * 100;
    const y = ((e.clientY - r.top) / r.height) * 100;
    addCustomSlotAt(label, x, y);
  });
  pitch.addEventListener('click', (e) => {
    if (document.getElementById('lu-formation')?.value !== 'custom') return;
    if (!state._pendingCustomPos) return;
    if (e.target.closest('.lu-slot')) return;
    const r = pitch.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * 100;
    const y = ((e.clientY - r.top) / r.height) * 100;
    const lab = state._pendingCustomPos;
    state._pendingCustomPos = null;
    addCustomSlotAt(lab, x, y);
  });
}

function startCustomSlotDrag(ev, slotId) {
  if (document.getElementById('lu-formation')?.value !== 'custom') return;
  if (lineupDrawOn()) return;
  if (ev.button != null && ev.button !== 0) return;
  const pitch = document.getElementById('lu-pitch');
  if (!pitch) return;
  ev.preventDefault();
  ev.stopPropagation();
  const src0 = ev.touches ? ev.touches[0] : ev;
  const startX = src0.clientX;
  const startY = src0.clientY;
  const slot0 = (state._customSlots || []).find(s => s.id === slotId);
  const origX = slot0 ? slot0.x : 50;
  const origY = slot0 ? slot0.y : 50;
  let moved = false;
  const move = (e) => {
    const src = e.touches ? e.touches[0] : e;
    if (!moved && Math.hypot(src.clientX - startX, src.clientY - startY) < 6) return;
    moved = true;
    const r = pitch.getBoundingClientRect();
    if (!r.width || !r.height) return;
    let x = origX + ((src.clientX - startX) / r.width) * 100;
    let y = origY + ((src.clientY - startY) / r.height) * 100;
    x = Math.min(92, Math.max(8, x));
    y = Math.min(92, Math.max(8, y));
    const slot = (state._customSlots || []).find(s => s.id === slotId);
    if (slot) { slot.x = x; slot.y = y; }
    const wrap = document.querySelector('[data-slot-id="' + slotId + '"]');
    if (wrap) {
      wrap.style.left = x + '%';
      wrap.style.top = y + '%';
    }
    if (e.cancelable) e.preventDefault();
  };
  const end = () => {
    window.removeEventListener('mousemove', move);
    window.removeEventListener('mouseup', end);
    window.removeEventListener('touchmove', move);
    window.removeEventListener('touchend', end);
    if (!moved) {
      const slot = (state._customSlots || []).find(s => s.id === slotId);
      openLineupPicker(slotId, (slot && slot.label) || 'POS', 'starter');
    }
  };
  window.addEventListener('mousemove', move);
  window.addEventListener('mouseup', end);
  window.addEventListener('touchmove', move, { passive: false });
  window.addEventListener('touchend', end);
}

function rebuildLineupField() {
  const ctx = state._lineupCtx;
  if (!ctx) return;
  const fid = document.getElementById('lu-formation')?.value || '4-3-3';
  const def = getActiveFormationSlots();
  const host = document.getElementById('lu-slots');
  if (!host) return;
  const pal = document.getElementById('lu-custom-pal');
  if (pal) pal.classList.toggle('hidden', fid !== 'custom');
  if (!state._lineupSlots) state._lineupSlots = {};
  const keep = new Set(def.map(s => s.id));
  Object.keys(state._lineupSlots).forEach(k => { if (!keep.has(k)) delete state._lineupSlots[k]; });
  const custom = fid === 'custom';
  host.innerHTML = def.map(s => {
    const entry = slotEntry(state._lineupSlots[s.id]);
    const pl = entry.playerId ? ctx.players.find(p => p.id === entry.playerId) : null;
    const num = shirtNum(pl);
    const leftPct = Math.min(88, Math.max(12, s.x));
    const discBind = custom
      ? `onmousedown="startCustomSlotDrag(event,'${s.id}')" ontouchstart="startCustomSlotDrag(event,'${s.id}')"`
      : `onclick="openLineupPicker('${s.id}','${s.label}','starter')"`;
    return `<div class="lu-slot" data-slot-id="${s.id}" style="left:${leftPct}%;top:${s.y}%;z-index:4;max-width:90px">
      <button type="button" class="lu-disc${pl ? ' is-filled' : ''}" ${discBind}>${pl ? (num || '—') : ''}</button>
      ${lineupSlotLabelHtml(pl, s.label)}
      ${custom ? `<button type="button" class="lu-slot-x" title="Remove position" onclick="removeCustomSlot('${s.id}')">×</button>` : ''}
    </div>`;
  }).join('');
  renderLineupSheet();
  bindCustomPitch();
  renderLineupMarkers();
}

function renderLineupSheet() {
  const ctx = state._lineupCtx;
  const xiHost = document.getElementById('lu-xi-body');
  const benchHost = document.getElementById('lu-bench-body');
  const notesHost = document.getElementById('lu-notes-body');
  const legacyHost = document.getElementById('lu-sheet-body');
  if (!ctx) return;
  const def = getActiveFormationSlots();
  const rows = def.map(s => {
    const entry = slotEntry(state._lineupSlots[s.id]);
    const pl = entry.playerId ? ctx.players.find(p => p.id === entry.playerId) : null;
    const sub = entry.subPlayerId ? ctx.players.find(p => p.id === entry.subPlayerId) : null;
    return { s, entry, pl, sub };
  });
  const xiHtml = rows.length
    ? rows.map(r => {
      const n = shirtNum(r.pl);
      return `<button type="button" class="lu-sheet-row lu-xi-row" onclick="openLineupPicker('${r.s.id}','${r.s.label}','starter')">
        <span class="lu-sheet-num">${n ? '#' + n : '—'}</span>
        <span>${r.pl ? invEsc(r.pl.name) : '<span class="lu-sheet-empty">Tap to assign</span>'}</span>
        <span style="color:var(--primary);font-size:0.72rem;letter-spacing:0.08em">${r.s.label}</span>
      </button>`;
    }).join('')
    : '<p class="lu-sheet-empty">No slots in this formation.</p>';
  const benchHtml = `
    <h3>Substitutes</h3>
    ${rows.map(r => {
      const n = shirtNum(r.sub);
      return `<div class="lu-sheet-row">
        <span class="lu-sheet-num">${r.s.label}</span>
        <span>${r.sub ? invEsc(r.sub.name) : '<span class="lu-sheet-empty">None</span>'}</span>
        <button type="button" class="lu-chip${r.sub ? ' lu-chip-sub' : ''}" onclick="openLineupPicker('${r.s.id}','${r.s.label}','sub')">${r.sub ? (n ? '#' + n : 'Sub') : '+ Sub'}</button>
      </div>`;
    }).join('')}
  `;
  const notesHtml = `
    <h3>Comments</h3>
    ${rows.map(r => `<div class="lu-sheet-row">
      <span class="lu-sheet-num">${r.s.label}</span>
      <span style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${r.entry.comment ? invEsc(r.entry.comment) : '<span class="lu-sheet-empty">No note</span>'}</span>
      <button type="button" class="lu-chip${r.entry.comment ? ' lu-chip-note' : ''}" onclick="openSlotNoteModal('${r.s.id}','${r.s.label}')">${r.entry.comment ? 'Edit' : '+ Note'}</button>
    </div>`).join('')}`;
  const xiTitle = document.getElementById('lu-xi-title');
  if (xiTitle) xiTitle.textContent = lineupStartingLabel();
  if (xiHost) xiHost.innerHTML = xiHtml;
  if (benchHost) benchHost.innerHTML = benchHtml;
  if (notesHost) notesHost.innerHTML = notesHtml;
  if (legacyHost) {
    legacyHost.innerHTML = `<h3>Starting XI</h3>${xiHtml}${benchHtml}${notesHtml}`;
  }
}

function lineupSlotLabels() {
  const labels = {};
  getActiveFormationSlots().forEach(s => { labels[s.id] = s.label; });
  return labels;
}

function lineupPlayerPlacement(playerId) {
  if (!playerId) return null;
  const labels = lineupSlotLabels();
  for (const [slotId, v] of Object.entries(state._lineupSlots || {})) {
    const e = slotEntry(v);
    if (e.playerId === playerId) {
      return { slotId, role: 'starter', label: labels[slotId] || slotId };
    }
    if (e.subPlayerId === playerId) {
      return { slotId, role: 'sub', label: labels[slotId] || slotId };
    }
  }
  return null;
}

function lineupPlacementPhrase(placement) {
  if (!placement) return '';
  return placement.role === 'sub' ? placement.label + ' (sub)' : placement.label;
}

function openLineupPicker(slotId, label, role) {
  state._lineupPickSlot = slotId;
  state._lineupPickRole = role || 'starter';
  document.getElementById('lu-picker-slot').textContent = label;
  document.getElementById('lu-picker-role').textContent = role === 'sub' ? 'substitute' : 'starter';
  const ctx = state._lineupCtx;
  const current = slotEntry(state._lineupSlots[slotId]);
  const currentId = role === 'sub' ? current.subPlayerId : current.playerId;
  const list = document.getElementById('lu-picker-list');
  list.innerHTML = `
    <button type="button" class="w-full text-left px-3 py-2 rounded-lg" style="border:1px solid var(--border);background:var(--card);color:#f1f5f9" onclick="assignLineupPlayer(null)">— Clear slot —</button>
    ${(ctx.players || []).map(p => {
      const where = lineupPlayerPlacement(p.id);
      const busy = where && p.id !== currentId;
      const inPos = busy ? lineupPlacementPhrase(where) : '';
      return `<button type="button" class="w-full text-left px-3 py-2 rounded-lg" style="border:1px solid var(--border);background:#1a2436;color:#f1f5f9" onclick="assignLineupPlayer('${p.id}')">
        <span class="font-semibold">#${p.number || '—'} ${p.name}</span>
        <span class="text-xs ml-2" style="color:#94a3b8">${p.position || ''}</span>
        ${inPos ? `<span class="text-xs ml-2" style="color:#eab308">already ${inPos}</span>` : ''}
      </button>`;
    }).join('')}
  `;
  document.getElementById('lu-picker').classList.remove('hidden');
}

function openSlotNoteModal(slotId, label) {
  const cur = slotEntry(state._lineupSlots?.[slotId]);
  const existing = document.getElementById('slot-note-modal');
  if (existing) existing.remove();
  const modal = document.createElement('div');
  modal.id = 'slot-note-modal';
  modal.className = 'fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4';
  modal.onclick = (e) => { if (e.target === modal) modal.remove(); };
  modal.innerHTML = `
    <div class="card w-full max-w-md p-5 shadow-2xl" style="background:#0f172a;color:#f8fafc" onclick="event.stopPropagation()">
      <h3 class="font-bold text-lg mb-1" style="color:var(--fg)">Position note — ${label || slotId}</h3>
      <p class="text-sm mb-3" style="color:#e2e8f0 !important">Players see this note via the (i) button on the formation.</p>
      <textarea id="slot-note-text" class="input mb-3" rows="4" style="background:#1e293b;color:#f8fafc;border-color:#334155">${(cur.comment || '').replace(/</g,'&lt;')}</textarea>
      <div class="flex gap-2">
        <button type="button" class="btn btn-primary flex-1" onclick="saveSlotNoteFromModal('${slotId}')">Save note</button>
        <button type="button" class="btn btn-secondary" onclick="document.getElementById('slot-note-modal')?.remove()">Cancel</button>
      </div>
    </div>`;
  document.body.appendChild(attachModalBackdropClose(modal));
  setTimeout(() => document.getElementById('slot-note-text')?.focus(), 50);
}
function saveSlotNoteFromModal(slotId) {
  const text = document.getElementById('slot-note-text')?.value || '';
  setSlotComment(slotId, text);
  document.getElementById('slot-note-modal')?.remove();
  rebuildLineupField();
  toast(text ? 'Note saved' : 'Note cleared');
}
function showSlotNote(text) {
  const t = text || '';
  if (!t) return;
  const existing = document.getElementById('slot-note-view');
  if (existing) existing.remove();
  const modal = document.createElement('div');
  modal.id = 'slot-note-view';
  modal.className = 'fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4';
  modal.onclick = () => modal.remove();
  modal.innerHTML = `<div class="card max-w-sm w-full p-4 shadow-2xl" style="background:#0f172a;color:#f8fafc" onclick="event.stopPropagation()">
    <h3 class="font-bold mb-2">Coach note</h3>
    <p class="text-sm text-slate-200 whitespace-pre-wrap">${t.replace(/</g,'&lt;')}</p>
    <button type="button" class="btn btn-secondary w-full mt-4" onclick="document.getElementById('slot-note-view')?.remove()">Close</button>
  </div>`;
  document.body.appendChild(attachModalBackdropClose(modal));
}
function setSlotComment(slotId, text) {
  if (!state._lineupSlots) state._lineupSlots = {};
  const cur = slotEntry(state._lineupSlots[slotId]);
  cur.comment = text;
  state._lineupSlots[slotId] = cur;
}

function closeLineupPicker() {
  document.getElementById('lu-picker')?.classList.add('hidden');
}

function askOrgDualRosterPrompt(data) {
  const other = (data.otherTeams && data.otherTeams[0] && data.otherTeams[0].name) || 'another team';
  const dest = data.destTeamName || 'this roster';
  const name = data.playerName || 'This player';
  return new Promise((resolve) => {
    document.getElementById('org-roster-modal')?.remove();
    const modal = document.createElement('div');
    modal.id = 'org-roster-modal';
    modal.className = 'fixed inset-0 z-[70] flex items-center justify-center bg-black/50 p-4';
    modal.onclick = (e) => { if (e.target === modal) { modal.remove(); resolve(null); } };
    modal.innerHTML = `
      <div class="card w-full max-w-md p-5 shadow-2xl" style="background:#0f172a;color:#f8fafc" onclick="event.stopPropagation()">
        <h3 class="font-bold text-lg mb-2" style="color:var(--fg)">Already on another roster</h3>
        <p class="text-sm mb-4" style="color:#e2e8f0">${invEsc(name)} is already playing on ${invEsc(other)}. Do you still want the player on both rosters, or bring the player to ${invEsc(dest)}?</p>
        <div class="flex flex-col gap-2">
          <button type="button" class="btn btn-primary w-full" id="org-roster-dual">Keep on both rosters</button>
          <button type="button" class="btn btn-secondary w-full" id="org-roster-move">Bring to ${invEsc(dest)}</button>
          <button type="button" class="btn btn-secondary w-full" id="org-roster-cancel">Cancel</button>
        </div>
      </div>`;
    document.body.appendChild(attachModalBackdropClose(modal));
    modal.querySelector('#org-roster-dual').onclick = () => { modal.remove(); resolve('dual'); };
    modal.querySelector('#org-roster-move').onclick = () => { modal.remove(); resolve('move'); };
    modal.querySelector('#org-roster-cancel').onclick = () => { modal.remove(); resolve(null); };
  });
}

function askSameDayLineupPrompt(data) {
  const c = (data.conflicts && data.conflicts[0]) || {};
  const name = c.playerName || data.playerName || 'This player';
  const other = c.otherTeamName || 'another team';
  const dest = data.destTeamName || 'this roster';
  return askOrgDualRosterPrompt({
    playerName: name,
    destTeamName: dest,
    otherTeams: [{ name: other }]
  });
}

function askMoveSlottedPlayer(playerId, fromPos, toPos, onYes) {
  const ctx = state._lineupCtx;
  const pl = (ctx?.players || []).find(p => p.id === playerId);
  const name = pl?.name || 'This player';
  document.getElementById('lu-move-modal')?.remove();
  const modal = document.createElement('div');
  modal.id = 'lu-move-modal';
  modal.className = 'fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4';
  modal.onclick = (e) => { if (e.target === modal) modal.remove(); };
  modal.innerHTML = `
    <div class="card w-full max-w-sm p-5 shadow-2xl" style="background:#0f172a;color:#f8fafc" onclick="event.stopPropagation()">
      <h3 class="font-bold text-lg mb-2" style="color:var(--fg)">Already in the lineup</h3>
      <p class="text-sm mb-4" style="color:#e2e8f0">${invEsc(name)} is already playing ${invEsc(fromPos)}. Do you want to move this player to this new position (${invEsc(toPos)})?</p>
      <div class="flex gap-2">
        <button type="button" class="btn btn-primary flex-1" id="lu-move-yes">Move</button>
        <button type="button" class="btn btn-secondary flex-1" id="lu-move-no">Cancel</button>
      </div>
    </div>`;
  document.body.appendChild(attachModalBackdropClose(modal));
  modal.querySelector('#lu-move-yes').onclick = () => { modal.remove(); onYes(); };
  modal.querySelector('#lu-move-no').onclick = () => modal.remove();
}

function commitLineupAssign(playerId, slot, role) {
  if (!state._lineupSlots) state._lineupSlots = {};
  if (playerId) {
    Object.keys(state._lineupSlots).forEach(k => {
      const e = slotEntry(state._lineupSlots[k]);
      if (e.playerId === playerId) e.playerId = null;
      if (e.subPlayerId === playerId) e.subPlayerId = null;
      state._lineupSlots[k] = e;
    });
  }
  const cur = slotEntry(state._lineupSlots[slot]);
  if (role === 'sub') cur.subPlayerId = playerId;
  else cur.playerId = playerId;
  if (cur.playerId && cur.playerId === cur.subPlayerId) {
    if (role === 'sub') cur.playerId = null;
    else cur.subPlayerId = null;
  }
  state._lineupSlots[slot] = cur;
  closeLineupPicker();
  rebuildLineupField();
}

function assignLineupPlayer(playerId) {
  if (!state._lineupSlots) state._lineupSlots = {};
  const slot = state._lineupPickSlot;
  const role = state._lineupPickRole || 'starter';
  if (!slot) return;
  if (playerId && role !== 'sub' && document.getElementById('lu-formation')?.value === 'custom') {
    const where = lineupPlayerPlacement(playerId);
    const alreadyHere = where && where.slotId === slot && where.role === 'starter';
    if (!alreadyHere) {
      const others = new Set();
      Object.entries(state._lineupSlots || {}).forEach(([id, v]) => {
        if (id === slot) return;
        const e = slotEntry(v);
        if (e.playerId) others.add(e.playerId);
      });
      if (others.size >= lineupOnFieldMax()) {
        showLineupNotice(lineupStartingLabel() + ' is full', 'There are already ' + lineupOnFieldMax() + ' on the field. Remove one before adding another.');
        return;
      }
    }
  }
  if (playerId) {
    const where = lineupPlayerPlacement(playerId);
    const same = where && where.slotId === slot && ((role === 'sub') === (where.role === 'sub'));
    if (where && !same) {
      const destLabel = document.getElementById('lu-picker-slot')?.textContent || slot;
      const dest = role === 'sub' ? destLabel + ' (sub)' : destLabel;
      askMoveSlottedPlayer(playerId, lineupPlacementPhrase(where), dest, () => commitLineupAssign(playerId, slot, role));
      return;
    }
  }
  commitLineupAssign(playerId, slot, role);
}

async function saveCurrentLineup(asNew) {
  const ctx = state._lineupCtx;
  if (!ctx) return;
  const formation = document.getElementById('lu-formation')?.value;
  const gameSel = document.getElementById('lu-game');
  const opt = gameSel?.selectedOptions?.[0];
  const rawGameId = gameSel?.value || null;
  const linked = lineupGameBySelectValue(ctx.games, rawGameId);
  const gameId = linked ? scheduleGameIdentity(linked) : rawGameId;
  const gameLabel = opt?.dataset?.label || (gameId ? opt?.textContent : 'Practice / TBD');
  const gameDate = opt?.dataset?.date || (linked && (linked.dateTime || linked.date)) || null;
  const gameKeys = linked ? scheduleGameKeys(linked) : (rawGameId ? [String(rawGameId)] : []);
  const name = document.getElementById('lu-name')?.value?.trim() || '';
  const setActive = !!document.getElementById('lu-active')?.checked;
  const msg = document.getElementById('lu-msg');
  if (!linked && !asNew) {
    toast('Pick the game at the top — that is the match players will see', 'error');
    if (msg) msg.textContent = 'Select “Game players will see” (today’s match), then publish.';
    gameSel?.focus();
    return;
  }
  const existingForGame = linked ? lineupForScheduledGame(ctx.lineups || [], linked) : null;
  if (!asNew && existingForGame) {
    state._lineupId = existingForGame.id;
  } else if (!asNew && state._lineupId && linked) {
    const cur = (ctx.lineups || []).find((l) => l.id === state._lineupId);
    if (cur && cur.gameId && !scheduleGameKeys(linked).includes(String(cur.gameId))) {
      state._lineupId = null;
    }
  }
  const slots = {};
  Object.entries(state._lineupSlots || {}).forEach(([k, v]) => {
    slots[k] = slotEntry(v);
  });
  try {
    let drawingData = null;
    try {
      const c = document.getElementById('lu-draw');
      if (c && c.width) drawingData = c.toDataURL('image/png');
      if (state._lineupMarkers && state._lineupMarkers.length) {
        drawingData = JSON.stringify({ image: drawingData, markers: state._lineupMarkers });
      }
    } catch (_) {}
    const publishName = name || (linked ? ((linked.homeTeam || 'Us') + ' vs ' + (linked.awayTeam || 'Them')) : 'Untitled lineup');
    const body = {
      formation,
      format: lineupFormatId(),
      surface: document.getElementById('lu-surface')?.value || 'outdoor',
      slots, gameId, gameLabel, gameDate, gameKeys, drawingData, name: publishName, active: setActive || !!linked
    };
    if (formation === 'custom') body.customSlots = state._customSlots || [];
    async function saveLineup(payload) {
      if (!asNew && state._lineupId) {
        return api('/lineups/' + state._lineupId, { method: 'PUT', body: JSON.stringify(payload) });
      }
      const created = await api('/teams/' + ctx.teamId + '/lineups', { method: 'POST', body: JSON.stringify(payload) });
      state._lineupId = created.lineup?.id;
      if (created.lineup) {
        ctx.lineups = (ctx.lineups || []).filter((l) => l.id !== created.lineup.id).concat([created.lineup]);
      }
      return created;
    }
    let res;
    try {
      res = await saveLineup(body);
    } catch (conflictErr) {
      if (conflictErr.data && conflictErr.data.code === 'SAME_DAY_LINEUP_CONFLICT') {
        const choice = await askSameDayLineupPrompt(conflictErr.data);
        if (!choice) return;
        res = await saveLineup({ ...body, lineupAction: choice });
      } else {
        throw conflictErr;
      }
    }
    if (res && res.lineup) {
      ctx.lineups = (ctx.lineups || []).filter((l) => l.id !== res.lineup.id).concat([res.lineup]);
    }
    const n = res.appearancesCredited || 0;
    const published = linked ? (gameDate || gameLabel) : 'practice';
    if (msg) msg.textContent = n
      ? `Published for ${published}. Appearances credited for ${n} player(s).`
      : `Published for players: ${published}`;
    toast(linked ? 'Players can now see this formation for that game' : (n ? `Lineup saved · +${n} appearances` : 'Lineup saved'));
    const savedSel = document.getElementById('lu-saved');
    if (savedSel && state._lineupId && ![...savedSel.options].some((o) => o.value === state._lineupId)) {
      const add = document.createElement('option');
      add.value = state._lineupId;
      add.textContent = (publishName || formation || 'Lineup') + ' (saved)';
      savedSel.appendChild(add);
      savedSel.value = state._lineupId;
    }
  } catch (e) {
    if (msg) msg.textContent = e.message;
    toast(e.message, 'error');
  }
}

async function applySavedLineupToGame() {
  const id = document.getElementById('lu-saved')?.value;
  if (!id) { toast('Pick a saved template first', 'error'); return; }
  await loadSavedLineup();
  toast('Template copied onto this game. Click Publish for this game.');
}

async function loadLineupForSelectedGame(silent) {
  const ctx = state._lineupCtx;
  const gameSel = document.getElementById('lu-game');
  if (!ctx || !gameSel) return;
  const g = lineupGameBySelectValue(ctx.games, gameSel.value);
  const lu = g ? lineupForScheduledGame(ctx.lineups || [], g) : null;
  const act = document.getElementById('lu-active');
  if (act) act.checked = true;
  if (!lu) {
    state._lineupId = null;
    if (!silent) {
      const msg = document.getElementById('lu-msg');
      if (msg) msg.textContent = g ? 'No XI published for this game yet. Set the rings, then Publish.' : 'Practice only — players will not see this unless you pick a schedule game.';
    }
    return;
  }
  try {
    const data = await api('/lineups/' + lu.id);
    const row = data.lineup || lu;
    state._lineupId = row.id;
    state._lineupSlots = {};
    Object.entries(row.slots || {}).forEach(([k, v]) => {
      state._lineupSlots[k] = slotEntry(v);
    });
    applyLineupFormatFromRow(row);
    if (row.formation === 'custom') state._customSlots = (row.customSlots || []).map((s) => ({ ...s }));
    const nameEl = document.getElementById('lu-name');
    if (nameEl && row.name) nameEl.value = row.name;
    rebuildLineupField();
    loadLineupDrawing(row.drawingData);
  } catch (e) {
    if (!silent) toast(e.message, 'error');
  }
}

window.onCoachLineupGameChange = function () {
  loadLineupForSelectedGame(false);
};

async function deleteSavedLineup() {
  const id = document.getElementById('lu-saved')?.value;
  if (!id) {
    toast('Select a saved formation to remove', 'error');
    return;
  }
  const label = document.getElementById('lu-saved')?.selectedOptions?.[0]?.textContent || 'this formation';
  if (!confirm('Remove ' + label + '? Players will no longer see it.')) return;
  try {
    await api('/lineups/' + id, { method: 'DELETE' });
    toast('Formation removed');
    navigate('lineup');
  } catch (e) {
    toast(e.message, 'error');
  }
}

async function loadSavedLineup() {
  const id = document.getElementById('lu-saved')?.value;
  if (!id) {
    state._lineupId = null;
    state._lineupSlots = {};
    rebuildLineupField();
    return;
  }
  try {
    const data = await api('/lineups/' + id);
    const lu = data.lineup;
    state._lineupSlots = {};
    Object.entries(lu.slots || {}).forEach(([k, v]) => {
      state._lineupSlots[k] = slotEntry(v);
    });
    applyLineupFormatFromRow(lu);
    if (lu.formation === 'custom') state._customSlots = (lu.customSlots || []).map(s => ({ ...s }));
    const nameEl = document.getElementById('lu-name');
    if (nameEl && !nameEl.value) nameEl.value = lu.name || '';
    const act = document.getElementById('lu-active');
    if (act) act.checked = true;
    const ctx = state._lineupCtx;
    const gameSel = document.getElementById('lu-game');
    const g = lineupGameBySelectValue(ctx && ctx.games, gameSel && gameSel.value);
    const existing = g ? lineupForScheduledGame(ctx.lineups || [], g) : null;
    state._lineupId = existing ? existing.id : null;
    rebuildLineupField();
    loadLineupDrawing(lu.drawingData);
    const msg = document.getElementById('lu-msg');
    if (msg) {
      msg.textContent = g
        ? 'Template copied. Click Publish for this game so players see it.'
        : 'Template loaded. Pick today’s game, then Publish for this game.';
    }
  } catch (e) { toast(e.message, 'error'); }
}

function loadLineupDrawing(data) {
  bindLineupDrawCanvas();
  const c = document.getElementById('lu-draw');
  try {
    let image = null;
    let markers = [];
    if (data) {
      if (typeof data === 'string' && data.startsWith('{')) {
        const parsed = JSON.parse(data);
        image = parsed.image;
        markers = parsed.markers || [];
      } else {
        image = data;
      }
    }
    state._lineupMarkers = (markers || []).map(m => {
      if (m.type === 'arrow' || m.icon === '➡️') {
        return { id: m.id, type: 'arrow', x: m.x, y: m.y, angle: Number(m.angle) || 0 };
      }
      return m;
    });
    if (c && image && String(image).startsWith('data:')) {
      const img = new Image();
      img.onload = () => {
        const ctx = c.getContext('2d');
        const r = c.getBoundingClientRect();
        const ratio = window.devicePixelRatio || 1;
        c.width = Math.max(1, Math.floor(r.width * ratio));
        c.height = Math.max(1, Math.floor(r.height * ratio));
        ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.drawImage(img, 0, 0, r.width, r.height);
      };
      img.src = image;
    }
    renderLineupMarkers();
  } catch (_) {
    renderLineupMarkers();
  }
}

async function showPlayerLineupView() {
  const id = document.getElementById('pl-lineup-pick')?.value;
  const host = document.getElementById('pl-lineup-field');
  if (!host) return;
  if (!id || String(id).startsWith('pending:')) {
    host.innerHTML = '<p class="text-sm" style="color:var(--muted)">No formation is published for this game yet. Check back after your coach sets it, or pick a previous game above.</p>';
    return;
  }
  try {
    const data = await api('/lineups/' + id);
    const slots = data.slots || [];
    host.innerHTML = `
      <div class="lu-board">
        <div class="lu-board-head">
          <h2>Foundation XI</h2>
          <p>${data.lineup.gameLabel || 'Formation'} · ${data.lineup.format ? data.lineup.format + ' · ' : ''}${data.lineup.formation}</p>
        </div>
        <div class="lu-pitch-dock is-player-view">
          <div class="lu-pitch-stage">
            <div id="lu-pitch" class="lu-pitch${data.lineup.surface === 'indoor' ? ' is-indoor' : ''}">
              <div class="lu-line lu-line-halfway"></div>
              <div class="lu-line lu-line-circle"></div>
              <div class="lu-line lu-line-box-n"></div>
              <div class="lu-line lu-line-box-s"></div>
              <div class="lu-line lu-line-six-n"></div>
              <div class="lu-line lu-line-six-s"></div>
              ${(() => {
                try {
                  const d = data.lineup?.drawingData;
                  if (!d) return '';
                  let img = d;
                  let markers = [];
                  if (typeof d === 'string' && d.startsWith('{')) {
                    const parsed = JSON.parse(d);
                    img = parsed.image;
                    markers = parsed.markers || [];
                  }
                  const pic = (img && String(img).startsWith('data:'))
                    ? `<img src="${img}" class="absolute inset-0 w-full h-full object-contain pointer-events-none" style="z-index:2;opacity:0.95" alt="" />`
                    : '';
                  const marks = markers.map(m => lineupMarkerMarkup(m, false)).join('');
                  return pic + marks;
                } catch (_) { return ''; }
              })()}
              ${slots.map(s => {
                const pl = s.player;
                const num = shirtNum(pl);
                const leftPct = Math.min(88, Math.max(12, s.x));
                return `<div class="lu-slot" style="left:${leftPct}%;top:${s.y}%;">
                  <button type="button" class="lu-disc${pl ? ' is-filled' : ''}" ${pl ? `onclick="event.stopPropagation();openPlayerStatCard('${pl.id}')"` : ''}>${pl ? (num || '—') : ''}</button>
                  ${lineupSlotLabelHtml(pl, s.label)}
                </div>`;
              }).join('')}
            </div>
          </div>
        </div>
        <div class="lu-below">
          <aside class="lu-sheet">
            <h3>Starting XI</h3>
            ${slots.filter(s => s.player).map(s => {
              const n = shirtNum(s.player);
              return `<div class="lu-sheet-row">
                <span class="lu-sheet-num">${n ? '#' + n : '—'}</span>
                <span>${invEsc(s.player.name)}</span>
                <span style="color:var(--primary);font-size:0.72rem">${s.label}</span>
              </div>`;
            }).join('') || '<p class="lu-sheet-empty">No starters published.</p>'}
          </aside>
          <aside class="lu-sheet">
            <h3>Substitutes</h3>
            ${slots.filter(s => s.sub).map(s => {
              const n = shirtNum(s.sub);
              return `<div class="lu-sheet-row">
                <span class="lu-sheet-num">${s.label}</span>
                <span>${invEsc(s.sub.name)}</span>
                <button type="button" class="lu-chip lu-chip-sub" onclick="event.stopPropagation();openPlayerStatCard('${s.sub.id}')">${n ? '#' + n : 'Sub'}</button>
              </div>`;
            }).join('') || '<p class="lu-sheet-empty">No substitutes listed.</p>'}
            <h3>Comments</h3>
            ${slots.filter(s => s.comment).map(s => `<div class="lu-sheet-row">
              <span class="lu-sheet-num">${s.label}</span>
              <span>${invEsc(s.comment)}</span>
              <button type="button" class="lu-chip lu-chip-note" onclick='event.stopPropagation();showSlotNote(${JSON.stringify(s.comment)})'>i</button>
            </div>`).join('') || '<p class="lu-sheet-empty">No coach notes.</p>'}
          </aside>
        </div>
        <div class="lu-board-bar">
          <p class="lu-board-motto">${data.lineup.formation || ''} · Build · Control · Create · Score</p>
        </div>
      </div>`;
    scheduleLineupPitchFit();
  } catch (e) {
    host.innerHTML = `<p class="text-red-500">${e.message}</p>`;
  }
}
