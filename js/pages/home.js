/* ==========================================================================
   SUNDAY FOOTBALL - PAGE 1: TRANG CHỦ (HOME)
   ========================================================================== */

class HomePageController {
  constructor() {
    this.gameTimerDuration = 10 * 60;
    this.gameTimer = {
      remainingSeconds: this.gameTimerDuration,
      deadline: null,
      running: false,
      homeScore: 0,
      awayScore: 0,
      matchIndex: 0,
      status: 'Sẵn sàng — bấm bắt đầu khi hai đội vào sân.'
    };
    this.gameTimerInterval = null;
    this.gameAudioContext = null;
    this.gameAudioWarningShown = false;
  }

  render() {
    const container = document.getElementById('page-home');
    if (!container) return;

    const players = Store.getPlayers();
    const goingCount = players.filter(p => p.attendance === 'going').length;
    const totalCount = players.length;
    const teamCount = Store.getActiveTeamCount();
    const nextMatch = Store.getNextMatch();
    const noticeText = Store.getNotice();
    const currentUser = Auth.currentUser;
    const currentPlayer = Auth.getCurrentPlayer();

    container.innerHTML = `
      <!-- Next Match & Countdown Card -->
      <div class="card countdown-box">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
          <div class="section-badge">⚽ BUỔI ĐÁ SẮP TỚI</div>
          ${Auth.isAdmin() ? `
            <div style="display:flex; gap:6px;">
              <button class="btn btn-outline btn-sm" onclick="HomePage.editNextMatch()">✏️ Sửa lịch</button>
              <button class="btn btn-primary btn-sm" onclick="HomePage.startNewWeek()">🔄 Tuần mới</button>
            </div>
          ` : ''}
        </div>
        <h2 style="font-size:1.6rem; font-weight:800; color:var(--text-primary); margin:6px 0 2px;">${this.formatMatchDayLabel(nextMatch.date)}</h2>
        <p style="font-size:0.85rem; color:var(--text-secondary);">⏰ ${nextMatch.time} • 📍 ${nextMatch.venue}</p>

        <!-- Countdown Timer -->
        <div class="countdown-timer" id="home-countdown">
          <div class="time-unit"><div class="time-val" id="cd-days">02</div><div class="time-lbl">Ngày</div></div>
          <div class="time-unit"><div class="time-val" id="cd-hours">14</div><div class="time-lbl">Giờ</div></div>
          <div class="time-unit"><div class="time-val" id="cd-mins">35</div><div class="time-lbl">Phút</div></div>
          <div class="time-unit"><div class="time-val" id="cd-secs">20</div><div class="time-lbl">Giây</div></div>
        </div>

        <div style="margin-top:10px; font-size:0.85rem; font-weight:700; color:var(--accent-emerald);">
          📊 Đã điểm danh: <strong>${goingCount}/${totalCount}</strong> cầu thủ
        </div>
      </div>

      ${this.renderGameTimer()}

      <!-- Attendance + Notice sit side-by-side on desktop (see .home-grid),
           stacked on mobile - both are equally "glanceable" info, not a
           strict priority order between them. -->
      <div class="home-grid">
        <!-- Quick Attendance Card -->
        <div class="card attendance-action-card">
          ${this.renderAttendanceSection(currentUser, currentPlayer)}
        </div>

        <!-- Notice Announcement Card -->
        <div class="card">
          <div class="card-header-flex">
            <div class="card-title">
              <span class="card-title-icon">📢</span>
              <span>Thông Báo BHL</span>
            </div>
            ${Auth.isAdmin() ? `<button class="btn btn-outline btn-sm" onclick="HomePage.editNotice()">✏️ Sửa</button>` : ''}
          </div>
          <div style="background:rgba(var(--bg-dark-rgb), 0.6); padding:12px 14px; border-radius:var(--radius-sm); border-left:3px solid var(--accent-cyan); font-size:0.88rem; line-height:1.6;" id="notice-text-content">
            ${noticeText}
          </div>
        </div>
      </div>

      ${this.renderFixtureSchedule(teamCount)}
    `;

    this.startCountdown(nextMatch.targetDate);
    this.startGameTimerInterval();
  }

