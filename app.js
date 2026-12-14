const STORAGE_KEYS = {
  BEST_SCORE: "rh_best_score",
  PLAYER_NAME: "rh_player_name",
  THEME: "rh_theme",
  SOUND: "rh_sound",
};

let gameMode = "solo";
let totalRounds = 4;
let memorizeSeconds = 5;
let currentRound = 1;
let targetColors = [];
let targetColor = "";
let countdownInterval = null;

let soloHistory = [];

let localTurn = 1;
let myRole = "host";
let myName = "Oyuncu 1";
let oppName = "Oyuncu 2";
let myHistory = [];
let oppHistory = [];
let myRoundGuess = null;
let oppRoundGuess = null;
let myNextReady = false;
let oppNextReady = false;
let myRematchReady = false;
let oppRematchReady = false;

let soundEnabled = localStorage.getItem(STORAGE_KEYS.SOUND) !== "off";
let isLightTheme = localStorage.getItem(STORAGE_KEYS.THEME) === "light";
let audioCtx = null;

const brandHomeBtn = document.getElementById("brand-home-btn");
const navRenkBtn = document.getElementById("nav-renk-btn");
const navHowBtn = document.getElementById("nav-how-btn");
const soundToggleBtn = document.getElementById("sound-toggle-btn");
const soundOnIcon = document.getElementById("sound-on-icon");
const soundOffIcon = document.getElementById("sound-off-icon");
const themeToggleBtn = document.getElementById("theme-toggle-btn");
const themeMoonIcon = document.getElementById("theme-moon-icon");
const themeSunIcon = document.getElementById("theme-sun-icon");
const toastBanner = document.getElementById("toast-banner");

const introText = document.getElementById("intro-text");
const bestScoreBadge = document.getElementById("best-score-badge");
const modeSelector = document.getElementById("mode-selector");
const startBtn = document.getElementById("start-btn");
const multiplayerBtn = document.getElementById("multiplayer-btn");

const colorStage = document.getElementById("color-stage");
const colorDisplay = document.getElementById("color-display");
const stageRoundPill = document.getElementById("stage-round-pill");
const stageScorePill = document.getElementById("stage-score-pill");
const countdownText = document.getElementById("countdown-text");
const stageBottomHint = document.getElementById("stage-bottom-hint");

const controls = document.getElementById("controls");
const hueSlider = document.getElementById("hue");
const satSlider = document.getElementById("sat");
const litSlider = document.getElementById("lit");
const satBg = document.getElementById("sat-bg");
const litBg = document.getElementById("lit-bg");
const previewColor = document.getElementById("preview-color");
const guessStatusBadge = document.getElementById("guess-status-badge");
const roundCounter = document.getElementById("round-counter");
const submitBtn = document.getElementById("submit-btn");
const waitingOpponentOverlay = document.getElementById("waiting-opponent-overlay");
const waitingGuessChip = document.getElementById("waiting-guess-chip");
const waitingOpponentText = document.getElementById("waiting-opponent-text");

const roundResultScreen = document.getElementById("round-result-screen");
const soloRoundResult = document.getElementById("solo-round-result");
const roundGuessBg = document.getElementById("round-guess-bg");
const roundOriginalBg = document.getElementById("round-original-bg");
const resultRoundCounter = document.getElementById("result-round-counter");
const roundScoreText = document.getElementById("round-score-text");
const roundFeedbackText = document.getElementById("round-feedback-text");
const guessHexText = document.getElementById("guess-hex-text");
const originalHexText = document.getElementById("original-hex-text");
const nextRoundBtn = document.getElementById("next-round-btn");

const multiRoundResult = document.getElementById("multi-round-result");
const p1ResultCol = document.getElementById("p1-result-col");
const p1ResultName = document.getElementById("p1-result-name");
const p1ResultBadge = document.getElementById("p1-result-badge");
const p1ResultHex = document.getElementById("p1-result-hex");
const p1ResultScore = document.getElementById("p1-result-score");
const p2ResultCol = document.getElementById("p2-result-col");
const p2ResultName = document.getElementById("p2-result-name");
const p2ResultBadge = document.getElementById("p2-result-badge");
const p2ResultHex = document.getElementById("p2-result-hex");
const p2ResultScore = document.getElementById("p2-result-score");
const multiOriginalBg = document.getElementById("multi-original-bg");
const multiResultRoundCounter = document.getElementById("multi-result-round-counter");
const multiRoundWinnerText = document.getElementById("multi-round-winner-text");
const multiOriginalHex = document.getElementById("multi-original-hex");
const multiNextRoundBtn = document.getElementById("multi-next-round-btn");
const multiNextBtnLabel = document.getElementById("multi-next-btn-label");

const resultScreen = document.getElementById("result");
const soloFinalResult = document.getElementById("solo-final-result");
const newRecordPill = document.getElementById("new-record-pill");
const scoreText = document.getElementById("score-text");
const soloRoundsStrip = document.getElementById("solo-rounds-strip");
const restartBtn = document.getElementById("restart-btn");
const soloMenuBtn = document.getElementById("solo-menu-btn");

const multiFinalResult = document.getElementById("multi-final-result");
const multiFinalTitle = document.getElementById("multi-final-title");
const finalP1Name = document.getElementById("final-p1-name");
const finalP1Avg = document.getElementById("final-p1-avg");
const finalP1Wins = document.getElementById("final-p1-wins");
const finalP2Name = document.getElementById("final-p2-name");
const finalP2Avg = document.getElementById("final-p2-avg");
const finalP2Wins = document.getElementById("final-p2-wins");
const multiRoundsStrip = document.getElementById("multi-rounds-strip");
const multiRematchBtn = document.getElementById("multi-rematch-btn");
const multiHomeBtn = document.getElementById("multi-home-btn");

const lobbyModal = document.getElementById("lobby-modal");
const backToMenuBtn = document.getElementById("back-to-menu-btn");
const playerNameInput = document.getElementById("player-name-input");
const roundCountSelect = document.getElementById("round-count-select");
const memorizeSecSelect = document.getElementById("memorize-sec-select");
const createRoomBtn = document.getElementById("create-room-btn");
const roomCodeInput = document.getElementById("room-code-input");
const joinRoomBtn = document.getElementById("join-room-btn");
const local2pBtn = document.getElementById("local-2p-btn");
const lobbyStatus = document.getElementById("lobby-status");

