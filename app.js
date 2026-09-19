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