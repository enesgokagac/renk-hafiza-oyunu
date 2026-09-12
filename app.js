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