const waitingRoomScreen = document.getElementById("waiting-room-screen");
const waitingSubtitle = document.getElementById("waiting-subtitle");
const transportBadge = document.getElementById("transport-badge");
const displayRoomCode = document.getElementById("display-room-code");
const copyCodeBtn = document.getElementById("copy-code-btn");
const copyLinkBtn = document.getElementById("copy-link-btn");
const slotHostName = document.getElementById("slot-host-name");
const slotGuestName = document.getElementById("slot-guest-name");
const slotGuestDot = document.getElementById("slot-guest-dot");
const hostStartMatchBtn = document.getElementById("host-start-match-btn");
const cancelWaitingBtn = document.getElementById("cancel-waiting-btn");

const howToModal = document.getElementById("how-to-modal");
const closeHowBtn = document.getElementById("close-how-btn");
const footerHowBtn = document.getElementById("footer-how-btn");

function playTone(freq, duration = 0.08, type = "sine", volume = 0.08, delay = 0) {
  if (!soundEnabled) return;
  try {
    if (!audioCtx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return;
      audioCtx = new AudioContextClass();
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume();
    }
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    const start = audioCtx.currentTime + delay;
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(start);
    osc.stop(start + duration + 0.02);
  } catch {

  }
}

const sfx = {
  click: () => playTone(520, 0.06, "triangle", 0.06),
  tick: () => playTone(660, 0.05, "sine", 0.05),
  submit: () => {
    playTone(440, 0.08, "triangle", 0.07);
    playTone(620, 0.1, "triangle", 0.07, 0.06);
  },
  good: () => {
    playTone(523.25, 0.12, "sine", 0.08);
    playTone(659.25, 0.12, "sine", 0.08, 0.08);
    playTone(783.99, 0.18, "sine", 0.09, 0.16);
  },
  neutral: () => {
    playTone(392, 0.12, "sine", 0.07);
    playTone(440, 0.14, "sine", 0.06, 0.08);
  },
  win: () => {
    playTone(523.25, 0.12, "triangle", 0.08, 0);
    playTone(659.25, 0.12, "triangle", 0.08, 0.09);
    playTone(783.99, 0.12, "triangle", 0.08, 0.18);
    playTone(1046.5, 0.28, "triangle", 0.1, 0.27);
  },
};

function applySoundUI() {
  soundOnIcon.classList.toggle("hidden", !soundEnabled);
  soundOffIcon.classList.toggle("hidden", soundEnabled);
}

function applyThemeUI() {
  document.body.classList.toggle("light-theme", isLightTheme);
  themeMoonIcon.classList.toggle("hidden", isLightTheme);
  themeSunIcon.classList.toggle("hidden", !isLightTheme);
}

let toastTimer = null;
function showToast(msg) {
  toastBanner.textContent = msg;
  toastBanner.classList.remove("hidden");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastBanner.classList.add("hidden");
  }, 2600);
}

function updateBestScoreBadge() {
  const best = Number(localStorage.getItem(STORAGE_KEYS.BEST_SCORE) || 0);
  if (best > 0) {
    bestScoreBadge.textContent = `Rekor: %${best}`;
    bestScoreBadge.classList.remove("hidden");
  } else {
    bestScoreBadge.classList.add("hidden");
  }
}

class MultiplayerTransport {
  constructor() {
    this.mode = null;
    this.role = null;
    this.code = "";
    this.playerId = "";
    this.eventSource = null;
    this.peer = null;
    this.conn = null;
    this.bc = null;
    this.peerConnected = false;

    this.onPeerJoined = () => {};
    this.onMessage = () => {};
    this.onPeerLeft = () => {};
    this.onError = () => {};
  }

