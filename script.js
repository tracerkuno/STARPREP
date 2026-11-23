"use strict";

const firebaseConfig = {
  apiKey: "AIzaSyDvFZjYnKvGIverhcqGE3GNQFVw4ZTeT34",
  authDomain: "starprep-9d3a4.firebaseapp.com",
  projectId: "starprep-9d3a4",
  storageBucket: "starprep-9d3a4.firebasestorage.app",
  messagingSenderId: "60666650865",
  appId: "1:60666650865:web:cc9df3666416be469e8950"
};

const SCENARIOS = [
  { id: 1, method: "STAR", tag: "Job / college interview",
    title: "A time you solved a difficult problem",
    prompt: "Tell me about a time you faced a difficult problem and how you solved it.",
    steps: [
      { label: "Situation", correct: "During our group project last term, our presentation file got corrupted the night before it was due.",
        distractors: ["I immediately contacted our adviser and asked for a short extension.", "Something bad happened one time and it was difficult.", "I usually study in the library after class."] },
      { label: "Task", correct: "As the group leader, I was responsible for making sure we still had a presentation ready by morning.",
        distractors: ["In the end, we got a passing grade for the project.", "I had to do my part in the group.", "I enjoy working with my groupmates on most projects."] },
      { label: "Action", correct: "I rebuilt the slides from our shared draft, split the remaining sections among the team, and we rehearsed at 6 a.m. before class.",
        distractors: ["Our file got corrupted because of a software update.", "I worked hard to fix the problem.", "I asked my groupmates how their weekend was."] },
      { label: "Result", correct: "We submitted the presentation on time and received a grade of 92.",
        distractors: ["I was in charge of putting the slides back together.", "Everything turned out fine.", "We decided to grab lunch together after class."] },
    ] },
  { id: 2, method: "STAR", tag: "Job / college interview",
    title: "A time you worked in a team",
    prompt: "Tell me about a time you worked with others to reach a goal.",
    steps: [
      { label: "Situation", correct: "Our class was assigned to organize the school's intramurals opening program with only one week to prepare.",
        distractors: ["I made a checklist and assigned tasks to each member.", "We had a group task once.", "I like watching sports events."] },
      { label: "Task", correct: "I was in charge of coordinating the different committees so nothing overlapped.",
        distractors: ["The opening program ran smoothly and ended on time.", "I had a role in the group.", "Our school holds intramurals every year."] },
      { label: "Action", correct: "I set up a shared group chat, checked in with each committee daily, and resolved a scheduling conflict between two performers.",
        distractors: ["We were given very short notice for the event.", "I communicated with everyone involved.", "I asked if anyone wanted to grab snacks."] },
      { label: "Result", correct: "The program started on time and our adviser specifically praised the coordination between committees.",
        distractors: ["I was responsible for the overall coordination.", "It went well overall.", "We took a group photo afterward."] },
    ] },
  { id: 3, method: "PREP", tag: "Class recitation",
    title: "Should phones be allowed in class?",
    prompt: "Give your stand on: should students be allowed to use phones in class?",
    steps: [
      { label: "Point", correct: "I believe students should be allowed limited phone use in class, specifically for schoolwork.",
        distractors: ["Phones can help students look up information quickly.", "Phones are kind of okay I guess.", "I got a new phone last month."] },
      { label: "Reason", correct: "Many lessons now require quick research or the use of learning apps that phones can support.",
        distractors: ["My stand is that limited use should be allowed.", "Because phones are useful.", "My phone has a lot of storage."] },
      { label: "Example", correct: "In our science class, we used our phones to access a lab simulation app when the computer lab was unavailable.",
        distractors: ["Phones let us search for information fast.", "There was a time we used a phone in class.", "I use my phone mostly for games."] },
      { label: "Point (restated)", correct: "So overall, allowing limited, teacher-guided phone use in class can support learning rather than disrupt it.",
        distractors: ["That app helped us finish the activity faster.", "That's basically my opinion.", "Phones are very common nowadays."] },
    ] },
  { id: 4, method: "PREP", tag: "Debate / impromptu",
    title: "Is social media good for teenagers?",
    prompt: "Give your stand on: is social media good for teenagers?",
    steps: [
      { label: "Point", correct: "I believe social media can be good for teenagers if it's used in moderation.",
        distractors: ["It helps them stay connected with friends and family.", "Social media is fine I think.", "I have three social media accounts."] },
      { label: "Reason", correct: "It allows teenagers to build communication skills and stay updated on current events.",
        distractors: ["My stand is that it's good in moderation.", "Because it's useful for a lot of things.", "I check my phone a lot during the day."] },
      { label: "Example", correct: "I personally learned about a scholarship opportunity through a school page on Facebook.",
        distractors: ["It helps students find useful information.", "I saw something useful once.", "I mostly use social media to watch videos."] },
      { label: "Point (restated)", correct: "So social media, used moderately and purposefully, can genuinely benefit teenagers.",
        distractors: ["That scholarship post was very helpful to me.", "That's pretty much it.", "A lot of my friends use social media too."] },
    ] },
  { id: 5, method: "STAR", tag: "", title: "", prompt: "",
    steps: ["Situation", "Task", "Action", "Result"].map(label => ({ label, correct: "", distractors: ["", "", ""] })) },
  { id: 6, method: "STAR", tag: "", title: "", prompt: "",
    steps: ["Situation", "Task", "Action", "Result"].map(label => ({ label, correct: "", distractors: ["", "", ""] })) },
  { id: 7, method: "PREP", tag: "", title: "", prompt: "",
    steps: ["Point", "Reason", "Example", "Point (restated)"].map(label => ({ label, correct: "", distractors: ["", "", ""] })) },
  { id: 8, method: "PREP", tag: "", title: "", prompt: "",
    steps: ["Point", "Reason", "Example", "Point (restated)"].map(label => ({ label, correct: "", distractors: ["", "", ""] })) },
];

const STEP_HINTS = {
  "Situation": "Set the scene: where and when did it happen?",
  "Task": "What were you responsible for?",
  "Action": "What exactly did you do, step by step?",
  "Result": "What happened because of what you did?",
  "Point": "State your stand in one clear sentence.",
  "Reason": "Why do you believe that?",
  "Example": "Give one concrete example or piece of evidence.",
  "Point (restated)": "Say your stand again to close the loop.",
};
const STEP_SECONDS = 12;
// ---- XP + levels: reaching level n needs 50·n·(n−1) total XP (L2 = 100, L3 = 300, L4 = 600, L5 = 1000 …)
const xpForLevel = (n) => 50 * n * (n - 1);
function levelOf(xp) { let l = 1; while (xp >= xpForLevel(l + 1)) l++; return l; }
function levelTitle(l) { return l >= 8 ? "StarPrep Master" : l >= 5 ? "Pro Speaker" : l >= 3 ? "Communicator" : "Rookie"; }

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

// Avatar: custom photo → Google photo → coloured initial. Only data:/https: sources are accepted.
function avatarHtml(p, size) {
  const src = p.photo || p.googlePhoto || "";
  const safe = typeof src === "string" && (src.startsWith("data:image/") || src.startsWith("https://"));
  if (safe) return `<img class="avatar" style="width:${size}px;height:${size}px" src="${esc(src)}" alt="" referrerpolicy="no-referrer">`;
  const initial = esc((p.name || "?").trim().charAt(0).toUpperCase() || "?");
  return `<div class="avatar ph" style="width:${size}px;height:${size}px;font-size:${Math.round(size / 2.3)}px">${initial}</div>`;
}

/* ============================================================
   PROFILE + XP storage
   Signed in → Firestore players/{uid}.  No Firebase (prototype) → this device only.
   Photos are shrunk to a 128px square and stored as a small data URL
   (no Firebase Storage needed).
   ============================================================ */
const LOCAL_PROFILE_KEY = "starprep_profile";
function localProfile() { try { return JSON.parse(localStorage.getItem(LOCAL_PROFILE_KEY) || "{}"); } catch (e) { return {}; } }
function saveLocalProfile(p) { try { localStorage.setItem(LOCAL_PROFILE_KEY, JSON.stringify(p)); } catch (e) {} }

async function profileLoad() {
  const u = state.user || {};
  const base = { name: u.displayName || "Player", googlePhoto: u.photoURL || "", photo: "", totalScore: 0, runs: 0 };
  if (db && state.user) {
    try {
      const doc = await db.collection("players").doc(u.uid).get();
      if (doc.exists) return { ...base, ...doc.data() };
    } catch (e) { console.error("Profile load failed:", e); }
    return base;
  }
  return { ...base, ...localProfile() };
}

