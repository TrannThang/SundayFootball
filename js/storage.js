/* ==========================================================================
   SUNDAY FOOTBALL - CENTRAL LOCAL & CLOUD STATE STORE (V3 SÂN 5 UPGRADE)
   ========================================================================== */

const STORAGE_KEY = 'SUNDAY_FOOTBALL_DATA_V3';

// The 12 jersey designs members vote on (see PAGE 6: JERSEY VOTING). Numbers
// are the ones referenced everywhere else (Telegram messages, results) -
// keep them stable, only edit label/img if the actual design changes.
const JERSEY_CATALOG = [
  { num: 1, label: 'ZED - Xanh Biển Đậm', img: 'img/jerseys/1.jpg' },
  { num: 2, label: 'RAIDER - Đen Đỏ', img: 'img/jerseys/2.jpg' },
  { num: 3, label: 'Bộ Đồ Thể Thao 2026 - Đen', img: 'img/jerseys/3.jpg' },
  { num: 4, label: 'SC04 - Xanh Đen', img: 'img/jerseys/4.jpg' },
  { num: 5, label: 'Đội Tuyển - Kem (2 Sao)', img: 'img/jerseys/5.jpg' },
  { num: 6, label: 'Set Big Size - Đỏ Đen', img: 'img/jerseys/6.jpg' },
  { num: 7, label: 'HORSE - Đỏ Đậm', img: 'img/jerseys/7.jpg' },
  { num: 8, label: 'Bộ Đồ Thể Thao 2026 - Trắng Xanh', img: 'img/jerseys/8.jpg' },
  { num: 9, label: 'KEM', img: 'img/jerseys/9.jpg' },
  { num: 10, label: 'SQUARE - Cà Phê', img: 'img/jerseys/10.jpg' },
  { num: 11, label: 'THE ROCK - Chì Đen', img: 'img/jerseys/11.jpg' },
  { num: 12, label: 'UTRON - Navy Đen', img: 'img/jerseys/12.jpg' }
];

const JERSEY_SIZES = ['S', 'M', 'L', 'XL', '2XL', '3XL', '4XL', '5XL', '6XL'];

// The design the whole team actually ordered, once voting is done and Admin
// has locked selection - shown as a "here's what we're getting" banner on
// the Jersey page instead of everyone just seeing their own individual pick.
// Update this number if a future season re-votes and finalizes a new design.
const FINALIZED_JERSEY_NUM = 12;

// Team identity (color + name variants) - single source of truth for what
// used to be separately re-declared in team.js, squad.js, and player-detail.js.
// `label`/`full` cover the two Telegram/UI phrasings team.js needs; `name` is
// the bare "Đội N" used on compact badges (squad.js, player-detail.js).
const TEAM_INFO = {
  1: { color: '#f97316', name: 'Đội 1', label: 'Đội 1 (Cam)', full: 'Đội 1 (Cam 🟠)' },
  2: { color: '#22c55e', name: 'Đội 2', label: 'Đội 2 (Xanh Lá)', full: 'Đội 2 (Xanh Lá 🟢)' },
  3: { color: '#94a3b8', name: 'Đội 3', label: 'Đội 3 (Thường)', full: 'Đội 3 (Thường ⚪)' }
};

