/* ==========================================================================
   SUNDAY FOOTBALL - MATCH TIMER (Chia đội → Lịch Sử & Kết Quả)
   One flow for the admin: pick the two teams → "Bắt đầu trận" creates the
   match AND starts the 10-minute clock → +1 goals as they happen → when a
   team reaches 2 goals or time runs out the whistle sounds and the score
   form opens pre-filled (score, start/end time, one scorer row per goal) so
   only the scorer names are left to pick. Saving it resets the clock and
   the next matchup is pre-filled by the winner-stays rule.

   Timer state is local to this device (it is a stopwatch, not shared data)
   but is kept in localStorage so an accidental reload mid-match doesn't
   lose the clock or the score.
   ========================================================================== */

class MatchTimerController {
  constructor() {
    this.DURATION = 10 * 60;
    this.GOALS_TO_WIN = 2;
    this.STORAGE_KEY = 'sf_match_timer';
    this.interval = null;
    this.audioContext = null;
    this.audioWarningShown = false;
    this.state = this.load();
  }

  defaultState() {
    return {
      matchId: null,        // the Store match this clock is attached to
      homeTeam: null,       // admin's picked teams while idle (survive re-renders)
      awayTeam: null,
      remainingSeconds: this.DURATION,
      deadline: null,
      running: false,
      ended: false,
      homeScore: 0,
      awayScore: 0,
      goalLog: [],          // [{ side: 0|1, name }] in scoring order - exact undo + pre-filled scorers
      pickingSide: null,    // +1 tapped, waiting for "who scored?"
      pickAll: false,       // picker showing every player, not just that team
      startTime: '',
      endTime: '',
      status: ''
    };
  }

  load() {
    try {
      const raw = localStorage.getItem(this.STORAGE_KEY);
      if (raw) return { ...this.defaultState(), ...JSON.parse(raw) };
    } catch (e) { /* corrupted - start fresh */ }
    return this.defaultState();
  }