async function profileSave(fields) {
  if (db && state.user) {
    await db.collection("players").doc(state.user.uid).set(
      { name: state.user.displayName, googlePhoto: state.user.photoURL || "", ...fields }, { merge: true });
  } else {
    saveLocalProfile({ ...localProfile(), ...fields });
  }
}

// Adds XP after a run and fires the level-up effect. Resolves to { prevXp, newXp } (or null on failure).
async function awardXp(gain) {
  const u = state.user;
  if (!u) return null;
  let prevXp = 0, newXp = 0;
  try {
    if (db) {
      const ref = db.collection("players").doc(u.uid);
      await db.runTransaction(async (tx) => {
        const doc = await tx.get(ref);
        const d = doc.exists ? doc.data() : {};
        prevXp = d.totalScore || 0;
        newXp = prevXp + gain;
        tx.set(ref, { name: u.displayName, googlePhoto: u.photoURL || "", totalScore: newXp, runs: (d.runs || 0) + 1,
          updatedAt: firebase.firestore.FieldValue.serverTimestamp() }, { merge: true });
      });
    } else {
      const p = localProfile();
      prevXp = p.totalScore || 0;
      newXp = prevXp + gain;
      saveLocalProfile({ ...p, totalScore: newXp, runs: (p.runs || 0) + 1 });
    }
  } catch (err) { console.error("XP update failed:", err); return null; }
  if (levelOf(newXp) > levelOf(prevXp)) { popup("LEVEL UP!", "good"); sfx("levelup"); }
  return { prevXp, newXp };
}

function resizeToDataUrl(file, size) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const c = document.createElement("canvas");
      c.width = c.height = size;
      const s = Math.min(img.width, img.height);
      c.getContext("2d").drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, size, size);
      URL.revokeObjectURL(url);
      resolve(c.toDataURL("image/jpeg", 0.82));
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("Could not read that image")); };
    img.src = url;
  });
}

async function renderProfile() {
  const root = $("#profileRoot");
  root.innerHTML = '<div class="empty">Loading…</div>';
  const p = await profileLoad();
  const xp = p.totalScore || 0, lv = levelOf(xp);
  const cur = xpForLevel(lv), next = xpForLevel(lv + 1);
  const pct = Math.min(100, Math.round(((xp - cur) / (next - cur)) * 100));
  root.innerHTML = `
    <div class="prof-card">
      ${avatarHtml(p, 96)}
      <div>
        <div class="prof-name">${esc(p.name || "Player")}</div>
        <div class="prof-level px">LV ${lv} · ${esc(levelTitle(lv)).toUpperCase()}</div>
      </div>
    </div>
    <div class="xpbar"><div class="xpfill" style="width:${pct}%"></div></div>
    <div class="xptext">${xp - cur} / ${next - cur} XP to Level ${lv + 1} · Total XP ${xp} · Runs played ${p.runs || 0}</div>
    <div class="prof-actions">
      <label class="pbtn">CHANGE PHOTO<input type="file" id="photoInput" accept="image/*" hidden></label>
      <button type="button" class="pbtn" id="photoReset">USE DEFAULT PHOTO</button>
    </div>
    <p id="photoMsg" class="protonote"></p>`;
  $("#photoInput").addEventListener("change", onPhotoPicked);
  $("#photoReset").addEventListener("click", async () => { await profileSave({ photo: "" }); renderProfile(); });
}

async function onPhotoPicked(e) {
  const file = e.target.files && e.target.files[0];
  const msg = $("#photoMsg");
  if (!file) return;
  if (!file.type.startsWith("image/")) { msg.textContent = "Please choose an image file."; return; }
  try {
    msg.textContent = "Saving…";
    const photo = await resizeToDataUrl(file, 128);
    await profileSave({ photo });
    await renderProfile();
    $("#photoMsg").textContent = "Photo updated — it now shows on the leaderboard too.";
  } catch (err) {
    console.error(err);
    msg.textContent = "Couldn't save that photo. Try a different image.";
  }
}

const isPlaceholder = !firebaseConfig.apiKey || firebaseConfig.apiKey.includes("REPLACE_ME");
if (isPlaceholder) document.getElementById("configWarning").style.display = "block";

let db, auth;
try {
  firebase.initializeApp(firebaseConfig);
  auth = firebase.auth();
  db = firebase.firestore();
} catch (e) { console.error("Firebase init failed:", e); }

const state = { scenario: null, choices: [], stepIndex: 0, combo: 0, runScore: 0, timer: null, timeLeft: STEP_SECONDS, user: null };
const gameRuns = { qp: 0, td: 0, sr: 0, wk: 0, ou: 0 }; // bumped when a game is left or restarted so its old timers stop themselves
const $ = (s) => document.querySelector(s);
const $$ = (s) => document.querySelectorAll(s);
const shuffle = (arr) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

function showView(id) {
  if (id !== "build") gameRuns.qp++;
  if (id !== "towerdefense") gameRuns.td++;
  if (id !== "steprush") gameRuns.sr++;
  if (id !== "whack") gameRuns.wk++;
  if (id !== "orderup") gameRuns.ou++;
  $$(".view").forEach((v) => v.classList.remove("active"));
  $("#" + id).classList.add("active");
  $$("nav button").forEach((b) => b.classList.remove("active"));
  const navId = ["profile", "progress", "leaderboard"].includes(id) ? id : "home";
  $(`nav button[data-view="${navId}"]`)?.classList.add("active");
}

function flash(kind) {
  const el = $("#flashLayer");
  el.className = "flash " + kind;
  requestAnimationFrame(() => setTimeout(() => (el.className = "flash"), 350));
}
function popup(text, kind) {
  const p = document.createElement("div");
  p.className = "popup " + kind;
  p.textContent = text;
  document.body.appendChild(p);
  setTimeout(() => p.remove(), 700);
}
function levelFor(xp) { const l = levelOf(xp); return `Lv ${l} · ${levelTitle(l)}`; }

function renderScenarios() {
  const wrap = $("#scnList");
  wrap.innerHTML = "";
  SCENARIOS.filter((s) => s.title).forEach((s) => {
    const d = document.createElement("div");
    d.className = "scn";
    d.innerHTML = `<span class="tag">${s.tag} · <span class="pill">${s.method}</span></span><h3>${s.title}</h3><p>${s.prompt}</p>`;
    d.addEventListener("click", () => startRun(s));
    wrap.appendChild(d);
  });
}

function startRun(s) {
  gameRuns.qp++;
  state.scenario = s;
  state.choices = s.steps.map((step) => {
    const options = shuffle([step.correct, ...step.distractors]);
    return { label: step.label, options, correctIndex: options.indexOf(step.correct) };
  });
  state.stepIndex = 0;
  state.combo = 0;
  state.runScore = 0;
  showView("build");
  playStep();
}

function playStep() {
  const c = state.choices[state.stepIndex];
  $("#roundNo").textContent = state.stepIndex + 1;
  $("#stepLabel").textContent = c.label.toUpperCase();
  $("#buildPrompt").textContent = `${state.scenario.prompt} (${STEP_HINTS[c.label]})`;
  $("#comboText").textContent = `COMBO x${1 + state.combo}`;

  $("#choices").innerHTML = c.options
    .map((opt, oi) => `<button type="button" class="choice" data-opt="${oi}">${opt}</button>`)
    .join("");
  $("#choices").querySelectorAll(".choice").forEach((btn) => btn.addEventListener("click", () => handlePick(Number(btn.dataset.opt))));

  state.timeLeft = STEP_SECONDS;
  updateTimerBar();
  clearInterval(state.timer);
  const run = gameRuns.qp;
  const timerId = setInterval(() => {
    if (run !== gameRuns.qp) { clearInterval(timerId); return; } // player left this game
    state.timeLeft -= 0.1;
    updateTimerBar();
    if (state.timeLeft <= 0) { clearInterval(timerId); handlePick(-1); }
  }, 100);
  state.timer = timerId;
}

function updateTimerBar() {
  $("#timerFill").style.width = Math.max(0, (state.timeLeft / STEP_SECONDS) * 100) + "%";
}

function handlePick(oi) {
  clearInterval(state.timer);
  const c = state.choices[state.stepIndex];
  const ok = oi === c.correctIndex;
  const btns = $("#choices").querySelectorAll(".choice");
  btns.forEach((b) => (b.disabled = true));
  if (btns[c.correctIndex]) btns[c.correctIndex].classList.add("correct");
  if (!ok && oi >= 0 && btns[oi]) btns[oi].classList.add("wrong");

  if (ok) {
    state.combo += 1;
    const speedBonus = Math.round((state.timeLeft / STEP_SECONDS) * 15);
    const points = 25 * (1 + Math.min(state.combo - 1, 4) * 0.25) + speedBonus;
    state.runScore += Math.round(points);
    popup("+" + Math.round(points), "good");
    sfx("ding");
    flash("good");
    const ct = $("#comboText"); ct.classList.remove("on"); void ct.offsetWidth; ct.classList.add("on");
  } else {
    state.combo = 0;
    popup(oi === -1 ? "TIME UP" : "MISS", "bad");
    sfx("miss");
    flash("bad");
  }

  const run = gameRuns.qp;
  setTimeout(() => {
    if (run !== gameRuns.qp) return; // player left this game
    state.stepIndex += 1;
    if (state.stepIndex < state.choices.length) playStep();
    else endRun();
  }, 750);
}