// 21 Official Real Members Roster with Sân 5 (Futsal) Positions
const DEFAULT_PLAYERS = [
  { id: 1, name: 'Trần Thắng', fullName: 'Trần Thắng', pos: 'PIV', ovr: 74, teamId: 1, pin: '7634', stats: { pac: 78, sho: 85, pas: 60, dri: 72, def: 38, phy: 70 }, attendance: 'going', goals: 5, assists: 2, streak: 3 },
  { id: 2, name: 'Phan Bảo Tuân', fullName: 'Phan Bảo Tuân', pos: 'ALA', ovr: 73, teamId: 1, pin: '6010', stats: { pac: 72, sho: 70, pas: 84, dri: 78, def: 45, phy: 55 }, attendance: 'going', goals: 2, assists: 4, streak: 3 },
  { id: 3, name: 'Cao Thái Hiệp', fullName: 'Cao Thái Hiệp', pos: 'FIX', ovr: 71, teamId: 1, pin: '2208', stats: { pac: 62, sho: 48, pas: 60, dri: 52, def: 82, phy: 84 }, attendance: 'going', goals: 0, assists: 1, streak: 3 },
  { id: 4, name: 'Cao Thái Hoài', fullName: 'Cao Thái Hoài', pos: 'ALA', ovr: 71, teamId: 1, pin: '3206', stats: { pac: 86, sho: 65, pas: 70, dri: 80, def: 35, phy: 60 }, attendance: 'going', goals: 3, assists: 3, streak: 2 },
  { id: 5, name: 'Duy', fullName: 'Duy', pos: 'FIX', ovr: 70, teamId: 1, pin: '3823', stats: { pac: 65, sho: 55, pas: 75, dri: 68, def: 72, phy: 78 }, attendance: 'going', goals: 1, assists: 1, streak: 3 },
  { id: 6, name: 'Hiển', fullName: 'Hiển', pos: 'ALA', ovr: 68, teamId: 1, pin: '4485', stats: { pac: 80, sho: 45, pas: 65, dri: 70, def: 70, phy: 72 }, attendance: 'absent', goals: 0, assists: 2, streak: 1 },
  { id: 7, name: 'Huy Hoàng', fullName: 'Huy Hoàng', pos: 'GK', ovr: 68, teamId: 1, pin: '2715', stats: { pac: 40, sho: 30, pas: 50, dri: 35, def: 20, phy: 75 }, attendance: 'going', goals: 0, assists: 0, streak: 3 },

  { id: 8, name: 'Hòa Nova', fullName: 'Hòa Nova', pos: 'PIV', ovr: 73, teamId: 2, pin: '2190', stats: { pac: 82, sho: 88, pas: 58, dri: 70, def: 40, phy: 72 }, attendance: 'going', goals: 6, assists: 1, streak: 3 },
  { id: 9, name: 'Ngô Quang Tùng', fullName: 'Ngô Quang Tùng', pos: 'ALA', ovr: 72, teamId: 2, pin: '1065', stats: { pac: 70, sho: 68, pas: 86, dri: 80, def: 42, phy: 52 }, attendance: 'going', goals: 2, assists: 5, streak: 3 },
  { id: 10, name: 'Phong Phú', fullName: 'Phong Phú', pos: 'FIX', ovr: 70, teamId: 2, pin: '5476', stats: { pac: 60, sho: 45, pas: 58, dri: 50, def: 84, phy: 86 }, attendance: 'going', goals: 1, assists: 0, streak: 3 },
  { id: 11, name: 'Ngọc Phúc', fullName: 'Ngọc Phúc', pos: 'ALA', ovr: 69, teamId: 2, pin: '8068', stats: { pac: 84, sho: 62, pas: 72, dri: 76, def: 40, phy: 64 }, attendance: 'absent', goals: 2, assists: 1, streak: 1 },
  { id: 12, name: 'Phú Thanh', fullName: 'Phú Thanh', pos: 'FIX', ovr: 68, teamId: 2, pin: '2211', stats: { pac: 66, sho: 58, pas: 78, dri: 68, def: 58, phy: 72 }, attendance: 'going', goals: 1, assists: 2, streak: 2 },
  { id: 13, name: 'Anh Vân', fullName: 'Anh Vân', pos: 'ALA', ovr: 67, teamId: 2, pin: '2940', stats: { pac: 78, sho: 42, pas: 62, dri: 68, def: 72, phy: 70 }, attendance: 'going', goals: 0, assists: 1, streak: 3 },
  { id: 14, name: 'Võ Phi', fullName: 'Võ Phi', pos: 'GK', ovr: 67, teamId: 2, pin: '2965', stats: { pac: 38, sho: 28, pas: 48, dri: 32, def: 18, phy: 73 }, attendance: 'going', goals: 0, assists: 0, streak: 3 },

  { id: 15, name: 'Xuân Hậu', fullName: 'Xuân Hậu', pos: 'PIV', ovr: 72, teamId: 3, pin: '7476', stats: { pac: 76, sho: 82, pas: 62, dri: 74, def: 36, phy: 68 }, attendance: 'going', goals: 4, assists: 2, streak: 3 },
  { id: 16, name: 'Xuân Phát', fullName: 'Xuân Phát', pos: 'ALA', ovr: 70, teamId: 3, pin: '8951', stats: { pac: 68, sho: 60, pas: 82, dri: 72, def: 50, phy: 68 }, attendance: 'going', goals: 2, assists: 3, streak: 3 },
  { id: 17, name: 'Viết Khánh', fullName: 'Viết Khánh', pos: 'FIX', ovr: 69, teamId: 3, pin: '3654', stats: { pac: 58, sho: 42, pas: 56, dri: 48, def: 80, phy: 82 }, attendance: 'absent', goals: 0, assists: 0, streak: 1 },
  { id: 18, name: 'Viết Đạt', fullName: 'Viết Đạt', pos: 'ALA', ovr: 69, teamId: 3, pin: '3063', stats: { pac: 82, sho: 66, pas: 74, dri: 78, def: 38, phy: 62 }, attendance: 'going', goals: 3, assists: 2, streak: 3 },
  { id: 19, name: 'Huy', fullName: 'Huy', pos: 'FIX', ovr: 67, teamId: 3, pin: '1261', stats: { pac: 62, sho: 50, pas: 70, dri: 60, def: 70, phy: 76 }, attendance: 'going', goals: 1, assists: 1, streak: 2 },
  { id: 20, name: 'Tú', fullName: 'Tú', pos: 'ALA', ovr: 66, teamId: 3, pin: '1808', stats: { pac: 76, sho: 40, pas: 60, dri: 66, def: 68, phy: 68 }, attendance: 'going', goals: 0, assists: 1, streak: 3 },
  { id: 21, name: 'Đại', fullName: 'Đại', pos: 'GK', ovr: 66, teamId: 3, pin: '4601', stats: { pac: 36, sho: 26, pas: 46, dri: 30, def: 16, phy: 70 }, attendance: 'going', goals: 0, assists: 0, streak: 3 },

  // New members - chưa có ai xác nhận điểm danh
  { id: 22, name: 'Ben', fullName: 'Ben', pos: 'ALA', ovr: 65, teamId: 1, pin: '8393', stats: { pac: 68, sho: 60, pas: 65, dri: 68, def: 45, phy: 62 }, attendance: 'pending', goals: 0, assists: 0, streak: 0 },
  { id: 23, name: 'Thái Bảo', fullName: 'Thái Bảo', pos: 'ALA', ovr: 65, teamId: 2, pin: '5920', stats: { pac: 68, sho: 60, pas: 65, dri: 68, def: 45, phy: 62 }, attendance: 'pending', goals: 0, assists: 0, streak: 0 },
  { id: 24, name: 'Khanh', fullName: 'Khanh', pos: 'FIX', ovr: 65, teamId: 3, pin: '7070', stats: { pac: 58, sho: 42, pas: 58, dri: 50, def: 75, phy: 75 }, attendance: 'pending', goals: 0, assists: 0, streak: 0 },
  { id: 25, name: 'Huy Dê', fullName: 'Huy Dê', pos: 'PIV', ovr: 65, teamId: 1, pin: '8402', stats: { pac: 68, sho: 74, pas: 55, dri: 62, def: 38, phy: 64 }, attendance: 'pending', goals: 0, assists: 0, streak: 0 },
  { id: 26, name: 'Khoa Ù', fullName: 'Khoa Ù', pos: 'FIX', ovr: 65, teamId: 2, pin: '5746', stats: { pac: 55, sho: 40, pas: 56, dri: 48, def: 76, phy: 78 }, attendance: 'pending', goals: 0, assists: 0, streak: 0 },
  { id: 27, name: 'Trí', fullName: 'Trí', pos: 'ALA', ovr: 65, teamId: 3, pin: '7206', stats: { pac: 68, sho: 60, pas: 65, dri: 68, def: 45, phy: 62 }, attendance: 'pending', goals: 0, assists: 0, streak: 0 },
  { id: 28, name: 'Vũ Mai', fullName: 'Vũ Mai', pos: 'ALA', ovr: 65, teamId: 1, pin: '9712', stats: { pac: 68, sho: 60, pas: 65, dri: 68, def: 45, phy: 62 }, attendance: 'pending', goals: 0, assists: 0, streak: 0 }
];