  async checkServerAvailable() {
    if (!location.protocol.startsWith("http")) return false;
    try {
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), 700);
      const res = await fetch("/api/health", { signal: ctrl.signal });
      clearTimeout(t);
      if (!res.ok) return false;
      const data = await res.json();
      return Boolean(data && data.ok);
    } catch {
      return false;
    }
  }

  generateCode() {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let out = "";
    for (let i = 0; i < 4; i++) {
      out += chars[Math.floor(Math.random() * chars.length)];
    }
    return out;
  }

  async createRoom({ name, totalRounds, memorizeSeconds }) {
    this.cleanup();
    this.role = "host";

    const hasServer = await this.checkServerAvailable();
    if (hasServer) {
      return this.#createServerRoom({ name, totalRounds, memorizeSeconds });
    }
    return this.#createP2PRoom({ name, totalRounds, memorizeSeconds });
  }

  async joinRoom({ code, name }) {
    this.cleanup();
    this.role = "guest";
    const cleanCode = code.toUpperCase().replace(/[^A-Z0-9]/g, "");

    const hasServer = await this.checkServerAvailable();
    if (hasServer) {
      return this.#joinServerRoom({ code: cleanCode, name });
    }
    return this.#joinP2PRoom({ code: cleanCode, name });
  }

  async #createServerRoom({ name, totalRounds, memorizeSeconds }) {
    this.mode = "server";
    const res = await fetch("/api/room/create", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, totalRounds, memorizeSeconds }),
    });
    const data = await res.json();
    if (!res.ok || !data.ok) {
      throw new Error(data.error || "Oda oluşturulamadı.");
    }
    this.code = data.code;
    this.playerId = data.playerId;
    this.#openServerEvents();
    return { code: this.code, transportLabel: "Yerel Sunucu" };
  }

  async #joinServerRoom({ code, name }) {
    this.mode = "server";
    const res = await fetch("/api/room/join", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code, name }),
    });
    const data = await res.json();
    if (!res.ok || !data.ok) {
      throw new Error(data.error || "Odaya katılınamadı.");
    }
    this.code = data.code;
    this.playerId = data.playerId;
    this.peerConnected = true;
    this.#openServerEvents();
    return {
      code: this.code,
      hostName: data.hostName,
      settings: data.settings,
      transportLabel: "Yerel Sunucu",
    };
  }

  #openServerEvents() {
    const url = `/api/room/events?code=${encodeURIComponent(this.code)}&playerId=${encodeURIComponent(this.playerId)}`;
    const es = new EventSource(url);
    this.eventSource = es;

    es.addEventListener("peer_joined", (e) => {
      const info = JSON.parse(e.data);
      this.peerConnected = true;
      this.onPeerJoined(info.name || "Oyuncu 2");
    });

    es.addEventListener("message", (e) => {
      const payload = JSON.parse(e.data);
      this.onMessage(payload);
    });

    es.addEventListener("peer_left", () => {
      this.peerConnected = false;
      this.onPeerLeft();
    });

    es.onerror = () => {
      if (this.eventSource === es && es.readyState === EventSource.CLOSED) {
        this.onError("Sunucu bağlantısı kesildi.");
      }
    };
  }

  #peerIdFor(code) {
    return `rh-oyun-2026-${code}`;
  }

  #createPeerInstance(id) {
    if (typeof Peer === "undefined") {
      return null;
    }
    return new Peer(id, {
      config: {
        iceServers: [
          { urls: "stun:stun.l.google.com:19302" },
          { urls: "stun:stun1.l.google.com:19302" },
        ],
      },
    });
  }

  #createP2PRoom({ name, totalRounds, memorizeSeconds }, attempt = 0) {
    return new Promise((resolve, reject) => {
      const code = this.generateCode();
      this.code = code;

      if (typeof BroadcastChannel !== "undefined") {
        const bc = new BroadcastChannel(`rh-oyun-bc-${code}`);
        this.bc = bc;
        bc.onmessage = (ev) => {
          const msg = ev.data || {};
          if (msg.from === "guest") {
            if (msg.type === "BC_PING") {
              bc.postMessage({ from: "host", type: "BC_PONG" });
            } else if (msg.type === "BC_JOIN") {
              if (this.peerConnected) {
                bc.postMessage({ from: "host", type: "BC_FULL" });
                return;
              }
              this.mode = "bc";
              this.peerConnected = true;
              bc.postMessage({
                from: "host",
                type: "BC_WELCOME",
                hostName: name,
                settings: { totalRounds, memorizeSeconds },
              });
              this.onPeerJoined(msg.name || "Oyuncu 2");
            } else if (msg.type === "MSG" && this.mode === "bc") {
              this.onMessage(msg.payload);
            } else if (msg.type === "BC_LEAVE" && this.mode === "bc") {
              this.peerConnected = false;
              this.onPeerLeft();
            }
          }
        };
      }

      const peer = this.#createPeerInstance(this.#peerIdFor(code));
      if (!peer) {
        this.mode = "bc";
        return resolve({ code, transportLabel: "Aynı Tarayıcı" });
      }

      this.peer = peer;
      let settled = false;

      const fallbackTimer = setTimeout(() => {
        if (!settled) {
          settled = true;
          this.mode = "bc";
          resolve({ code, transportLabel: "Aynı Tarayıcı" });
        }
      }, 4500);

      peer.on("open", () => {
        if (settled) return;
        settled = true;
        clearTimeout(fallbackTimer);
        this.mode = "peerjs";
        resolve({ code, transportLabel: "Çevrimiçi P2P" });
      });

      peer.on("connection", (conn) => {
        if (this.peerConnected) {
          conn.on("open", () => {
            conn.send({ type: "__ROOM_FULL__" });
            setTimeout(() => conn.close(), 150);
          });
          return;
        }
        this.mode = "peerjs";
        this.conn = conn;
        this.#wirePeerConnection(conn, { hostName: name, totalRounds, memorizeSeconds });
      });

      peer.on("error", (err) => {
        if (err && err.type === "unavailable-id" && attempt < 3) {
          clearTimeout(fallbackTimer);
          this.cleanup();
          this.#createP2PRoom({ name, totalRounds, memorizeSeconds }, attempt + 1)
            .then(resolve)
            .catch(reject);
          return;
        }
        if (!settled) {
          settled = true;
          clearTimeout(fallbackTimer);
          if (this.bc) {
            this.mode = "bc";
            resolve({ code, transportLabel: "Aynı Tarayıcı" });
          } else {
            reject(new Error("Çevrimiçi oda sunucusuna bağlanılamadı."));
          }
        }
      });
    });
  }

  #wirePeerConnection(conn, hostMeta) {
    conn.on("open", () => {
      if (this.role === "host") {
        conn.send({
          type: "__WELCOME__",
          hostName: hostMeta.hostName,
          settings: {
            totalRounds: hostMeta.totalRounds,
            memorizeSeconds: hostMeta.memorizeSeconds,
          },
        });
      }
    });

    conn.on("data", (data) => {
      if (!data || typeof data !== "object") return;
      if (data.type === "__GUEST_HELLO__" && this.role === "host") {
        this.peerConnected = true;
        this.onPeerJoined(data.name || "Oyuncu 2");
        return;
      }
      if (data.type === "__MSG__") {
        this.onMessage(data.payload);
      }
    });

    conn.on("close", () => {
      if (this.peerConnected) {
        this.peerConnected = false;
        this.onPeerLeft();
      }
    });
  }

  #joinP2PRoom({ code, name }) {
    return new Promise((resolve, reject) => {
      this.code = code;

      if (typeof BroadcastChannel !== "undefined") {
        const bc = new BroadcastChannel(`rh-oyun-bc-${code}`);
        this.bc = bc;
        let bcHandled = false;

        bc.onmessage = (ev) => {
          const msg = ev.data || {};
          if (msg.from !== "host") return;
          if (msg.type === "BC_PONG" && !bcHandled) {
            bcHandled = true;
            bc.postMessage({ from: "guest", type: "BC_JOIN", name });
          } else if (msg.type === "BC_FULL") {
            this.cleanup();
            reject(new Error("Bu oda şu an dolu (2/2)."));
          } else if (msg.type === "BC_WELCOME") {
            this.mode = "bc";
            this.peerConnected = true;
            resolve({
              code,
              hostName: msg.hostName,
              settings: msg.settings,
              transportLabel: "Aynı Tarayıcı",
            });
          } else if (msg.type === "MSG" && this.mode === "bc") {
            this.onMessage(msg.payload);
          } else if (msg.type === "BC_LEAVE" && this.mode === "bc") {
            this.peerConnected = false;
            this.onPeerLeft();
          }
        };

        bc.postMessage({ from: "guest", type: "BC_PING" });

        setTimeout(() => {
          if (bcHandled) return;
          this.#connectViaPeerJS({ code, name }).then(resolve).catch(reject);
        }, 220);
      } else {
        this.#connectViaPeerJS({ code, name }).then(resolve).catch(reject);
      }
    });
  }

  #connectViaPeerJS({ code, name }) {
    return new Promise((resolve, reject) => {
      const peer = this.#createPeerInstance();
      if (!peer) {
        return reject(new Error("Bağlantı kütüphanesi yüklenemedi."));
      }
      this.peer = peer;
      let done = false;

      const timeout = setTimeout(() => {
        if (!done) {
          done = true;
          this.cleanup();
          reject(
            new Error(
              "Odaya bağlanılamadı. Kodu kontrol et veya arkadaşının odada olduğundan emin ol."
            )
          );
        }
      }, 10000);

      peer.on("open", () => {
        const conn = peer.connect(this.#peerIdFor(code), { reliable: true });
        this.conn = conn;

        conn.on("data", (data) => {
          if (!data || typeof data !== "object") return;
          if (data.type === "__ROOM_FULL__") {
            done = true;
            clearTimeout(timeout);
            this.cleanup();
            reject(new Error("Bu oda şu an dolu (2/2)."));
            return;
          }
          if (data.type === "__WELCOME__" && !done) {
            done = true;
            clearTimeout(timeout);
            this.mode = "peerjs";
            this.peerConnected = true;
            conn.send({ type: "__GUEST_HELLO__", name });
            resolve({
              code,
              hostName: data.hostName,
              settings: data.settings,
              transportLabel: "Çevrimiçi P2P",
            });
            return;
          }
          if (data.type === "__MSG__") {
            this.onMessage(data.payload);
          }
        });

        conn.on("close", () => {
          if (this.peerConnected) {
            this.peerConnected = false;
            this.onPeerLeft();
          }
        });

        conn.on("error", () => {
          if (!done) {
            done = true;
            clearTimeout(timeout);
            this.cleanup();
            reject(new Error("Oda bulunamadı veya bağlantı reddedildi."));
          }
        });
      });

      peer.on("error", (err) => {
        if (!done) {
          done = true;
          clearTimeout(timeout);
          this.cleanup();
          if (err && err.type === "peer-unavailable") {
            reject(new Error("Bu kodda açık bir oda bulunamadı."));
          } else {
            reject(new Error("Bağlantı hatası oluştu."));
          }
        }
      });
    });
  }

  async send(payload) {
    if (this.mode === "server" && this.code && this.playerId) {
      await fetch("/api/room/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: this.code,
          playerId: this.playerId,
          payload,
        }),
      }).catch(() => {});
      return;
    }
    if (this.mode === "peerjs" && this.conn && this.conn.open) {
      this.conn.send({ type: "__MSG__", payload });
      return;
    }
    if (this.mode === "bc" && this.bc) {
      this.bc.postMessage({ from: this.role, type: "MSG", payload });
    }
  }

  cleanup() {
    if (this.mode === "server" && this.code && this.playerId) {
      fetch("/api/room/leave", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: this.code, playerId: this.playerId }),
      }).catch(() => {});
    }
    if (this.mode === "bc" && this.bc && this.peerConnected) {
      try {
        this.bc.postMessage({ from: this.role, type: "BC_LEAVE" });
      } catch {}
    }
    if (this.eventSource) {
      this.eventSource.close();
      this.eventSource = null;
    }
    if (this.conn) {
      try {
        this.conn.close();
      } catch {}
      this.conn = null;
    }
    if (this.peer) {
      try {
        this.peer.destroy();
      } catch {}
      this.peer = null;
    }
    if (this.bc) {
      try {
        this.bc.close();
      } catch {}
      this.bc = null;
    }
    this.mode = null;
    this.peerConnected = false;
    this.code = "";
    this.playerId = "";
  }
}