  getGameMatchups() {
    return Store.getActiveTeamCount() === 2 ? [[1, 2]] : [[1, 2], [2, 3], [3, 1]];
  }

  getCurrentGameMatchup() {
    const matchups = this.getGameMatchups();
    this.gameTimer.matchIndex %= matchups.length;
    return matchups[this.gameTimer.matchIndex];
  }

  formatGameTimer(seconds) {
    const safeSeconds = Math.max(0, seconds);
    const minutes = Math.floor(safeSeconds / 60);
    const remaining = safeSeconds % 60;
    return `${String(minutes).padStart(2, '0')}:${String(remaining).padStart(2, '0')}`;
  }

  formatCurrentClock() {
    const now = new Date();
    return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  }

  renderGameTimer() {
    const teamInfo = Store.getTeamInfo();
    const [homeTeam, awayTeam] = this.getCurrentGameMatchup();
    const startDisabled = !this.gameTimer.running && this.gameTimer.remainingSeconds <= 0;
    return `
      <div class="card game-timer-card" id="game-timer-card">
        <div class="card-header-flex">
          <div class="card-title"><span class="card-title-icon">⏱️</span><span>Đồng hồ trận đấu</span></div>
          <span class="section-badge">10 phút / lượt</span>
        </div>
        <div class="game-timer-status" id="game-timer-status" role="status">${this.gameTimer.status}</div>
        <div class="game-timer-readout">
          <div class="game-timer-display" id="game-timer-display" role="timer" aria-label="Thời gian còn lại">
            ${this.formatGameTimer(this.gameTimer.running
              ? Math.ceil(Math.max(0, this.gameTimer.deadline - Date.now()) / 1000)
              : this.gameTimer.remainingSeconds)}
          </div>
          <div class="game-timer-current-time">
            <span>Giờ hiện tại</span>
            <strong id="game-current-clock">${this.formatCurrentClock()}</strong>
          </div>
        </div>
        <div class="game-timer-matchup">
          <span class="team-badge team-badge-${homeTeam}">${teamInfo[homeTeam].label}</span>
          <strong id="game-timer-score">${this.gameTimer.homeScore} - ${this.gameTimer.awayScore}</strong>
          <span class="team-badge team-badge-${awayTeam}">${teamInfo[awayTeam].label}</span>
        </div>
        <div class="game-timer-goals">
          <button class="btn btn-outline" onclick="HomePage.addGameGoal(0)" ${this.gameTimer.remainingSeconds <= 0 ? 'disabled' : ''}>
            ⚽ +1 bàn ${teamInfo[homeTeam].name}
          </button>
          <button class="btn btn-outline" onclick="HomePage.addGameGoal(1)" ${this.gameTimer.remainingSeconds <= 0 ? 'disabled' : ''}>
            ⚽ +1 bàn ${teamInfo[awayTeam].name}
          </button>
        </div>
        <div class="game-timer-controls">
          <button class="btn btn-primary" id="game-timer-toggle" onclick="HomePage.toggleGameTimer()" ${startDisabled ? 'disabled' : ''}>
            ${this.gameTimer.running ? '⏸ Tạm dừng' : '▶ Bắt đầu'}
          </button>
          <button class="btn btn-secondary" onclick="HomePage.resetGameTimer()">↻ Reset trận này</button>
          <button class="btn btn-outline" id="game-timer-next" onclick="HomePage.advanceGameRound()" ${this.gameTimer.running ? 'disabled' : ''}>
            ⏭ Lượt tiếp theo
          </button>
        </div>
        <div class="game-timer-hint">Đồng hồ chạy trên thiết bị đang thao tác. Đội nào chạm 2 bàn trước sẽ kết thúc lượt; hết 10 phút sẽ có còi báo.</div>
      </div>
    `;
  }

