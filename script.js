const gameData = {
  homeName: '',
  awayName: '',
  players: [],
  history: [],
  pendingAction: null
};

const statActions = [
  { label: '+2 PTS', code: '+2', cls: 'btn-pts' },
  { label: '2PT Miss', code: '2Miss', cls: 'btn-miss' },
  { label: '+3 PTS', code: '+3', cls: 'btn-pts' },
  { label: '3PT Miss', code: '3Miss', cls: 'btn-miss' },
  { label: '+1 FT', code: '+1', cls: 'btn-pts' },
  { label: 'FT Miss', code: '1Miss', cls: 'btn-miss' },
  { label: 'ORB', code: 'ORB', cls: '' },
  { label: 'DRB', code: 'DRB', cls: '' },
  { label: 'AST', code: 'AST', cls: '' },
  { label: 'STL', code: 'STL', cls: '' },
  { label: 'BLK', code: 'BLK', cls: '' },
  { label: 'TO', code: 'TO', cls: '' },
  { label: 'FOUL', code: 'PF', cls: '' }
];

// Dynamically add a player input row
function addPlayerRow(team, numVal = '', nameVal = '') {
  const container = document.getElementById(team + '-roster-list');
  if (!container) return;

  const row = document.createElement('div');
  row.className = 'player-input-row';

  row.innerHTML =
    '<input type="text" class="num-input" placeholder="#" value="' + numVal + '">' +
    '<input type="text" class="name-input" placeholder="Player Name" value="' + nameVal + '">' +
    '<button type="button" class="btn-remove" title="Remove">✕</button>';

  row.querySelector('.btn-remove').addEventListener('click', function() {
    row.remove();
  });

  container.appendChild(row);
}

// Populate default 5 starters per team on load
function initSetupRosters() {
  const defaultHome = [
    ['4', 'Alex'], ['10', 'Sam'], ['15', 'Jordan'], ['22', 'Taylor'], ['34', 'Chris']
  ];
  const defaultAway = [
    ['1', 'Casey'], ['5', 'Riley'], ['12', 'Morgan'], ['24', 'Jamie'], ['30', 'Drew']
  ];

  defaultHome.forEach(function(p) { addPlayerRow('home', p[0], p[1]); });
  defaultAway.forEach(function(p) { addPlayerRow('away', p[0], p[1]); });
}