const transport = new MultiplayerTransport();

transport.onPeerJoined = (guestName) => {
  oppName = guestName;
  sfx.good();
  slotGuestName.textContent = guestName;
  slotGuestName.classList.remove("text-slate-400");
  slotGuestDot.classList.remove("bg-amber-400", "animate-pulse");
  slotGuestDot.classList.add("bg-emerald-400");
  waitingSubtitle.textContent = `${guestName} odaya katıldı! Oyunu başlatabilirsin.`;
  hostStartMatchBtn.disabled = false;
  hostStartMatchBtn.textContent = "Oyunu Başlat";
};

transport.onPeerLeft = () => {
  showToast(`${oppName} odadan ayrıldı.`);
  if (!waitingRoomScreen.classList.contains("hidden")) {
    if (myRole === "host") {
      oppName = "Oyuncu 2";
      slotGuestName.textContent = "Bekleniyor...";
      slotGuestName.classList.add("text-slate-400");
      slotGuestDot.classList.add("bg-amber-400", "animate-pulse");
      slotGuestDot.classList.remove("bg-emerald-400");
      waitingSubtitle.textContent = "Arkadaşının odaya katılması bekleniyor...";
      hostStartMatchBtn.disabled = true;
      hostStartMatchBtn.textContent = "Arkadaş Bekleniyor...";
      return;
    }
  }
  if (gameMode === "online2p") {
    returnToMainMenu();
  }
};

transport.onError = (msg) => {
  showToast(msg);
  if (gameMode === "online2p") {
    returnToMainMenu();
  }
};

transport.onMessage = (msg) => {
  if (!msg || !msg.type) return;

  switch (msg.type) {
    case "START_GAME": {
      gameMode = "online2p";
      totalRounds = msg.totalRounds || 4;
      memorizeSeconds = msg.memorizeSeconds || 5;
      targetColors = msg.targetColors || [];
      if (myRole === "guest") {
        oppName = msg.hostName || oppName;
      }
      startSynchronizedMatch();
      break;
    }
    case "ROUND_GUESS": {
      if (msg.round !== currentRound) return;
      oppRoundGuess = { guessHex: msg.guessHex, score: msg.score };
      if (myRoundGuess) {
        revealOnlineRoundResult();
      } else {
        guessStatusBadge.textContent = `${oppName} tahminini yaptı ✓`;
        guessStatusBadge.classList.remove("hidden");
      }
      break;
    }
    case "NEXT_READY": {
      if (msg.round !== currentRound) return;
      oppNextReady = true;
      if (myNextReady) {
        advanceOnlineRound();
      } else {
        multiNextBtnLabel.textContent = "Rakip Hazır (1/2) · İlerle";
      }
      break;
    }
    case "REMATCH_READY": {
      oppRematchReady = true;
      if (myRematchReady) {
        if (myRole === "host") {
          launchOnlineMatchAsHost();
        }
      } else {
        multiRematchBtn.textContent = `Rakip Tekrar İstiyor · Kabul Et`;
      }
      break;
    }
  }
};

function hideAllScreens() {
  clearInterval(countdownInterval);
  [
    introText,
    modeSelector,
    colorStage,
    controls,
    roundResultScreen,
    resultScreen,
    lobbyModal,
    waitingRoomScreen,
    howToModal,
    waitingOpponentOverlay,
  ].forEach((el) => el.classList.add("hidden"));
}