  toggleGameTimer() {
    if (this.gameTimer.running) {
      this.gameTimer.remainingSeconds = Math.ceil(Math.max(0, this.gameTimer.deadline - Date.now()) / 1000);
      this.gameTimer.running = false;
      this.gameTimer.deadline = null;
      this.stopGameTimerInterval();
      this.gameTimer.status = 'Đã tạm dừng.';
      if (this.gameTimer.remainingSeconds <= 0) {
        this.finishTimedGame();
        return;
      }
    } else {
      if (this.gameTimer.remainingSeconds <= 0) return;
      this.prepareGameTimerSound();
      this.gameTimer.running = true;
      this.gameTimer.deadline = Date.now() + this.gameTimer.remainingSeconds * 1000;
      this.gameTimer.status = 'Đang thi đấu.';
      this.startGameTimerInterval();
    }
    this.updateGameTimerDisplay();
  }

  startGameTimerInterval() {
    this.stopGameTimerInterval();
    if (!this.gameTimer.running) return;
    this.gameTimerInterval = setInterval(() => {
      const secondsLeft = Math.ceil(Math.max(0, this.gameTimer.deadline - Date.now()) / 1000);
      if (secondsLeft <= 0) {
        this.finishTimedGame();
        return;
      }
      this.gameTimer.remainingSeconds = secondsLeft;
      this.updateGameTimerDisplay();
    }, 200);
  }

  stopGameTimerInterval() {
    if (this.gameTimerInterval !== null) {
      clearInterval(this.gameTimerInterval);
      this.gameTimerInterval = null;
    }
  }

  finishTimedGame() {
    this.gameTimer.running = false;
    this.gameTimer.remainingSeconds = 0;
    this.gameTimer.deadline = null;
    this.gameTimer.status = `Hết 10 phút! Tỉ số ${this.gameTimer.homeScore} - ${this.gameTimer.awayScore}.`;
    this.stopGameTimerInterval();
    this.playGameTimerSound();
    this.refreshGameTimerCard();
  }

  addGameGoal(side) {
    if (this.gameTimer.running) {
      this.gameTimer.remainingSeconds = Math.ceil(Math.max(0, this.gameTimer.deadline - Date.now()) / 1000);
      if (this.gameTimer.remainingSeconds <= 0) {
        this.finishTimedGame();
        return;
      }
    }
    if (this.gameTimer.remainingSeconds <= 0) return;
    if (side === 0) {
      this.gameTimer.homeScore++;
    } else if (side === 1) {
      this.gameTimer.awayScore++;
    } else {
      App.showToast('Không xác định được đội ghi bàn.', 'error');
      return;
    }

    if (this.gameTimer.homeScore >= 2 || this.gameTimer.awayScore >= 2) {
      const winnerSide = this.gameTimer.homeScore >= 2 ? 0 : 1;
      const [homeTeam, awayTeam] = this.getCurrentGameMatchup();
      const winner = winnerSide === 0 ? homeTeam : awayTeam;
      this.prepareGameTimerSound();
      this.playGameTimerSound();
      this.advanceGameRound(`Đội ${winner} thắng lượt. Đồng hồ đã reset cho trận kế tiếp.`);
      return;
    }
    this.updateGameTimerDisplay();
  }

  resetGameTimer() {
    this.gameTimer.running = false;
    this.gameTimer.deadline = null;
    this.gameTimer.remainingSeconds = this.gameTimerDuration;
    this.gameTimer.homeScore = 0;
    this.gameTimer.awayScore = 0;
    this.gameTimer.status = 'Đã reset — sẵn sàng cho trận này.';
    this.stopGameTimerInterval();
    this.refreshGameTimerCard();
  }

  advanceGameRound(statusMessage) {
    const matchups = this.getGameMatchups();
    this.gameTimer.running = false;
    this.gameTimer.deadline = null;
    this.gameTimer.matchIndex = (this.gameTimer.matchIndex + 1) % matchups.length;
    this.gameTimer.remainingSeconds = this.gameTimerDuration;
    this.gameTimer.homeScore = 0;
    this.gameTimer.awayScore = 0;
    const [homeTeam, awayTeam] = this.getCurrentGameMatchup();
    this.gameTimer.status = statusMessage
      || `Lượt kế tiếp: Đội ${homeTeam} gặp Đội ${awayTeam}. Đồng hồ đã reset.`;
    this.stopGameTimerInterval();
    this.refreshGameTimerCard();
  }

  prepareGameTimerSound() {
    const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextConstructor) {
      if (!this.gameAudioWarningShown) {
        App.showToast('Trình duyệt này không hỗ trợ còi báo âm thanh.', 'error');
        this.gameAudioWarningShown = true;
      }
      return;
    }