const DEFAULT_TACTICS = {
  formation: '1-2-1', // '1-2-1', '2-2', '3-1'
  pitchStarters: {
    1: [7, 3, 2, 4, 1], // Đội 1: 5 chính thức (GK, FIX, 2 ALA, PIV)
    2: [14, 10, 9, 12, 8],
    3: [21, 19, 16, 18, 15]
  }
};

const DEFAULT_MATCHDAY = { date: "2026-08-09" };

// Starts empty - real match results are entered by the admin via "➕ Thêm trận".
// (Previously seeded with 3 fake demo matches, which polluted the standings and
// top-scorer boards with results that never actually happened.)
const DEFAULT_MATCHES = [];

const DEFAULT_FUND = {
  balance: 0,
  income: 0,
  expense: 0,
  matchSession: {
    date: "2026-08-12",
    fee: 35000,
    paidIds: [],
    customFees: {}
  },
  transactions: []
};

const DEFAULT_NOTICE = "📢 Thông báo Sân 5: Chủ Nhật tuần này đá 18h - 19h30 tại Sân Thanh Đa. Thể thức 3 đội luân phiên (Đá 10 phút, ai ghi 2 bàn trước thì ở lại, hòa đội ở lâu hơn ra sân)!";

const DEFAULT_NEXT_MATCH = {
  date: "2026-08-16", // plain ISO date - the weekday label is always computed from this, never stored as text
  time: "18h - 19h30",
  venue: "Sân Thanh Đa, Bình Thạnh (Sân 5)",
  targetDate: "2026-08-16T18:00:00"
};

// Data Store Class
class DataStore {
  constructor() {
    this.data = this.load();
  }