function returnToMainMenu() {
  transport.cleanup();
  gameMode = "solo";
  hideAllScreens();
  introText.classList.remove("hidden");
  modeSelector.classList.remove("hidden");
  updateBestScoreBadge();
}

brandHomeBtn.addEventListener("click", () => {
  sfx.click();
  returnToMainMenu();
});
navRenkBtn.addEventListener("click", () => {
  sfx.click();
  returnToMainMenu();
});
navHowBtn.addEventListener("click", () => {
  sfx.click();
  howToModal.classList.remove("hidden");
});
footerHowBtn.addEventListener("click", () => {
  sfx.click();
  howToModal.classList.remove("hidden");
});
closeHowBtn.addEventListener("click", () => {
  sfx.click();
  howToModal.classList.add("hidden");
});

soundToggleBtn.addEventListener("click", () => {
  soundEnabled = !soundEnabled;
  localStorage.setItem(STORAGE_KEYS.SOUND, soundEnabled ? "on" : "off");
  applySoundUI();
  if (soundEnabled) sfx.click();
});

themeToggleBtn.addEventListener("click", () => {
  sfx.click();
  isLightTheme = !isLightTheme;
  localStorage.setItem(STORAGE_KEYS.THEME, isLightTheme ? "light" : "dark");
  applyThemeUI();
});

startBtn.addEventListener("click", () => {
  sfx.click();
  startSoloGame();
});
restartBtn.addEventListener("click", () => {
  sfx.click();
  startSoloGame();
});
soloMenuBtn.addEventListener("click", () => {
  sfx.click();
  returnToMainMenu();
});

submitBtn.addEventListener("click", submitGuess);
nextRoundBtn.addEventListener("click", () => {
  sfx.click();
  goToNextRound();
});
multiNextRoundBtn.addEventListener("click", handleMultiNextRound);

[hueSlider, satSlider, litSlider].forEach((slider) => {
  slider.addEventListener("input", updatePreview);
});

document.addEventListener("keydown", (e) => {
  if (e.key !== "Enter") return;
  if (
    !controls.classList.contains("hidden") &&
    waitingOpponentOverlay.classList.contains("hidden")
  ) {
    submitGuess();
  } else if (!roundResultScreen.classList.contains("hidden")) {
    if (gameMode === "solo") {
      sfx.click();
      goToNextRound();
    } else {
      handleMultiNextRound();
    }
  }
});

multiplayerBtn.addEventListener("click", () => {
  sfx.click();
  lobbyStatus.textContent = "";
  modeSelector.classList.add("hidden");
  introText.classList.add("hidden");
  lobbyModal.classList.remove("hidden");
});

backToMenuBtn.addEventListener("click", () => {
  sfx.click();
  returnToMainMenu();
});

playerNameInput.addEventListener("input", () => {
  localStorage.setItem(STORAGE_KEYS.PLAYER_NAME, playerNameInput.value.trim());
});

roomCodeInput.addEventListener("input", () => {
  roomCodeInput.value = roomCodeInput.value
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "");
});

createRoomBtn.addEventListener("click", async () => {
  sfx.click();
  myName = playerNameInput.value.trim() || "Oyuncu 1";
  oppName = "Oyuncu 2";
  myRole = "host";
  totalRounds = Number(roundCountSelect.value) || 4;
  memorizeSeconds = Number(memorizeSecSelect.value) || 5;

  lobbyStatus.textContent = "Oda oluşturuluyor...";
  createRoomBtn.disabled = true;

  try {
    const info = await transport.createRoom({
      name: myName,
      totalRounds,
      memorizeSeconds,
    });
    lobbyStatus.textContent = "";
    openWaitingRoom({
      code: info.code,
      transportLabel: info.transportLabel,
      isHost: true,
    });
  } catch (err) {
    lobbyStatus.textContent = err.message || "Oda oluşturulamadı.";
  } finally {
    createRoomBtn.disabled = false;
  }
});

joinRoomBtn.addEventListener("click", async () => {
  sfx.click();
  const code = roomCodeInput.value.trim().toUpperCase();
  if (code.length !== 4) {
    lobbyStatus.textContent = "Lütfen 4 haneli geçerli bir oda kodu gir.";
    return;
  }

  myName = playerNameInput.value.trim() || "Oyuncu 2";
  myRole = "guest";
  lobbyStatus.textContent = `${code} odasına bağlanılıyor...`;
  joinRoomBtn.disabled = true;

  try {
    const info = await transport.joinRoom({ code, name: myName });
    oppName = info.hostName || "Oyuncu 1";
    totalRounds = (info.settings && info.settings.totalRounds) || 4;
    memorizeSeconds = (info.settings && info.settings.memorizeSeconds) || 5;
    lobbyStatus.textContent = "";
    openWaitingRoom({
      code: info.code,
      transportLabel: info.transportLabel,
      isHost: false,
    });
  } catch (err) {
    lobbyStatus.textContent = err.message || "Odaya katılınamadı.";
  } finally {
    joinRoomBtn.disabled = false;
  }
});

local2pBtn.addEventListener("click", () => {
  sfx.click();
  gameMode = "local2p";
  totalRounds = Number(roundCountSelect.value) || 4;
  memorizeSeconds = Number(memorizeSecSelect.value) || 5;
  myName = playerNameInput.value.trim() || "1. Oyuncu";
  oppName = myName === "2. Oyuncu" ? "1. Oyuncu" : "2. Oyuncu";
  if (myName === "Oyuncu 1") oppName = "Oyuncu 2";

  targetColors = Array.from({ length: totalRounds }, () =>
    chroma.random().hex()
  );
  startSynchronizedMatch();
});

function openWaitingRoom({ code, transportLabel, isHost }) {
  hideAllScreens();
  waitingRoomScreen.classList.remove("hidden");
  displayRoomCode.textContent = code;
  transportBadge.textContent = transportLabel;

  if (isHost) {
    slotHostName.textContent = `${myName} (Sen)`;
    slotGuestName.textContent = "Bekleniyor...";
    slotGuestName.classList.add("text-slate-400");
    slotGuestDot.classList.add("bg-amber-400", "animate-pulse");
    slotGuestDot.classList.remove("bg-emerald-400");
    waitingSubtitle.textContent = "Arkadaşının odaya katılması bekleniyor...";
    hostStartMatchBtn.classList.remove("hidden");
    hostStartMatchBtn.disabled = true;
    hostStartMatchBtn.textContent = "Arkadaş Bekleniyor...";
  } else {
    slotHostName.textContent = oppName;
    slotGuestName.textContent = `${myName} (Sen)`;
    slotGuestName.classList.remove("text-slate-400");
    slotGuestDot.classList.remove("bg-amber-400", "animate-pulse");
    slotGuestDot.classList.add("bg-emerald-400");
    waitingSubtitle.textContent =
      "Odaya bağlandın! Kurucunun oyunu başlatması bekleniyor...";
    hostStartMatchBtn.classList.remove("hidden");
    hostStartMatchBtn.disabled = true;
    hostStartMatchBtn.textContent = "Kurucu Bekleniyor...";
  }
}