    try {
      if (!this.gameAudioContext) this.gameAudioContext = new AudioContextConstructor();
      if (this.gameAudioContext.state === 'suspended') {
        this.gameAudioContext.resume().catch(error => {
          console.error('Could not activate match timer audio', error);
          App.showToast('Không bật được âm thanh còi báo trên trình duyệt này.', 'error');
        });
      }
    } catch (error) {
      console.error('Could not initialize match timer audio', error);
      App.showToast('Không khởi tạo được âm thanh còi báo.', 'error');
    }
  }

  playGameTimerSound() {
    if (!this.gameAudioContext) this.prepareGameTimerSound();
    if (!this.gameAudioContext) return;
    if (this.gameAudioContext.state !== 'running') {
      this.gameAudioContext.resume()
        .then(() => this.playGameTimerTone())
        .catch(error => {
          console.error('Could not resume match timer audio', error);
          App.showToast('Không bật được âm thanh còi báo trên trình duyệt này.', 'error');
        });
      return;
    }

    this.playGameTimerTone();
  }

  playGameTimerTone() {
    try {
      const context = this.gameAudioContext;
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      const startAt = context.currentTime;
      oscillator.type = 'square';
      oscillator.frequency.setValueAtTime(880, startAt);
      oscillator.connect(gain);
      gain.connect(context.destination);
      [0, 0.35, 0.7].forEach(offset => {
        gain.gain.setValueAtTime(0.0001, startAt + offset);
        gain.gain.linearRampToValueAtTime(0.35, startAt + offset + 0.025);
        gain.gain.setValueAtTime(0.35, startAt + offset + 0.18);
        gain.gain.linearRampToValueAtTime(0.0001, startAt + offset + 0.22);
      });
      oscillator.start(startAt);
      oscillator.stop(startAt + 1);
    } catch (error) {
      console.error('Could not play match timer sound', error);
      App.showToast('Không phát được còi báo âm thanh.', 'error');
    }
  }

  updateGameTimerDisplay() {
    const display = document.getElementById('game-timer-display');
    if (display) {
      const seconds = this.gameTimer.running
        ? Math.ceil(Math.max(0, this.gameTimer.deadline - Date.now()) / 1000)
        : this.gameTimer.remainingSeconds;
      display.textContent = this.formatGameTimer(seconds);
    }
    const currentClock = document.getElementById('game-current-clock');
    if (currentClock) {
      const currentTime = this.formatCurrentClock();
      if (currentClock.textContent !== currentTime) currentClock.textContent = currentTime;
    }
    const score = document.getElementById('game-timer-score');
    if (score) score.textContent = `${this.gameTimer.homeScore} - ${this.gameTimer.awayScore}`;
    const status = document.getElementById('game-timer-status');
    if (status) status.textContent = this.gameTimer.status;
    const toggle = document.getElementById('game-timer-toggle');
    if (toggle) {
      toggle.textContent = this.gameTimer.running ? '⏸ Tạm dừng' : '▶ Bắt đầu';
      toggle.disabled = !this.gameTimer.running && this.gameTimer.remainingSeconds <= 0;
    }
    const next = document.getElementById('game-timer-next');
    if (next) next.disabled = this.gameTimer.running;
    if (this.gameTimer.remainingSeconds <= 0) {
      document.querySelectorAll('#game-timer-card .game-timer-goals button').forEach(button => {
        button.disabled = true;
      });
    }
  }

  refreshGameTimerCard() {
    const card = document.getElementById('game-timer-card');
    if (card) card.outerHTML = this.renderGameTimer();
  }

  renderFixtureSchedule(teamCount) {
    const teamInfo = Store.getTeamInfo();
    const matchups = teamCount === 3 ? [[1, 2], [2, 3], [3, 1]] : [[1, 2]];
    return `
      <div class="card">
        <div class="card-header-flex">
          <div class="card-title">
            <span class="card-title-icon">🗓️</span>
            <span>${teamCount === 3 ? 'Lịch 3 Trận Đá Luân Phiên' : 'Trận Đấu Giữa 2 Đội'}</span>
          </div>
          <span class="section-badge">Sân 5 · Tối đa 7 người/đội</span>
        </div>
        ${matchups.map(([homeTeam, awayTeam]) => `
          <div class="fixture-item">
            <div class="fixture-team">
              <span class="team-badge team-badge-${homeTeam}">${teamInfo[homeTeam].label}</span>
            </div>
            <div class="fixture-vs">VS</div>
            <div class="fixture-team right">
              <span class="team-badge team-badge-${awayTeam}">${teamInfo[awayTeam].label}</span>
            </div>
          </div>
        `).join('')}
      </div>
    `;
  }

  // Computes the Vietnamese weekday name from the ISO date itself, so it can
  // never drift out of sync with the actual date the way a stored text label could.
  formatMatchDayLabel(isoDate) {
    if (!isoDate) return '';
    const weekdayNames = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
    const [y, m, d] = isoDate.split('-');
    const dateObj = new Date(Number(y), Number(m) - 1, Number(d));
    return `${weekdayNames[dateObj.getDay()]}, ${d}/${m}/${y}`;
  }

  renderAttendanceSection(currentUser, currentPlayer) {
    if (!currentUser) {
      return `
        <div>
          <h3 class="attendance-title">Điểm danh buổi đá</h3>
          <p class="attendance-hint">Đăng nhập bằng mã PIN cá nhân để báo đi hoặc vắng.</p>
          <button class="btn btn-primary btn-block btn-lg" onclick="Auth.openPinModal()">
            Nhập PIN để điểm danh
          </button>
        </div>
      `;
    }

    if (currentUser.isAdmin) {
      return `
        <div>
          <div class="attendance-account-row">
            <h3 class="attendance-title attendance-title-admin">⚡ Quản trị viên</h3>
            <button class="btn btn-secondary btn-sm" onclick="Auth.logout()">Đăng xuất</button>
          </div>

          <p class="attendance-hint">Điểm danh giúp thành viên:</p>
          <select id="admin-quick-player-select" class="form-select" aria-label="Chọn thành viên">
            ${Store.getPlayers().map(p => `
              <option value="${p.id}">${p.name} - ${p.attendance === 'going' ? '✅ Đã ĐI' : p.attendance === 'absent' ? '❌ VẮNG' : '⏳ Chưa vote'}</option>
            `).join('')}
          </select>
          <div class="admin-quick-btns">
            <button class="btn btn-success btn-sm" onclick="HomePage.adminToggleAttendance('going')">ĐI</button>
            <button class="btn btn-danger btn-sm" onclick="HomePage.adminToggleAttendance('absent')">VẮNG</button>
            <button class="btn btn-secondary btn-sm" onclick="HomePage.adminToggleAttendance('pending')">Chưa vote</button>
          </div>

          <button class="btn btn-outline btn-sm" onclick="PushNotify.enable()" style="margin-top:12px;">🔔 Bật thông báo cho máy này</button>

          <!-- Destructive actions live in their own clearly-labelled zone,
               away from the everyday buttons, so a stray tap meant for
               "Đăng xuất" can't hit them. -->
          <div class="danger-zone">
            <div class="danger-zone-title">Vùng nguy hiểm</div>
            <div class="danger-zone-btns">
              <button class="btn btn-danger-outline btn-sm" onclick="HomePage.forceLogoutAll()">🚪 Đăng xuất tất cả thành viên</button>
              <button class="btn btn-danger-outline btn-sm" onclick="HomePage.forceLogoutAdmins()">🔒 Đăng xuất Admin khác</button>
            </div>
          </div>
        </div>
      `;
    }

    if (currentPlayer) {
      const status = currentPlayer.attendance;
      const isGoing = status === 'going';
      const isAbsent = status === 'absent';
      const statusClass = isGoing ? 'is-going' : isAbsent ? 'is-absent' : 'is-pending';
      const statusLabel = isGoing ? '✅ Bạn sẽ tham gia' : isAbsent ? '❌ Bạn báo vắng' : '⏳ Bạn chưa xác nhận';
      return `
        <div>
          <div class="attendance-account-row">
            <span class="attendance-hint" style="margin:0;">Thành viên: <strong class="attendance-name">${currentPlayer.name}</strong></span>
            <div class="attendance-account-btns">
              <button class="btn btn-outline btn-sm" onclick="HomePage.changeMyPin()">🔑 Đổi PIN</button>
              <button class="btn btn-secondary btn-sm" onclick="Auth.logout()">Đăng xuất</button>
            </div>
          </div>

          <div class="attendance-status ${statusClass}" role="status">${statusLabel}</div>

          <!-- Both choices always stay fully visible and tappable; the chosen
               one is filled with a ✓, the other is an outline. (Used to dim
               the unchosen one to 0.65, which made both look disabled before
               anyone had voted.) -->
          <div class="attendance-btns-group">
            <button class="attendance-choice choice-go ${isGoing ? 'is-selected' : ''}" aria-pressed="${isGoing}" onclick="HomePage.setUserAttendance('going')">
              ${isGoing ? '✓ ' : '⚽ '}Tôi sẽ đi
            </button>
            <button class="attendance-choice choice-no ${isAbsent ? 'is-selected' : ''}" aria-pressed="${isAbsent}" onclick="HomePage.setUserAttendance('absent')">
              ${isAbsent ? '✓ ' : ''}Báo vắng
            </button>
          </div>

          <button class="btn btn-outline btn-sm" onclick="PushNotify.enable()" style="margin-top:12px;">🔔 Bật thông báo cho máy này</button>
        </div>
      `;
    }
  }

  changeMyPin() {
    const player = Auth.getCurrentPlayer();
    if (!player) return;
    const newPin = prompt('Nhập mã PIN mới (4 chữ số):');
    if (newPin === null) return;
    const result = Store.changePlayerPin(player.id, newPin);
    if (!result.ok) {
      App.showToast(result.error, 'error');
      return;
    }
    App.showToast('Đã đổi mã PIN thành công! Nhớ mã mới nhé.', 'success');
  }

  // Force every device currently logged in as a member (not Admin) back to
  // the PIN screen, without touching those devices directly - bumps the
  // shared session counter, each device notices next time it syncs.
  forceLogoutAll() {
    if (!confirm('Đăng xuất tất cả tài khoản thành viên đang đăng nhập trên mọi thiết bị? (Admin không bị ảnh hưởng, mọi người sẽ cần nhập lại mã PIN)')) return;
    Store.bumpAuthEpoch();
    App.showToast('Đã đăng xuất tất cả thành viên. Họ sẽ cần nhập lại mã PIN ở lần mở app tiếp theo.', 'success');
  }

  // Same idea as forceLogoutAll, but for Admin sessions - useful since the
  // admin PIN is one shared code handed out to several people, not a
  // per-person login, so this is the only way to kick someone's current
  // session once they have it. Every other device holding an admin session
  // gets logged out next time it syncs. Doesn't stop anyone logging back in
  // with the same PIN - change Auth.ADMIN_PIN (js/auth.js) if that's needed.
  //
  // Re-stamps THIS device's own session BEFORE bumping Store's epoch, not
  // after - Firebase's local-cache echo fires CloudSync.handleRemoteChange
  // (which re-runs checkSessionValidity) synchronously as part of the push
  // below, so by the time control would return to an "after" restamp, this
  // device's own session had already been nuked as "stale" by its own click.
  forceLogoutAdmins() {
    if (!confirm('Đăng xuất tất cả phiên Admin đang mở trên các thiết bị khác? (Thiết bị này vẫn giữ đăng nhập, thành viên không bị ảnh hưởng - ai vẫn có mã PIN admin thì vẫn đăng nhập lại được)')) return;
    const newEpoch = Store.getAdminAuthEpoch() + 1;
    if (Auth.currentUser && Auth.currentUser.isAdmin) {
      Auth.currentUser.epoch = newEpoch;
      Auth.saveSession(Auth.currentUser);
    }
    Store.bumpAdminAuthEpoch();
    App.showToast('Đã đăng xuất các phiên Admin khác. Thiết bị này vẫn đăng nhập bình thường.', 'success');
  }

  setUserAttendance(status) {
    const player = Auth.getCurrentPlayer();
    if (player) {
      Store.updatePlayerAttendance(player.id, status);
      const label = status === 'going' ? 'THAM GIA ✅' : status === 'absent' ? 'BÁO VẮNG ❌' : 'CHƯA VOTE ⏳';
      App.showToast(`Đã cập nhật trạng thái: ${label}`, status === 'going' ? 'success' : 'info');
      App.refreshCurrentPage();
    }
  }

  adminToggleAttendance(status) {
    const select = document.getElementById('admin-quick-player-select');
    if (select) {
      const playerId = select.value;
      Store.updatePlayerAttendance(playerId, status, 'admin');
      const player = Store.getPlayerById(playerId);
      const label = status === 'going' ? 'ĐI' : status === 'absent' ? 'VẮNG' : 'CHƯA VOTE';
      App.showToast(`Admin đã điểm danh cho ${player ? player.name : ''}: ${label}`, 'success');
      App.refreshCurrentPage();
    }
  }

  startNewWeek() {
    const suggested = App.todayLocalISO();
    const input = prompt('Nhập ngày Chủ Nhật mới (YYYY-MM-DD):', suggested);
    if (!input) return;
    const dateStr = input.trim();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
      App.showToast('Ngày không đúng định dạng YYYY-MM-DD!', 'error');
      return;
    }
    if (!confirm(
      `🔄 BẮT ĐẦU TUẦN MỚI (${dateStr})\n\n` +
      `Việc này sẽ:\n` +
      `• Đổi ngày trận sắp tới\n` +
      `• Đặt lại TẤT CẢ điểm danh về "chưa vote"\n` +
      `• Tạo buổi thu quỹ mới (xoá danh sách đã đóng tuần trước)\n\n` +
      `Lịch sử trận đấu & bảng xếp hạng KHÔNG bị ảnh hưởng.\n\nBạn có chắc chắn?`
    )) return;

    Store.startNewWeek(dateStr);
    App.showToast('✅ Đã bắt đầu tuần mới! Điểm danh & quỹ đã reset.', 'success');
    App.refreshCurrentPage();
  }

  editNextMatch() {
    const current = Store.getNextMatch();
    const newDate = prompt("Nhập ngày đá tới (YYYY-MM-DD):", current.date);
    if (newDate === null) return;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(newDate.trim())) {
      App.showToast("Ngày không đúng định dạng YYYY-MM-DD!", "error");
      return;
    }
    const newVenue = prompt("Nhập địa điểm sân mới:", current.venue);
    if (newVenue === null) return;
    const newTime = prompt("Nhập giờ đá mới:", current.time);
    if (newTime === null) return;

    Store.updateNextMatch({
      date: newDate.trim(),
      venue: newVenue.trim(),
      time: newTime.trim(),
      targetDate: `${newDate.trim()}T18:00:00`
    });
    App.showToast("Cập nhật thông tin trận đấu thành công!", "success");
    App.refreshCurrentPage();
  }

  editNotice() {
    const currentNotice = Store.getNotice();
    const updated = prompt("Nhập nội dung thông báo mới cho đội:", currentNotice);
    if (updated !== null && updated.trim() !== "") {
      Store.updateNotice(updated.trim());
      App.showToast("Cập nhật thông báo thành công!", "success");
      App.refreshCurrentPage();
    }
  }

  startCountdown(targetIso) {
    const update = () => {
      const now = new Date().getTime();
      const target = new Date(targetIso).getTime();
      const diff = Math.max(0, target - now);

      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const secs = Math.floor((diff % (1000 * 60)) / 1000);

      const dEl = document.getElementById('cd-days');
      const hEl = document.getElementById('cd-hours');
      const mEl = document.getElementById('cd-mins');
      const sEl = document.getElementById('cd-secs');

      if (dEl) dEl.textContent = String(days).padStart(2, '0');
      if (hEl) hEl.textContent = String(hours).padStart(2, '0');
      if (mEl) mEl.textContent = String(mins).padStart(2, '0');
      if (sEl) sEl.textContent = String(secs).padStart(2, '0');
      this.updateGameTimerDisplay();
    };

    update();
    if (window.homeInterval) clearInterval(window.homeInterval);
    window.homeInterval = setInterval(update, 1000);
  }
}

window.HomePage = new HomePageController();