function collectRoster(team) {
  const rows = document.querySelectorAll('#' + team + '-roster-list .player-input-row');
  const roster = [];

  rows.forEach(function(row, idx) {
    const num = row.querySelector('.num-input').value.trim();
    const name = row.querySelector('.name-input').value.trim();
    if (!num && !name) return;

    const displayName = (num ? '#' + num.replace(/^#/, '') + ' ' : '') + (name || 'Player');
    roster.push({
      id: team + '-' + idx,
      team: team,
      name: displayName.trim(),
      pts: 0, fgm: 0, fga: 0, tpm: 0, tpa: 0, ftm: 0, fta: 0,
      orb: 0, drb: 0, ast: 0, stl: 0, blk: 0, to: 0, pf: 0
    });
  });

  return roster;
}

function startGame() {
  gameData.homeName = document.getElementById('home-name-input').value.trim() || 'Home';
  gameData.awayName = document.getElementById('away-name-input').value.trim() || 'Away';

  const homePlayers = collectRoster('home');
  const awayPlayers = collectRoster('away');

  if (homePlayers.length === 0 || awayPlayers.length === 0) {
    alert('Please add at least one player to each team.');
    return;
  }

  gameData.players = homePlayers.concat(awayPlayers);

  document.getElementById('home-title').innerText = gameData.homeName.toUpperCase();
  document.getElementById('away-title').innerText = gameData.awayName.toUpperCase();
  document.getElementById('home-box-title').innerText = gameData.homeName + ' Box Score';
  document.getElementById('away-box-title').innerText = gameData.awayName + ' Box Score';
  document.getElementById('modal-home-title').innerText = gameData.homeName;
  document.getElementById('modal-away-title').innerText = gameData.awayName;

  document.getElementById('setup-screen').classList.add('hidden');
  document.getElementById('game-screen').classList.remove('hidden');

  renderStatPad();
  updateUI();
}

function renderStatPad() {
  const pad = document.getElementById('stat-pad');
  pad.innerHTML = '';
  statActions.forEach(function(act) {
    const btn = document.createElement('button');
    btn.className = ('stat-btn ' + act.cls).trim();
    btn.innerText = act.label;
    btn.addEventListener('click', function() {
      openPlayerModal(act);
    });
    pad.appendChild(btn);
  });
}

function openPlayerModal(actionObj) {
  gameData.pendingAction = actionObj.code;
  document.getElementById('modal-action-title').innerText = 'Who got: ' + actionObj.label + '?';

  ['home', 'away'].forEach(function(team) {
    const list = document.getElementById('modal-' + team + '-list');
    list.innerHTML = '';
    gameData.players
      .filter(function(p) { return p.team === team; })
      .forEach(function(p) {
        const btn = document.createElement('button');
        btn.className = 'player-pick-btn';
        btn.innerText = p.name + ' (' + p.pts + ' PTS, ' + p.pf + ' PF)';
        btn.addEventListener('click', function() {
          recordStat(p.id, gameData.pendingAction);
          closePlayerModal();
        });
        list.appendChild(btn);
      });
  });

  document.getElementById('player-modal').classList.remove('hidden');
}

function closePlayerModal() {
  gameData.pendingAction = null;
  document.getElementById('player-modal').classList.add('hidden');
}

function recordStat(playerId, action) {
  const p = gameData.players.find(function(x) { return x.id === playerId; });
  if (!p) return;

  gameData.history.push({
    playerId: playerId,
    action: action,
    prevState: Object.assign({}, p)
  });

  switch (action) {
    case '+2': p.pts += 2; p.fgm++; p.fga++; break;
    case '2Miss': p.fga++; break;
    case '+3': p.pts += 3; p.fgm++; p.fga++; p.tpm++; p.tpa++; break;
    case '3Miss': p.fga++; p.tpa++; break;
    case '+1': p.pts += 1; p.ftm++; p.fta++; break;
    case '1Miss': p.fta++; break;
    case 'ORB': p.orb++; break;
    case 'DRB': p.drb++; break;
    case 'AST': p.ast++; break;
    case 'STL': p.stl++; break;
    case 'BLK': p.blk++; break;
    case 'TO': p.to++; break;
    case 'PF': p.pf++; break;
  }

  const teamLabel = p.team === 'home' ? gameData.homeName : gameData.awayName;
  logPlay(p.name + ' (' + teamLabel + '): ' + action);
  updateUI();
}

function undoLast() {
  const last = gameData.history.pop();
  if (!last) return;
  const idx = gameData.players.findIndex(function(x) { return x.id === last.playerId; });
  gameData.players[idx] = last.prevState;
  logPlay('UNDO: ' + last.prevState.name + ' (' + last.action + ')');
  updateUI();
}

function logPlay(msg) {
  const box = document.getElementById('play-log');
  box.innerHTML = '<div>• ' + msg + '</div>' + box.innerHTML;
}

function updateUI() {
  let homePts = 0;
  let awayPts = 0;
  gameData.players.forEach(function(p) {
    if (p.team === 'home') homePts += p.pts;
    else awayPts += p.pts;
  });

  document.getElementById('home-score').innerText = homePts;
  document.getElementById('away-score').innerText = awayPts;

  renderTeamBoxScore('home', 'home-box-score');
  renderTeamBoxScore('away', 'away-box-score');
}

function renderTeamBoxScore(team, containerId) {
  const teamPlayers = gameData.players.filter(function(p) { return p.team === team; });
  const totals = {
    pts: 0, fgm: 0, fga: 0, tpm: 0, tpa: 0, ftm: 0, fta: 0,
    orb: 0, drb: 0, reb: 0, ast: 0, stl: 0, blk: 0, to: 0, pf: 0
  };

  let html = '<table><thead><tr>' +
    '<th>Player</th><th>PTS</th><th>FG</th><th>3PT</th><th>FT</th>' +
    '<th>ORB</th><th>DRB</th><th>REB</th><th>AST</th><th>STL</th><th>BLK</th><th>TO</th><th>PF</th>' +
    '</tr></thead><tbody>';

  teamPlayers.forEach(function(p) {
    const totalReb = p.orb + p.drb;
    totals.pts += p.pts;
    totals.fgm += p.fgm; totals.fga += p.fga;
    totals.tpm += p.tpm; totals.tpa += p.tpa;
    totals.ftm += p.ftm; totals.fta += p.fta;
    totals.orb += p.orb; totals.drb += p.drb; totals.reb += totalReb;
    totals.ast += p.ast; totals.stl += p.stl; totals.blk += p.blk;
    totals.to += p.to; totals.pf += p.pf;

    html += '<tr>' +
      '<td>' + p.name + '</td><td><b>' + p.pts + '</b></td>' +
      '<td>' + p.fgm + '-' + p.fga + '</td><td>' + p.tpm + '-' + p.tpa + '</td><td>' + p.ftm + '-' + p.fta + '</td>' +
      '<td>' + p.orb + '</td><td>' + p.drb + '</td><td><b>' + totalReb + '</b></td>' +
      '<td>' + p.ast + '</td><td>' + p.stl + '</td><td>' + p.blk + '</td><td>' + p.to + '</td><td>' + p.pf + '</td>' +
      '</tr>';
  });

  html += '</tbody><tfoot><tr class="totals-row">' +
    '<td>TOTAL</td><td>' + totals.pts + '</td>' +
    '<td>' + totals.fgm + '-' + totals.fga + '</td><td>' + totals.tpm + '-' + totals.tpa + '</td><td>' + totals.ftm + '-' + totals.fta + '</td>' +
    '<td>' + totals.orb + '</td><td>' + totals.drb + '</td><td>' + totals.reb + '</td>' +
    '<td>' + totals.ast + '</td><td>' + totals.stl + '</td><td>' + totals.blk + '</td><td>' + totals.to + '</td><td>' + totals.pf + '</td>' +
    '</tr></tfoot></table>';

  document.getElementById(containerId).innerHTML = html;
}

function buildPdfTableData(team) {
  const teamPlayers = gameData.players.filter(function(p) { return p.team === team; });
  const totals = {
    pts: 0, fgm: 0, fga: 0, tpm: 0, tpa: 0, ftm: 0, fta: 0,
    orb: 0, drb: 0, reb: 0, ast: 0, stl: 0, blk: 0, to: 0, pf: 0
  };

  const rows = teamPlayers.map(function(p) {
    const totalReb = p.orb + p.drb;
    totals.pts += p.pts;
    totals.fgm += p.fgm; totals.fga += p.fga;
    totals.tpm += p.tpm; totals.tpa += p.tpa;
    totals.ftm += p.ftm; totals.fta += p.fta;
    totals.orb += p.orb; totals.drb += p.drb; totals.reb += totalReb;
    totals.ast += p.ast; totals.stl += p.stl; totals.blk += p.blk;
    totals.to += p.to; totals.pf += p.pf;

    return [
      p.name, p.pts,
      p.fgm + '-' + p.fga, p.tpm + '-' + p.tpa, p.ftm + '-' + p.fta,
      p.orb, p.drb, totalReb, p.ast, p.stl, p.blk, p.to, p.pf
    ];
  });

  const footer = [[
    'TOTAL', totals.pts,
    totals.fgm + '-' + totals.fga, totals.tpm + '-' + totals.tpa, totals.ftm + '-' + totals.fta,
    totals.orb, totals.drb, totals.reb, totals.ast, totals.stl, totals.blk, totals.to, totals.pf
  ]];
  
  return { rows: rows, footer: footer, totalPts: totals.pts };
}
function exportPDF() {
    // 1. Handle both standard UMD (window.jspdf.jsPDF) and legacy (window.jsPDF) globals
    const jsPDF = (window.jspdf && window.jspdf.jsPDF) ? window.jspdf.jsPDF : window.jsPDF;
    
    if (!jsPDF) {
        alert('PDF library failed to load. Check your internet connection or school filter.');
        return;
    }

    try {
        const doc = new jsPDF({ orientation: 'landscape' });

        // 2. Ensure autoTable is attached if the plugin loaded before/separately from jsPDF
        if (typeof doc.autoTable !== 'function') {
            if (window.jspdf && typeof window.jspdf.applyPlugin === 'function') {
                window.jspdf.applyPlugin(jsPDF);
            } else {
                alert('PDF Table plugin (jspdf-autotable) failed to load.');
                return;
            }
        }

        // 3. Safely check that helper functions and data exist
        if (typeof buildPdfTableData !== 'function' || typeof gameData === 'undefined') {
            console.error('Missing buildPdfTableData function or gameData object.');
            return;
        }

        const homeData = buildPdfTableData('home');
        const awayData = buildPdfTableData('away');
        const today = new Date().toLocaleDateString();

        const homeName = gameData.homeName || 'Home';
        const awayName = gameData.awayName || 'Away';

        doc.setFontSize(18);
        doc.text(`${homeName} (${homeData.totalPts}) vs. ${awayName} (${awayData.totalPts})`, 14, 18);
        
        doc.setFontSize(10);
        doc.setTextColor(100);
        doc.text(`Official Game Box Score • ${today}`, 14, 24);
        doc.setTextColor(0);

        const head = [['Player', 'PTS', 'FG', '3PT', 'FT', 'ORB', 'DRB', 'REB', 'AST', 'STL', 'BLK', 'TO', 'PF']];

        // Home Table
        doc.setFontSize(13);
        doc.text(`${homeName} Box Score`, 14, 34);
        doc.autoTable({ 
            startY: 37, 
            head: head, 
            body: homeData.rows, 
            foot: homeData.footer, 
            theme: 'grid' 
        });

        // Away Table (safely fallback if lastAutoTable isn't populated)
        const nextY = (doc.lastAutoTable ? doc.lastAutoTable.finalY : 100) + 12;
        doc.setFontSize(13);
        doc.text(`${awayName} Box Score`, 14, nextY);
        doc.autoTable({ 
            startY: nextY + 3, 
            head: head, 
            body: awayData.rows, 
            foot: awayData.footer, 
            theme: 'grid' 
        });

        // 4. Clean filename to prevent OS download blocks from special characters
        const safeFilename = `${homeName}_vs_${awayName}_BoxScore.pdf`.replace(/[^a-z0-9_\-\.]/gi, '_');
        doc.save(safeFilename);

    } catch (error) {
        console.error('PDF Export Error:', error);
        alert('Error generating PDF: ' + error.message);
    }
}


document.getElementById('add-home-player-btn').addEventListener('click', function() { addPlayerRow('home'); });
document.getElementById('add-away-player-btn').addEventListener('click', function() { addPlayerRow('away'); });
document.getElementById('start-btn').addEventListener('click', startGame);
document.getElementById('undo-btn').addEventListener('click', undoLast);
document.getElementById('export-btn').addEventListener('click', exportPDF);
document.getElementById('cancel-modal-btn').addEventListener('click', closePlayerModal);
initSetupRosters();