copyCodeBtn.addEventListener("click", async () => {
  sfx.click();
  try {
    await navigator.clipboard.writeText(displayRoomCode.textContent.trim());
    showToast("Oda kodu kopyalandı!");
  } catch {
    showToast(`Oda kodu: ${displayRoomCode.textContent.trim()}`);
  }
});

copyLinkBtn.addEventListener("click", async () => {
  sfx.click();
  const url = new URL(window.location.href);
  url.searchParams.set("oda", displayRoomCode.textContent.trim());
  try {
    await navigator.clipboard.writeText(url.toString());
    showToast("Davet linki kopyalandı!");
  } catch {
    showToast("Link kopyalanamadı, oda kodunu paylaşabilirsin.");
  }
});

hostStartMatchBtn.addEventListener("click", () => {
  if (myRole !== "host" || !transport.peerConnected) return;
  sfx.click();
  launchOnlineMatchAsHost();
});

cancelWaitingBtn.addEventListener("click", () => {
  sfx.click();
  transport.cleanup();
  waitingRoomScreen.classList.add("hidden");
  lobbyModal.classList.remove("hidden");
});

multiRematchBtn.addEventListener("click", () => {
  sfx.click();
  if (gameMode === "local2p") {
    targetColors = Array.from({ length: totalRounds }, () =>
      chroma.random().hex()
    );
    startSynchronizedMatch();
    return;
  }
  myRematchReady = true;
  multiRematchBtn.disabled = true;
  multiRematchBtn.textContent = "Rakip Bekleniyor... (1/2)";
  transport.send({ type: "REMATCH_READY" });
  if (oppRematchReady) {
    if (myRole === "host") {
      launchOnlineMatchAsHost();
    } else {
      multiRematchBtn.textContent = "Başlatılıyor...";
    }
  }
});

multiHomeBtn.addEventListener("click", () => {
  sfx.click();
  returnToMainMenu();
});

function launchOnlineMatchAsHost() {
  gameMode = "online2p";
  targetColors = Array.from({ length: totalRounds }, () =>
    chroma.random().hex()
  );
  transport.send({
    type: "START_GAME",
    targetColors,
    totalRounds,
    memorizeSeconds,
    hostName: myName,
    guestName: oppName,
  });
  startSynchronizedMatch();
}

function startSoloGame() {
  gameMode = "solo";
  totalRounds = 4;
  memorizeSeconds = 5;
  currentRound = 1;
  soloHistory = [];
  targetColors = Array.from({ length: totalRounds }, () =>
    chroma.random().hex()
  );

  hideAllScreens();
  playRound();
}

function startSynchronizedMatch() {
  currentRound = 1;
  myHistory = [];
  oppHistory = [];
  myRoundGuess = null;
  oppRoundGuess = null;
  myNextReady = false;
  oppNextReady = false;
  myRematchReady = false;
  oppRematchReady = false;
  multiRematchBtn.disabled = false;
  multiRematchBtn.textContent = "Tekrar Oyna";

  hideAllScreens();
  playRound();
}

function playRound() {
  controls.classList.add("hidden");
  roundResultScreen.classList.add("hidden");
  waitingOpponentOverlay.classList.add("hidden");
  colorStage.classList.remove("hidden");

  myRoundGuess = null;
  oppRoundGuess = null;
  myNextReady = false;
  oppNextReady = false;
  localTurn = 1;

  targetColor = targetColors[currentRound - 1] || chroma.random().hex();
  colorDisplay.style.backgroundColor = targetColor;

  roundCounter.innerText = `${currentRound}/${totalRounds}`;
  stageRoundPill.textContent = `Tur ${currentRound}/${totalRounds}`;

  if (gameMode === "solo") {
    stageScorePill.classList.add("hidden");
    stageBottomHint.classList.add("hidden");
  } else {
    const myAvg = calcAvg(myHistory.map((h) => h.score));
    const oppAvg = calcAvg(oppHistory.map((h) => h.score));
    stageScorePill.textContent =
      myHistory.length > 0
        ? `${myName}: %${myAvg} · ${oppName}: %${oppAvg}`
        : `${myName} vs ${oppName}`;
    stageScorePill.classList.remove("hidden");
    if (gameMode === "local2p") {
      stageBottomHint.textContent = "İkiniz de rengi aklınızda tutun!";
      stageBottomHint.classList.remove("hidden");
    } else {
      stageBottomHint.classList.add("hidden");
    }
  }

  let count = memorizeSeconds;
  countdownText.innerText = count;

  clearInterval(countdownInterval);
  countdownInterval = setInterval(() => {
    count--;
    countdownText.innerText = count;
    if (count > 0 && count <= 3) sfx.tick();
    if (count <= 0) {
      clearInterval(countdownInterval);
      startGuessing();
    }
  }, 1000);
}

function startGuessing() {
  colorStage.classList.add("hidden");
  controls.classList.remove("hidden");
  waitingOpponentOverlay.classList.add("hidden");

  hueSlider.value = 180;
  satSlider.value = 50;
  litSlider.value = 50;

  if (gameMode === "local2p") {
    const turnName = localTurn === 1 ? myName : oppName;
    guessStatusBadge.textContent = `Sıra: ${turnName}`;
    guessStatusBadge.classList.remove("hidden");
  } else if (gameMode === "online2p") {
    if (oppRoundGuess) {
      guessStatusBadge.textContent = `${oppName} tahminini yaptı ✓`;
      guessStatusBadge.classList.remove("hidden");
    } else {
      guessStatusBadge.textContent = `${oppName} düşünüyor...`;
      guessStatusBadge.classList.remove("hidden");
    }
  } else {
    guessStatusBadge.classList.add("hidden");
  }

  updatePreview();
}