function endRun() {
  $("#scoreNum").textContent = state.runScore;
  saveRun();
  showView("feedback");
}

function saveRun() {
  if (db && state.user) {
    db.collection("attempts").add({
      uid: state.user.uid, name: state.user.displayName,
      date: new Date().toISOString().slice(0, 10),
      scenario: state.scenario.title, method: state.scenario.method, score: state.runScore,
      createdAt: firebase.firestore.FieldValue.serverTimestamp(),
    }).catch((err) => console.error("Save attempt failed:", err));
  }
  awardXp(state.runScore).then((r) => {
    const el = $("#levelupMsg");
    if (r && levelOf(r.newXp) > levelOf(r.prevXp)) {
      const lv = levelOf(r.newXp);
      el.style.display = "block";
      el.textContent = `LEVEL UP! YOU'RE NOW LEVEL ${lv} — ${levelTitle(lv).toUpperCase()}`;
    } else {
      el.style.display = "none";
    }
  });
}

function renderProgress() {
  const wrap = $("#progTable");
  if (!db || !state.user) { wrap.innerHTML = '<div class="empty">Sign in to see your runs.</div>'; return; }
  wrap.innerHTML = '<div class="empty">Loading…</div>';
  db.collection("attempts").where("uid", "==", state.user.uid).orderBy("createdAt", "asc").get()
    .then((snap) => {
      if (snap.empty) { wrap.innerHTML = '<div class="empty">No runs yet — go play!</div>'; return; }
      const rows = []; snap.forEach((d) => rows.push(d.data()));
      let html = '<table><tr><th>Date</th><th>Level</th><th>Method</th><th>Score</th></tr>';
      rows.slice().reverse().forEach((a) => { html += `<tr><td>${a.date}</td><td>${a.scenario}</td><td>${a.method}</td><td>${a.score}</td></tr>`; });
      html += "</table>";
      if (rows.length >= 2) {
        const first = rows[0].score, last = rows[rows.length - 1].score, diff = last - first;
        html += `<p style="margin-top:16px; font-size:13px; color:var(--dim);">First run: ${first} → latest run: ${last} (${diff >= 0 ? "+" : ""}${diff}).</p>`;
      }
      wrap.innerHTML = html;
    })
    .catch((err) => { console.error(err); wrap.innerHTML = '<div class="empty">Could not load your runs right now.</div>'; });
}

const SAMPLE_PLAYERS = [
  { id: "s1", name: "Mika", totalScore: 940 }, { id: "s2", name: "Jo", totalScore: 620 },
  { id: "s3", name: "Ana", totalScore: 310 }, { id: "s4", name: "Ben", totalScore: 120 },
];

function drawLeaderboard(rows, note) {
  rows = rows.slice().sort((a, b) => (b.totalScore || 0) - (a.totalScore || 0));
  let html = '<table><tr><th>#</th><th>Player</th><th>Level</th><th>XP</th></tr>';
  rows.forEach((r, i) => {
    const isMe = (state.user && r.id === state.user.uid) || r.id === "me";
    const xp = r.totalScore || 0, lv = levelOf(xp);
    html += `<tr class="${isMe ? "me" : ""}"><td class="rank">${String(i + 1).padStart(2, "0")}</td>` +
      `<td><div class="lbplayer">${avatarHtml(r, 32)}<span>${esc(r.name || "Player")}${isMe ? " (you)" : ""}</span></div></td>` +
      `<td>LV ${lv} · ${esc(levelTitle(lv))}</td><td>${xp}</td></tr>`;
  });
  $("#lbTable").innerHTML = html + "</table>" + (note ? `<p class="protonote">${note}</p>` : "");
}

function renderLeaderboard() {
  const wrap = $("#lbTable");
  wrap.innerHTML = '<div class="empty">Loading…</div>';
  if (!db) { // prototype: you + sample players, so you can see how photos and levels look
    profileLoad().then((me) => drawLeaderboard([{ ...me, id: "me" }, ...SAMPLE_PLAYERS],
      "Prototype preview — the other players are samples. On the live site this lists everyone who has signed in."));
    return;
  }
  db.collection("players").orderBy("totalScore", "desc").limit(20).get()
    .then((snap) => {
      if (snap.empty) { wrap.innerHTML = '<div class="empty">No scores yet — be the first!</div>'; return; }
      const rows = [];
      snap.forEach((doc) => rows.push({ id: doc.id, ...doc.data() }));
      drawLeaderboard(rows, "");
    })
    .catch((err) => { console.error(err); wrap.innerHTML = '<div class="empty">Could not load the leaderboard right now.</div>'; });
}

function signIn() {
  if (!auth) { alert("Firebase isn't configured yet — paste your config in the CONFIG section."); return; }
  auth.signInWithPopup(new firebase.auth.GoogleAuthProvider()).catch((err) => { console.error(err); alert("Sign-in failed: " + err.message); });
}
function signOutUser() { auth?.signOut(); }
function onAuthChange(user) {
  state.user = user;
  if (user) {
    $("#loginScreen").style.display = "none";
    $("#app").style.display = "block";
    $("#whoName").textContent = user.displayName || user.email || "Signed in";
    renderScenarios();
    showView("home");
  } else {
    $("#app").style.display = "none";
    $("#loginScreen").style.display = "flex";
  }
}

$("#tryAnother").addEventListener("click", () => showView("pick"));
$("#toLeaderboard").addEventListener("click", () => { renderLeaderboard(); showView("leaderboard"); });
$("#googleBtn").addEventListener("click", signIn);
$("#signOutBtn").addEventListener("click", signOutUser);
$("#homeQuickPlay").addEventListener("click", () => { renderScenarios(); showView("pick"); });
$("#homeTowerDefense").addEventListener("click", () => { tdRenderStart(); showView("towerdefense"); });
$("#homeStepRush").addEventListener("click", () => { srRenderStart(); showView("steprush"); });
$("#homeWhack").addEventListener("click", () => { wkRenderStart(); showView("whack"); });
$("#homeOrderUp").addEventListener("click", () => { ouRenderStart(); showView("orderup"); });
$$(".backhome").forEach((b) => b.addEventListener("click", () => showView("home")));
$$("nav button").forEach((b) => {
  b.addEventListener("click", () => {
    const v = b.dataset.view;
    if (v === "progress") renderProgress();
    if (v === "leaderboard") renderLeaderboard();
    if (v === "profile") renderProfile();
    showView(v);
  });
});

if (auth) auth.onAuthStateChanged(onAuthChange);
else $("#loginScreen").style.display = "flex";

/* ============================================================
   TOWER DEFENSE MODE
   Self-contained — reuses the same SCENARIOS question data,
   but does not touch any Quick Play functions above.
   ============================================================ */
// Delayed callbacks for Tower Defense: skipped if the player has left (or restarted) the game.
const tdLater = (fn, ms) => { const run = gameRuns.td; setTimeout(() => { if (run === gameRuns.td) fn(); }, ms); };
const td = { level: 1, hp: 100, maxHp: 100, enemyHp: 0, enemyMaxHp: 100, enemiesLeft: 0, enemiesTotal: 0, score: 0, qTimer: null, timeLeft: 0, timeLimit: 60, busy: false };
const TD_DMG_BEST = 55;   // damage dealt when you pick the best answer
const TD_DMG_SECOND = 25; // damage dealt when you pick the 2nd-best answer (your request: less damage)

function tdPool() {
  return SCENARIOS.filter((s) => s.title).flatMap((s) =>
    s.steps.map((st, i) => ({
      method: s.method, label: st.label, prompt: s.prompt,
      context: s.steps.slice(0, i).map((p) => ({ label: p.label, text: p.correct })), // story so far
      correct: st.correct, distractors: st.distractors,
    }))
  );
}

