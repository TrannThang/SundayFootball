/* ==========================================================================
   SUNDAY FOOTBALL - PAGE 2: TRANG CHIA ĐỘI (TEAMS & MATCH GENERATOR)
   ========================================================================== */

class TeamPageController {
  constructor() {
    this.activeSubTab = 'upcoming'; // 'upcoming' or 'history'
    this.manualEditMode = false;
    this.pitchVisible = { 1: false, 2: false, 3: false }; // per-team lineup pitch toggle, collapsed by default
    this.pairingMode = false;
    this.selectedPairPlayerIds = [];
    this.lockedGroups = [];
    this.selectedTeamCount = 3;
  }

  togglePitchView(teamId) {
    this.pitchVisible[teamId] = !this.pitchVisible[teamId];
    this.render();
  }

  render() {
    const container = document.getElementById('page-team');
    if (!container) return;

    const players = Store.getPlayers();
    const goingPlayers = players.filter(p => p.attendance === 'going');
    const absentPlayers = players.filter(p => p.attendance === 'absent');
    const pendingPlayers = players.filter(p => p.attendance === 'pending');
    const matches = Store.getMatches();
    const isAdmin = Auth.isAdmin();

    container.innerHTML = `
      <!-- Sub Tab Filters -->
      <div class="filter-tabs">
        <button class="filter-tab-btn ${this.activeSubTab === 'upcoming' ? 'active' : ''}" onclick="TeamPage.setSubTab('upcoming')">
          ⚽ Sắp Tới (${goingPlayers.length} Cầu Thủ)
        </button>
        <button class="filter-tab-btn ${this.activeSubTab === 'history' ? 'active' : ''}" onclick="TeamPage.setSubTab('history')">
          📜 Lịch Sử & Kết Quả
        </button>
      </div>

      ${this.activeSubTab === 'upcoming' ? this.renderUpcomingView(goingPlayers, absentPlayers, pendingPlayers, isAdmin) : this.renderHistoryView(matches, isAdmin)}
    `;

    if (this.activeSubTab === 'history') HomePage.startGameTimerInterval();
  }

  setSubTab(tab) {
    this.activeSubTab = tab;
    this.render();
  }

  toggleManualEdit() {
    this.manualEditMode = !this.manualEditMode;
    this.render();
  }

