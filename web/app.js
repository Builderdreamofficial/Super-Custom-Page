const defaults = {
  title: "Your Title",
  bio: "Your bio appears here.",
  accent: "#7c4dff",
  bg1: "#0f172a",
  bg2: "#1e293b",
  musicUrl: ""
};

const form = document.getElementById("profileForm");
const signInBtn = document.getElementById("signInBtn");
const signOutBtn = document.getElementById("signOutBtn");
const authState = document.getElementById("authState");
const loadMusicBtn = document.getElementById("loadMusic");
const player = document.getElementById("player");
const canvas = document.getElementById("visualizer");
const ctx = canvas.getContext("2d");

const fields = {
  title: document.getElementById("title"),
  bio: document.getElementById("bio"),
  accent: document.getElementById("accent"),
  bg1: document.getElementById("bg1"),
  bg2: document.getElementById("bg2"),
  musicUrl: document.getElementById("musicUrl")
};

const previewTitle = document.getElementById("previewTitle");
const previewBio = document.getElementById("previewBio");

let auth;
let db;
let currentUser = null;
let audioCtx;
let analyser;
let source;
let hue = 260;

function initFirebase() {
  const config = window.__FIREBASE_CONFIG__;
  if (!config || config.apiKey === "REPLACE_ME") {
    authState.textContent = "Firebase not configured yet. Edit firebase.config.js.";
    return;
  }

  firebase.initializeApp(config);
  auth = firebase.auth();
  db = firebase.firestore();

  auth.onAuthStateChanged(async (user) => {
    currentUser = user;
    signOutBtn.disabled = !user;

    if (!user) {
      authState.textContent = "Not signed in";
      loadToForm(defaults);
      renderPreview(defaults);
      return;
    }

    authState.textContent = `Signed in: ${user.displayName || user.email}`;
    const data = await loadProfile(user.uid);
    loadToForm(data);
    renderPreview(data);
  });
}

async function saveProfile(uid, payload) {
  localStorage.setItem(`scp:${uid}`, JSON.stringify(payload));
  if (db) {
    await db.collection("profiles").doc(uid).set(payload, { merge: true });
  }
}

async function loadProfile(uid) {
  const local = localStorage.getItem(`scp:${uid}`);
  let parsed = local ? JSON.parse(local) : null;

  if (db) {
    const doc = await db.collection("profiles").doc(uid).get();
    if (doc.exists) {
      parsed = { ...parsed, ...doc.data() };
    }
  }

  return { ...defaults, ...parsed };
}

function getFormData() {
  return {
    title: fields.title.value || defaults.title,
    bio: fields.bio.value || defaults.bio,
    accent: fields.accent.value,
    bg1: fields.bg1.value,
    bg2: fields.bg2.value,
    musicUrl: fields.musicUrl.value.trim()
  };
}

function loadToForm(data) {
  for (const [key, input] of Object.entries(fields)) {
    input.value = data[key] || defaults[key];
  }
}

function renderPreview(data) {
  document.documentElement.style.setProperty("--accent", data.accent);
  document.documentElement.style.setProperty("--bg1", data.bg1);
  document.documentElement.style.setProperty("--bg2", data.bg2);
  previewTitle.textContent = data.title;
  previewBio.textContent = data.bio;
}

function setupAudioGraph() {
  if (audioCtx) return;
  audioCtx = new window.AudioContext();
  analyser = audioCtx.createAnalyser();
  analyser.fftSize = 256;
  source = audioCtx.createMediaElementSource(player);
  source.connect(analyser);
  analyser.connect(audioCtx.destination);
}

function resizeCanvas() {
  const rect = canvas.getBoundingClientRect();
  canvas.width = Math.max(600, Math.floor(rect.width));
  canvas.height = Math.max(260, Math.floor(rect.height));
}

function drawVisualizer() {
  requestAnimationFrame(drawVisualizer);

  if (!analyser) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    return;
  }

  const freq = new Uint8Array(analyser.frequencyBinCount);
  analyser.getByteFrequencyData(freq);

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const barWidth = canvas.width / freq.length;
  let energy = 0;
  for (let i = 0; i < freq.length; i += 1) {
    energy += freq[i];
  }
  energy /= freq.length;

  const beat = energy > 95;
  if (beat) {
    hue = (hue + 9) % 360;
  }

  for (let i = 0; i < freq.length; i += 1) {
    const v = freq[i] / 255;
    const h = v * canvas.height;
    const x = i * barWidth;
    const y = canvas.height - h;

    const sat = beat ? 100 : 80;
    const light = beat ? 65 : 52;
    ctx.fillStyle = `hsl(${(hue + i) % 360} ${sat}% ${light}%)`;
    ctx.fillRect(x, y, barWidth - 1, h);
  }

  if (beat) {
    canvas.style.boxShadow = `0 0 36px hsl(${hue} 100% 65% / 0.8)`;
  } else {
    canvas.style.boxShadow = "none";
  }
}

signInBtn.addEventListener("click", async () => {
  if (!auth) return;
  const provider = new firebase.auth.GoogleAuthProvider();
  await auth.signInWithPopup(provider);
});

signOutBtn.addEventListener("click", async () => {
  if (!auth) return;
  await auth.signOut();
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const payload = getFormData();
  renderPreview(payload);

  if (!currentUser) {
    authState.textContent = "Sign in to save profile.";
    return;
  }

  await saveProfile(currentUser.uid, payload);
  authState.textContent = "Saved!";
});

loadMusicBtn.addEventListener("click", async () => {
  const payload = getFormData();
  renderPreview(payload);

  if (!payload.musicUrl) {
    authState.textContent = "Add a music URL first.";
    return;
  }

  try {
    player.src = payload.musicUrl;
    setupAudioGraph();
    if (audioCtx.state === "suspended") {
      await audioCtx.resume();
    }
    await player.play();
    authState.textContent = "Music loaded.";
  } catch (err) {
    authState.textContent = `Audio error: ${err.message}`;
  }
});

window.addEventListener("resize", resizeCanvas);

loadToForm(defaults);
renderPreview(defaults);
resizeCanvas();
drawVisualizer();
initFirebase();