function tdRenderStart() {
  $("#tdRoot").innerHTML = `
    <div class="td-start">
      ${iconTile("tower")}<h2>TOWER DEFENSE</h2>
      <p>An enemy spawns and the game freezes. Pick the <b>best</b> sentence for full damage, the <b>2nd-best</b> for a weaker hit, or anything else and it gets a free shot at your tower. Defeat each wave to level up.</p>
      <button class="primary" id="tdStartBtn" style="max-width:280px; margin:0 auto;">START DEFENSE</button>
      <button class="ghost backhome" style="max-width:280px; margin:10px auto 0;">BACK TO MENU</button>
    </div>`;
  $("#tdStartBtn").addEventListener("click", tdStart);
  $$(".backhome").forEach((b) => b.addEventListener("click", () => showView("home")));
}

function tdStart() {
  gameRuns.td++;
  td.level = 1; td.hp = 100; td.maxHp = 100; td.score = 0;
  tdStartLevel();
}

function tdStartLevel() {
  td.enemiesTotal = 2 + td.level;
  td.enemiesLeft = td.enemiesTotal;
  td.timeLimit = Math.max(20, 60 - (td.level - 1) * 5);
  tdRenderGameScreen();
  tdSpawnEnemy();
}

function tdRenderGameScreen() {
  $("#tdRoot").innerHTML = `
    <div class="td-hud">
      <span class="td-level px">LEVEL ${td.level}</span>
      <span>ENEMIES LEFT: <b id="tdEnemiesLeft">${td.enemiesLeft}</b></span>
      <span>SCORE: <b id="tdScore">${td.score}</b></span>
    </div>
    <div class="td-hpbar"><div class="td-hpfill" id="tdHpFill" style="width:${(td.hp / td.maxHp) * 100}%"></div></div>
    <div class="td-lane">
      <div class="td-tower">🏰</div>
      <div class="td-enemy" id="tdEnemy" style="display:none;">
        <div class="td-enemy-hpbar"><div class="td-enemy-hpfill" id="tdEnemyHpFill"></div></div>
        <div class="td-enemy-hptxt" id="tdEnemyHpTxt"></div>
        <div class="td-enemy-sprite" id="tdEnemySprite">👾</div>
      </div>
      <div class="td-soldier" id="tdSoldier">💂</div>
    </div>
    <div id="tdOverlayMount"></div>`;
}

// Spawns a brand-new enemy (full HP) and asks its first question.
function tdSpawnEnemy() {
  td.busy = false;
  td.enemyMaxHp = 100 + (td.level - 1) * 20;
  td.enemyHp = td.enemyMaxHp;
  sfx("spawn");
  const enemyEl = $("#tdEnemy");
  if (enemyEl) { enemyEl.style.transition = "none"; enemyEl.style.left = "8px"; enemyEl.style.display = "block"; enemyEl.classList.remove("dead"); }
  tdUpdateEnemyHpBar();
  tdNextQuestion();
}

// Asks another question for whichever enemy is currently on screen
// (used both for a fresh spawn and for a surviving multi-hit enemy).
function tdNextQuestion() {
  const pool = tdPool();
  const q = pool[Math.floor(Math.random() * pool.length)];
  tdAskQuestion(q);
}

function tdUpdateScore() {
  const el = $("#tdScore");
  if (el) el.textContent = td.score;
}

function tdUpdateEnemyHpBar() {
  const el = $("#tdEnemyHpFill");
  if (el) el.style.width = Math.max(0, (td.enemyHp / td.enemyMaxHp) * 100) + "%";
  const txt = $("#tdEnemyHpTxt");
  if (txt) txt.textContent = `${Math.max(0, td.enemyHp)}/${td.enemyMaxHp}`;
}

function tdAskQuestion(q) {
  const options = shuffle([q.correct, q.distractors[0], q.distractors[1], q.distractors[2]]);
  const bestIndex = options.indexOf(q.correct);
  const secondIndex = options.indexOf(q.distractors[0]);
  td.busy = false; // unlock input for this question
  td.timeLeft = td.timeLimit;

  const mount = $("#tdOverlayMount");
  mount.innerHTML = `
    <div class="td-overlay">
      <div class="td-overlay-inner">
        <div class="stepno px" style="text-align:center; color:var(--magenta); margin-bottom:8px;">${q.method} — ${q.label.toUpperCase()}</div>
        <div class="td-prompt">${q.prompt}</div>
        ${q.context.length ? `<div class="td-context">${q.context.map((c) => `<div><b>${c.label}:</b> ${c.text}</div>`).join("")}</div>` : ""}
        <div class="td-hint">Pick the best sentence for <b>${q.label}</b> — ${STEP_HINTS[q.label]}</div>
        <div class="timerbar"><div class="timerbar-fill" id="tdTimerFill"></div></div>
        <div id="tdChoices"></div>
      </div>
    </div>`;
  $("#tdChoices").innerHTML = options.map((opt, oi) => `<button type="button" class="choice" data-opt="${oi}">${opt}</button>`).join("");
  $("#tdChoices").querySelectorAll(".choice").forEach((btn) => btn.addEventListener("click", () => {
    const oi = Number(btn.dataset.opt);
    const tier = oi === bestIndex ? "best" : oi === secondIndex ? "second" : "wrong";
    tdAnswer(tier);
  }));

  clearInterval(td.qTimer);
  const run = gameRuns.td;
  const timerId = setInterval(() => {
    if (run !== gameRuns.td) { clearInterval(timerId); return; } // player left this game
    td.timeLeft -= 0.1;
    $("#tdTimerFill").style.width = Math.max(0, (td.timeLeft / td.timeLimit) * 100) + "%";
    if (td.timeLeft <= 0) { clearInterval(timerId); tdAnswer("wrong"); }
  }, 100);
  td.qTimer = timerId;
}

function tdMove(el, left, ms) {
  if (!el) return;
  el.style.transition = `left ${ms}ms ease-in-out`;
  void el.offsetWidth;
  el.style.left = left;
}

function tdAnswer(tier) {
  if (td.busy) return;
  td.busy = true;
  clearInterval(td.qTimer);
  $("#tdOverlayMount").innerHTML = "";
  const enemyEl = $("#tdEnemy"), soldierEl = $("#tdSoldier"), towerEl = $(".td-tower");
  const hit = tier === "best" || tier === "second";
  sfx("charge");

  // The monster always charges the tower...
  tdMove(enemyEl, hit ? "calc(48% - 30px)" : "calc(100% - 124px)", 450);
  // ...a good answer sends the soldier out to meet it; a bad one leaves him stunned.
  if (hit) tdMove(soldierEl, "calc(48% + 6px)", 450);
  else if (soldierEl) soldierEl.classList.add("stun");

  tdLater(() => {
    if (hit) {
      const dmg = tier === "best" ? TD_DMG_BEST : TD_DMG_SECOND;
      td.enemyHp = Math.max(0, td.enemyHp - dmg);
      td.score += dmg;
      tdUpdateEnemyHpBar();
      const sp = $("#tdEnemySprite"); if (sp) { sp.classList.remove("hurt"); void sp.offsetWidth; sp.classList.add("hurt"); }
      tdUpdateScore();
      popup("+" + dmg, tier === "best" ? "good" : "ok");
      flash(tier === "best" ? "good" : "ok");
      sfx(tier === "best" ? "defend" : "defendWeak");
      tdMove(soldierEl, "calc(100% - 96px)", 400); // soldier walks back to the tower

      if (td.enemyHp <= 0) {
        td.score += 50; // kill bonus
        tdLater(() => sfx("kill"), 250);
        tdLater(tdUpdateScore, 300);
        if (enemyEl) enemyEl.classList.add("dead");
        tdLater(tdEnemyCleared, 400);
      } else {
        tdMove(enemyEl, "8px", 350); // knocked back, still alive
        tdLater(tdNextQuestion, 700);
      }
    } else {
      popup("MISS", "bad");
      flash("bad");
      sfx("tower");
      if (towerEl) { towerEl.classList.add("hit"); tdLater(() => towerEl.classList.remove("hit"), 350); }
      tdMove(enemyEl, "8px", 400);
      tdLater(() => { if (soldierEl) soldierEl.classList.remove("stun"); tdEnemyHitTower(); }, 450);
    }
  }, 470);
}

// Called when a miss lets the current (still-alive) enemy strike the tower.
function tdEnemyHitTower() {
  const dmg = 15 + td.level * 2;
  td.hp = Math.max(0, td.hp - dmg);
  const fill = $("#tdHpFill");
  if (fill) fill.style.width = (td.hp / td.maxHp) * 100 + "%";
  if (td.hp <= 0) { tdGameOver(); return; }
  tdLater(tdNextQuestion, 400); // same enemy keeps fighting
}