function updatePreview() {
  const h = hueSlider.value;
  const s = satSlider.value;
  const l = litSlider.value;

  const hex = chroma.hsl(h, s / 100, l / 100).hex();
  previewColor.style.backgroundColor = hex;

  satBg.style.background = `linear-gradient(to top, hsl(${h}, 0%, ${l}%), hsl(${h}, 100%, ${l}%))`;
  litBg.style.background = `linear-gradient(to top, #000000, hsl(${h}, ${s}%, 50%), #ffffff)`;
}

function evaluateGuess() {
  const h = hueSlider.value;
  const s = satSlider.value / 100;
  const l = litSlider.value / 100;
  const guessedColor = chroma.hsl(h, s, l).hex();
  const distance = chroma.distance(targetColor, guessedColor, "lab");
  const roundScore = Math.max(0, Math.round(100 - distance));
  return { guessHex: guessedColor, score: roundScore };
}

function submitGuess() {
  sfx.submit();
  const { guessHex, score } = evaluateGuess();

  if (gameMode === "solo") {
    soloHistory.push({ targetHex: targetColor, guessHex, score });
    controls.classList.add("hidden");
    showSoloRoundResult(guessHex, targetColor, score);
    return;
  }

  if (gameMode === "local2p") {
    if (localTurn === 1) {
      myRoundGuess = { guessHex, score };
      localTurn = 2;
      startGuessing();
    } else {
      oppRoundGuess = { guessHex, score };
      controls.classList.add("hidden");
      myHistory.push({ targetHex: targetColor, ...myRoundGuess });
      oppHistory.push({ targetHex: targetColor, ...oppRoundGuess });
      showMultiRoundResult();
    }
    return;
  }

  if (gameMode === "online2p") {
    if (myRoundGuess) return;
    myRoundGuess = { guessHex, score };
    transport.send({
      type: "ROUND_GUESS",
      round: currentRound,
      guessHex,
      score,
    });

    if (oppRoundGuess) {
      revealOnlineRoundResult();
    } else {
      waitingGuessChip.style.backgroundColor = guessHex;
      waitingOpponentText.innerHTML = `<span class="inline-block w-2 h-2 rounded-full bg-[#5b51ef] animate-ping"></span><span>${oppName} bekleniyor...</span>`;
      waitingOpponentOverlay.classList.remove("hidden");
    }
  }
}

function revealOnlineRoundResult() {
  waitingOpponentOverlay.classList.add("hidden");
  controls.classList.add("hidden");
  myHistory.push({ targetHex: targetColor, ...myRoundGuess });
  oppHistory.push({ targetHex: targetColor, ...oppRoundGuess });
  showMultiRoundResult();
}

function showSoloRoundResult(guessHex, targetHex, score) {
  roundResultScreen.classList.remove("hidden");
  soloRoundResult.classList.remove("hidden");
  multiRoundResult.classList.add("hidden");

  roundGuessBg.style.backgroundColor = guessHex;
  roundOriginalBg.style.backgroundColor = targetHex;

  resultRoundCounter.innerText = `${currentRound}/${totalRounds}`;
  roundScoreText.innerText = `%${score}`;
  guessHexText.innerText = guessHex.toUpperCase();
  originalHexText.innerText = targetHex.toUpperCase();

  if (score >= 95) {
    roundFeedbackText.innerText = "Mükemmel Tahmin!";
    sfx.good();
  } else if (score >= 80) {
    roundFeedbackText.innerText = "Çok Yaklaştınız!";
    sfx.good();
  } else if (score >= 50) {
    roundFeedbackText.innerText = "Biraz Daha Çaba...";
    sfx.neutral();
  } else {
    roundFeedbackText.innerText = "Oldukça Uzak Kaldınız.";
    sfx.neutral();
  }

  const guessLum = chroma(guessHex).luminance();
  const targetLum = chroma(targetHex).luminance();

  roundGuessBg.className =
    guessLum > 0.4
      ? "flex-1 relative p-6 text-slate-900 transition-colors duration-300"
      : "flex-1 relative p-6 text-slate-100 transition-colors duration-300";
  roundOriginalBg.className =
    targetLum > 0.4
      ? "flex-1 relative p-6 text-slate-900 transition-colors duration-300"
      : "flex-1 relative p-6 text-slate-100 transition-colors duration-300";
}

function showMultiRoundResult() {
  roundResultScreen.classList.remove("hidden");
  soloRoundResult.classList.add("hidden");
  multiRoundResult.classList.remove("hidden");

  const p1 = myRoundGuess;
  const p2 = oppRoundGuess;

  p1ResultCol.style.backgroundColor = p1.guessHex;
  p2ResultCol.style.backgroundColor = p2.guessHex;
  multiOriginalBg.style.backgroundColor = targetColor;

  p1ResultName.textContent = gameMode === "online2p" ? `${myName} (Sen)` : myName;
  p2ResultName.textContent = oppName;
  p1ResultHex.textContent = p1.guessHex.toUpperCase();
  p2ResultHex.textContent = p2.guessHex.toUpperCase();
  p1ResultScore.textContent = `%${p1.score}`;
  p2ResultScore.textContent = `%${p2.score}`;

  multiResultRoundCounter.textContent = `${currentRound}/${totalRounds}`;
  multiOriginalHex.textContent = targetColor.toUpperCase();

  p1ResultBadge.classList.add("hidden");
  p2ResultBadge.classList.add("hidden");

  if (p1.score > p2.score) {
    p1ResultBadge.classList.remove("hidden");
    multiRoundWinnerText.textContent =
      gameMode === "online2p"
        ? "Bu turu Sen kazandın!"
        : `Bu turu ${myName} kazandı!`;
    sfx.good();
  } else if (p2.score > p1.score) {
    p2ResultBadge.classList.remove("hidden");
    multiRoundWinnerText.textContent = `Bu turu ${oppName} kazandı!`;
    sfx.neutral();
  } else {
    multiRoundWinnerText.textContent = "Bu tur berabere!";
    sfx.neutral();
  }

  const lum1 = chroma(p1.guessHex).luminance();
  const lum2 = chroma(p2.guessHex).luminance();
  const lumT = chroma(targetColor).luminance();

  p1ResultCol.className = `flex-1 relative p-5 flex flex-col justify-between transition-colors duration-300 border-r border-black/15 ${
    lum1 > 0.4 ? "text-slate-900" : "text-slate-100"
  }`;
  p2ResultCol.className = `flex-1 relative p-5 flex flex-col justify-between transition-colors duration-300 ${
    lum2 > 0.4 ? "text-slate-900" : "text-slate-100"
  }`;
  multiOriginalBg.className = `flex-1 relative p-5 flex items-end justify-between transition-colors duration-300 border-t border-black/15 ${
    lumT > 0.4 ? "text-slate-900" : "text-slate-100"
  }`;

  multiNextRoundBtn.disabled = false;
  const finalStepLabel =
    currentRound >= totalRounds ? "Sonucu Gör" : "Sonraki Tur";
  if (gameMode === "online2p" && oppNextReady) {
    multiNextBtnLabel.textContent = `Rakip Hazır (1/2) · ${finalStepLabel}`;
  } else {
    multiNextBtnLabel.textContent = finalStepLabel;
  }
}