  renderUpcomingView(goingPlayers, absentPlayers, pendingPlayers, isAdmin) {
    // Team cards only show players who confirmed 'going' - absent/pending players
    // are listed separately below, not mixed into the active team boxes.
    const team1 = goingPlayers.filter(p => p.teamId === 1);
    const team2 = goingPlayers.filter(p => p.teamId === 2);
    const team3 = goingPlayers.filter(p => p.teamId === 3);
    const teamCount = Store.getActiveTeamCount();
    const goalkeepers = goingPlayers.filter(p => p.pos === 'GK');

    const calcAvgOvr = (teamList) => {
      const fieldPlayers = teamList.filter(player => player.pos !== 'GK');
      if (!fieldPlayers.length) return 0;
      const sum = fieldPlayers.reduce((acc, player) => acc + player.ovr, 0);
      return (sum / fieldPlayers.length).toFixed(1);
    };

    return `
      <!-- Attendance Stats Header Card -->
      <div class="card card-header-flex" style="margin-bottom:12px; padding:12px 16px;">
        <div>
          <span style="font-size:0.8rem; color:var(--text-secondary);">
            Thống kê điểm danh: ${goingPlayers.length} người · kết quả hiện tại ${teamCount} đội
          </span>
          <div style="font-size:1.1rem; font-weight:800;">
            <span style="color:var(--accent-emerald);">✅ Đã đi (${goingPlayers.length})</span> •
            <span style="color:var(--accent-rose);">❌ Vắng (${absentPlayers.length})</span> •
            <span style="color:var(--accent-gold);">⏳ Chưa vote (${pendingPlayers.length})</span>
          </div>
        </div>

        ${isAdmin ? `
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            ${this.renderTeamCountSelector()}
            <button class="btn btn-primary btn-sm" onclick="TeamPage.autoBalance()">
              ⚡ Chia ${this.selectedTeamCount} Đội Tự Động
            </button>
            <button class="btn btn-outline btn-sm" onclick="TeamPage.togglePairingMode()">
              ${this.pairingMode ? '✖ Hủy ghép' : '🔗 Ghép người chơi'}
            </button>
            <button class="btn btn-secondary btn-sm" onclick="TeamPage.toggleManualEdit()">
              ${this.manualEditMode ? '✅ Xong' : '✏️ Sửa'}
            </button>
            <button class="btn btn-outline btn-sm" onclick="PushNotify.openNotifyModal()">
              📣 Báo đội hình
            </button>
          </div>
        ` : ''}
      </div>

      ${isAdmin ? this.renderPairingControls(goingPlayers) : ''}

      <!-- 3 Teams Section - stacked on mobile, side-by-side columns on
           desktop (see .team-grid) instead of always stacking regardless
           of viewport width. -->
      <div class="team-grid team-grid-${teamCount}">
        <!-- Team 1 Card (Orange) -->
        ${this.renderTeamCard(1, 'Đội 1 (Áo Cam 🟠)', team1, calcAvgOvr(team1), 'var(--team-1-color)', 'team-badge-1', isAdmin, teamCount)}

        <!-- Team 2 Card (Green) -->
        ${this.renderTeamCard(2, 'Đội 2 (Áo Xanh Lá 🟢)', team2, calcAvgOvr(team2), 'var(--team-2-color)', 'team-badge-2', isAdmin, teamCount)}

        <!-- Team 3 Card (Plain/no bib) -->
        ${teamCount === 3 ? this.renderTeamCard(3, 'Đội 3 (Áo Thường ⚪)', team3, calcAvgOvr(team3), 'var(--team-3-color)', 'team-badge-3', isAdmin, teamCount) : ''}
      </div>

      ${teamCount === 2 && team3.length > 0 ? `
        <div class="card" style="margin-top:12px;">
          <div class="card-title" style="font-size:0.9rem;">
            ⏳ ${team3.length} người còn ở đội 3 từ lần chia trước
          </div>
          <div style="font-size:0.8rem; color:var(--text-secondary); margin:4px 0 8px;">
            Bấm “Chia Đội Tự Động” để gom và chia lại thành 2 đội; danh sách này chưa được xếp lại.
          </div>
          <div style="display:flex; flex-wrap:wrap; gap:6px;">
            ${team3.map(player => `<span class="section-badge">${player.name} (${player.ovr})</span>`).join('')}
          </div>
        </div>
      ` : ''}

      ${teamCount === 3 && goalkeepers.length < 3 ? `
        <div class="card" style="margin-top:12px; font-size:0.85rem; color:var(--text-secondary);">
          🧤 ${goalkeepers.length
            ? `Có ${goalkeepers.length} thủ môn (${goalkeepers.map(player => player.name).join(', ')}) cho 3 đội — luân phiên dùng chung giữa các đội.`
            : 'Chưa có thủ môn xác nhận đi; các đội cần luân phiên người bắt gôn.'}
        </div>
      ` : ''}

      ${absentPlayers.length > 0 ? `
        <div class="card" style="margin-top:16px;">
          <div class="card-title" style="color:var(--text-muted); font-size:0.9rem;">
            ❌ Danh sách báo vắng (${absentPlayers.length} người):
          </div>
          ${this.manualEditMode && isAdmin ? this.renderAssignableList(absentPlayers, teamCount) : this.renderVoteList(absentPlayers)}
        </div>
      ` : ''}

      ${pendingPlayers.length > 0 ? `
        <div class="card" style="margin-top:16px;">
          <div class="card-title" style="color:var(--accent-gold); font-size:0.9rem;">
            ⏳ Chưa vote điểm danh (${pendingPlayers.length} người):
          </div>
          ${this.manualEditMode && isAdmin ? this.renderAssignableList(pendingPlayers, teamCount) : this.renderVoteList(pendingPlayers)}
        </div>
      ` : ''}
    `;
  }