// Called only when an enemy's HP actually reaches 0.
function tdEnemyCleared() {
  td.enemiesLeft -= 1;
  const left = $("#tdEnemiesLeft"); if (left) left.textContent = td.enemiesLeft;
  const sc = $("#tdScore"); if (sc) sc.textContent = td.score;
  const enemyEl = $("#tdEnemy"); if (enemyEl) enemyEl.style.display = "none";

  if (td.enemiesLeft <= 0) { tdLevelComplete(); return; }
  tdLater(tdSpawnEnemy, 500);
}

function tdLevelComplete() {
  sfx("levelup");
  $("#tdRoot").innerHTML = `
    <div class="td-start">
      <h2>LEVEL ${td.level} CLEARED</h2>
      <p>Tower HP: ${td.hp}/${td.maxHp} · Score so far: ${td.score}</p>
      <button class="primary" id="tdNextBtn" style="max-width:280px; margin:0 auto;">NEXT LEVEL</button>
      <button class="ghost backhome" style="max-width:280px; margin:10px auto 0;">BACK TO MENU</button>
    </div>`;
  $("#tdNextBtn").addEventListener("click", () => { td.level += 1; tdStartLevel(); });
  $$(".backhome").forEach((b) => b.addEventListener("click", () => showView("home")));
}

function tdGameOver() {
  clearInterval(td.qTimer);
  sfx("gameover");
  tdSaveRun();
  $("#tdRoot").innerHTML = `
    <div class="td-over">
      <h2 style="color:var(--coral, var(--magenta));">TOWER DOWN</h2>
      <p>You reached Level ${td.level} with a score of ${td.score}.</p>
      <button class="primary" id="tdRetryBtn" style="max-width:280px; margin:0 auto;">TRY AGAIN</button>
      <button class="ghost backhome" style="max-width:280px; margin:10px auto 0;">BACK TO MENU</button>
    </div>`;
  $("#tdRetryBtn").addEventListener("click", tdRenderStart);
  $$(".backhome").forEach((b) => b.addEventListener("click", () => showView("home")));
}

function tdSaveRun() {
  if (db && state.user) {
    db.collection("attempts").add({
      uid: state.user.uid, name: state.user.displayName,
      date: new Date().toISOString().slice(0, 10),
      scenario: `Tower Defense — reached Level ${td.level}`, method: "TOWER DEFENSE", score: td.score,
      createdAt: firebase.firestore.FieldValue.serverTimestamp(),
    }).catch((err) => console.error("TD save attempt failed:", err));
  }
  awardXp(td.score);
}
/* ============================================================
   STEP RUSH — sentences fall; tap the step each one belongs to.
   Uses the same SCENARIOS data (every "correct" sentence belongs to exactly one step).
   ============================================================ */
const sr = { method: "STAR", lives: 3, score: 0, correct: 0, combo: 0, level: 1, fallMs: 9000, left: 0, card: null, last: "", timer: null, busy: false };
const srLater = (fn, ms) => { const run = gameRuns.sr; setTimeout(() => { if (run === gameRuns.sr) fn(); }, ms); };

function srPool(method) {
  return SCENARIOS.filter((s) => s.title && s.method === method)
    .flatMap((s) => s.steps.map((st) => ({ text: st.correct, label: st.label })));
}
const srLabels = (method) => (method === "STAR" ? ["Situation", "Task", "Action", "Result"] : ["Point", "Reason", "Example", "Point (restated)"]);

function srRenderStart() {
  $("#srRoot").innerHTML = `
    <div class="td-start">
      ${iconTile("steprush")}<h2>STEP RUSH</h2>
      <p>Sentences fall from the top. Tap the step each one belongs to before it hits the floor. You have 3 lives, and it gets faster every 5 you sort.</p>
      <button class="primary" id="srStar" style="max-width:280px; margin:0 auto;">PLAY STAR</button>
      <button class="primary" id="srPrep" style="max-width:280px; margin:10px auto 0;">PLAY PREP</button>
      <button class="ghost" id="srBack" style="max-width:280px; margin:10px auto 0;">BACK TO MENU</button>
    </div>`;
  $("#srStar").addEventListener("click", () => srStart("STAR"));
  $("#srPrep").addEventListener("click", () => srStart("PREP"));
  $("#srBack").addEventListener("click", () => showView("home"));
}

function srStart(method) {
  gameRuns.sr++;
  Object.assign(sr, { method, lives: 3, score: 0, correct: 0, combo: 0, level: 1, fallMs: 9000, card: null, last: "", busy: false });
  $("#srRoot").innerHTML = `
    <div class="td-hud">
      <span class="td-level px">LEVEL <b id="srLevel">1</b></span>
      <span id="srLives"></span>
      <span>SCORE: <b id="srScore">0</b></span>
    </div>
    <div class="sr-field" id="srField"></div>
    <div class="sr-combo" id="srCombo"></div>
    <div class="sr-bins">
      ${srLabels(method).map((l) => `<button type="button" class="sr-bin" data-label="${esc(l)}"><b>${esc(l)}</b><small>${esc(STEP_HINTS[l])}</small></button>`).join("")}
    </div>`;
  $$(".sr-bin").forEach((b) => b.addEventListener("click", () => srAnswer(b.dataset.label)));
  srUpdateHud();
  srSpawn();
}

function srUpdateHud() {
  $("#srLevel").textContent = sr.level;
  $("#srScore").textContent = sr.score;
  $("#srLives").textContent = "❤️".repeat(sr.lives) + "🖤".repeat(3 - sr.lives);
  $("#srCombo").textContent = sr.combo > 1 ? `COMBO x${sr.combo}` : "";
}

function srSpawn() {
  if (sr.lives <= 0) return;
  const pool = srPool(sr.method);
  let pick = pool[Math.floor(Math.random() * pool.length)];
  for (let i = 0; i < 6 && pool.length > 1 && pick.text === sr.last; i++) pick = pool[Math.floor(Math.random() * pool.length)];
  sr.card = pick; sr.last = pick.text; sr.busy = false; sr.left = sr.fallMs;

  const field = $("#srField");
  field.innerHTML = `<div class="sr-card" id="srCard">${esc(pick.text)}</div>`;
  const el = $("#srCard");
  void el.offsetWidth;
  el.style.transition = `transform ${sr.fallMs}ms linear`;
  el.style.transform = `translateY(${Math.max(0, field.clientHeight - el.offsetHeight - 8)}px)`;

  clearInterval(sr.timer);
  const run = gameRuns.sr;
  const id = setInterval(() => {
    if (run !== gameRuns.sr) { clearInterval(id); return; } // player left this game
    sr.left -= 100;
    if (sr.left <= 0) { clearInterval(id); srMiss(); }
  }, 100);
  sr.timer = id;
}

function srReveal() {
  const b = [...$$(".sr-bin")].find((x) => x.dataset.label === sr.card.label);
  if (b) { b.classList.add("right"); setTimeout(() => b.classList.remove("right"), 800); }
}

function srAnswer(label) {
  if (sr.busy || !sr.card) return;
  sr.busy = true;
  clearInterval(sr.timer);
  const el = $("#srCard");
  if (label === sr.card.label) {
    sr.correct += 1; sr.combo += 1;
    const bonus = Math.round((sr.left / sr.fallMs) * 15);
    const pts = Math.round((20 + bonus) * (1 + Math.min(sr.combo - 1, 4) * 0.25));
    sr.score += pts;
    popup("+" + pts, "good"); flash("good"); sfx("ding");
    if (el) el.classList.add("sr-ok");
    if (sr.correct % 5 === 0) {
      sr.level += 1; sr.fallMs = Math.max(3500, sr.fallMs - 700);
      sfx("levelup"); srLater(() => popup("SPEED UP!", "ok"), 350);
    }
    srUpdateHud();
    srLater(srSpawn, 500);
  } else {
    popup("WRONG STEP", "bad"); flash("bad"); sfx("miss");
    if (el) el.classList.add("sr-bad");
    srReveal();
    srLoseLife();
  }
}

function srMiss() {
  if (sr.busy) return;
  sr.busy = true;
  popup("TOO SLOW", "bad"); flash("bad"); sfx("miss");
  const el = $("#srCard"); if (el) el.classList.add("sr-bad");
  srReveal();
  srLoseLife();
}

function srLoseLife() {
  sr.combo = 0; sr.lives -= 1;
  srUpdateHud();
  if (sr.lives <= 0) srLater(srGameOver, 900);
  else srLater(srSpawn, 900);
}

function srGameOver() {
  clearInterval(sr.timer);
  sfx("gameover");
  srSave();
  $("#srRoot").innerHTML = `
    <div class="td-over">
      <h2>GAME OVER</h2>
      <p>${esc(sr.method)} · Level ${sr.level} · ${sr.correct} sorted · Score ${sr.score}</p>
      <button class="primary" id="srRetry" style="max-width:280px; margin:0 auto;">PLAY AGAIN</button>
      <button class="ghost" id="srBack2" style="max-width:280px; margin:10px auto 0;">BACK TO MENU</button>
    </div>`;
  $("#srRetry").addEventListener("click", srRenderStart);
  $("#srBack2").addEventListener("click", () => showView("home"));
}