  save() {
    try { localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.state)); } catch (e) { /* quota - ignore */ }
  }

  // ---------- derived state ----------

  getLinkedMatch() {
    if (!this.state.matchId) return null;
    return Store.getMatches().find(m => m.id === this.state.matchId) || null;
  }

  // Drops the link if the match was deleted, or its result was saved some
  // other way (e.g. another admin entered the score on their phone).
  syncWithStore() {
    if (!this.state.matchId) return;
    const match = this.getLinkedMatch();
    if (!match || match.status === 'finished') this.clearToIdle();
  }

  secondsLeft() {
    return this.state.running
      ? Math.ceil(Math.max(0, this.state.deadline - Date.now()) / 1000)
      : this.state.remainingSeconds;
  }

  getMatchup() {
    const match = this.getLinkedMatch();
    if (match) return [match.homeTeam, match.awayTeam];
    const predicted = TeamPage.predictNextTeams();
    return [this.state.homeTeam || predicted.home, this.state.awayTeam || predicted.away];
  }

  // ---------- formatting ----------

  formatClock(seconds) {
    const s = Math.max(0, seconds);
    return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  }

  nowHHMM() {
    const d = new Date();
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  }

  // ---------- render ----------

  render(isAdmin) {
    this.syncWithStore();
    const info = Store.getTeamInfo();
    const [home, away] = this.getMatchup();
    const linked = !!this.getLinkedMatch();
    const st = this.state;
    const idle = !linked && !st.running && !st.ended && st.remainingSeconds === this.DURATION && st.homeScore === 0 && st.awayScore === 0;

    const status = st.status || (isAdmin
      ? 'Chọn 2 đội rồi bấm "Bắt đầu trận" - trận sẽ tự được thêm vào lịch sử.'
      : 'Sẵn sàng - bấm bắt đầu khi hai đội vào sân.');

    const teamSelect = (id, selected) => `
      <select id="${id}" class="form-select" onchange="MatchTimer.pickTeam()">
        ${[1, 2, 3].map(t => `<option value="${t}" ${selected === t ? 'selected' : ''}>${info[t].label}</option>`).join('')}
      </select>`;

    // Teams are editable only before the match starts; after that the
    // matchup is locked to the created match.
    const matchupRow = (isAdmin && !linked)
      ? `<div class="mt-pick">${teamSelect('mt-home', home)}<span class="mt-vs">vs</span>${teamSelect('mt-away', away)}</div>`
      : `<div class="mt-matchup">
           <span class="team-badge team-badge-${home}">${info[home].label}</span>
           <strong id="mt-score">${st.homeScore} - ${st.awayScore}</strong>
           <span class="team-badge team-badge-${away}">${info[away].label}</span>
         </div>`;

    let controls;
    if (st.ended && linked && isAdmin) {
      controls = `
        <button class="btn btn-primary mt-wide" onclick="MatchTimer.openResultForm()">💾 Lưu kết quả & người ghi bàn</button>
        <button class="btn btn-outline" onclick="MatchTimer.resumeAfterEnd()">↩ Đá tiếp</button>
        <button class="btn btn-danger-outline" onclick="MatchTimer.cancelMatch()">✕ Huỷ trận</button>`;
    } else if (idle) {
      controls = `
        <button class="btn btn-primary mt-wide" id="mt-toggle" onclick="MatchTimer.start()">▶ Bắt đầu trận</button>
        ${isAdmin ? `<button class="btn btn-outline mt-wide btn-sm" onclick="MatchTimer.addWithoutTimer()">➕ Chỉ thêm trận (không bấm giờ)</button>` : ''}`;
    } else {
      controls = `
        <button class="btn btn-primary mt-wide" id="mt-toggle" onclick="MatchTimer.toggle()" ${st.ended ? 'disabled' : ''}>
          ${st.running ? '⏸ Tạm dừng' : '▶ Tiếp tục'}
        </button>
        <button class="btn btn-secondary" onclick="MatchTimer.endNow()">🏁 Kết thúc trận</button>
        ${linked && isAdmin
          ? `<button class="btn btn-danger-outline" onclick="MatchTimer.cancelMatch()">✕ Huỷ trận</button>`
          : `<button class="btn btn-outline" onclick="MatchTimer.reset()">↻ Reset</button>`}`;
    }

    const goalsDisabled = idle || st.ended;
    return `
      <div class="card game-timer-card" id="match-timer-card">
        <div class="card-header-flex">
          <div class="card-title"><span class="card-title-icon">⏱️</span><span>Trận đang đá</span></div>
          <span class="section-badge">10 phút · chạm ${this.GOALS_TO_WIN} bàn</span>
        </div>

        ${matchupRow}

        <div class="game-timer-readout">
          <div class="game-timer-display ${st.ended ? 'is-ended' : ''}" id="mt-display" role="timer" aria-label="Thời gian còn lại">${this.formatClock(this.secondsLeft())}</div>
          <div class="game-timer-current-time">
            <span>Giờ hiện tại</span>
            <strong id="mt-now">${this.nowHHMM()}</strong>
            ${st.startTime ? `<span>Bắt đầu ${st.startTime}</span>` : ''}
          </div>
        </div>

        <div class="game-timer-status" id="mt-status" role="status">${status}</div>

        ${this.renderScorerList(info)}

        ${st.pickingSide !== null && !st.ended
          ? this.renderScorerPicker(st.pickingSide === 0 ? home : away, info)
          : `<div class="game-timer-goals">
              <button class="btn btn-outline" onclick="MatchTimer.goal(0)" ${goalsDisabled ? 'disabled' : ''}>⚽ +1 ${info[home].name}</button>
              <button class="btn btn-outline" onclick="MatchTimer.goal(1)" ${goalsDisabled ? 'disabled' : ''}>⚽ +1 ${info[away].name}</button>
            </div>`}
        ${(st.homeScore + st.awayScore > 0 && !st.ended && st.pickingSide === null) ? `<button class="btn btn-sm mt-undo" onclick="MatchTimer.undoGoal()">↶ Lỡ bấm - trừ bàn vừa rồi</button>` : ''}

        <div class="game-timer-controls">${controls}</div>
      </div>
    `;
  }

  goalSide(entry) {
    return typeof entry === 'number' ? entry : entry.side; // older saved state stored bare sides
  }

  // "⚽ Đội 1: Trần Thắng, Trí · Đội 2: Hòa Nova" - visible all match long so
  // nobody has to remember who scored.
  renderScorerList(info) {
    const log = this.state.goalLog || [];
    if (log.length === 0) return '';
    const [home, away] = this.getMatchup();
    const names = side => log.filter(e => this.goalSide(e) === side).map(e => (e && e.name) || 'Không rõ');
    const part = (side, team) => {
      const n = names(side);
      return n.length ? `<span><strong>${info[team].name}:</strong> ${n.join(', ')}</span>` : '';
    };
    return `<div class="mt-scorers">⚽ ${[part(0, home), part(1, away)].filter(Boolean).join(' · ')}</div>`;
  }

  scorerCandidates(team) {
    const going = Store.getPlayers().filter(p => p.attendance === 'going');
    if (this.state.pickAll) return Store.getPlayers();
    const onTeam = going.filter(p => Number(p.teamId) === Number(team));
    return onTeam.length ? onTeam : going;
  }

  renderScorerPicker(team, info) {
    this.pickList = this.scorerCandidates(team);
    return `
      <div class="mt-picker">
        <div class="mt-picker-title">Ai ghi bàn cho <strong>${info[team].name}</strong>?</div>
        <div class="mt-picker-grid">
          ${this.pickList.map((p, i) => `<button class="btn btn-outline btn-sm" onclick="MatchTimer.pickScorer(${i})">${p.name}</button>`).join('')}
        </div>
        <div class="mt-picker-actions">
          ${this.state.pickAll ? '' : `<button class="btn btn-sm mt-undo" onclick="MatchTimer.showAllScorers()">Không thấy tên? Xem tất cả</button>`}
          <button class="btn btn-sm mt-undo" onclick="MatchTimer.pickScorer(-1)">Không rõ / phản lưới</button>
          <button class="btn btn-sm mt-undo" onclick="MatchTimer.cancelPick()">✕ Huỷ, không có bàn</button>
        </div>
      </div>`;
  }

  refresh() {
    const card = document.getElementById('match-timer-card');
    if (card) card.outerHTML = this.render(Auth.isAdmin());
    this.startInterval();
  }

  updateLive() {
    const display = document.getElementById('mt-display');
    if (display) display.textContent = this.formatClock(this.secondsLeft());
    const now = document.getElementById('mt-now');
    if (now) { const t = this.nowHHMM(); if (now.textContent !== t) now.textContent = t; }
  }

  // ---------- actions ----------

  pickTeam() {
    const h = document.getElementById('mt-home');
    const a = document.getElementById('mt-away');
    if (h) this.state.homeTeam = Number(h.value);
    if (a) this.state.awayTeam = Number(a.value);
    this.save();
  }

  start() {
    if (Auth.isAdmin()) {
      this.pickTeam();
      const [home, away] = this.getMatchup();
      if (home === away) {
        App.showToast('Hai đội thi đấu phải khác nhau!', 'error');
        return;
      }
      const match = Store.addMatch(home, away);
      this.state.matchId = match.id;
    }
    this.state.startTime = this.nowHHMM();
    this.state.status = 'Đang thi đấu.';
    this.run();
    if (Auth.isAdmin()) TeamPage.render(); // new match row appears in the list below
    else this.refresh();
  }

  addWithoutTimer() {
    this.pickTeam();
    const [home, away] = this.getMatchup();
    if (home === away) {
      App.showToast('Hai đội thi đấu phải khác nhau!', 'error');
      return;
    }
    Store.addMatch(home, away);
    this.state.homeTeam = null;
    this.state.awayTeam = null;
    this.save();
    App.showToast('Đã thêm trận, bấm "Nhập tỷ số" khi có kết quả!', 'success');
    TeamPage.render();
  }

  run() {
    this.prepareSound();
    this.state.running = true;
    this.state.ended = false;
    this.state.deadline = Date.now() + this.state.remainingSeconds * 1000;
    this.save();
  }

  toggle() {
    if (this.state.running) {
      this.state.remainingSeconds = this.secondsLeft();
      this.state.running = false;
      this.state.deadline = null;
      this.state.status = 'Đã tạm dừng.';
      this.save();
    } else {
      if (this.state.remainingSeconds <= 0) return;
      this.state.status = 'Đang thi đấu.';
      this.run();
    }
    this.refresh();
  }

  // +1 only opens the "who scored?" picker; the goal counts once a name
  // (or "không rõ") is picked. The clock keeps running meanwhile.
  goal(side) {
    if (this.state.running && this.secondsLeft() <= 0) { this.finish('time'); return; }
    if (this.state.ended) return;
    this.state.pickingSide = side;
    this.state.pickAll = false;
    this.save();
    this.refresh();
  }

  showAllScorers() {
    this.state.pickAll = true;
    this.save();
    this.refresh();
  }

  cancelPick() {
    this.state.pickingSide = null;
    this.state.pickAll = false;
    this.save();
    this.refresh();
  }

  pickScorer(index) {
    const st = this.state;
    const side = st.pickingSide;
    if (side === null || st.ended) return;
    const player = index >= 0 && this.pickList ? this.pickList[index] : null;
    if (side === 0) st.homeScore++;
    else st.awayScore++;
    (st.goalLog = st.goalLog || []).push({ side, name: player ? player.name : '' });
    st.pickingSide = null;
    st.pickAll = false;
    this.save();
    if (st.homeScore >= this.GOALS_TO_WIN || st.awayScore >= this.GOALS_TO_WIN) {
      this.finish('goals');
      return;
    }
    this.refresh();
  }

  undoGoal() {
    const st = this.state;
    const log = st.goalLog || [];
    const side = log.length ? this.goalSide(log.pop()) : (st.homeScore > 0 ? 0 : 1);
    if (side === 0 && st.homeScore > 0) st.homeScore--;
    else if (side === 1 && st.awayScore > 0) st.awayScore--;
    this.save();
    this.refresh();
  }

  endNow() {
    if (!confirm('Kết thúc trận này ngay bây giờ?')) return;
    this.finish('manual');
  }

  finish(reason) {
    const st = this.state;
    st.remainingSeconds = this.secondsLeft();
    st.running = false;
    st.deadline = null;
    st.ended = true;
    st.endTime = this.nowHHMM();
    st.pickingSide = null;
    const [home, away] = this.getMatchup();
    const info = Store.getTeamInfo();
    if (reason === 'goals') {
      const winner = st.homeScore >= this.GOALS_TO_WIN ? home : away;
      st.status = `${info[winner].name} chạm ${this.GOALS_TO_WIN} bàn - thắng lượt ${st.homeScore} - ${st.awayScore}!`;
    } else if (reason === 'time') {
      st.status = `Hết 10 phút! Tỉ số ${st.homeScore} - ${st.awayScore}.`;
    } else {
      st.status = `Đã kết thúc. Tỉ số ${st.homeScore} - ${st.awayScore}.`;
    }
    this.save();
    this.stopInterval();
    if (reason !== 'manual') this.playSound();
    this.refresh();
    if (this.getLinkedMatch() && Auth.isAdmin()) this.openResultForm();
  }

  resumeAfterEnd() {
    // Ended by mistake (e.g. a mis-tapped goal hit 2) - keep playing.
    const st = this.state;
    st.ended = false;
    st.endTime = '';
    if (st.homeScore >= this.GOALS_TO_WIN || st.awayScore >= this.GOALS_TO_WIN) {
      const last = (st.goalLog || []).pop();
      const side = last === undefined ? undefined : this.goalSide(last);
      if (side === 1 || (side === undefined && st.awayScore >= this.GOALS_TO_WIN)) st.awayScore--;
      else st.homeScore--;
    }
    st.status = st.remainingSeconds > 0 ? 'Đã tạm dừng - bấm Tiếp tục.' : 'Hết giờ.';
    this.save();
    this.refresh();
  }

  openResultForm() {
    const match = this.getLinkedMatch();
    if (!match) return;
    TeamPage.openMatchModal(match.id, {
      homeScore: this.state.homeScore,
      awayScore: this.state.awayScore,
      startTime: this.state.startTime,
      endTime: this.state.endTime,
      // One row per goal, home team's scorers first; '' = không rõ.
      scorers: [0, 1].flatMap(side => (this.state.goalLog || [])
        .filter(e => this.goalSide(e) === side)
        .map(e => (e && e.name) || ''))
    });
  }

  // Called by TeamPage.saveMatchResult after any result is saved.
  onResultSaved(matchId) {
    if (this.state.matchId === matchId) this.clearToIdle();
  }

  cancelMatch() {
    const match = this.getLinkedMatch();
    if (!confirm('Huỷ trận này? Trận sẽ bị xoá khỏi lịch sử và đồng hồ reset.')) return;
    if (match && match.status !== 'finished') Store.deleteMatch(match.id);
    this.clearToIdle();
    TeamPage.render();
  }

  reset() {
    this.clearToIdle();
    this.refresh();
  }

  clearToIdle() {
    this.stopInterval();
    this.state = this.defaultState();
    this.save();
  }

  // ---------- ticking ----------

  startInterval() {
    this.stopInterval();
    if (!this.state.running) return;
    this.interval = setInterval(() => {
      if (this.secondsLeft() <= 0) { this.finish('time'); return; }
      this.updateLive();
    }, 250);
  }

  stopInterval() {
    if (this.interval !== null) {
      clearInterval(this.interval);
      this.interval = null;
    }
  }

  // ---------- whistle ----------

  prepareSound() {
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) {
      if (!this.audioWarningShown) {
        App.showToast('Trình duyệt này không hỗ trợ còi báo âm thanh.', 'error');
        this.audioWarningShown = true;
      }
      return;
    }
    try {
      if (!this.audioContext) this.audioContext = new Ctor();
      if (this.audioContext.state === 'suspended') this.audioContext.resume().catch(() => {});
    } catch (e) {
      console.error('Could not initialize match timer audio', e);
    }
  }

  playSound() {
    if (!this.audioContext) this.prepareSound();
    if (!this.audioContext) return;
    if (this.audioContext.state !== 'running') {
      this.audioContext.resume().then(() => this.playTone()).catch(() => {});
      return;
    }
    this.playTone();
  }

  playTone() {
    try {
      const ctx = this.audioContext;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const t0 = ctx.currentTime;
      osc.type = 'square';
      osc.frequency.setValueAtTime(880, t0);
      osc.connect(gain);
      gain.connect(ctx.destination);
      [0, 0.35, 0.7].forEach(o => {
        gain.gain.setValueAtTime(0.0001, t0 + o);
        gain.gain.linearRampToValueAtTime(0.35, t0 + o + 0.025);
        gain.gain.setValueAtTime(0.35, t0 + o + 0.18);
        gain.gain.linearRampToValueAtTime(0.0001, t0 + o + 0.22);
      });
      osc.start(t0);
      osc.stop(t0 + 1);
    } catch (e) {
      console.error('Could not play match timer sound', e);
    }
  }
}

window.MatchTimer = new MatchTimerController();