function handleMultiNextRound() {
  sfx.click();
  if (gameMode === "local2p") {
    goToNextRound();
    return;
  }
  if (myNextReady) return;
  myNextReady = true;
  transport.send({ type: "NEXT_READY", round: currentRound });

  if (oppNextReady) {
    advanceOnlineRound();
  } else {
    multiNextRoundBtn.disabled = true;
    multiNextBtnLabel.textContent = "Rakip Bekleniyor (1/2)";
  }
}

function advanceOnlineRound() {
  multiNextRoundBtn.disabled = false;
  goToNextRound();
}

function goToNextRound() {
  roundResultScreen.classList.add("hidden");
  if (currentRound < totalRounds) {
    currentRound++;
    playRound();
  } else {
    endGame();
  }
}

function calcAvg(arr) {
  if (!arr.length) return 0;
  return Math.round(arr.reduce((a, b) => a + b, 0) / arr.length);
}

function endGame() {
  controls.classList.add("hidden");
  roundResultScreen.classList.add("hidden");
  resultScreen.classList.remove("hidden");

  if (gameMode === "solo") {
    soloFinalResult.classList.remove("hidden");
    multiFinalResult.classList.add("hidden");

    const avgScore = calcAvg(soloHistory.map((h) => h.score));
    scoreText.innerText = `%${avgScore}`;

    const prevBest = Number(localStorage.getItem(STORAGE_KEYS.BEST_SCORE) || 0);
    if (avgScore > prevBest) {
      localStorage.setItem(STORAGE_KEYS.BEST_SCORE, String(avgScore));
      newRecordPill.classList.remove("hidden");
      sfx.win();
    } else {
      newRecordPill.classList.add("hidden");
    }

    soloRoundsStrip.innerHTML = "";
    soloHistory.forEach((item, idx) => {
      const chip = document.createElement("div");
      chip.className =
        "flex items-center gap-1.5 px-2 py-1 rounded-full bg-black/25 text-[11px] font-semibold";
      chip.innerHTML = `
        <span class="w-3 h-3 rounded-full border border-white/40" style="background:${item.targetHex}" title="Hedef ${item.targetHex}"></span>
        <span class="w-3 h-3 rounded-full border border-white/40" style="background:${item.guessHex}" title="Tahmin ${item.guessHex}"></span>
        <span>T${idx + 1}: %${item.score}</span>
      `;
      soloRoundsStrip.appendChild(chip);
    });
    return;
  }

  soloFinalResult.classList.add("hidden");
  multiFinalResult.classList.remove("hidden");

  const p1Avg = calcAvg(myHistory.map((h) => h.score));
  const p2Avg = calcAvg(oppHistory.map((h) => h.score));
  let p1Wins = 0;
  let p2Wins = 0;
  for (let i = 0; i < myHistory.length; i++) {
    if (myHistory[i].score > oppHistory[i].score) p1Wins++;
    else if (oppHistory[i].score > myHistory[i].score) p2Wins++;
  }

  finalP1Name.textContent = gameMode === "online2p" ? `${myName} (Sen)` : myName;
  finalP2Name.textContent = oppName;
  finalP1Avg.textContent = `%${p1Avg}`;
  finalP2Avg.textContent = `%${p2Avg}`;
  finalP1Wins.textContent = `${p1Wins} tur kazandı`;
  finalP2Wins.textContent = `${p2Wins} tur kazandı`;

  if (p1Avg > p2Avg) {
    multiFinalTitle.textContent =
      gameMode === "online2p" ? "Kazandın! 🏆" : `${myName} Kazandı! 🏆`;
    sfx.win();
  } else if (p2Avg > p1Avg) {
    multiFinalTitle.textContent = `${oppName} Kazandı! 🏆`;
    sfx.neutral();
  } else if (p1Wins > p2Wins) {
    multiFinalTitle.textContent =
      gameMode === "online2p" ? "Kazandın! 🏆" : `${myName} Kazandı! 🏆`;
    sfx.win();
  } else if (p2Wins > p1Wins) {
    multiFinalTitle.textContent = `${oppName} Kazandı! 🏆`;
    sfx.neutral();
  } else {
    multiFinalTitle.textContent = "Berabere! 🤝";
    sfx.good();
  }

  multiRoundsStrip.innerHTML = "";
  myHistory.forEach((item, idx) => {
    const oppItem = oppHistory[idx];
    const chip = document.createElement("div");
    chip.className =
      "flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/25 text-[11px] font-semibold";
    chip.innerHTML = `
      <span class="w-3 h-3 rounded-full border border-white/40" style="background:${item.targetHex}"></span>
      <span>${item.score} - ${oppItem ? oppItem.score : 0}</span>
    `;
    multiRoundsStrip.appendChild(chip);
  });

  if (gameMode === "online2p" && oppRematchReady) {
    multiRematchBtn.textContent = "Rakip Tekrar İstiyor · Kabul Et";
  } else {
    multiRematchBtn.textContent = "Tekrar Oyna";
  }
  multiRematchBtn.disabled = false;
}

function init() {
  const savedName = localStorage.getItem(STORAGE_KEYS.PLAYER_NAME);
  if (savedName) {
    playerNameInput.value = savedName;
  }
  applySoundUI();
  applyThemeUI();
  updateBestScoreBadge();

  const params = new URLSearchParams(window.location.search);
  const inviteCode = (params.get("oda") || "")
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "")
    .slice(0, 4);
  if (inviteCode.length === 4) {
    introText.classList.add("hidden");
    modeSelector.classList.add("hidden");
    lobbyModal.classList.remove("hidden");
    roomCodeInput.value = inviteCode;
    lobbyStatus.textContent = `Davet kodu (${inviteCode}) hazır. "Odaya Katıl"a tıkla!`;
  }
}

init();