function srSave() {
  if (db && state.user) {
    db.collection("attempts").add({
      uid: state.user.uid, name: state.user.displayName,
      date: new Date().toISOString().slice(0, 10),
      scenario: `Step Rush (${sr.method}) — reached Level ${sr.level}`, method: "STEP RUSH", score: sr.score,
      createdAt: firebase.firestore.FieldValue.serverTimestamp(),
    }).catch((err) => console.error("SR save attempt failed:", err));
  }
  awardXp(sr.score);
}

/* ============================================================
   WHACK-A-STEP — sentences pop up like moles; tap only the ones that belong to the target step.
   Reuses srPool / srLabels (every "correct" sentence belongs to exactly one step).
   ============================================================ */
const WK_HOLES = 6;
const wk = { method: "STAR", total: 45, time: 45, score: 0, hits: 0, taps: 0, combo: 0, bestCombo: 0, streak: 0,
             target: "", holes: [], nextIn: 0, spawnMs: 1100, stayMs: 3200, pool: [], timer: null };
const wkLater = (fn, ms) => { const run = gameRuns.wk; setTimeout(() => { if (run === gameRuns.wk) fn(); }, ms); };

function wkRenderStart() {
  $("#wkRoot").innerHTML = `
    <div class="td-start">
      ${iconTile("whack")}<h2>WHACK-A-STEP</h2>
      <p>A target step is shown at the top. Sentences pop up — tap only the ones that belong to that step. Wrong taps cost points, and the target changes every 3 hits. You have 45 seconds.</p>
      <button class="primary" id="wkStar" style="max-width:280px; margin:0 auto;">PLAY STAR</button>
      <button class="primary" id="wkPrep" style="max-width:280px; margin:10px auto 0;">PLAY PREP</button>
      <button class="ghost" id="wkBack" style="max-width:280px; margin:10px auto 0;">BACK TO MENU</button>
    </div>`;
  $("#wkStar").addEventListener("click", () => wkStart("STAR"));
  $("#wkPrep").addEventListener("click", () => wkStart("PREP"));
  $("#wkBack").addEventListener("click", () => showView("home"));
}

function wkStart(method) {
  gameRuns.wk++;
  Object.assign(wk, { method, time: wk.total, score: 0, hits: 0, taps: 0, combo: 0, bestCombo: 0, streak: 0, target: "",
    holes: new Array(WK_HOLES).fill(null), nextIn: 300, spawnMs: 1100, stayMs: 3200, pool: srPool(method) });
  $("#wkRoot").innerHTML = `
    <div class="td-hud">
      <span class="td-level px">WHACK</span>
      <span id="wkCombo"></span>
      <span>SCORE: <b id="wkScore">0</b></span>
    </div>
    <div class="timerbar"><div class="timerbar-fill" id="wkTimerFill"></div></div>
    <div class="wk-target"><span class="px" style="font-size:9px; color:var(--magenta);">TAP SENTENCES THAT ARE THE</span><b id="wkTarget"></b><small id="wkHint"></small></div>
    <div class="wk-grid">
      ${Array.from({ length: WK_HOLES }, (_, i) => `<button type="button" class="wk-hole" data-i="${i}"><div class="wk-mole" id="wkMole${i}"></div></button>`).join("")}
    </div>`;
  $$(".wk-hole").forEach((b) => b.addEventListener("click", () => wkHit(Number(b.dataset.i))));
  wkNewTarget();
  wkUpdateHud();
  clearInterval(wk.timer);
  const run = gameRuns.wk;
  const id = setInterval(() => { if (run !== gameRuns.wk) { clearInterval(id); return; } wkTick(); }, 100);
  wk.timer = id;
}

function wkNewTarget() {
  const labels = srLabels(wk.method).filter((l) => l !== wk.target);
  wk.target = labels[Math.floor(Math.random() * labels.length)];
  wk.holes.forEach((m, i) => wkRetract(i, false)); // clear the board so old targets don't become traps
  const t = $("#wkTarget"); if (t) t.textContent = wk.target.toUpperCase();
  const h = $("#wkHint"); if (h) h.textContent = STEP_HINTS[wk.target];
}

function wkUpdateHud() {
  const s = $("#wkScore"); if (s) s.textContent = wk.score;
  const c = $("#wkCombo"); if (c) c.textContent = wk.combo > 1 ? `COMBO x${wk.combo}` : "";
}

function wkTick() {
  wk.time -= 0.1;
  const f = $("#wkTimerFill"); if (f) f.style.width = Math.max(0, (wk.time / wk.total) * 100) + "%";
  wk.nextIn -= 100;
  if (wk.nextIn <= 0) { wkSpawn(); wk.nextIn = wk.spawnMs; }
  wk.holes.forEach((m, i) => { if (m) { m.left -= 100; if (m.left <= 0) wkRetract(i, true); } });
  if (wk.time <= 0) wkEnd();
}

function wkSpawn() {
  const free = wk.holes.map((m, i) => (m ? -1 : i)).filter((i) => i >= 0);
  if (!free.length) return;
  const i = free[Math.floor(Math.random() * free.length)];
  const hasTarget = wk.holes.some((m) => m && m.label === wk.target);
  const wantTarget = !hasTarget || Math.random() < 0.45;
  const src = wk.pool.filter((p) => (p.label === wk.target) === wantTarget && !wk.holes.some((m) => m && m.text === p.text));
  if (!src.length) return;
  const p = src[Math.floor(Math.random() * src.length)];
  wk.holes[i] = { text: p.text, label: p.label, left: wk.stayMs, max: wk.stayMs };
  const el = $(`#wkMole${i}`);
  if (el) { el.textContent = p.text; el.className = "wk-mole up"; }
}

function wkRetract(i, escaped) {
  const m = wk.holes[i];
  if (!m) return;
  wk.holes[i] = null;
  const el = $(`#wkMole${i}`); if (el) el.className = "wk-mole";
  if (escaped && m.label === wk.target) { wk.combo = 0; wkUpdateHud(); } // let a target get away → combo breaks
}

function wkHit(i) {
  const m = wk.holes[i];
  if (!m) return;
  wk.taps += 1;
  const el = $(`#wkMole${i}`);
  wk.holes[i] = null;
  if (m.label === wk.target) {
    wk.hits += 1; wk.combo += 1; wk.streak += 1;
    wk.bestCombo = Math.max(wk.bestCombo, wk.combo);
    const bonus = Math.round((m.left / m.max) * 10);
    const pts = Math.round((20 + bonus) * (1 + Math.min(wk.combo - 1, 4) * 0.25));
    wk.score += pts;
    popup("+" + pts, "good"); flash("good"); sfx("ding");
    if (el) el.className = "wk-mole up hit";
    wk.spawnMs = Math.max(550, wk.spawnMs - 40);
    wk.stayMs = Math.max(1800, wk.stayMs - 60);
    if (wk.streak % 3 === 0) { wkLater(() => { wkNewTarget(); popup("NEW TARGET", "ok"); sfx("levelup"); }, 260); }
  } else {
    wk.combo = 0; wk.score = Math.max(0, wk.score - 10);
    popup("-10", "bad"); flash("bad"); sfx("miss");
    if (el) el.className = "wk-mole up bad";
  }
  wkLater(() => { const e = $(`#wkMole${i}`); if (e && !wk.holes[i]) e.className = "wk-mole"; }, 220);
  wkUpdateHud();
}

function wkEnd() {
  clearInterval(wk.timer);
  sfx("gameover");
  const acc = wk.taps ? Math.round((wk.hits / wk.taps) * 100) : 0;
  wkSave(acc);
  $("#wkRoot").innerHTML = `
    <div class="td-over">
      <h2>TIME'S UP</h2>
      <p>${esc(wk.method)} · Score ${wk.score} · Accuracy ${acc}% (${wk.hits}/${wk.taps}) · Best combo ${wk.bestCombo}</p>
      <button class="primary" id="wkRetry" style="max-width:280px; margin:0 auto;">PLAY AGAIN</button>
      <button class="ghost" id="wkBack2" style="max-width:280px; margin:10px auto 0;">BACK TO MENU</button>
    </div>`;
  $("#wkRetry").addEventListener("click", wkRenderStart);
  $("#wkBack2").addEventListener("click", () => showView("home"));
}