  load() {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return this.resetToDefault();
    }
    try {
      const parsed = JSON.parse(raw);
      return this.normalize(parsed);
    } catch (e) {
      console.error('Error parsing stored data', e);
      return this.resetToDefault();
    }
  }

  // Firebase Realtime Database silently rewrites any object whose keys look like
  // a dense array index (e.g. {1:.., 2:.., 3:..}) into a real JS array with holes
  // (e.g. [null, .., ..]). Converts that shape back into a plain {key: value} object.
  static coerceKeyedObject(value) {
    if (Array.isArray(value)) {
      const obj = {};
      value.forEach((v, idx) => { if (v !== null && v !== undefined) obj[idx] = v; });
      return obj;
    }
    return value || {};
  }

  // Sums each scorer's goals across a list of matches, keyed by lowercased
  // player name. Shared by every place that needs a goal tally (archived
  // goals, cycle champion, Vua Phá Lưới board, Telegram reports) so the
  // "how do we count a goal" rule only lives in one place.
  static tallyGoalsByName(matches) {
    const goalsByName = {};
    (matches || []).forEach(m => {
      if (m.status === 'finished' && m.scorers) {
        m.scorers.forEach(s => {
          const key = s.name.toLowerCase();
          goalsByName[key] = (goalsByName[key] || 0) + (s.goals || 1);
        });
      }
    });
    return goalsByName;
  }

  // Back-fills any fields missing from older/incomplete data (local OR from the
  // cloud) so every render can safely assume the full shape exists.
  normalize(parsed) {
    parsed.nextMatch = parsed.nextMatch || DEFAULT_NEXT_MATCH;
    // Legacy data stored a hand-typed "Chủ Nhật, 17/08/2026" string that could
    // (and did) go stale/wrong. Migrate it to a plain ISO date, pulled from the
    // still-valid targetDate, so the weekday label can always be computed fresh.
    if (!/^\d{4}-\d{2}-\d{2}$/.test(parsed.nextMatch.date)) {
      parsed.nextMatch.date = parsed.nextMatch.targetDate
        ? parsed.nextMatch.targetDate.split('T')[0]
        : DEFAULT_NEXT_MATCH.date;
    }
    parsed.notice = parsed.notice || DEFAULT_NOTICE;
    parsed.matches = parsed.matches || DEFAULT_MATCHES;
    parsed.matchDay = parsed.matchDay || DEFAULT_MATCHDAY;
    parsed.matches.forEach(m => {
      if (!m.matchDate) m.matchDate = parsed.matchDay.date;
    });

    parsed.tactics = parsed.tactics || DEFAULT_TACTICS;
    parsed.tactics.pitchStarters = DataStore.coerceKeyedObject(parsed.tactics.pitchStarters);
    [1, 2, 3].forEach(t => {
      if (!Array.isArray(parsed.tactics.pitchStarters[t])) {
        parsed.tactics.pitchStarters[t] = (DEFAULT_TACTICS.pitchStarters[t] || []).slice();
      }
    });

    parsed.fund = parsed.fund || DEFAULT_FUND;
    if (!parsed.fund.matchSession) {
      const d = new Date();
      const localToday = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      parsed.fund.matchSession = {
        date: localToday,
        fee: 500000,
        paidIds: [],
        customFees: {}
      };
    }
    parsed.fund.matchSession.paidIds = parsed.fund.matchSession.paidIds || [];
    parsed.fund.matchSession.customFees = DataStore.coerceKeyedObject(parsed.fund.matchSession.customFees);
    parsed.fund.transactions = parsed.fund.transactions || [];
    parsed.fund.balance = parsed.fund.balance || 0;
    parsed.fund.income = parsed.fund.income || 0;
    parsed.fund.expense = parsed.fund.expense || 0;

    parsed.players = parsed.players || DEFAULT_PLAYERS;
    parsed.players.forEach(p => {
      // Legacy boolean attendance -> 3-state string ('going' | 'absent' | 'pending')
      if (typeof p.attendance === 'boolean') {
        p.attendance = p.attendance ? 'going' : 'absent';
      }
      p.attendance = p.attendance || 'pending';
    });

    parsed.skippedWeeks = parsed.skippedWeeks || [];
    parsed.period = parsed.period || { weekCount: 0, matchDates: [] };
    parsed.period.matchDates = parsed.period.matchDates || [];
    parsed.archivedGoals = DataStore.coerceKeyedObject(parsed.archivedGoals);
    parsed.authEpoch = parsed.authEpoch || 0;
    parsed.adminAuthEpoch = parsed.adminAuthEpoch || 0;
    parsed.pushTokens = DataStore.coerceKeyedObject(parsed.pushTokens);
    parsed.jerseyVotes = DataStore.coerceKeyedObject(parsed.jerseyVotes);
    parsed.jerseyPrintInfo = DataStore.coerceKeyedObject(parsed.jerseyPrintInfo);
    parsed.cycleChampions = parsed.cycleChampions || [];
    // One-off fix: the 25/10 - 15/11 cycle closed before ties were supported,
    // so only Hòa Nova got recorded although Trần Thắng also scored 13.
    parsed.cycleChampions.forEach(c => {
      if (c.rangeStart === '2026-10-25' && c.goals === 13 && !c.names) {
        c.names = [c.name, 'Trần Thắng'].filter((n, i, a) => a.indexOf(n) === i);
        c.name = c.names.join(' & ');
      }
    });
    parsed.jerseySelectionLocked = !!parsed.jerseySelectionLocked;
    parsed.notifications = parsed.notifications || [];
    parsed.notifyLastSeen = DataStore.coerceKeyedObject(parsed.notifyLastSeen);
    parsed.activeTeamCount = [2, 3].includes(Number(parsed.activeTeamCount))
      ? Number(parsed.activeTeamCount)
      : 3;

    return parsed;
  }

  resetToDefault() {
    const initial = {
      players: DEFAULT_PLAYERS,
      tactics: DEFAULT_TACTICS,
      matches: DEFAULT_MATCHES,
      matchDay: DEFAULT_MATCHDAY,
      fund: DEFAULT_FUND,
      notice: DEFAULT_NOTICE,
      nextMatch: DEFAULT_NEXT_MATCH,
      skippedWeeks: [],
      period: { weekCount: 0, matchDates: [] },
      archivedGoals: {},
      authEpoch: 0,
      adminAuthEpoch: 0,
      pushTokens: {},
      notifications: [],
      notifyLastSeen: {},
      jerseyVotes: {},
      jerseyPrintInfo: {},
      jerseySelectionLocked: false,
      activeTeamCount: 3,
      cycleChampions: []
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
    this.data = initial;
    if (window.CloudSync) CloudSync.pushToCloud(initial);
    return initial;
  }

  save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
    if (window.CloudSync) CloudSync.pushToCloud(this.data);
  }

  getPlayers() {
    return this.data.players;
  }

  getActiveTeamCount() {
    return this.data.activeTeamCount || 3;
  }

  getPlayerById(id) {
    return this.data.players.find(p => p.id === Number(id));
  }

  // Only the player's real pin counts - no altPin/"A001"-style guessable
  // fallback anymore, those let anyone log in as anyone with zero effort.
  getPlayerByPin(pin) {
    const cleanPin = String(pin).trim();
    return this.data.players.find(p => p.pin && p.pin === cleanPin);
  }

  // Self-service PIN change. Returns { ok: true } or { ok: false, error }.
  changePlayerPin(playerId, newPin) {
    const clean = String(newPin || '').trim();
    if (!/^\d{4}$/.test(clean)) {
      return { ok: false, error: 'Mã PIN phải gồm đúng 4 chữ số!' };
    }
    if (window.Auth && clean === Auth.ADMIN_PIN) {
      return { ok: false, error: 'Mã PIN này đã được dùng, chọn mã khác!' };
    }
    const taken = this.data.players.find(p => p.id !== Number(playerId) && p.pin === clean);
    if (taken) {
      return { ok: false, error: 'Mã PIN này đã có người dùng, chọn mã khác!' };
    }
    const idx = this.data.players.findIndex(p => p.id === Number(playerId));
    if (idx === -1) return { ok: false, error: 'Không tìm thấy cầu thủ!' };
    this.data.players[idx].pin = clean;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
    if (window.CloudSync) CloudSync.pushFieldUpdate(`players/${idx}/pin`, clean);
    return { ok: true };
  }

  // status: 'going' | 'absent' | 'pending'; votedBy: 'self' | 'admin'
  // Pushes only this one player's fields (not the whole tree) - many different
  // phones can hit this within the same minute, and a full-tree save from one
  // stale phone would otherwise silently revert everyone else's votes.
  // No-op guard: re-clicking the SAME status (impatient double/triple-tap on
  // a slow connection) is ignored instead of re-firing a write + Telegram ping.
  updatePlayerAttendance(playerId, status, votedBy = 'self') {
    const idx = this.data.players.findIndex(p => p.id === Number(playerId));
    if (idx !== -1 && this.data.players[idx].attendance === status) return;
    if (idx !== -1) {
      const votedAt = new Date().toISOString();
      this.data.players[idx].attendance = status;
      this.data.players[idx].votedAt = votedAt;
      this.data.players[idx].votedBy = votedBy;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
      if (window.CloudSync) CloudSync.pushMultiFieldUpdate(`players/${idx}`, { attendance: status, votedAt, votedBy });
      if (window.TelegramNotify) TelegramNotify.notifyVote(this.data.players[idx].name, status, votedBy);
    }
  }

  // Single "new week" action that used to be 4 disconnected buttons across 3
  // pages (next-match date, match-day tag, attendance reset, fund session
  // reset) - admin sets one date and everything for the new week is prepped.
  startNewWeek(dateStr) {
    // Send the outgoing week's recap while its matches/attendance/fund state
    // still reflect that week, before any of it gets reset below.
    const oldMatchDayDate = this.data.matchDay.date;
    if (window.TelegramNotify) TelegramNotify.sendWeeklyReport(oldMatchDayDate, this.data);

    // Log whatever was collected this week into transaction history before
    // wiping the paid list, so the money isn't lost from the record.
    const oldSession = this.data.fund.matchSession;
    const oldCollected = oldSession.paidIds.reduce((sum, id) => sum + this.getPlayerMatchFee(id), 0);
    if (oldCollected > 0) {
      this.addFundTransaction({
        type: 'income',
        desc: `Thu tiền trận ${oldSession.date} - ${oldSession.paidIds.length} người`,
        amount: oldCollected,
        date: oldSession.date
      });
    }

    this.data.nextMatch.date = dateStr;
    this.data.nextMatch.targetDate = `${dateStr}T18:00:00`;
    this.data.matchDay = { date: dateStr };
    this.data.players.forEach(p => {
      p.attendance = 'pending';
      p.votedAt = null;
      p.votedBy = null;
    });
    this.data.activeTeamCount = 3;
    this.data.fund.matchSession = { fee: oldSession.fee, date: dateStr, paidIds: [], customFees: {} };

    // "1 tháng" = 4 buổi đá thực tế, không tính theo lịch (vì có tuần nghỉ mưa).
    // Đủ 4 buổi thì chốt sổ chu kỳ (xem closeCycle()) - Vua Phá Lưới trên web
    // reset về 0 cho chu kỳ mới, ai ghi nhiều bàn nhất trong 4 buổi đó được
    // xướng tên trong báo cáo Telegram, không cộng dồn xuyên mùa nữa.
    // Tuần bị đánh dấu "nghỉ" vẫn được ghi vào matchDates (để còn báo cáo lại
    // trong 🌧 Tuần nghỉ khi chốt chu kỳ) nhưng KHÔNG tính vào weekCount - nghỉ
    // không phải là 1 buổi đá thực tế, chỉ buổi có đá thật mới được tính.
    const wasSkipped = (this.data.skippedWeeks || []).some(s => s.date === oldMatchDayDate);
    if (!this.data.period) this.data.period = { weekCount: 0, matchDates: [] };
    this.data.period.matchDates.push(oldMatchDayDate);
    if (!wasSkipped) this.data.period.weekCount++;

    if (this.data.period.weekCount >= 4) {
      this.closeCycle(this.data.period.matchDates);
    }

    this.save();
  }

  // Closes out a cycle: sends the Telegram "who won this cycle" summary,
  // records that cycle's champion into history, clears the raw match rows,
  // and resets Vua Phá Lưới back to 0 - the board reflects ONE cycle (4 real
  // match days) at a time, not the whole season, so a new champion can
  // emerge every cycle.
  closeCycle(cycleDates) {
    if (window.TelegramNotify) TelegramNotify.sendCycleArchive(cycleDates, this.data);

    // Must include archivedGoals (goals from weeks purged mid-cycle via
    // "Xoá dữ liệu tuần này") same as the live Vua Phá Lưới board does
    // (see ranking.js calculateTopScorers) - otherwise a player whose week
    // got cleared loses those goals from the champion pick even though the
    // live board counted them right up until this moment.
    const cycleMatches = (this.data.matches || []).filter(m => cycleDates.includes(m.matchDate));
    const goalsByName = { ...this.data.archivedGoals };
    const liveTally = DataStore.tallyGoalsByName(cycleMatches);
    Object.entries(liveTally).forEach(([key, goals]) => {
      goalsByName[key] = (goalsByName[key] || 0) + goals;
    });
    // Ties share the title: everyone level on the top goal count goes on the
    // board together, not just whichever one the sort happened to put first.
    const topGoals = Math.max(0, ...Object.values(goalsByName));
    const winnerKeys = Object.keys(goalsByName).filter(k => topGoals > 0 && goalsByName[k] === topGoals);
    if (winnerKeys.length > 0) {
      const names = winnerKeys.map(key => {
        const player = this.data.players.find(p => p.name.toLowerCase() === key);
        return player ? player.name : key;
      });
      if (!this.data.cycleChampions) this.data.cycleChampions = [];
      this.data.cycleChampions.unshift({
        name: names.join(' & '),
        names,
        goals: topGoals,
        rangeStart: cycleDates[0],
        rangeEnd: cycleDates[cycleDates.length - 1],
        closedAt: new Date().toISOString()
      });
      this.data.cycleChampions = this.data.cycleChampions.slice(0, 50); // cap growth
    }

    this.data.matches = this.data.matches.filter(m => !cycleDates.includes(m.matchDate));
    this.data.archivedGoals = {}; // full reset, not folded forward
    this.data.period = { weekCount: 0, matchDates: [] };
  }

  savePlayer(playerObj) {
    if (playerObj.id) {
      const index = this.data.players.findIndex(p => p.id === playerObj.id);
      if (index !== -1) {
        this.data.players[index] = { ...this.data.players[index], ...playerObj };
      }
    } else {
      playerObj.id = Date.now();
      playerObj.teamId = 1;
      playerObj.attendance = 'pending';
      playerObj.goals = 0;
      playerObj.assists = 0;
      playerObj.streak = 1;
      this.data.players.push(playerObj);
    }
    this.save();
  }

  getMatches() {
    return this.data.matches;
  }

  getMatchDay() {
    return this.data.matchDay || DEFAULT_MATCHDAY;
  }

  getSkippedWeeks() {
    return this.data.skippedWeeks || [];
  }

  // Records that a given week's session didn't happen (rain, holiday, etc.),
  // so monthly archive reports can explain gaps instead of just showing 0 matches.
  markWeekSkipped(dateStr, reason) {
    if (!this.data.skippedWeeks) this.data.skippedWeeks = [];
    this.data.skippedWeeks = this.data.skippedWeeks.filter(s => s.date !== dateStr);
    this.data.skippedWeeks.push({ date: dateStr, reason });
    this.save();
  }

  unmarkWeekSkipped(dateStr) {
    this.data.skippedWeeks = (this.data.skippedWeeks || []).filter(s => s.date !== dateStr);
    this.save();
  }

  // Goal totals must survive matches being purged from data.matches via the
  // admin's manual "Xoá dữ liệu tuần này" cleanup mid-cycle. Folds the goals
  // of the matches about to be removed into a running per-name tally so Vua
  // Phá Lưới doesn't lose them just because the raw rows got tidied up -
  // this bucket itself gets wiped at the end of the cycle (see closeCycle).
  archiveGoalsFromMatches(matches) {
    if (!this.data.archivedGoals) this.data.archivedGoals = {};
    const tally = DataStore.tallyGoalsByName(matches);
    Object.entries(tally).forEach(([key, goals]) => {
      this.data.archivedGoals[key] = (this.data.archivedGoals[key] || 0) + goals;
    });
  }

  getArchivedGoals() {
    return this.data.archivedGoals || {};
  }

  getCycleChampions() {
    return this.data.cycleChampions || [];
  }

  getAuthEpoch() {
    return this.data.authEpoch || 0;
  }

  // Bumps the shared session counter - any device whose saved login was
  // stamped with an older epoch gets force-logged-out (see
  // AuthManager.checkSessionValidity), everywhere it's open, without touching
  // that device directly. Admin sessions are exempt by design.
  bumpAuthEpoch() {
    this.data.authEpoch = this.getAuthEpoch() + 1;
    this.save();
    return this.data.authEpoch;
  }

  getAdminAuthEpoch() {
    return this.data.adminAuthEpoch || 0;
  }

  // Same force-logout mechanism as bumpAuthEpoch, but for admin sessions
  // specifically (those are normally exempt from the member one by design -
  // see AuthManager.checkSessionValidity). Needed because the admin PIN is
  // one shared static code, not a per-person login - this is the only way
  // to kick someone's CURRENT session once you've handed that PIN out.
  // Doesn't stop them logging back in with the same PIN; change ADMIN_PIN
  // in js/auth.js for that.
  bumpAdminAuthEpoch() {
    this.data.adminAuthEpoch = this.getAdminAuthEpoch() + 1;
    this.save();
    return this.data.adminAuthEpoch;
  }

  // ownerId is a player id (number) or the string 'admin'. Multiple devices
  // per person are supported - each browser/phone that enables notifications
  // adds its own FCM token instead of replacing anyone else's.
  addPushToken(ownerId, token) {
    if (!this.data.pushTokens) this.data.pushTokens = {};
    const key = String(ownerId);
    const existing = this.data.pushTokens[key] || [];
    if (existing.includes(token)) return;
    this.data.pushTokens[key] = [...existing, token];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
    if (window.CloudSync) CloudSync.pushFieldUpdate(`pushTokens/${key}`, this.data.pushTokens[key]);
  }

  // In-app notification inbox - separate from the OS push itself, so a
  // message still shows up here (bell icon) even on a device that hasn't
  // enabled push, or if the OS push silently failed to deliver.
  addNotification({ title, body, recipientIds }) {
    if (!this.data.notifications) this.data.notifications = [];
    const note = {
      id: Date.now(),
      title,
      body,
      recipientIds: recipientIds.map(String),
      createdAt: new Date().toISOString()
    };
    this.data.notifications = [note, ...this.data.notifications].slice(0, 100); // cap growth
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
    if (window.CloudSync) CloudSync.pushFieldUpdate('notifications', this.data.notifications);
  }

  getNotificationsFor(ownerId) {
    const key = String(ownerId);
    return (this.data.notifications || [])
      .filter(n => n.recipientIds && n.recipientIds.includes(key))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  markNotificationsSeen(ownerId) {
    if (!this.data.notifyLastSeen) this.data.notifyLastSeen = {};
    const key = String(ownerId);
    this.data.notifyLastSeen[key] = new Date().toISOString();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
    if (window.CloudSync) CloudSync.pushFieldUpdate(`notifyLastSeen/${key}`, this.data.notifyLastSeen[key]);
  }

  getUnreadNotificationCount(ownerId) {
    const lastSeen = this.data.notifyLastSeen && this.data.notifyLastSeen[String(ownerId)];
    const notes = this.getNotificationsFor(ownerId);
    if (!lastSeen) return notes.length;
    return notes.filter(n => n.createdAt > lastSeen).length;
  }

  // ===== Jersey design voting (Trang "Mẫu Áo") =====

  getJerseyCatalog() {
    return JERSEY_CATALOG;
  }

  // Returns the catalog entry the team actually ordered, or null if none is
  // set. Only meant to be shown once selection is locked (see
  // isJerseySelectionLocked) - that's the "we're placing this order" cutoff.
  getFinalizedJerseyDesign() {
    return JERSEY_CATALOG.find(j => j.num === FINALIZED_JERSEY_NUM) || null;
  }

  getTeamInfo() {
    return TEAM_INFO;
  }

  getJerseyVotes() {
    return this.data.jerseyVotes || {};
  }

  getJerseyVoteFor(playerId) {
    return (this.data.jerseyVotes || {})[String(playerId)] || null;
  }

  hasVotedJersey(playerId) {
    return !!this.getJerseyVoteFor(playerId);
  }

  // picks: array of 1-2 design numbers (ignored if noOrder is true). Blocks a
  // second submission once someone has already voted - only an admin unlock
  // (see adminUnlockJerseyVote) clears the way for them to vote again.
  submitJerseyVote(playerId, picks, noOrder) {
    if (this.isJerseySelectionLocked()) {
      return { ok: false, error: 'Admin đã khoá bình chọn mẫu áo, không thể chọn nữa.' };
    }
    const key = String(playerId);
    if (this.hasVotedJersey(key)) {
      return { ok: false, error: 'Bạn đã chốt mẫu áo rồi, không thể đổi lại (nhờ Admin mở lại nếu cần).' };
    }
    if (!noOrder) {
      const clean = [...new Set((picks || []).map(Number))].filter(n => n >= 1 && n <= 12);
      if (clean.length === 0 || clean.length > 2) {
        return { ok: false, error: 'Chọn 1 hoặc 2 mẫu (tối đa 2), hoặc chọn "Không đặt áo".' };
      }
      picks = clean;
    } else {
      picks = [];
    }

    if (!this.data.jerseyVotes) this.data.jerseyVotes = {};
    this.data.jerseyVotes[key] = { picks, noOrder: !!noOrder, votedAt: new Date().toISOString() };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
    if (window.CloudSync) CloudSync.pushFieldUpdate(`jerseyVotes/${key}`, this.data.jerseyVotes[key]);
    return { ok: true };
  }

  // Admin-only escape hatch: clears one player's vote so they can submit again.
  adminUnlockJerseyVote(playerId) {
    const key = String(playerId);
    if (!this.data.jerseyVotes) return;
    delete this.data.jerseyVotes[key];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
    if (window.CloudSync) CloudSync.pushFieldUpdate(`jerseyVotes/${key}`, null);
  }

  // Tally of how many people picked each design number, sorted most-picked
  // first, plus how many people opted out entirely.
  getJerseyResults() {
    const votes = Object.values(this.getJerseyVotes());
    const counts = {};
    JERSEY_CATALOG.forEach(j => { counts[j.num] = 0; });
    let noOrderCount = 0;
    votes.forEach(v => {
      if (v.noOrder) { noOrderCount++; return; }
      (v.picks || []).forEach(n => { if (counts[n] !== undefined) counts[n]++; });
    });
    const ranked = JERSEY_CATALOG
      .map(j => ({ ...j, count: counts[j.num] }))
      .sort((a, b) => b.count - a.count);
    return { ranked, totalVoters: votes.length, noOrderCount };
  }

  // Global switch (admin-only) that closes BOTH the design vote and the
  // name/number entry for everyone at once - separate from the per-player
  // one-shot lock above, this is the "we're placing the order now" cutoff.
  isJerseySelectionLocked() {
    return !!this.data.jerseySelectionLocked;
  }

  setJerseySelectionLocked(locked) {
    this.data.jerseySelectionLocked = !!locked;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
    if (window.CloudSync) CloudSync.pushFieldUpdate('jerseySelectionLocked', !!locked);
  }

  // ===== Jersey print info (tên in + số áo) - separate from the design pick
  // above so someone who already locked their design choice can still come
  // back and fill this in. Freely editable (to fix typos) until the admin
  // flips the global lock. =====

  getJerseyPrintInfo(playerId) {
    return (this.data.jerseyPrintInfo || {})[String(playerId)] || null;
  }

  setJerseyPrintInfo(playerId, name, number, size) {
    if (this.isJerseySelectionLocked()) {
      return { ok: false, error: 'Admin đã khoá, không thể điền/sửa tên số size áo nữa.' };
    }
    const cleanName = String(name || '').trim().slice(0, 20);
    const cleanNumber = String(number || '').trim();
    const cleanSize = String(size || '').trim().toUpperCase();
    if (!cleanName) {
      return { ok: false, error: 'Nhập tên in trên áo.' };
    }
    if (!/^\d{1,2}$/.test(cleanNumber) || Number(cleanNumber) > 99) {
      return { ok: false, error: 'Số áo phải là số từ 0 đến 99.' };
    }
    if (!JERSEY_SIZES.includes(cleanSize)) {
      return { ok: false, error: 'Chọn size áo.' };
    }
    const key = String(playerId);
    if (!this.data.jerseyPrintInfo) this.data.jerseyPrintInfo = {};
    this.data.jerseyPrintInfo[key] = { name: cleanName, number: cleanNumber, size: cleanSize, updatedAt: new Date().toISOString() };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
    if (window.CloudSync) CloudSync.pushFieldUpdate(`jerseyPrintInfo/${key}`, this.data.jerseyPrintInfo[key]);
    return { ok: true };
  }

  getJerseySizes() {
    return JERSEY_SIZES;
  }

  // Deletes every match tagged with dateStr in one shot (admin correction tool,
  // separate from the per-match 🗑️ delete). Archives their goals first so
  // Vua Phá Lưới doesn't lose the tally just because the match list got tidied.
  deleteMatchesForDate(dateStr) {
    const toRemove = this.data.matches.filter(m => m.matchDate === dateStr);
    this.archiveGoalsFromMatches(toRemove);
    this.data.matches = this.data.matches.filter(m => m.matchDate !== dateStr);
    this.save();
  }

  addMatch(homeTeam, awayTeam) {
    const match = {
      id: Date.now(),
      homeTeam: Number(homeTeam),
      awayTeam: Number(awayTeam),
      homeScore: 0,
      awayScore: 0,
      status: 'pending',
      startTime: '',
      endTime: '',
      scorers: [],
      matchDate: this.getMatchDay().date
    };
    this.data.matches.push(match);
    this.save();
    return match;
  }

  deleteMatch(matchId) {
    const idx = this.data.matches.findIndex(m => m.id === Number(matchId));
    if (idx !== -1) {
      this.data.matches.splice(idx, 1);
      this.save();
    }
  }

  // Goal totals are derived live from match.scorers across all matches (see
  // RankingPage.calculateTopScorers) rather than tracked as a running counter
  // on each player - that avoided a bug where the counter drifted out of sync
  // with the actual match history whenever a result was corrected.
  updateMatchResult(matchId, homeScore, awayScore, startTime = '', endTime = '', scorers = []) {
    const match = this.data.matches.find(m => m.id === Number(matchId));
    if (match) {
      match.homeScore = Number(homeScore);
      match.awayScore = Number(awayScore);
      match.startTime = startTime;
      match.endTime = endTime;
      match.status = 'finished';
      match.scorers = scorers;
      this.save();
    }
  }

  // NOTE: data.tactics.pitchStarters is still written by autoBalanceTeams()
  // below, but nothing reads it back for display anymore (the old formation
  // getter/setter were unused and removed here) - left as-is since it's
  // unclear whether this is a half-finished feature worth keeping the write
  // path for. Flagged in the refactor report rather than removed outright.

  addFundTransaction(tx) {
    tx.id = Date.now();
    this.data.fund.transactions.unshift(tx);

    if (tx.type === 'income') {
      this.data.fund.balance += Number(tx.amount);
      this.data.fund.income += Number(tx.amount);
    } else {
      this.data.fund.balance -= Number(tx.amount);
      this.data.fund.expense += Number(tx.amount);
    }

    this.save();
  }

  // NOTE: data.fund keeps getting written here (income transactions logged
  // every "Tuần Mới") even though the Quỹ đội page/nav tab was removed - see
  // getPlayerMatchFee() below, still called from startNewWeek(). The other
  // fund methods (toggle payment, custom fee, mark all paid/unpaid, start new
  // session) had zero callers left once the Fund page was disconnected, so
  // those were removed. Flagged in the refactor report: nothing can view this
  // data anymore, worth deciding whether to keep recording it.
  getPlayerMatchFee(playerId) {
    const session = this.data.fund.matchSession;
    const custom = session.customFees ? session.customFees[playerId] : undefined;
    return custom !== undefined ? custom : session.fee;
  }

  getNotice() {
    return this.data.notice;
  }

  updateNotice(text) {
    this.data.notice = text;
    this.save();
  }

  getNextMatch() {
    return this.data.nextMatch || DEFAULT_NEXT_MATCH;
  }

  updateNextMatch(matchObj) {
    this.data.nextMatch = { ...this.getNextMatch(), ...matchObj };
    this.save();
  }

  // Only splits players who confirmed 'going' this week. Players in a locked
  // group are kept together while the remaining teams are balanced by OVR tier.
  autoBalanceTeams(lockedGroups = [], requestedTeamCount = 3) {
    const attendees = [...this.data.players].filter(p => p.attendance === 'going');
    if (attendees.length === 0) return { teamCount: 0, goalkeeperCount: 0 };

    const teamCount = Number(requestedTeamCount);
    if (![2, 3].includes(teamCount)) {
      throw new RangeError('Số đội khi random phải là 2 hoặc 3.');
    }
    const playersById = new Map(attendees.map(player => [Number(player.id), player]));
    const assignedIds = new Set();
    const groups = [];

    lockedGroups.forEach(groupIds => {
      const members = [...new Set(groupIds)]
        .map(id => playersById.get(Number(id)))
        .filter(Boolean);
      if (members.length < 2 || members.some(player => assignedIds.has(player.id))) return;
      members.forEach(player => assignedIds.add(player.id));
      groups.push(members);
    });

    attendees.forEach(player => {
      if (!assignedIds.has(player.id)) groups.push([player]);
    });

    const getTierIndex = player => {
      if (player.ovr >= 80) return 0;
      if (player.ovr >= 70) return 1;
      if (player.ovr >= 60) return 2;
      return 3;
    };
    const shuffledGroups = groups
      .map(members => ({ members, tieBreak: Math.random() }))
      .sort((a, b) => {
        const maxOvr = members => Math.max(...members.filter(p => p.pos !== 'GK').map(p => p.ovr), 0);
        return maxOvr(b.members) - maxOvr(a.members) || a.tieBreak - b.tieBreak;
      });

    const fieldPlayers = attendees.filter(player => player.pos !== 'GK');
    const targetSize = attendees.length / teamCount;
    const targetFieldOvr = fieldPlayers.length
      ? fieldPlayers.reduce((sum, player) => sum + player.ovr, 0) / fieldPlayers.length
      : 0;
    const targetTierCounts = [0, 0, 0, 0];
    fieldPlayers.forEach(player => { targetTierCounts[getTierIndex(player)]++; });
    const teams = Array.from({ length: teamCount }, () => ({
      players: [],
      fieldCount: 0,
      fieldOvr: 0,
      tierCounts: [0, 0, 0, 0],
      goalkeeperCount: 0
    }));

    shuffledGroups.forEach(({ members }) => {
      const groupFieldPlayers = members.filter(player => player.pos !== 'GK');
      const groupTierCounts = [0, 0, 0, 0];
      groupFieldPlayers.forEach(player => { groupTierCounts[getTierIndex(player)]++; });
      let bestTeamIndex = 0;
      let bestScore = Infinity;

      teams.forEach((_, teamIndex) => {
        const score = teams.reduce((total, team, index) => {
          const receivesGroup = index === teamIndex;
          const projectedSize = team.players.length + (receivesGroup ? members.length : 0);
          const projectedFieldCount = team.fieldCount + (receivesGroup ? groupFieldPlayers.length : 0);
          const projectedFieldOvr = team.fieldOvr + (receivesGroup
            ? groupFieldPlayers.reduce((sum, player) => sum + player.ovr, 0)
            : 0);
          const projectedGoalkeepers = team.goalkeeperCount + (receivesGroup
            ? members.filter(player => player.pos === 'GK').length
            : 0);
          const sizeScore = Math.pow(projectedSize - targetSize, 2) * 40;
          const fieldAverage = projectedFieldCount ? projectedFieldOvr / projectedFieldCount : targetFieldOvr;
          const ovrScore = Math.pow(fieldAverage - targetFieldOvr, 2) * 2;
          const tierScore = team.tierCounts.reduce((tierTotal, count, tierIndex) => (
            tierTotal + Math.pow(
              count + (receivesGroup ? groupTierCounts[tierIndex] : 0) - targetTierCounts[tierIndex] / teamCount,
              2
            )
          ), 0) * 3;
          const goalkeeperScore = Math.pow(
            projectedGoalkeepers - attendees.filter(player => player.pos === 'GK').length / teamCount,
            2
          ) * 12;
          return total + sizeScore + ovrScore + tierScore + goalkeeperScore;
        }, Math.random() * 0.01);

        if (score < bestScore) {
          bestScore = score;
          bestTeamIndex = teamIndex;
        }
      });

      const team = teams[bestTeamIndex];
      team.players.push(...members);
      team.fieldCount += groupFieldPlayers.length;
      team.fieldOvr += groupFieldPlayers.reduce((sum, player) => sum + player.ovr, 0);
      groupTierCounts.forEach((count, tierIndex) => { team.tierCounts[tierIndex] += count; });
      team.goalkeeperCount += members.filter(player => player.pos === 'GK').length;
      members.forEach(player => { player.teamId = bestTeamIndex + 1; });
    });

    // Update starters for pitch 5
    for (let t = 1; t <= 3; t++) {
      const teamP = t <= teamCount ? attendees.filter(p => p.teamId === t) : [];
      this.data.tactics.pitchStarters[t] = teamP.slice(0, 5).map(p => p.id);
    }

    this.data.activeTeamCount = teamCount;
    this.save();
    return {
      teamCount,
      goalkeeperCount: attendees.filter(player => player.pos === 'GK').length
    };
  }

  swapPlayerTeam(playerId, targetTeamId) {
    const p = this.getPlayerById(playerId);
    if (p) {
      p.teamId = Number(targetTeamId);
      this.save();
    }
  }

  // Manually places an absent/pending player into a team - this also confirms
  // them as 'going', since being placed on a team implies they're playing.
  assignPlayerToTeam(playerId, targetTeamId) {
    const p = this.getPlayerById(playerId);
    if (p) {
      p.teamId = Number(targetTeamId);
      p.attendance = 'going';
      p.votedAt = new Date().toISOString();
      p.votedBy = 'admin';
      this.save();
    }
  }
}

window.Store = new DataStore();