  renderPairingControls(goingPlayers) {
    if (!this.pairingMode && this.lockedGroups.length === 0) return '';

    const groupedPlayerIds = new Set(this.lockedGroups.reduce((ids, group) => ids.concat(group), []));
    return `
      <div class="card" style="margin-bottom:12px;">
        <div style="font-weight:800; margin-bottom:6px;">🔗 Ghép người chơi trước khi random</div>
        <div style="font-size:0.8rem; color:var(--text-secondary); margin-bottom:10px;">
          Chọn từ 2 người trở lên rồi bấm “Tạo nhóm”; thành viên trong nhóm sẽ luôn ở cùng đội.
        </div>
        ${this.pairingMode ? `
          <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(150px, 1fr)); gap:6px;">
            ${goingPlayers.map(player => `
              <label style="display:flex; align-items:center; gap:7px; padding:7px 9px; border:1px solid var(--border-color); border-radius:8px; ${groupedPlayerIds.has(player.id) ? 'opacity:0.5;' : ''}">
                <input type="checkbox" ${this.selectedPairPlayerIds.includes(player.id) ? 'checked' : ''}
                  ${groupedPlayerIds.has(player.id) ? 'disabled' : ''}
                  onchange="TeamPage.togglePairPlayer(${player.id})">
                <span>${player.name}</span>
                <span style="margin-left:auto; color:var(--ovr-gold); font-weight:800;">${player.ovr} · ${this.getOvrTier(player.ovr)}</span>
              </label>
            `).join('')}
          </div>
          <button class="btn btn-primary btn-sm" style="margin-top:10px;"
            onclick="TeamPage.createPairGroup()" ${this.selectedPairPlayerIds.length < 2 ? 'disabled' : ''}>
            ➕ Tạo nhóm (${this.selectedPairPlayerIds.length} người)
          </button>
        ` : ''}
        ${this.lockedGroups.length ? `
          <div style="display:flex; flex-direction:column; gap:6px; margin-top:10px;">
            ${this.lockedGroups.map((group, index) => `
              <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; padding:7px 10px; background:rgba(var(--bg-dark-rgb), 0.6); border-radius:8px;">
                <span>${group.map(id => {
                  const player = goingPlayers.find(candidate => candidate.id === id);
                  return player ? player.name : '';
                }).filter(Boolean).join(' + ')}</span>
                <button class="btn btn-outline btn-sm" onclick="TeamPage.removePairGroup(${index})">Gỡ</button>
              </div>
            `).join('')}
          </div>
        ` : ''}
      </div>
    `;
  }

  renderTeamCountSelector() {
    return `
      <label style="display:flex; align-items:center; gap:6px; font-size:0.8rem; color:var(--text-secondary);">
        Lần chia tiếp theo:
        <select class="form-select" style="width:auto; padding:4px 8px;"
          onchange="TeamPage.setTeamCount(this.value)">
          <option value="3" ${this.selectedTeamCount === 3 ? 'selected' : ''}>3 đội (mặc định)</option>
          <option value="2" ${this.selectedTeamCount === 2 ? 'selected' : ''}>2 đội</option>
        </select>
      </label>
    `;
  }

  // Shows who voted when (and whether admin voted for them) for absent/pending lists.
  renderVoteList(players) {
    return `
      <div style="display:flex; flex-direction:column; gap:6px; margin-top:8px;">
        ${players.map(p => `
          <div style="display:flex; align-items:center; justify-content:space-between; background:rgba(var(--bg-dark-rgb), 0.6); padding:6px 12px; border-radius:8px;">
            <span style="font-weight:700; font-size:0.85rem;">${p.name} (${p.pos})</span>
            ${this.renderVoteTimeLabel(p)}
          </div>
        `).join('')}
      </div>
    `;
  }

  renderVoteTimeLabel(p) {
    if (!p.votedAt) return `<span style="font-size:0.7rem; color:var(--text-muted);">chưa bấm gì</span>`;
    const who = p.votedBy === 'admin' ? ' • Admin bấm' : '';
    return `<span style="font-size:0.7rem; color:var(--text-muted);">${App.formatRelativeTime(p.votedAt)}${who}</span>`;
  }

  // Manual-edit list for absent/pending players: lets admin drop any of them
  // straight into a team (this also confirms them as 'going').
  renderAssignableList(players, teamCount) {
    return `
      <div style="display:flex; flex-direction:column; gap:6px; margin-top:8px;">
        ${players.map(p => `
          <div style="display:flex; align-items:center; justify-content:space-between; background:rgba(var(--bg-dark-rgb), 0.6); padding:8px 12px; border-radius:8px;">
            <div>
              <span style="font-weight:700; font-size:0.88rem;">${p.name} (${p.pos})</span><br>
              ${this.renderVoteTimeLabel(p)}
            </div>
            <div style="display:flex; gap:6px; align-items:center;">
              <select id="assign-team-${p.id}" class="form-select" style="padding:2px 6px; font-size:0.75rem;">
                ${this.renderTeamOptions(1, teamCount)}
              </select>
              <button class="btn btn-primary btn-sm" onclick="TeamPage.assignToTeam(${p.id})">➕ Vào đội</button>
            </div>
          </div>
        `).join('')}
      </div>
    `;
  }

  renderTeamCard(teamId, title, teamList, avgOvr, colorHex, badgeClass, isAdmin, teamCount) {
    return `
      <div class="card" style="border-top: 3px solid ${colorHex}; margin-bottom:0; background:linear-gradient(180deg, color-mix(in srgb, ${colorHex} 10%, var(--bg-card)), var(--bg-card) 140px);">
        <div class="card-header-flex" style="margin-bottom:10px;">
          <div style="display:flex; align-items:center; gap:8px;">
            <span class="team-badge ${badgeClass}" style="font-size:0.88rem; padding:4px 10px;">${title}</span>
            <span style="font-size:0.75rem; color:var(--text-secondary);">(${teamList.length}/7 người)</span>
          </div>
          <div style="font-size:0.85rem; font-weight:800; color:var(--accent-gold); background:rgba(245,158,11,0.1); padding:2px 8px; border-radius:6px;">
            ⭐ OVR TB sân: ${avgOvr}
          </div>
        </div>

        ${teamList.length > 0 ? `
          <button class="btn btn-outline btn-sm btn-block" style="margin-bottom:10px;" onclick="TeamPage.togglePitchView(${teamId})">
            🎯 ${this.pitchVisible[teamId] ? 'Ẩn sơ đồ sân' : 'Xem sơ đồ sân'}
          </button>
        ` : ''}

        ${this.pitchVisible[teamId] ? this.renderPitchBoard(teamList, colorHex) : ''}

        <div style="display:flex; flex-direction:column; gap:6px;">
          ${teamList.map(p => `
            <div style="display:flex; align-items:center; justify-content:space-between; background:rgba(var(--bg-dark-rgb), 0.6); padding:8px 12px; border-radius:8px; border:1px solid var(--border-color);">
              <div style="display:flex; align-items:center; gap:10px; cursor:pointer;" onclick="PlayerDetail.show(${p.id})">
                <span class="pos-badge pos-${p.pos}">${p.pos}</span>
                <span style="font-weight:700; font-size:0.9rem; ${p.attendance === 'absent' ? 'text-decoration:line-through; opacity:0.5;' : p.attendance === 'pending' ? 'opacity:0.6;' : ''}">${p.name}</span>
                ${p.attendance === 'absent' ? '<span style="font-size:0.7rem; color:var(--accent-rose); font-weight:800;">(VẮNG)</span>' : ''}
                ${p.attendance === 'pending' ? '<span style="font-size:0.7rem; color:var(--accent-gold); font-weight:800;">(CHƯA VOTE)</span>' : ''}
              </div>

              <div style="display:flex; align-items:center; gap:10px;">
                ${p.votedAt ? `<span style="font-size:0.68rem; color:var(--text-muted);">${App.formatRelativeTime(p.votedAt)}${p.votedBy === 'admin' ? ' • Admin' : ''}</span>` : ''}
                <span style="font-weight:900; font-size:0.9rem; color:var(--ovr-gold);">${p.ovr} · ${this.getOvrTier(p.ovr)}</span>

                ${this.manualEditMode && isAdmin ? `
                  <select onchange="TeamPage.changePlayerTeam(${p.id}, this.value)" class="form-select" style="padding:2px 6px; font-size:0.75rem;">
                    ${this.renderTeamOptions(p.teamId, teamCount)}
                  </select>
                ` : ''}
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  renderTeamOptions(selectedTeamId, teamCount) {
    return Array.from({ length: teamCount }, (_, index) => index + 1)
      .map(teamId => `<option value="${teamId}" ${Number(selectedTeamId) === teamId ? 'selected' : ''}>Đội ${teamId}</option>`)
      .join('');
  }

  getOvrTier(ovr) {
    if (ovr >= 80) return 'S';
    if (ovr >= 70) return 'A+';
    if (ovr >= 60) return 'A';
    return 'B';
  }

  // Simple portrait pitch grouped by Sân 5 position zone (PIV attacking end
  // down to GK at the back) - not fixed formation slots, since squad size
  // varies per team; each player in a zone just wraps within that zone's row.
  renderPitchBoard(teamList, colorHex) {
    const byPos = { PIV: [], ALA: [], FIX: [], GK: [] };
    teamList.forEach(p => { if (byPos[p.pos]) byPos[p.pos].push(p); });

    const renderZone = (players) => players.length > 0
      ? players.map(p => `
          <div class="pitch-chip" onclick="PlayerDetail.show(${p.id})">
            <div class="pitch-chip-avatar" style="background:${colorHex};">${p.name.charAt(0)}</div>
            <span>${p.name}</span>
          </div>
        `).join('')
      : '<span class="pitch-zone-empty">-</span>';

    return `
      <div class="pitch-board">
        <div class="pitch-halfway-line"></div>
        <div class="pitch-center-circle"></div>
        <div class="pitch-zone-row">${renderZone(byPos.PIV)}</div>
        <div class="pitch-zone-row">${renderZone(byPos.ALA)}</div>
        <div class="pitch-zone-row">${renderZone(byPos.FIX)}</div>
        <div class="pitch-zone-row">${renderZone(byPos.GK)}</div>
      </div>
    `;
  }

  renderHistoryView(matches, isAdmin) {
    const matchDay = Store.getMatchDay();
    const skippedWeeks = Store.getSkippedWeeks();
    const currentSkip = skippedWeeks.find(s => s.date === matchDay.date);

    // Group matches by their session date, newest date first.
    const groups = {};
    matches.forEach(m => {
      const key = m.matchDate || matchDay.date;
      if (!groups[key]) groups[key] = [];
      groups[key].push(m);
    });
    const sortedDates = Object.keys(groups).sort((a, b) => b.localeCompare(a));
    // Weeks that were skipped but have no matches at all still deserve a row.
    skippedWeeks.forEach(s => { if (!groups[s.date]) groups[s.date] = []; });
    const allDates = [...new Set([...sortedDates, ...skippedWeeks.map(s => s.date)])].sort((a, b) => b.localeCompare(a));

    return `
      <div style="display:flex; flex-direction:column; gap:14px;">
        <!-- Current matchday + match timer: side-by-side on desktop
             (.history-top-grid), stacked on mobile. Timer state/logic lives
             in HomePage so it keeps running when switching pages. -->
        <div class="history-top-grid">
        <!-- Current Matchday Card -->
        <div class="card" style="margin-bottom:0; background:linear-gradient(135deg, rgba(6,182,212,0.1), rgba(19,27,46,0.9)); border:1px solid rgba(6,182,212,0.3);">
          <div class="card-header-flex" style="margin-bottom:${isAdmin ? '10px' : '0'};">
            <div>
              <span class="section-badge">BUỔI ĐÁ HIỆN TẠI</span>
              <h3 style="font-size:1.05rem; font-weight:800; margin-top:4px;">${App.formatDateVN(matchDay.date)}</h3>
              <p style="font-size:0.72rem; color:var(--text-muted); margin-top:2px;">Đổi ngày này ở nút "🔄 Tuần Mới" trên Trang chủ</p>
            </div>
            ${isAdmin ? `<button class="btn btn-outline btn-sm" onclick="TeamPage.sendWeeklyReportNow()">📤 Gửi Telegram</button>` : ''}
          </div>

          ${currentSkip ? `
            <div style="background:rgba(245,158,11,0.12); border:1px solid rgba(245,158,11,0.3); border-radius:8px; padding:10px 12px; font-size:0.82rem;">
              🌧 <strong>Tuần này nghỉ:</strong> ${currentSkip.reason}
              ${isAdmin ? `
                <div style="display:flex; gap:8px; flex-wrap:wrap; margin-top:8px;">
                  <button class="btn btn-secondary btn-sm" onclick="TeamPage.unmarkWeekSkipped()">Huỷ đánh dấu nghỉ</button>
                  <button class="btn btn-outline btn-sm" onclick="PushNotify.notifyRestWeek()">📣 Báo nghỉ cho mọi người</button>
                </div>
              ` : ''}
            </div>
          ` : isAdmin ? (() => {
            const predicted = this.predictNextTeams();
            const teamInfo = Store.getTeamInfo();
            const teamLabels = { 1: teamInfo[1].label, 2: teamInfo[2].label, 3: teamInfo[3].label };
            return `
            <div style="display:flex; gap:8px; align-items:center;">
              <select id="new-match-home" class="form-select" style="flex:1;">
                <option value="1" ${predicted.home === 1 ? 'selected' : ''}>${teamLabels[1]}</option>
                <option value="2" ${predicted.home === 2 ? 'selected' : ''}>${teamLabels[2]}</option>
                <option value="3" ${predicted.home === 3 ? 'selected' : ''}>${teamLabels[3]}</option>
              </select>
              <span style="font-weight:800;">vs</span>
              <select id="new-match-away" class="form-select" style="flex:1;">
                <option value="1" ${predicted.away === 1 ? 'selected' : ''}>${teamLabels[1]}</option>
                <option value="2" ${predicted.away === 2 ? 'selected' : ''}>${teamLabels[2]}</option>
                <option value="3" ${predicted.away === 3 ? 'selected' : ''}>${teamLabels[3]}</option>
              </select>
              <button class="btn btn-primary btn-sm" onclick="TeamPage.addMatch()">➕ Thêm trận</button>
            </div>
            <p style="font-size:0.7rem; color:var(--text-muted); margin-top:4px;">Đã tự điền đội theo luật thắng ở lại / hòa đội lâu hơn ra sân - bạn vẫn sửa được nếu cần.</p>
            <div style="display:flex; gap:8px; flex-wrap:wrap; margin-top:8px;">
              <button class="btn btn-outline btn-sm" onclick="TeamPage.markWeekSkipped()">🌧 Đánh dấu tuần này nghỉ</button>
              <button class="btn btn-outline btn-sm" onclick="PushNotify.notifyRestWeek()">📣 Báo nghỉ cho mọi người</button>
              <button class="btn btn-outline btn-sm" onclick="PushNotify.notifyCheckinReminder()">📢 Nhắc điểm danh</button>
            </div>
          `; })() : ''}
        </div>

        ${HomePage.renderGameTimer()}
        </div>

        ${allDates.length === 0 ? `
          <div class="card" style="text-align:center; color:var(--text-muted); padding:20px;">
            Chưa có trận nào được ghi nhận. Bấm "➕ Thêm trận" ở trên để bắt đầu.
          </div>
        ` : allDates.map(dateKey => {
          const skip = skippedWeeks.find(s => s.date === dateKey);
          const dayMatches = groups[dateKey] || [];
          return `
          <div>
            <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:8px;">
              <div style="font-size:0.78rem; font-weight:800; color:var(--text-muted); padding-left:2px;">
                📅 ${App.formatDateVN(dateKey)} ${dateKey === matchDay.date ? '(hiện tại)' : ''}
              </div>
              ${isAdmin && dayMatches.length > 0 ? `<button class="btn btn-danger btn-sm" onclick="TeamPage.deleteWeekData('${dateKey}')">🗑️ Xoá dữ liệu tuần này</button>` : ''}
            </div>
            ${skip && (groups[dateKey] || []).length === 0 ? `
              <div class="card" style="margin-bottom:0; background:rgba(245,158,11,0.08); border:1px solid rgba(245,158,11,0.25);">
                🌧 Nghỉ: ${skip.reason}
              </div>
            ` : `
              <div style="display:flex; flex-direction:column; gap:10px;">
                ${[...(groups[dateKey] || [])].reverse().map(m => this.renderMatchCard(m, isAdmin)).join('')}
              </div>
            `}
          </div>
        `;
        }).join('')}
      </div>
    `;
  }

  renderMatchCard(m, isAdmin) {
    const teamInfo = Store.getTeamInfo();

    return `
      <div class="card" style="margin-bottom:0;">
        <div class="card-header-flex" style="margin-bottom:8px;">
          <span style="font-size:0.78rem; font-weight:700; color:var(--text-muted);">
            ${m.status === 'finished' ? 'ĐÃ ĐÁ' : 'CHƯA CÓ TỶ SỐ'}${m.startTime && m.endTime ? ` • ⏰ ${m.startTime} - ${m.endTime}` : ''}
          </span>
          ${isAdmin ? `
            <div style="display:flex; align-items:center; gap:10px;">
              <button class="btn btn-outline btn-sm" onclick="TeamPage.openMatchModal(${m.id})">✏️ Nhập tỷ số</button>
              <button class="btn btn-danger btn-sm" onclick="TeamPage.deleteMatch(${m.id})" style="border-left:1px solid rgba(244,63,94,0.35); padding-left:10px; margin-left:2px;">🗑️</button>
            </div>
          ` : ''}
        </div>

        <div style="display:flex; align-items:center; justify-content:space-between; background:rgba(var(--bg-dark-rgb), 0.7); padding:14px 10px; border-radius:10px; gap:6px;">
          <div style="flex:1; display:flex; flex-direction:column; align-items:center; gap:6px; min-width:0;">
            <div class="match-team-avatar match-team-avatar-sm" style="background:${teamInfo[m.homeTeam].color};">${m.homeTeam}</div>
            <span style="font-weight:800; font-size:0.8rem; text-align:center; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:100%;">${teamInfo[m.homeTeam].name}</span>
          </div>

          <div style="font-family:var(--font-display); font-size:1.6rem; font-weight:900; color:var(--accent-cyan); padding:0 10px; flex-shrink:0;">
            ${m.status === 'finished' ? `${m.homeScore} - ${m.awayScore}` : 'VS'}
          </div>

          <div style="flex:1; display:flex; flex-direction:column; align-items:center; gap:6px; min-width:0;">
            <div class="match-team-avatar match-team-avatar-sm" style="background:${teamInfo[m.awayTeam].color};">${m.awayTeam}</div>
            <span style="font-weight:800; font-size:0.8rem; text-align:center; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:100%;">${teamInfo[m.awayTeam].name}</span>
          </div>
        </div>

        ${m.scorers && m.scorers.length > 0 ? `
          <div style="margin-top:10px; font-size:0.8rem; color:var(--text-secondary); background:rgba(255,255,255,0.03); padding:8px 12px; border-radius:6px;">
            ⚽ <strong>Ghi bàn:</strong> ${m.scorers.map(s => s.name).join(', ')}
          </div>
        ` : ''}
      </div>
    `;
  }

  // Predicts the next matchup from the real "thắng ở lại, hòa đội lâu hơn ra"
  // rule: the winner of the last match stays on and faces whoever was sitting
  // out; on a draw, whichever of the two on-court teams had already played the
  // match before that (so has been on court longer) is the one that goes out.
  predictNextTeams() {
    const matchDay = Store.getMatchDay();
    const dayMatches = Store.getMatches()
      .filter(m => m.matchDate === matchDay.date && m.status === 'finished')
      .sort((a, b) => a.id - b.id);

    if (dayMatches.length === 0) return { home: 1, away: 2 };

    const last = dayMatches[dayMatches.length - 1];
    const onCourt = [last.homeTeam, last.awayTeam];
    const sitting = [1, 2, 3].find(t => !onCourt.includes(t));

    if (last.homeScore !== last.awayScore) {
      const winner = last.homeScore > last.awayScore ? last.homeTeam : last.awayTeam;
      return { home: winner, away: sitting };
    }

    if (dayMatches.length >= 2) {
      const prev = dayMatches[dayMatches.length - 2];
      const prevOnCourt = [prev.homeTeam, prev.awayTeam];
      const longStay = onCourt.find(t => prevOnCourt.includes(t));
      const staying = onCourt.find(t => t !== longStay);
      return { home: staying || onCourt[0], away: sitting };
    }

    return { home: onCourt[0], away: sitting };
  }

  addMatch() {
    const home = document.getElementById('new-match-home').value;
    const away = document.getElementById('new-match-away').value;
    if (home === away) {
      App.showToast('Hai đội thi đấu phải khác nhau!', 'error');
      return;
    }
    Store.addMatch(home, away);
    App.showToast('Đã thêm trận đấu mới, bấm "Nhập tỷ số" khi có kết quả!', 'success');
    this.render();
  }

  sendWeeklyReportNow() {
    if (!window.TelegramNotify || !TelegramNotify.isConfigured()) {
      App.showToast('Telegram chưa được cấu hình!', 'error');
      return;
    }
    const matchDay = Store.getMatchDay();
    TelegramNotify.sendWeeklyReport(matchDay.date, Store.data);
    App.showToast('Đã gửi báo cáo tuần này qua Telegram! 📤', 'success');
  }

  deleteWeekData(dateStr) {
    if (!confirm(`Xoá danh sách trận đấu của tuần ${App.formatDateVN(dateStr)} để gọn UI? Bàn thắng vẫn được cộng dồn vào Vua Phá Lưới. Không thể hoàn tác.`)) return;
    Store.deleteMatchesForDate(dateStr);
    App.showToast('Đã xoá dữ liệu tuần đó.', 'info');
    this.render();
  }

  markWeekSkipped() {
    const reason = prompt('Lý do tuần này nghỉ (VD: Mưa lớn, Nghỉ lễ...):');
    if (!reason || !reason.trim()) return;
    const matchDay = Store.getMatchDay();
    Store.markWeekSkipped(matchDay.date, reason.trim());
    App.showToast('Đã đánh dấu tuần này nghỉ!', 'info');
    this.render();
  }

  unmarkWeekSkipped() {
    const matchDay = Store.getMatchDay();
    Store.unmarkWeekSkipped(matchDay.date);
    App.showToast('Đã huỷ đánh dấu nghỉ.', 'info');
    this.render();
  }

  deleteMatch(matchId) {
    if (!confirm('Xoá trận đấu này?')) return;
    Store.deleteMatch(matchId);
    App.showToast('Đã xoá trận đấu.', 'info');
    this.render();
  }

  autoBalance() {
    const result = Store.autoBalanceTeams(this.lockedGroups, this.selectedTeamCount);
    if (!result.teamCount) {
      App.showToast('Chưa có ai xác nhận đi để chia đội.', 'error');
      return;
    }
    App.showToast(`Đã chia ${result.teamCount} đội, cân bằng theo tier OVR! ⚡`, 'success');
    this.render();
  }

  setTeamCount(teamCount) {
    const count = Number(teamCount);
    if (![2, 3].includes(count)) {
      App.showToast('Chỉ có thể chia 2 hoặc 3 đội.', 'error');
      return;
    }
    this.selectedTeamCount = count;
    this.render();
  }

  togglePairingMode() {
    this.pairingMode = !this.pairingMode;
    this.selectedPairPlayerIds = [];
    this.render();
  }

  togglePairPlayer(playerId) {
    const id = Number(playerId);
    this.selectedPairPlayerIds = this.selectedPairPlayerIds.includes(id)
      ? this.selectedPairPlayerIds.filter(selectedId => selectedId !== id)
      : [...this.selectedPairPlayerIds, id];
    this.render();
  }

  createPairGroup() {
    const selectedIds = this.selectedPairPlayerIds.filter(id => {
      const player = Store.getPlayerById(id);
      return player && player.attendance === 'going'
        && !this.lockedGroups.some(group => group.includes(id));
    });
    if (selectedIds.length < 2) {
      App.showToast('Chọn ít nhất 2 người chưa thuộc nhóm ghép.', 'error');
      return;
    }
    this.lockedGroups.push(selectedIds);
    this.selectedPairPlayerIds = [];
    this.render();
  }

  removePairGroup(groupIndex) {
    this.lockedGroups.splice(groupIndex, 1);
    this.render();
  }

  changePlayerTeam(playerId, targetTeamId) {
    Store.swapPlayerTeam(playerId, targetTeamId);
    App.showToast('Đã chuyển cầu thủ sang đội mới!', 'info');
    this.render();
  }

  assignToTeam(playerId) {
    const select = document.getElementById(`assign-team-${playerId}`);
    if (!select) return;
    Store.assignPlayerToTeam(playerId, select.value);
    const player = Store.getPlayerById(playerId);
    App.showToast(`Đã thêm ${player ? player.name : ''} vào Đội ${select.value}!`, 'success');
    this.render();
  }

  openMatchModal(matchId) {
    const match = Store.getMatches().find(m => m.id === matchId);
    if (!match) return;

    const info = Store.getTeamInfo();
    const teamNames = { 1: info[1].label, 2: info[2].label, 3: info[3].label };

    document.getElementById('match-index-input').value = match.id;
    document.getElementById('match-teams-label').textContent = `${teamNames[match.homeTeam]} vs ${teamNames[match.awayTeam]}`;
    document.getElementById('match-home-name').textContent = teamNames[match.homeTeam];
    document.getElementById('match-away-name').textContent = teamNames[match.awayTeam];
    document.getElementById('match-home-score').value = match.homeScore || 0;
    document.getElementById('match-away-score').value = match.awayScore || 0;
    document.getElementById('match-start-time').value = match.startTime || '';
    document.getElementById('match-end-time').value = match.endTime || '';

    const homeAvatar = document.getElementById('match-home-avatar');
    const awayAvatar = document.getElementById('match-away-avatar');
    if (homeAvatar) { homeAvatar.textContent = match.homeTeam; homeAvatar.style.background = info[match.homeTeam].color; }
    if (awayAvatar) { awayAvatar.textContent = match.awayTeam; awayAvatar.style.background = info[match.awayTeam].color; }

    // Render scorers
    const scorersContainer = document.getElementById('match-scorers-container');
    scorersContainer.innerHTML = '';

    if (match.scorers && match.scorers.length > 0) {
      match.scorers.forEach(s => {
        // Legacy matches stored one row per scorer with a goal count; expand
        // those into one row per goal so old data still opens cleanly.
        const goalCount = s.goals || 1;
        for (let i = 0; i < goalCount; i++) {
          this.addScorerRow(s.name);
        }
      });
    } else {
      this.addScorerRow('');
    }

    App.openModal('match-modal');
  }

  addScorerRow(name = '') {
    const container = document.getElementById('match-scorers-container');
    if (!container) return;

    const div = document.createElement('div');
    div.className = 'match-scorer-row';
    div.innerHTML = `
      <span class="match-scorer-icon">⚽</span>
      <select class="form-select scorer-name-select" style="flex:1;">
        <option value="">-- Ai ghi bàn --</option>
        ${Store.getPlayers().map(p => `<option value="${p.name}" ${p.name === name ? 'selected' : ''}>${p.name} (${p.pos})</option>`).join('')}
      </select>
      <button type="button" class="btn btn-danger btn-sm" onclick="this.parentElement.remove()">✕</button>
    `;
    container.appendChild(div);
  }

  saveMatchResult(e) {
    e.preventDefault();
    const matchId = Number(document.getElementById('match-index-input').value);
    const homeScore = document.getElementById('match-home-score').value;
    const awayScore = document.getElementById('match-away-score').value;
    const startTime = document.getElementById('match-start-time').value;
    const endTime = document.getElementById('match-end-time').value;

    if (startTime && endTime) {
      const [sh, sm] = startTime.split(':').map(Number);
      const [eh, em] = endTime.split(':').map(Number);
      const minutes = (eh * 60 + em) - (sh * 60 + sm);
      if (minutes <= 0) {
        App.showToast('Giờ kết thúc phải sau giờ bắt đầu!', 'error');
        return;
      }
      if (minutes > 10) {
        App.showToast(`⚠️ Trận này dài ${minutes} phút, vượt quá 10 phút quy định nhưng vẫn được lưu.`, 'info');
      }
    }

    // One row = one goal.
    const scorerRows = document.querySelectorAll('#match-scorers-container > div');
    const scorers = [];

    scorerRows.forEach(row => {
      const nameSelect = row.querySelector('.scorer-name-select');
      if (nameSelect && nameSelect.value) {
        scorers.push({ name: nameSelect.value });
      }
    });

    Store.updateMatchResult(matchId, homeScore, awayScore, startTime, endTime, scorers);
    App.showToast('Cập nhật tỷ số trận đấu & BXH thành công! ⚽', 'success');
    App.closeModal('match-modal');
    this.render();
  }
}

window.TeamPage = new TeamPageController();