function wkSave(acc) {
  if (db && state.user) {
    db.collection("attempts").add({
      uid: state.user.uid, name: state.user.displayName,
      date: new Date().toISOString().slice(0, 10),
      scenario: `Whack-a-Step (${wk.method}) — ${acc}% accuracy`, method: "WHACK-A-STEP", score: wk.score,
      createdAt: firebase.firestore.FieldValue.serverTimestamp(),
    }).catch((err) => console.error("WK save attempt failed:", err));
  }
  awardXp(wk.score);
}

/* ============================================================
   ORDER UP — a scrambled answer: tap the sentences in the right order against the clock.
   Different skill from the other games (sequencing a whole answer, not classifying one sentence).
   From the 3rd answer on, a decoy sentence (a vague/off-topic distractor) is mixed in.
   ============================================================ */
const ou = { total: 60, time: 60, score: 0, done: 0, taps: 0, good: 0, combo: 0, bestCombo: 0, scn: null, next: 0, cards: [], last: -1, busy: false, timer: null };
const ouLater = (fn, ms) => { const run = gameRuns.ou; setTimeout(() => { if (run === gameRuns.ou) fn(); }, ms); };

function ouRenderStart() {
  $("#ouRoot").innerHTML = `
    <div class="td-start">
      ${iconTile("order")}<h2>ORDER UP</h2>
      <p>A full answer arrives scrambled. Tap the sentences in the right order to build it — each slot tells you which step comes next. Wrong taps cost 3 seconds, every finished answer adds 6, and decoy sentences sneak in later. You start with 60 seconds.</p>
      <button class="primary" id="ouPlay" style="max-width:280px; margin:0 auto;">PLAY</button>
      <button class="ghost" id="ouBack" style="max-width:280px; margin:10px auto 0;">BACK TO MENU</button>
    </div>`;
  $("#ouPlay").addEventListener("click", ouStart);
  $("#ouBack").addEventListener("click", () => showView("home"));
}

function ouStart() {
  gameRuns.ou++;
  Object.assign(ou, { time: ou.total, score: 0, done: 0, taps: 0, good: 0, combo: 0, bestCombo: 0, last: -1, busy: false });
  $("#ouRoot").innerHTML = `
    <div class="td-hud">
      <span class="td-level px">ORDER UP</span>
      <span id="ouTime"></span>
      <span>SCORE: <b id="ouScore">0</b></span>
    </div>
    <div class="timerbar"><div class="timerbar-fill" id="ouTimerFill"></div></div>
    <div class="sr-combo" id="ouCombo"></div>
    <div class="ou-prompt" id="ouPrompt"></div>
    <div class="ou-slots" id="ouSlots"></div>
    <div class="ou-cards" id="ouCards"></div>`;
  ouNewAnswer();
  ouUpdateHud();
  clearInterval(ou.timer);
  const run = gameRuns.ou;
  const id = setInterval(() => { if (run !== gameRuns.ou) { clearInterval(id); return; } ou.time -= 0.1; ouUpdateHud(); if (ou.time <= 0) ouEnd(); }, 100);
  ou.timer = id;
}

function ouUpdateHud() {
  const t = $("#ouTime"); if (t) t.textContent = Math.max(0, Math.ceil(ou.time)) + "s";
  const f = $("#ouTimerFill"); if (f) f.style.width = Math.max(0, Math.min(100, (ou.time / ou.total) * 100)) + "%";
  const s = $("#ouScore"); if (s) s.textContent = ou.score;
  const c = $("#ouCombo"); if (c) c.textContent = ou.combo > 1 ? `COMBO x${ou.combo}` : "";
}

function ouNewAnswer() {
  const pool = SCENARIOS.filter((s) => s.title);
  let i = Math.floor(Math.random() * pool.length);
  if (pool.length > 1 && i === ou.last) i = (i + 1) % pool.length;
  ou.last = i; ou.scn = pool[i]; ou.next = 0; ou.busy = false;

  const cards = ou.scn.steps.map((st, idx) => ({ text: st.correct, order: idx, used: false }));
  if (ou.done >= 2) { // decoy: a vague or off-topic sentence that belongs nowhere
    const st = ou.scn.steps[Math.floor(Math.random() * ou.scn.steps.length)];
    const text = st.distractors[1 + Math.floor(Math.random() * 2)];
    if (text) cards.push({ text, order: -1, used: false });
  }
  let sh = shuffle(cards);
  for (let t = 0; t < 6 && sh.filter((c) => c.order >= 0).every((c, k) => c.order === k); t++) sh = shuffle(cards); // never hand over a solved answer
  ou.cards = sh;

  $("#ouPrompt").innerHTML = `<span class="pill">${esc(ou.scn.method)}</span>${esc(ou.scn.prompt)}`;
  $("#ouCards").innerHTML = ou.cards.map((c, k) => `<button type="button" class="ou-card" data-k="${k}">${esc(c.text)}</button>`).join("");
  $$(".ou-card").forEach((b) => b.addEventListener("click", () => ouTap(Number(b.dataset.k))));
  ouRenderSlots();
}

function ouRenderSlots() {
  $("#ouSlots").innerHTML = ou.scn.steps.map((st, idx) => {
    if (idx < ou.next) return `<div class="ou-slot done"><b>${idx + 1} · ${esc(st.label).toUpperCase()}</b>${esc(st.correct)}</div>`;
    return `<div class="ou-slot${idx === ou.next ? " cur" : ""}"><b>${idx + 1} · ${esc(st.label).toUpperCase()}</b><small>${esc(STEP_HINTS[st.label] || "")}</small></div>`;
  }).join("");
}

function ouTap(k) {
  const c = ou.cards[k];
  if (ou.busy || !c || c.used) return;
  const el = document.querySelector(`.ou-card[data-k="${k}"]`);
  ou.taps += 1;
  if (c.order === ou.next) {
    c.used = true; ou.good += 1; ou.combo += 1; ou.bestCombo = Math.max(ou.bestCombo, ou.combo);
    const pts = Math.round(15 * (1 + Math.min(ou.combo - 1, 4) * 0.25));
    ou.score += pts;
    popup("+" + pts, "good"); sfx("ding");
    if (el) el.classList.add("used");
    ou.next += 1;
    ouRenderSlots();
    if (ou.next >= ou.scn.steps.length) { // answer complete
      ou.busy = true; ou.done += 1; ou.score += 40; ou.time = Math.min(90, ou.time + 6);
      ouLater(() => { popup("COMPLETE! +40 +6s", "ok"); sfx("levelup"); }, 250);
      ouLater(ouNewAnswer, 900);
    }
  } else {
    ou.combo = 0; ou.time = Math.max(0, ou.time - 3);
    popup("-3s", "bad"); flash("bad"); sfx("miss");
    if (el) { el.classList.add("bad"); ouLater(() => el.classList.remove("bad"), 400); }
  }
  ouUpdateHud();
  if (ou.time <= 0) ouEnd();
}

function ouEnd() {
  clearInterval(ou.timer);
  sfx("gameover");
  const acc = ou.taps ? Math.round((ou.good / ou.taps) * 100) : 0;
  ouSave(acc);
  $("#ouRoot").innerHTML = `
    <div class="td-over">
      <h2>TIME'S UP</h2>
      <p>Score ${ou.score} · Answers completed ${ou.done} · Accuracy ${acc}% (${ou.good}/${ou.taps}) · Best combo ${ou.bestCombo}</p>
      <button class="primary" id="ouRetry" style="max-width:280px; margin:0 auto;">PLAY AGAIN</button>
      <button class="ghost" id="ouBack2" style="max-width:280px; margin:10px auto 0;">BACK TO MENU</button>
    </div>`;
  $("#ouRetry").addEventListener("click", ouRenderStart);
  $("#ouBack2").addEventListener("click", () => showView("home"));
}

function ouSave(acc) {
  if (db && state.user) {
    db.collection("attempts").add({
      uid: state.user.uid, name: state.user.displayName,
      date: new Date().toISOString().slice(0, 10),
      scenario: `Order Up — ${ou.done} answers, ${acc}% accuracy`, method: "ORDER UP", score: ou.score,
      createdAt: firebase.firestore.FieldValue.serverTimestamp(),
    }).catch((err) => console.error("OU save attempt failed:", err));
  }
  awardXp(ou.score);
}

/* ============================================================
   ICONS — inline SVG so they look identical on every device.
   Home cards use <div class="gicon" data-icon="key">; start screens call iconTile("key").
   ============================================================ */
