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