const svgIcon = (inner) => `<svg viewBox="0 0 24 24" aria-hidden="true">${inner}</svg>`;
const GAME_ICONS = {
  quick:    { c: "--cyan",    svg: svgIcon('<path d="M13 2 4.5 13.5H11L10 22l8.5-11.5H12.5z"/>') },
  steprush: { c: "--magenta", svg: svgIcon('<rect x="5" y="2.5" width="14" height="8" rx="2"/><path d="M12 14v7M8.5 17.5 12 21l3.5-3.5"/>') },
  whack:    { c: "--yellow",  svg: svgIcon('<circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="2.5"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>') },
  order:    { c: "--green",   svg: svgIcon('<path d="M3 21h6v-6h6V9h6V3"/>') },
  tower:    { c: "--red",     svg: svgIcon('<path d="M3 21V8h3v3h3V8h6v3h3V8h3v13z"/><path d="M10 21v-4.5a2 2 0 0 1 4 0V21"/>') },
  star:     { c: "--yellow",  svg: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4 6.1 20.5l1.2-6.5L2.5 9.4l6.6-.9z"/></svg>' },
};
function iconTile(key) {
  const g = GAME_ICONS[key];
  return `<div class="gicon big" style="--c:var(${g.c})">${g.svg}</div>`;
}
$$("[data-icon]").forEach((el) => {
  const g = GAME_ICONS[el.dataset.icon];
  if (g) { el.style.setProperty("--c", `var(${g.c})`); el.innerHTML = g.svg; }
});


/* ============================================================
   AUDIO — synthesized with the Web Audio API (no sound files).
   Music and SFX can be switched off separately; the choice is remembered.
   ============================================================ */
const audio = { ctx: null, sfxOn: true, musicOn: true, musicTimer: null, step: 0 };
try {
  const saved = JSON.parse(localStorage.getItem("starprep_audio") || "{}");
  if (typeof saved.sfxOn === "boolean") audio.sfxOn = saved.sfxOn;
  if (typeof saved.musicOn === "boolean") audio.musicOn = saved.musicOn;
} catch (e) { /* storage unavailable — keep defaults */ }

function audioSave() {
  try { localStorage.setItem("starprep_audio", JSON.stringify({ sfxOn: audio.sfxOn, musicOn: audio.musicOn })); } catch (e) {}
}

function audioInit() {
  if (!audio.ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    audio.ctx = new AC();
  }
  if (audio.ctx.state === "suspended") audio.ctx.resume();
  return true;
}

function tone(freq, dur, type = "square", vol = 0.06, when = 0, slideTo = null) {
  if (!audio.ctx) return;
  const c = audio.ctx, t = c.currentTime + when;
  const o = c.createOscillator(), g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(c.destination);
  o.start(t); o.stop(t + dur + 0.02);
}

function noiseBurst(dur, vol, when, cutoff) {
  if (!audio.ctx) return;
  const c = audio.ctx, t = c.currentTime + when;
  const buf = c.createBuffer(1, Math.floor(c.sampleRate * dur), c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  const src = c.createBufferSource(); src.buffer = buf;
  const f = c.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = cutoff;
  const g = c.createGain(); g.gain.value = vol;
  src.connect(f); f.connect(g); g.connect(c.destination);
  src.start(t);
}

const SFX = {
  spawn: () => tone(90, 0.3, "sawtooth", 0.06, 0, 170),
  charge: () => { tone(150, 0.4, "sawtooth", 0.06, 0, 380); noiseBurst(0.35, 0.04, 0, 900); },
  defend: () => { noiseBurst(0.14, 0.12, 0, 4000); tone(880, 0.1, "square", 0.06, 0, 440); tone(1320, 0.18, "square", 0.05, 0.06); tone(1760, 0.2, "triangle", 0.05, 0.12); },
  defendWeak: () => { noiseBurst(0.12, 0.09, 0, 3000); tone(700, 0.12, "square", 0.05, 0, 420); },
  tower: () => { noiseBurst(0.3, 0.16, 0, 500); tone(110, 0.35, "sawtooth", 0.09, 0, 45); },
  kill: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.12, "square", 0.06, i * 0.07)),
  ding: () => { tone(988, 0.08, "square", 0.06); tone(1319, 0.14, "square", 0.06, 0.07); },
  miss: () => tone(220, 0.25, "sawtooth", 0.06, 0, 110),
  levelup: () => [523, 659, 784, 659, 784, 1047].forEach((f, i) => tone(f, 0.16, "square", 0.06, i * 0.1)),
  gameover: () => [392, 330, 262, 196].forEach((f, i) => tone(f, 0.3, "triangle", 0.09, i * 0.22)),
};

function sfx(name) {
  if (!audio.sfxOn || !audioInit()) return;
  if (SFX[name]) SFX[name]();
}

const BGM_LEAD = [440,0,523,0,659,523,0,440, 392,0,494,0,587,494,0,392, 349,0,440,0,523,440,0,349, 330,0,392,0,494,392,330,0];
const BGM_BASS = [110,0,110,0,110,0,110,0, 98,0,98,0,98,0,98,0, 87,0,87,0,87,0,87,0, 82,0,82,0,98,0,82,0];
const BGM_STEP = 0.26; // seconds per note
let bgmNext = 0;       // audio-clock time of the next note to schedule

// Music has its own volume bus (soft low-pass) so it can fade in/out and sits under the sound effects.
function musicBus() {
  if (!audio.bus) {
    const c = audio.ctx;
    audio.bus = c.createGain();
    audio.bus.gain.value = 0.0001;
    const lp = c.createBiquadFilter();
    lp.type = "lowpass"; lp.frequency.value = 1800;
    audio.bus.connect(lp); lp.connect(c.destination);
  }
  return audio.bus;
}

function bgmNote(freq, dur, type, vol, at) {
  const c = audio.ctx, o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, at);
  g.gain.linearRampToValueAtTime(vol, at + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  o.connect(g); g.connect(musicBus());
  o.start(at); o.stop(at + dur + 0.02);
}

// Look-ahead scheduler: notes are placed on the audio clock a fraction of a second early,
// so timing stays tight even if the page's timers wobble.
function bgmSchedule() {
  const c = audio.ctx;
  if (!c || c.state !== "running") return;                     // wait until the browser has really unlocked audio
  if (bgmNext < c.currentTime) bgmNext = c.currentTime + 0.05; // fell behind (tab slept): re-sync instead of bursting
  while (bgmNext < c.currentTime + 0.35) {
    const i = audio.step++ % BGM_LEAD.length;
    if (BGM_LEAD[i]) bgmNote(BGM_LEAD[i], 0.22, "square", 0.03, bgmNext);
    if (BGM_BASS[i]) bgmNote(BGM_BASS[i], 0.26, "triangle", 0.055, bgmNext);
    bgmNext += BGM_STEP;
  }
}

function musicStart() {
  if (!audio.musicOn || audio.musicTimer || !audioInit()) return;
  const bus = musicBus();
  bus.gain.cancelScheduledValues(audio.ctx.currentTime);
  bus.gain.setTargetAtTime(1, audio.ctx.currentTime, 0.3); // fade in
  bgmNext = audio.ctx.currentTime + 0.1;
  audio.musicTimer = setInterval(bgmSchedule, 80);
}

function musicStop() {
  clearInterval(audio.musicTimer);
  audio.musicTimer = null;
  if (audio.ctx && audio.bus) audio.bus.gain.setTargetAtTime(0.0001, audio.ctx.currentTime, 0.1); // fade out
}

// Don't keep playing while the tab is hidden.
document.addEventListener("visibilitychange", () => {
  if (document.hidden) musicStop();
  else if (audio.ctx && audio.musicOn) musicStart();
});

function audioRefreshLabels() {
  const m = $("#musicBtn"), s = $("#sfxBtn");
  m.textContent = "♪ MUSIC " + (audio.musicOn ? "ON" : "OFF");
  s.textContent = "SFX " + (audio.sfxOn ? "ON" : "OFF");
  m.classList.toggle("off", !audio.musicOn);
  s.classList.toggle("off", !audio.sfxOn);
}

function audioSetup() {
  const wrap = document.createElement("div");
  wrap.className = "audio-ctl";
  wrap.innerHTML = '<button type="button" class="audbtn" id="musicBtn"></button><button type="button" class="audbtn" id="sfxBtn"></button>';
  const header = document.querySelector("#app header");
  header.insertBefore(wrap, header.querySelector(".who"));
  audioRefreshLabels();
  $("#musicBtn").addEventListener("click", () => {
    audio.musicOn = !audio.musicOn; audioSave(); audioRefreshLabels();
    if (audio.musicOn) musicStart(); else musicStop();
  });
  $("#sfxBtn").addEventListener("click", () => {
    audio.sfxOn = !audio.sfxOn; audioSave(); audioRefreshLabels();
    if (audio.sfxOn) sfx("ding");
  });
  // Browsers only allow sound after a tap/click, so music starts on the first one.
  document.addEventListener("click", musicStart, { once: true });
}
audioSetup();

