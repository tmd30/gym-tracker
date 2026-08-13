/**
 * app.js
 * -----------------------------------------------------------------------
 * All DOM rendering and event wiring. Talks to WorkoutEngine / Storage
 * for data; never touches localStorage directly.
 * -----------------------------------------------------------------------
 */

// ---------------------------------------------------------------------------
// Icons (inline SVG strings, reused across screens)
// ---------------------------------------------------------------------------
const ICON = {
  check: `<svg viewBox="0 0 24 24"><path d="M20 6L9 17l-5-5" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  plus: `<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14" stroke-linecap="round"/></svg>`,
  minus: `<svg viewBox="0 0 24 24"><path d="M5 12h14" stroke-linecap="round"/></svg>`,
  trash: `<svg viewBox="0 0 24 24"><path d="M3 6h18M8 6V4a2 2 0 012-2h4a2 2 0 012 2v2m3 0-1 14a2 2 0 01-2 2H7a2 2 0 01-2-2L4 6" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  edit: `<svg viewBox="0 0 24 24"><path d="M12 20h9M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4L16.5 3.5z" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  x: `<svg viewBox="0 0 24 24"><path d="M18 6L6 18M6 6l12 12" stroke-linecap="round"/></svg>`,
  info: `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01" stroke-linecap="round"/></svg>`,
  dots: `<svg viewBox="0 0 24 24"><circle cx="9" cy="6" r="1.4"/><circle cx="15" cy="6" r="1.4"/><circle cx="9" cy="12" r="1.4"/><circle cx="15" cy="12" r="1.4"/><circle cx="9" cy="18" r="1.4"/><circle cx="15" cy="18" r="1.4"/></svg>`,
  chevronRight: `<svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  empty: `<svg viewBox="0 0 24 24"><path d="M6 7v10M2 9v6M18 7v10M22 9v6M6 12h12" stroke-linecap="round" stroke-linejoin="round"/></svg>`
};

// ---------------------------------------------------------------------------
// App state
// ---------------------------------------------------------------------------
const AppState = {
  screen: "home",
  restTimer: null, // { remaining, total, interval, kind }
  historyFilter: { type: "all", exerciseId: null },
  progressExerciseId: null
};

const DAY_NAMES_SHORT = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

// ---------------------------------------------------------------------------
// Small DOM helpers
// ---------------------------------------------------------------------------
function $(sel, root = document) { return root.querySelector(sel); }
function $all(sel, root = document) { return Array.from(root.querySelectorAll(sel)); }
function el(html) {
  const t = document.createElement("template");
  t.innerHTML = html.trim();
  return t.content.firstElementChild;
}

function fmtDate(iso, opts) {
  const d = new Date(iso);
  return d.toLocaleDateString(undefined, opts || { day: "numeric", month: "short", year: "numeric" });
}
function fmtDayNum(iso) { return new Date(iso).getDate(); }
function fmtMonthShort(iso) { return DAY_NAMES_SHORT[new Date(iso).getMonth()]; }
function fmtMonthYear(iso) {
  const d = new Date(iso);
  return `${d.toLocaleDateString(undefined, { month: "long" })} ${d.getFullYear()}`.toUpperCase();
}
function fmtDuration(totalSeconds) {
  const s = Math.max(0, Math.round(totalSeconds || 0));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  if (h > 0) return `${h}:${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
  return `${m}:${String(sec).padStart(2, "0")}`;
}
function fmtMinutes(totalSeconds) {
  return `${Math.round((totalSeconds || 0) / 60)} min`;
}
// --- Units (internal storage is always kg; convert only at display/input edges) --
function currentUnit() { return Storage.getSettings().units || "kg"; }
function kgToDisplay(kg) {
  const unit = currentUnit();
  const v = unit === "lb" ? kg * 2.20462 : kg;
  return Math.round(v * 10) / 10;
}
function displayToKg(value) {
  const unit = currentUnit();
  const kg = unit === "lb" ? value / 2.20462 : value;
  return Math.round(kg * 100) / 100;
}
function weightStepDisplay() { return currentUnit() === "lb" ? 2.5 : 0.5; }

function todayISODate() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function toast(message) {
  const root = $("#toast-root");
  root.innerHTML = "";
  const t = el(`<div class="toast">${message}</div>`);
  root.appendChild(t);
  requestAnimationFrame(() => t.classList.add("show"));
  setTimeout(() => {
    t.classList.remove("show");
    setTimeout(() => t.remove(), 250);
  }, 2200);
}

// --- Overlay (bottom sheet / modal) management ------------------------------
function closeOverlay() {
  const root = $("#overlay-root");
  const backdrop = $(".overlay-backdrop", root);
  const sheet = $(".sheet", root);
  const modal = $(".modal-center", root);
  if (backdrop) backdrop.classList.remove("show");
  if (sheet) sheet.classList.remove("show");
  if (modal) modal.style.opacity = 0;
  setTimeout(() => { root.innerHTML = ""; }, 200);
}

function openSheet(innerHtml) {
  const root = $("#overlay-root");
  root.innerHTML = `<div class="overlay-backdrop" data-action="close-overlay"></div>
    <div class="sheet"><div class="sheet__handle"></div>${innerHtml}</div>`;
  requestAnimationFrame(() => {
    $(".overlay-backdrop", root).classList.add("show");
    $(".sheet", root).classList.add("show");
  });
}

function openModal(innerHtml) {
  const root = $("#overlay-root");
  root.innerHTML = `<div class="overlay-backdrop" data-action="close-overlay"></div>
    <div class="modal-center"><div class="modal-center__box">${innerHtml}</div></div>`;
  requestAnimationFrame(() => { $(".overlay-backdrop", root).classList.add("show"); });
}

// ---------------------------------------------------------------------------
// Ring component (signature visual motif)
// ---------------------------------------------------------------------------
function ringSVG({ size = 88, stroke = 8, pct = 0, number = "", label = "" }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const offset = c * (1 - Math.min(1, Math.max(0, pct)));
  return `
  <div class="ring" style="width:${size}px;height:${size}px;">
    <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
      <circle class="ring-track" cx="${size / 2}" cy="${size / 2}" r="${r}" stroke-width="${stroke}"></circle>
      <circle class="ring-progress" cx="${size / 2}" cy="${size / 2}" r="${r}" stroke-width="${stroke}"
        stroke-dasharray="${c}" stroke-dashoffset="${offset}"></circle>
    </svg>
    <div class="ring-label"><span class="n">${number}</span><span class="l">${label}</span></div>
  </div>`;
}

// ---------------------------------------------------------------------------
// Navigation
// ---------------------------------------------------------------------------
const HEADER_TITLES = {
  home: "Gym Tracker",
  workout: "Workout",
  history: "History",
  progress: "Progress",
  settings: "Settings"
};

function goToScreen(screen) {
  AppState.screen = screen;
  $all(".nav-btn").forEach((b) => b.classList.toggle("active", b.dataset.screen === screen));
  $("#app-header-title").textContent = HEADER_TITLES[screen] || "Gym Tracker";
  clearHeaderAction();
  renderCurrentScreen();
  window.scrollTo(0, 0);
}

function renderCurrentScreen() {
  const root = $("#screen-root");
  switch (AppState.screen) {
    case "home": return renderHome(root);
    case "workout": return renderWorkoutScreen(root);
    case "history": return renderHistory(root);
    case "progress": return renderProgress(root);
    case "settings": return renderSettings(root);
    default: return renderHome(root);
  }
}

// ---------------------------------------------------------------------------
// HOME SCREEN
// ---------------------------------------------------------------------------
function renderHome(root) {
  const day = WorkoutEngine.getDayForToday();
  const active = WorkoutEngine.getActiveSession();
  const weekly = WorkoutEngine.getWeeklyStats();
  const streak = WorkoutEngine.getCurrentStreak();
  const last = WorkoutEngine.getLastWorkout();
  const bw = Storage.getBodyweightEntries();
  const currentWeight = bw.length ? bw[bw.length - 1] : null;
  const isRest = day.exercises.length === 0;
  const minutes = WorkoutEngine.estimateMinutes(day);

  root.innerHTML = `
    <div class="screen">
      <div class="hero-card">
        <div class="eyebrow eyebrow--accent">${day.label}</div>
        <div class="hero-card__title">${day.title}</div>
        ${isRest
          ? `<div class="rest-day-badge">Recovery day — no session planned</div>`
          : `<div class="hero-card__focus">${day.focus}</div>
             <div class="hero-card__facts">
               <span><b>${day.exercises.length}</b> exercises</span>
               <span>~<b>${minutes}</b> min estimated</span>
             </div>`
        }
        ${isRest
          ? ""
          : active
            ? `<button class="btn btn--primary" data-action="go-active-workout">Continue Workout — ${fmtDuration((Date.now() - new Date(active.dateStart)) / 1000)}</button>`
            : `<button class="btn btn--primary" data-action="start-today">Start Workout</button>`
        }
      </div>

      <div class="section-title">This Week</div>
      <div class="card" style="display:flex;align-items:center;gap:18px;">
        ${ringSVG({ pct: weekly.target ? weekly.completed / weekly.target : 0, number: `${weekly.completed}/${weekly.target}`, label: "sessions" })}
        <div style="flex:1;">
          <div class="stat-card__label">Current Streak</div>
          <div class="stat-card__value">${streak} ${streak === 1 ? "day" : "days"}</div>
          <div class="stat-card__sub">${streak > 0 ? "Keep it going 🔥" : "Log a workout to start a streak"}</div>
        </div>
      </div>

      <div class="stat-grid mt-16">
        <div class="stat-card">
          <div class="stat-card__label">Current Weight</div>
          <div class="stat-card__value">${currentWeight ? `${kgToDisplay(currentWeight.weight)} ${currentUnit()}` : "—"}</div>
          <div class="stat-card__sub">${currentWeight ? fmtDate(currentWeight.date) : "No entries yet"}</div>
        </div>
        <div class="stat-card">
          <div class="stat-card__label">Last Workout</div>
          <div class="stat-card__value" style="font-size:17px;">${last ? last.title : "—"}</div>
          <div class="stat-card__sub">${last ? relativeDay(last.dateStart) : "No sessions logged"}</div>
        </div>
      </div>
    </div>
  `;
}

function relativeDay(iso) {
  const d = new Date(iso);
  const today = new Date();
  const diffDays = Math.round((stripTime(today) - stripTime(d)) / 86400000);
  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  if (diffDays > 1 && diffDays < 7) return `${diffDays} days ago`;
  return fmtDate(iso);
}
function stripTime(d) { return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }

// ---------------------------------------------------------------------------
// WORKOUT SCREEN — day picker (pre-start) or active session
// ---------------------------------------------------------------------------
function renderWorkoutScreen(root) {
  const active = WorkoutEngine.getActiveSession();
  if (active) {
    renderActiveWorkout(root, active);
  } else {
    renderDayPicker(root);
  }
}

function renderDayPicker(root, selectedDayId) {
  const plan = Storage.getPlan();
  const today = WorkoutEngine.getDayForToday();
  const dayId = selectedDayId || today.id;
  const day = plan.days.find((d) => d.id === dayId);
  const isRest = day.exercises.length === 0;

  root.innerHTML = `
    <div class="screen">
      <div class="filter-row">
        ${plan.days.map((d) => `
          <button class="chip ${d.id === dayId ? "active" : ""}" data-action="pick-day" data-day="${d.id}">${d.label.slice(0, 3)}</button>
        `).join("")}
      </div>

      <div class="card mt-16">
        <div class="eyebrow eyebrow--accent">${day.label}${d_isToday(day.id, today.id) ? " · TODAY" : ""}</div>
        <div class="display-title mt-8">${day.title}</div>
        ${isRest
          ? `<p class="text-dim mt-8">Recovery day — no exercises planned.</p>`
          : `<p class="text-dim mt-8">${day.focus}</p>
             <div class="hero-card__facts mt-16">
               <span><b>${day.exercises.length}</b> exercises</span>
               <span>~<b>${WorkoutEngine.estimateMinutes(day)}</b> min estimated</span>
             </div>`
        }
      </div>

      ${isRest ? "" : `
        <div class="section-title">Exercises</div>
        ${day.exercises.map((pe) => {
          const dbEx = Storage.getExerciseById(pe.exerciseId);
          return `<div class="card" style="padding:14px 16px;">
            <div class="flex-between">
              <div>
                <div style="font-weight:600;font-size:14px;">${dbEx ? dbEx.name : "Unknown"}</div>
                <div class="text-faint" style="font-size:12px;margin-top:2px;">${pe.sets} × ${pe.repMin}–${pe.repMax} · ${dbEx ? dbEx.primaryMuscle : ""}</div>
              </div>
            </div>
          </div>`;
        }).join("")}
        <button class="btn btn--primary mt-20" data-action="start-day" data-day="${day.id}">Start Workout</button>
      `}
      <button class="btn btn--ghost btn--block mt-12" data-action="goto-edit-routine" data-day="${day.id}">Edit This Day's Routine</button>
    </div>
  `;
}
function d_isToday(a, b) { return a === b; }

// --- Active workout --------------------------------------------------------
function renderActiveWorkout(root, session) {
  const elapsed = Math.floor((Date.now() - new Date(session.dateStart)) / 1000);

  root.innerHTML = `
    <div class="screen--no-pad">
      <div class="workout-topbar">
        <div class="workout-topbar__row">
          <div>
            <div class="workout-topbar__title">${session.title}</div>
            <div class="workout-topbar__focus">${session.focus}</div>
          </div>
          <div style="text-align:right;">
            <div class="workout-topbar__timer tabular" id="elapsed-timer">${fmtDuration(elapsed)}</div>
            <button class="btn btn--ghost btn--sm mt-8" data-action="finish-workout">Finish</button>
          </div>
        </div>
      </div>
      <div class="screen" id="exercise-list">
        ${session.exercises.map((ex, idx) => renderExerciseCard(session, ex, idx)).join("")}
        <button class="btn btn--secondary btn--block mt-12" data-action="discard-workout">Discard Workout</button>
      </div>
    </div>
  `;

  startElapsedTicker(session.dateStart);
}

let elapsedTickerInterval = null;
function startElapsedTicker(dateStart) {
  if (elapsedTickerInterval) clearInterval(elapsedTickerInterval);
  elapsedTickerInterval = setInterval(() => {
    const timerEl = $("#elapsed-timer");
    if (!timerEl) { clearInterval(elapsedTickerInterval); return; }
    const elapsed = Math.floor((Date.now() - new Date(dateStart)) / 1000);
    timerEl.textContent = fmtDuration(elapsed);
  }, 1000);
}

function renderExerciseCard(session, ex, idx) {
  const dbEx = Storage.getExerciseById(ex.exerciseId) || {};
  const previous = WorkoutEngine.getPreviousPerformance(ex.exerciseId);
  const suggestion = WorkoutEngine.getOverloadSuggestion(ex.exerciseId, ex.repMin, ex.repMax);
  const allDone = ex.sets.length > 0 && ex.sets.every((s) => s.completed);

  return `
  <div class="exercise-card" data-exercise-idx="${idx}">
    <div class="exercise-card__head">
      <div>
        <div class="exercise-card__name">${dbEx.name || ex.name}</div>
        <div class="exercise-card__target">Target ${ex.sets.length} × ${ex.repMin}–${ex.repMax}</div>
        <div class="muscle-tags">
          <span class="muscle-tag muscle-tag--primary">${dbEx.primaryMuscle || ""}</span>
          ${(dbEx.secondaryMuscles || []).map((m) => `<span class="muscle-tag">${m}</span>`).join("")}
        </div>
      </div>
      <button class="info-btn" data-action="open-info" data-exercise-id="${ex.exerciseId}" aria-label="Exercise info">${ICON.info}</button>
    </div>

    ${previous ? `
      <div class="prev-performance">
        Previous: <b>${previous.sets.map((s) => `${kgToDisplay(s.weight)}${currentUnit()}×${s.reps}`).join(" · ")}</b> — ${relativeDay(previous.date)}
      </div>` : ""
    }
    ${suggestion ? `
      <div class="overload-tip">💡 <span>${suggestionMessage(suggestion)}</span></div>` : ""
    }

    <div class="set-table">
      <div class="set-row set-row--header">
        <span>SET</span><span>${currentUnit().toUpperCase()}</span><span>REPS</span><span></span>
      </div>
      ${ex.sets.map((set, si) => renderSetRow(idx, si, set)).join("")}
    </div>
    <button class="add-set-btn" data-action="add-set" data-exercise-idx="${idx}">+ Add Set</button>

    <div class="notes-field">
      <label>Notes</label>
      <textarea data-action="edit-notes" data-exercise-idx="${idx}" placeholder="How did it feel?">${ex.notes || ""}</textarea>
    </div>
  </div>`;
}

const COMPOUND_MUSCLES = ["Quads", "Hamstrings", "Glutes", "Chest", "Upper Chest", "Lats", "Mid Back", "Shoulders"];
function isCompoundExercise(exerciseId) {
  const ex = Storage.getExerciseById(exerciseId);
  return !!ex && COMPOUND_MUSCLES.includes(ex.primaryMuscle);
}

function suggestionMessage(s) {
  const w = kgToDisplay(s.suggestedWeightKg);
  const unit = currentUnit();
  if (s.type === "increase_weight") {
    return `You reached the top of your rep range. Try ${w}${unit} today and aim for ${s.repMin}–${s.repMax} reps.`;
  }
  return `Stick with ${w}${unit} and aim to add a rep or two.`;
}

function renderSetRow(exIdx, setIdx, set) {
  return `
  <div class="set-row" data-exercise-idx="${exIdx}" data-set-idx="${setIdx}">
    <span class="set-index" data-action="remove-set" data-exercise-idx="${exIdx}" data-set-idx="${setIdx}" title="Tap to remove set">${setIdx + 1}</span>
    <div class="stepper">
      <button data-action="step-weight" data-dir="-1" data-exercise-idx="${exIdx}" data-set-idx="${setIdx}">${ICON.minus}</button>
      <input class="tabular" type="number" inputmode="decimal" step="${weightStepDisplay()}" value="${kgToDisplay(set.weight)}"
        data-action="input-weight" data-exercise-idx="${exIdx}" data-set-idx="${setIdx}">
      <button data-action="step-weight" data-dir="1" data-exercise-idx="${exIdx}" data-set-idx="${setIdx}">${ICON.plus}</button>
    </div>
    <div class="stepper">
      <button data-action="step-reps" data-dir="-1" data-exercise-idx="${exIdx}" data-set-idx="${setIdx}">${ICON.minus}</button>
      <input class="tabular" type="number" inputmode="numeric" step="1" value="${set.reps}"
        data-action="input-reps" data-exercise-idx="${exIdx}" data-set-idx="${setIdx}">
      <button data-action="step-reps" data-dir="1" data-exercise-idx="${exIdx}" data-set-idx="${setIdx}">${ICON.plus}</button>
    </div>
    <button class="set-check ${set.completed ? "done" : ""}" data-action="toggle-set" data-exercise-idx="${exIdx}" data-set-idx="${setIdx}" aria-label="Mark set complete">${ICON.check}</button>
  </div>`;
}

// --- Exercise info bottom sheet ---------------------------------------------
function openExerciseInfo(exerciseId) {
  const ex = Storage.getExerciseById(exerciseId);
  if (!ex) return;
  openSheet(`
    <div class="sheet__title">${ex.name}</div>
    <div class="sheet__section">
      <div class="sheet__section-label">Primary</div>
      <div class="muscle-tags"><span class="muscle-tag muscle-tag--primary">${ex.primaryMuscle}</span></div>
    </div>
    ${ex.secondaryMuscles && ex.secondaryMuscles.length ? `
    <div class="sheet__section">
      <div class="sheet__section-label">Secondary</div>
      <div class="muscle-tags">${ex.secondaryMuscles.map((m) => `<span class="muscle-tag">${m}</span>`).join("")}</div>
    </div>` : ""}
    <div class="sheet__section">
      <div class="sheet__section-label">Description</div>
      <p class="text-dim" style="font-size:14px;line-height:1.5;">${ex.description || "—"}</p>
    </div>
    <div class="sheet__section">
      <div class="sheet__section-label">Form Cues</div>
      <ul class="sheet__list">${(ex.formCues || []).map((c) => `<li>${c}</li>`).join("")}</ul>
    </div>
    <div class="sheet__section">
      <div class="sheet__section-label">Common Mistakes</div>
      <ul class="sheet__list">${(ex.commonMistakes || []).map((c) => `<li>${c}</li>`).join("")}</ul>
    </div>
    <button class="btn btn--secondary btn--block mt-20" data-action="edit-exercise-info" data-exercise-id="${ex.id}">Edit Exercise Info</button>
  `);
}

// --- Set / exercise mutation helpers -----------------------------------------
function withActiveSession(fn) {
  const session = WorkoutEngine.getActiveSession();
  if (!session) return;
  fn(session);
  WorkoutEngine.updateActiveSession(session);
}

function reRenderActiveWorkoutPreserveScroll() {
  const scrollY = window.scrollY;
  renderWorkoutScreen($("#screen-root"));
  window.scrollTo(0, scrollY);
}


// ---------------------------------------------------------------------------
// REST TIMER
// ---------------------------------------------------------------------------
function startRestTimer(seconds, label) {
  stopRestTimer(false);
  AppState.restTimer = { remaining: seconds, total: seconds, label: label || "Rest", paused: false };
  renderRestOverlay();
  AppState.restTimer.interval = setInterval(() => {
    const rt = AppState.restTimer;
    if (!rt || rt.paused) return;
    rt.remaining -= 1;
    if (rt.remaining <= 0) {
      stopRestTimer(true);
      return;
    }
    updateRestOverlayTime();
  }, 1000);
}

function updateRestOverlayTime() {
  const timeEl = $("#rest-time");
  if (timeEl && AppState.restTimer) timeEl.textContent = fmtDuration(AppState.restTimer.remaining);
}

function renderRestOverlay() {
  const root = $("#overlay-root");
  const rt = AppState.restTimer;
  if (!rt) return;
  root.innerHTML = `
    <div class="rest-overlay">
      <div class="rest-overlay__card">
        <div class="rest-overlay__label">${rt.label}</div>
        <div class="rest-overlay__time tabular" id="rest-time">${fmtDuration(rt.remaining)}</div>
        <div class="rest-overlay__controls">
          <button class="btn btn--secondary" data-action="rest-adjust" data-delta="-15">-15s</button>
          <button class="btn btn--primary" data-action="rest-toggle-pause">${rt.paused ? "Resume" : "Pause"}</button>
          <button class="btn btn--secondary" data-action="rest-adjust" data-delta="15">+15s</button>
        </div>
        <button class="btn btn--ghost btn--block mt-16" data-action="rest-skip">Skip Rest</button>
      </div>
    </div>`;
}

function stopRestTimer(playChime) {
  if (AppState.restTimer && AppState.restTimer.interval) clearInterval(AppState.restTimer.interval);
  AppState.restTimer = null;
  const root = $("#overlay-root");
  if ($(".rest-overlay", root)) root.innerHTML = "";
  if (playChime) toast("Rest complete — back to it 💪");
}

// ---------------------------------------------------------------------------
// FINISH / DISCARD WORKOUT
// ---------------------------------------------------------------------------
function finishWorkout() {
  const session = WorkoutEngine.getActiveSession();
  if (!session) return;
  const totalSets = session.exercises.reduce((n, e) => n + e.sets.length, 0);
  const doneSets = session.exercises.reduce((n, e) => n + e.sets.filter((s) => s.completed).length, 0);

  openModal(`
    <div class="sheet__title" style="font-size:18px;">Finish Workout?</div>
    <p class="text-dim mt-8" style="font-size:14px;">${doneSets} of ${totalSets} sets marked complete. This will save ${session.title} to your history.</p>
    <div class="modal-actions">
      <button class="btn btn--secondary" data-action="close-overlay">Keep Going</button>
      <button class="btn btn--primary" data-action="confirm-finish-workout">Finish</button>
    </div>
  `);
}

function confirmFinishWorkout() {
  const session = WorkoutEngine.getActiveSession();
  if (!session) return;
  WorkoutEngine.completeWorkout(session);
  if (elapsedTickerInterval) clearInterval(elapsedTickerInterval);
  closeOverlay();
  toast("Workout saved");
  goToScreen("history");
}

function discardWorkout() {
  openModal(`
    <div class="sheet__title" style="font-size:18px;">Discard Workout?</div>
    <p class="text-dim mt-8" style="font-size:14px;">This session will not be saved to your history.</p>
    <div class="modal-actions">
      <button class="btn btn--secondary" data-action="close-overlay">Cancel</button>
      <button class="btn btn--danger" data-action="confirm-discard-workout">Discard</button>
    </div>
  `);
}
function confirmDiscardWorkout() {
  WorkoutEngine.discardActiveSession();
  if (elapsedTickerInterval) clearInterval(elapsedTickerInterval);
  closeOverlay();
  toast("Workout discarded");
  renderWorkoutScreen($("#screen-root"));
}

// ---------------------------------------------------------------------------
// HISTORY SCREEN
// ---------------------------------------------------------------------------
function renderHistory(root) {
  const history = Storage.getHistory();
  const plan = Storage.getPlan();
  const filter = AppState.historyFilter;

  const dayTypes = [...new Set(plan.days.filter((d) => d.exercises.length).map((d) => d.title))];

  let filtered = history;
  if (filter.type !== "all") filtered = filtered.filter((s) => s.title === filter.type);

  if (!filtered.length) {
    root.innerHTML = `
      <div class="screen">
        <div class="filter-row">
          <button class="chip ${filter.type === "all" ? "active" : ""}" data-action="filter-history" data-type="all">All</button>
          ${dayTypes.map((t) => `<button class="chip ${filter.type === t ? "active" : ""}" data-action="filter-history" data-type="${t}">${t}</button>`).join("")}
        </div>
        <div class="empty-state">
          ${ICON.empty}
          <p>No workouts logged yet. Finish a session and it'll show up here.</p>
        </div>
      </div>`;
    return;
  }

  // group by month
  const groups = [];
  let currentMonth = null;
  for (const s of filtered) {
    const key = fmtMonthYear(s.dateStart);
    if (key !== currentMonth) {
      groups.push({ month: key, items: [] });
      currentMonth = key;
    }
    groups[groups.length - 1].items.push(s);
  }

  root.innerHTML = `
    <div class="screen">
      <div class="filter-row">
        <button class="chip ${filter.type === "all" ? "active" : ""}" data-action="filter-history" data-type="all">All</button>
        ${dayTypes.map((t) => `<button class="chip ${filter.type === t ? "active" : ""}" data-action="filter-history" data-type="${t}">${t}</button>`).join("")}
      </div>
      ${groups.map((g) => `
        <div class="history-month">${g.month}</div>
        ${g.items.map((s) => `
          <div class="history-item" data-action="open-history-detail" data-session-id="${s.id}">
            <div class="history-item__date">
              <span class="d">${fmtDayNum(s.dateStart)}</span>
              <span class="m">${fmtMonthShort(s.dateStart)}</span>
            </div>
            <div class="history-item__body">
              <div class="history-item__title">${s.title}</div>
              <div class="history-item__meta">${fmtMinutes(s.durationSeconds)} · ${s.exercises.length} exercises</div>
            </div>
            <span class="text-faint">${ICON.chevronRight}</span>
          </div>
        `).join("")}
      `).join("")}
    </div>
  `;
}

function openHistoryDetail(sessionId) {
  const session = Storage.getHistory().find((s) => s.id === sessionId);
  if (!session) return;
  openSheet(`
    <div class="flex-between">
      <div class="sheet__title">${session.title}</div>
      <button class="icon-btn-sm" data-action="delete-history-entry" data-session-id="${session.id}">${ICON.trash}</button>
    </div>
    <div class="text-dim" style="font-size:13px;margin-top:4px;">${fmtDate(session.dateStart)} · ${fmtMinutes(session.durationSeconds)}</div>
    ${session.exercises.map((ex) => `
      <div class="sheet__section">
        <div class="sheet__section-label">${ex.name}</div>
        ${ex.sets.map((s, i) => `<div class="metric-row"><span>Set ${i + 1}</span><span>${kgToDisplay(s.weight)}${currentUnit()} × ${s.reps} ${s.completed ? "✓" : ""}</span></div>`).join("")}
        ${ex.notes ? `<p class="text-dim mt-8" style="font-size:13px;">"${ex.notes}"</p>` : ""}
      </div>
    `).join("")}
  `);
}

function deleteHistoryEntry(sessionId) {
  Storage.deleteHistoryEntry(sessionId);
  closeOverlay();
  toast("Workout removed");
  renderHistory($("#screen-root"));
}


// ---------------------------------------------------------------------------
// Simple SVG line chart (used for bodyweight + exercise progress)
// ---------------------------------------------------------------------------
function lineChartSVG(points, opts = {}) {
  const width = opts.width || 320;
  const height = opts.height || 140;
  const padX = 12;
  const padY = 16;

  if (!points.length) {
    return `<div class="empty-state" style="padding:24px 0;"><p>Not enough data yet</p></div>`;
  }
  if (points.length === 1) {
    return `<div class="chart-wrap"><svg class="chart-svg" viewBox="0 0 ${width} ${height}">
      <circle cx="${width / 2}" cy="${height / 2}" r="4" fill="var(--accent)"></circle>
    </svg></div>`;
  }

  const values = points.map((p) => p.value);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;

  const coords = points.map((p, i) => {
    const x = padX + (i / (points.length - 1)) * (width - padX * 2);
    const y = height - padY - ((p.value - min) / range) * (height - padY * 2);
    return [x, y];
  });

  const linePath = coords.map(([x, y], i) => `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  const areaPath = `${linePath} L${coords[coords.length - 1][0].toFixed(1)},${height - padY} L${coords[0][0].toFixed(1)},${height - padY} Z`;

  return `
    <div class="chart-wrap">
      <svg class="chart-svg" viewBox="0 0 ${width} ${height}" preserveAspectRatio="none">
        <path d="${areaPath}" fill="var(--accent)" opacity="0.08"></path>
        <path d="${linePath}" fill="none" stroke="var(--accent)" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"></path>
        ${coords.map(([x, y]) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3" fill="var(--accent)"></circle>`).join("")}
      </svg>
      <div class="chart-legend"><span>${fmtDate(points[0].date, { day: "numeric", month: "short" })}</span><span>${fmtDate(points[points.length - 1].date, { day: "numeric", month: "short" })}</span></div>
    </div>`;
}

// ---------------------------------------------------------------------------
// PROGRESS SCREEN
// ---------------------------------------------------------------------------
function renderProgress(root) {
  const bw = Storage.getBodyweightEntries();
  const bwPoints = bw.map((e) => ({ date: e.date, value: e.weight }));
  const history = Storage.getHistory();

  const exerciseIdsUsed = [...new Set(history.flatMap((s) => s.exercises.map((e) => e.exerciseId)))];
  if (!AppState.progressExerciseId || !exerciseIdsUsed.includes(AppState.progressExerciseId)) {
    AppState.progressExerciseId = exerciseIdsUsed[0] || null;
  }
  const selectedId = AppState.progressExerciseId;
  const exProgress = selectedId ? WorkoutEngine.getExerciseProgress(selectedId) : [];
  const exMeta = selectedId ? Storage.getExerciseById(selectedId) : null;

  const measurements = Storage.getMeasurements();
  const latestMeasurement = measurements.length ? measurements[measurements.length - 1] : null;

  root.innerHTML = `
    <div class="screen">
      <div class="section-title" style="margin-top:0;">Bodyweight</div>
      <div class="card">
        ${lineChartSVG(bwPoints)}
        <button class="btn btn--secondary btn--block mt-16" data-action="open-add-bodyweight">+ Log Bodyweight</button>
      </div>

      <div class="section-title">Exercise Progress</div>
      <div class="card">
        ${exerciseIdsUsed.length ? `
          <div class="select-row">
            <select data-action="select-progress-exercise">
              ${exerciseIdsUsed.map((id) => {
                const ex = Storage.getExerciseById(id);
                return `<option value="${id}" ${id === selectedId ? "selected" : ""}>${ex ? ex.name : id}</option>`;
              }).join("")}
            </select>
          </div>
          ${lineChartSVG(exProgress.map((p) => ({ date: p.date, value: p.estimated1RM })))}
          <div class="mt-12">
            ${renderExerciseMetrics(exProgress)}
          </div>
        ` : `<div class="empty-state" style="padding:20px 0;"><p>Complete a workout to start tracking exercise progress.</p></div>`}
      </div>

      <div class="section-title">Body Measurements</div>
      <div class="card">
        ${latestMeasurement ? `
          <div class="metric-row"><span>Last recorded</span><span>${fmtDate(latestMeasurement.date)}</span></div>
          ${["chest","waist","arms","shoulders","thighs","calves"].filter((k) => latestMeasurement[k] != null).map((k) =>
            `<div class="metric-row"><span style="text-transform:capitalize;">${k}</span><span>${latestMeasurement[k]} cm</span></div>`
          ).join("")}
        ` : `<p class="text-dim" style="font-size:14px;">No measurements recorded yet.</p>`}
        <button class="btn btn--secondary btn--block mt-16" data-action="open-add-measurement">+ Log Measurements</button>
      </div>
    </div>
  `;
}

function renderExerciseMetrics(points) {
  if (!points.length) return `<p class="text-dim" style="font-size:14px;">No completed sets logged for this exercise yet.</p>`;
  const unit = currentUnit();
  const bestWeight = Math.max(...points.map((p) => p.bestWeight));
  const bestReps = Math.max(...points.map((p) => p.bestReps));
  const best1RM = Math.max(...points.map((p) => p.estimated1RM));
  const totalVolume = points.reduce((sum, p) => sum + p.volume, 0);
  return `
    <div class="metric-row"><span>Best Weight</span><span>${kgToDisplay(bestWeight)} ${unit}</span></div>
    <div class="metric-row"><span>Best Reps (single set)</span><span>${bestReps}</span></div>
    <div class="metric-row"><span>Estimated 1RM</span><span>${kgToDisplay(best1RM)} ${unit}</span></div>
    <div class="metric-row"><span>Total Volume Logged</span><span>${Math.round(kgToDisplay(totalVolume)).toLocaleString()} ${unit}</span></div>
    <div class="metric-row"><span>Sessions Logged</span><span>${points.length}</span></div>
  `;
}

function openAddBodyweight() {
  openModal(`
    <div class="sheet__title" style="font-size:18px;">Log Bodyweight</div>
    <div class="field">
      <label>Date</label>
      <input type="date" id="bw-date" value="${todayISODate()}">
    </div>
    <div class="field">
      <label>Weight (${currentUnit()})</label>
      <input type="number" step="0.1" inputmode="decimal" id="bw-value" placeholder="e.g. 54.2">
    </div>
    <div class="modal-actions">
      <button class="btn btn--secondary" data-action="close-overlay">Cancel</button>
      <button class="btn btn--primary" data-action="save-bodyweight">Save</button>
    </div>
  `);
  setTimeout(() => $("#bw-value")?.focus(), 100);
}

function saveBodyweight() {
  const date = $("#bw-date").value;
  const value = parseFloat($("#bw-value").value);
  if (!date || isNaN(value) || value <= 0) { toast("Enter a valid weight"); return; }
  Storage.addBodyweightEntry({ date, weight: displayToKg(value) });
  closeOverlay();
  toast("Bodyweight logged");
  renderProgress($("#screen-root"));
}

function openAddMeasurement() {
  const fields = ["chest", "waist", "arms", "shoulders", "thighs", "calves"];
  openSheet(`
    <div class="sheet__title">Log Measurements</div>
    <div class="field">
      <label>Date</label>
      <input type="date" id="ms-date" value="${todayISODate()}">
    </div>
    ${fields.map((f) => `
      <div class="field">
        <label>${f} (cm) — optional</label>
        <input type="number" step="0.1" inputmode="decimal" id="ms-${f}">
      </div>
    `).join("")}
    <div class="modal-actions">
      <button class="btn btn--secondary" data-action="close-overlay">Cancel</button>
      <button class="btn btn--primary" data-action="save-measurement">Save</button>
    </div>
  `);
}

function saveMeasurement() {
  const fields = ["chest", "waist", "arms", "shoulders", "thighs", "calves"];
  const date = $("#ms-date").value;
  if (!date) { toast("Pick a date"); return; }
  const entry = { date };
  fields.forEach((f) => {
    const v = $(`#ms-${f}`).value;
    if (v !== "") entry[f] = parseFloat(v);
  });
  Storage.addMeasurementEntry(entry);
  closeOverlay();
  toast("Measurements logged");
  renderProgress($("#screen-root"));
}


// ---------------------------------------------------------------------------
// SETTINGS SCREEN
// ---------------------------------------------------------------------------
function renderSettings(root) {
  const settings = Storage.getSettings();
  root.innerHTML = `
    <div class="screen">
      <div class="card">
        <div class="settings-row">
          <div>
            <div class="settings-row__label">Units</div>
            <div class="settings-row__sub">Applies to weight everywhere in the app</div>
          </div>
          <div class="segmented">
            <button class="${settings.units === "kg" ? "active" : ""}" data-action="set-units" data-units="kg">kg</button>
            <button class="${settings.units === "lb" ? "active" : ""}" data-action="set-units" data-units="lb">lb</button>
          </div>
        </div>
        <div class="settings-row">
          <div>
            <div class="settings-row__label">Rest — Compound Lifts</div>
            <div class="settings-row__sub">Default rest timer duration</div>
          </div>
          <div class="segmented">
            ${[120, 150, 180].map((s) => `<button class="${settings.restCompoundSeconds === s ? "active" : ""}" data-action="set-rest" data-kind="restCompoundSeconds" data-seconds="${s}">${Math.round(s / 60)}m${s % 60 ? "30" : ""}</button>`).join("")}
          </div>
        </div>
        <div class="settings-row">
          <div>
            <div class="settings-row__label">Rest — Isolation Lifts</div>
            <div class="settings-row__sub">Default rest timer duration</div>
          </div>
          <div class="segmented">
            ${[60, 75, 90].map((s) => `<button class="${settings.restIsolationSeconds === s ? "active" : ""}" data-action="set-rest" data-kind="restIsolationSeconds" data-seconds="${s}">${s}s</button>`).join("")}
          </div>
        </div>
      </div>

      <div class="section-title">Routine</div>
      <div class="card" style="padding:4px 16px;">
        <button class="settings-row" style="width:100%;text-align:left;" data-action="goto-edit-routine">
          <span class="settings-row__label">Edit Workout Routines</span>
          <span class="text-faint">${ICON.chevronRight}</span>
        </button>
        <button class="settings-row" style="width:100%;text-align:left;" data-action="goto-manage-exercises">
          <span class="settings-row__label">Manage Exercises</span>
          <span class="text-faint">${ICON.chevronRight}</span>
        </button>
      </div>

      <div class="section-title">Data</div>
      <div class="card" style="padding:4px 16px;">
        <button class="settings-row" style="width:100%;text-align:left;" data-action="export-data">
          <span class="settings-row__label">Export Data</span>
          <span class="text-faint">${ICON.chevronRight}</span>
        </button>
        <button class="settings-row" style="width:100%;text-align:left;" data-action="import-data">
          <span class="settings-row__label">Import Data</span>
          <span class="text-faint">${ICON.chevronRight}</span>
        </button>
        <input type="file" id="import-file-input" accept="application/json" class="hidden">
        <button class="settings-row" style="width:100%;text-align:left;" data-action="reset-data">
          <span class="settings-row__label" style="color:var(--danger);">Reset Application Data</span>
          <span class="text-faint">${ICON.chevronRight}</span>
        </button>
      </div>
      <p class="text-faint mt-16" style="font-size:12px;text-align:center;padding:0 20px 20px;">Gym Tracker · Phase 1 · Data stored locally on this device</p>
    </div>
  `;
}

function setUnits(units) {
  Storage.saveSettings({ units });
  renderSettings($("#screen-root"));
  toast(`Units set to ${units}`);
}
function setRestDefault(kind, seconds) {
  Storage.saveSettings({ [kind]: seconds });
  renderSettings($("#screen-root"));
}

function exportData() {
  const data = Storage.exportAll();
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `gym-tracker-backup-${todayISODate()}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  toast("Backup downloaded");
}

function importData() {
  $("#import-file-input").click();
}
function handleImportFile(file) {
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const data = JSON.parse(reader.result);
      Storage.importAll(data);
      toast("Data imported");
      goToScreen("home");
    } catch (e) {
      toast("Could not read that file");
      console.error(e);
    }
  };
  reader.readAsText(file);
}

function resetData() {
  openModal(`
    <div class="sheet__title" style="font-size:18px;">Reset All Data?</div>
    <p class="text-dim mt-8" style="font-size:14px;">This permanently deletes your workout history, bodyweight log, measurements, and routine customizations. This can't be undone.</p>
    <div class="modal-actions">
      <button class="btn btn--secondary" data-action="close-overlay">Cancel</button>
      <button class="btn btn--danger" data-action="confirm-reset-data">Reset</button>
    </div>
  `);
}
function confirmResetData() {
  Storage.resetAll();
  closeOverlay();
  toast("Application data reset");
  goToScreen("home");
}


// ---------------------------------------------------------------------------
// SUB-SCREENS: Edit Routine / Edit Day / Manage Exercises
// (reached from Settings or the day picker — not part of bottom nav)
// ---------------------------------------------------------------------------
function goToSubScreen(name, params = {}) {
  AppState.screen = name;
  AppState.subParams = params;
  $all(".nav-btn").forEach((b) => b.classList.remove("active"));
  $("#app-header-title").textContent = params.headerTitle || "Edit";
  const backBtn = $("#app-header-action");
  backBtn.hidden = false;
  backBtn.innerHTML = ICON.x;
  backBtn.onclick = () => {
    if (params.backTo === "edit-routine") {
      goToSubScreen("edit-routine", { headerTitle: "Edit Routines", backTo: "settings" });
    } else {
      goToScreen(params.backTo || "settings");
    }
  };
  renderSubScreen();
  window.scrollTo(0, 0);
}

function renderSubScreen() {
  const root = $("#screen-root");
  const { screen, subParams } = AppState;
  if (screen === "edit-routine") return renderEditRoutineList(root);
  if (screen === "edit-day") return renderEditDay(root, subParams.dayId);
  if (screen === "manage-exercises") return renderManageExercises(root);
}

function clearHeaderAction() {
  const backBtn = $("#app-header-action");
  backBtn.hidden = true;
  backBtn.onclick = null;
}

// --- Edit Routine: list of days --------------------------------------------
function renderEditRoutineList(root) {
  const plan = Storage.getPlan();
  root.innerHTML = `
    <div class="screen">
      <p class="text-dim" style="font-size:13px;padding:0 4px;">Tap a day to edit its exercises, sets and target reps.</p>
      ${plan.days.map((d) => `
        <div class="history-item" data-action="edit-day" data-day="${d.id}">
          <div class="history-item__body">
            <div class="history-item__title">${d.label} — ${d.title}</div>
            <div class="history-item__meta">${d.exercises.length ? `${d.exercises.length} exercises` : "Rest day"}</div>
          </div>
          <span class="text-faint">${ICON.chevronRight}</span>
        </div>
      `).join("")}
    </div>
  `;
}

// --- Edit a single day ------------------------------------------------------
function renderEditDay(root, dayId) {
  const plan = Storage.getPlan();
  const day = plan.days.find((d) => d.id === dayId);
  root.innerHTML = `
    <div class="screen">
      <div class="field" style="margin-top:0;">
        <label>Day Title</label>
        <input type="text" value="${day.title}" data-action="edit-day-title" data-day="${dayId}">
      </div>
      <div class="field">
        <label>Focus</label>
        <input type="text" value="${day.focus}" placeholder="e.g. Upper Chest + Side Delts" data-action="edit-day-focus" data-day="${dayId}">
      </div>

      <div class="section-title">Exercises</div>
      <ul class="reorder-list" id="reorder-list" data-day="${dayId}">
        ${day.exercises.map((pe, idx) => {
          const dbEx = Storage.getExerciseById(pe.exerciseId);
          return `
          <li class="reorder-item" draggable="true" data-idx="${idx}">
            <span class="drag-handle">${ICON.dots}</span>
            <div style="flex:1;">
              <div class="reorder-item__name">${dbEx ? dbEx.name : "Unknown"}</div>
              <div class="reorder-item__meta">${pe.sets} sets × ${pe.repMin}–${pe.repMax} reps</div>
            </div>
            <div class="reorder-item__actions">
              <button class="icon-btn-sm" data-action="edit-plan-exercise" data-day="${dayId}" data-idx="${idx}">${ICON.edit}</button>
              <button class="icon-btn-sm" data-action="remove-plan-exercise" data-day="${dayId}" data-idx="${idx}">${ICON.trash}</button>
            </div>
          </li>`;
        }).join("")}
      </ul>
      <button class="btn btn--secondary btn--block mt-12" data-action="open-add-plan-exercise" data-day="${dayId}">+ Add Exercise</button>
    </div>
  `;
  enableDragReorder($("#reorder-list"), (fromIdx, toIdx) => {
    const plan2 = Storage.getPlan();
    const d2 = plan2.days.find((d) => d.id === dayId);
    const [moved] = d2.exercises.splice(fromIdx, 1);
    d2.exercises.splice(toIdx, 0, moved);
    Storage.savePlan(plan2);
    renderEditDay($("#screen-root"), dayId);
  });
}

// Minimal, dependency-free drag reorder for touch + mouse using native
// HTML5 drag events on desktop and pointer events as a touch fallback.
function enableDragReorder(listEl, onReorder) {
  if (!listEl) return;
  let dragIdx = null;

  $all(".reorder-item", listEl).forEach((item) => {
    item.addEventListener("dragstart", () => {
      dragIdx = Number(item.dataset.idx);
      item.classList.add("dragging");
    });
    item.addEventListener("dragend", () => item.classList.remove("dragging"));
    item.addEventListener("dragover", (e) => e.preventDefault());
    item.addEventListener("drop", (e) => {
      e.preventDefault();
      const toIdx = Number(item.dataset.idx);
      if (dragIdx !== null && dragIdx !== toIdx) onReorder(dragIdx, toIdx);
    });

    // Touch fallback: press-and-hold the handle, then drag up/down.
    const handle = $(".drag-handle", item);
    if (!handle) return;
    let startY = 0;
    let currentIdx = Number(item.dataset.idx);
    handle.addEventListener("touchstart", (e) => {
      startY = e.touches[0].clientY;
      currentIdx = Number(item.dataset.idx);
      dragIdx = currentIdx;
      item.classList.add("dragging");
    }, { passive: true });
    handle.addEventListener("touchmove", (e) => {
      const y = e.touches[0].clientY;
      const items = $all(".reorder-item", listEl);
      const target = items.find((other) => {
        if (other === item) return false;
        const rect = other.getBoundingClientRect();
        return y > rect.top && y < rect.bottom;
      });
      if (target) {
        const toIdx = Number(target.dataset.idx);
        if (toIdx !== currentIdx) {
          listEl.insertBefore(item, toIdx < currentIdx ? target : target.nextSibling);
          currentIdx = toIdx;
        }
      }
    }, { passive: true });
    handle.addEventListener("touchend", () => {
      item.classList.remove("dragging");
      if (dragIdx !== null && dragIdx !== currentIdx) onReorder(dragIdx, currentIdx);
      dragIdx = null;
    });
  });
}

function removePlanExercise(dayId, idx) {
  const plan = Storage.getPlan();
  const day = plan.days.find((d) => d.id === dayId);
  day.exercises.splice(idx, 1);
  Storage.savePlan(plan);
  renderEditDay($("#screen-root"), dayId);
  toast("Exercise removed from routine");
}

function openAddPlanExercise(dayId) {
  const exercises = Storage.getExercises();
  openSheet(`
    <div class="sheet__title">Add Exercise</div>
    <div class="field">
      <label>Exercise</label>
      <select id="add-ex-select">
        ${exercises.map((e) => `<option value="${e.id}">${e.name}</option>`).join("")}
      </select>
    </div>
    <div class="field"><label>Sets</label><input type="number" id="add-ex-sets" value="3" min="1" max="10"></div>
    <div class="field"><label>Target Rep Min</label><input type="number" id="add-ex-repmin" value="8" min="1" max="50"></div>
    <div class="field"><label>Target Rep Max</label><input type="number" id="add-ex-repmax" value="12" min="1" max="50"></div>
    <button class="btn btn--primary btn--block mt-16" data-action="confirm-add-plan-exercise" data-day="${dayId}">Add to Routine</button>
    <button class="btn btn--ghost btn--block mt-12" data-action="goto-manage-exercises-new">Create a New Exercise Instead</button>
  `);
}
function confirmAddPlanExercise(dayId) {
  const exerciseId = $("#add-ex-select").value;
  const sets = parseInt($("#add-ex-sets").value, 10) || 3;
  const repMin = parseInt($("#add-ex-repmin").value, 10) || 8;
  const repMax = parseInt($("#add-ex-repmax").value, 10) || 12;
  const plan = Storage.getPlan();
  const day = plan.days.find((d) => d.id === dayId);
  day.exercises.push({ exerciseId, sets, repMin, repMax });
  Storage.savePlan(plan);
  closeOverlay();
  toast("Exercise added");
  renderEditDay($("#screen-root"), dayId);
}

function openEditPlanExercise(dayId, idx) {
  const plan = Storage.getPlan();
  const day = plan.days.find((d) => d.id === dayId);
  const pe = day.exercises[idx];
  openSheet(`
    <div class="sheet__title">Edit Exercise Targets</div>
    <div class="field"><label>Sets</label><input type="number" id="edit-ex-sets" value="${pe.sets}" min="1" max="10"></div>
    <div class="field"><label>Target Rep Min</label><input type="number" id="edit-ex-repmin" value="${pe.repMin}" min="1" max="50"></div>
    <div class="field"><label>Target Rep Max</label><input type="number" id="edit-ex-repmax" value="${pe.repMax}" min="1" max="50"></div>
    <button class="btn btn--primary btn--block mt-16" data-action="confirm-edit-plan-exercise" data-day="${dayId}" data-idx="${idx}">Save</button>
  `);
}
function confirmEditPlanExercise(dayId, idx) {
  const plan = Storage.getPlan();
  const day = plan.days.find((d) => d.id === dayId);
  day.exercises[idx].sets = parseInt($("#edit-ex-sets").value, 10) || 3;
  day.exercises[idx].repMin = parseInt($("#edit-ex-repmin").value, 10) || 8;
  day.exercises[idx].repMax = parseInt($("#edit-ex-repmax").value, 10) || 12;
  Storage.savePlan(plan);
  closeOverlay();
  renderEditDay($("#screen-root"), dayId);
}

// --- Manage Exercises (the reusable exercise database) ----------------------
function renderManageExercises(root) {
  const exercises = Storage.getExercises();
  root.innerHTML = `
    <div class="screen">
      <button class="btn btn--primary btn--block" data-action="open-new-exercise-form">+ New Exercise</button>
      ${exercises.map((ex) => `
        <div class="history-item" data-action="open-new-exercise-form" data-exercise-id="${ex.id}">
          <div class="history-item__body">
            <div class="history-item__title">${ex.name}</div>
            <div class="history-item__meta">${ex.primaryMuscle}${ex.secondaryMuscles.length ? " · " + ex.secondaryMuscles.join(", ") : ""}</div>
          </div>
          <span class="text-faint">${ICON.chevronRight}</span>
        </div>
      `).join("")}
    </div>
  `;
}

function openExerciseForm(exerciseId) {
  const ex = exerciseId ? Storage.getExerciseById(exerciseId) : null;
  openSheet(`
    <div class="sheet__title">${ex ? "Edit Exercise" : "New Exercise"}</div>
    <div class="field"><label>Name</label><input type="text" id="ef-name" value="${ex ? ex.name : ""}"></div>
    <div class="field"><label>Primary Muscle</label><input type="text" id="ef-primary" value="${ex ? ex.primaryMuscle : ""}"></div>
    <div class="field"><label>Secondary Muscles (comma-separated)</label><input type="text" id="ef-secondary" value="${ex ? ex.secondaryMuscles.join(", ") : ""}"></div>
    <div class="field"><label>Description</label><textarea id="ef-desc">${ex ? ex.description : ""}</textarea></div>
    <div class="field"><label>Form Cues (one per line)</label><textarea id="ef-cues" style="min-height:80px;">${ex ? ex.formCues.join("\n") : ""}</textarea></div>
    <div class="field"><label>Common Mistakes (one per line)</label><textarea id="ef-mistakes" style="min-height:80px;">${ex ? ex.commonMistakes.join("\n") : ""}</textarea></div>
    <button class="btn btn--primary btn--block mt-16" data-action="save-exercise-form" data-exercise-id="${ex ? ex.id : ""}">Save Exercise</button>
  `);
}

function saveExerciseForm(existingId) {
  const name = $("#ef-name").value.trim();
  if (!name) { toast("Name is required"); return; }
  const id = existingId || Storage.uid("ex").replace("ex_", "custom_");
  const exercise = {
    id,
    name,
    primaryMuscle: $("#ef-primary").value.trim(),
    secondaryMuscles: $("#ef-secondary").value.split(",").map((s) => s.trim()).filter(Boolean),
    description: $("#ef-desc").value.trim(),
    formCues: $("#ef-cues").value.split("\n").map((s) => s.trim()).filter(Boolean),
    commonMistakes: $("#ef-mistakes").value.split("\n").map((s) => s.trim()).filter(Boolean)
  };
  Storage.upsertExercise(exercise);
  closeOverlay();
  toast("Exercise saved");
  if (AppState.screen === "manage-exercises") renderManageExercises($("#screen-root"));
}


// ---------------------------------------------------------------------------
// GLOBAL EVENT DELEGATION
// ---------------------------------------------------------------------------
document.addEventListener("click", (e) => {
  const t = e.target.closest("[data-action]");
  if (!t) return;
  const action = t.dataset.action;

  switch (action) {
    // --- Home / navigation ---
    case "start-today": {
      const day = WorkoutEngine.getDayForToday();
      WorkoutEngine.startWorkout(day.id);
      goToScreen("workout");
      break;
    }
    case "go-active-workout":
      goToScreen("workout");
      break;
    case "pick-day":
      renderDayPicker($("#screen-root"), t.dataset.day);
      break;
    case "start-day":
      WorkoutEngine.startWorkout(t.dataset.day);
      renderWorkoutScreen($("#screen-root"));
      break;

    // --- Active workout ---
    case "open-info":
      openExerciseInfo(t.dataset.exerciseId);
      break;
    case "edit-exercise-info":
      closeOverlay();
      setTimeout(() => openExerciseForm(t.dataset.exerciseId), 210);
      break;
    case "add-set":
      withActiveSession((session) => {
        const ex = session.exercises[t.dataset.exerciseIdx];
        const last = ex.sets[ex.sets.length - 1];
        ex.sets.push({ weight: last ? last.weight : 0, reps: last ? last.reps : ex.repMin, completed: false });
      });
      reRenderActiveWorkoutPreserveScroll();
      break;
    case "remove-set":
      withActiveSession((session) => {
        const ex = session.exercises[t.dataset.exerciseIdx];
        if (ex.sets.length > 1) ex.sets.splice(t.dataset.setIdx, 1);
        else toast("An exercise needs at least one set");
      });
      reRenderActiveWorkoutPreserveScroll();
      break;
    case "step-weight":
    case "step-reps": {
      const dir = Number(t.dataset.dir);
      withActiveSession((session) => {
        const ex = session.exercises[t.dataset.exerciseIdx];
        const set = ex.sets[t.dataset.setIdx];
        if (action === "step-weight") {
          const displayVal = kgToDisplay(set.weight) + dir * weightStepDisplay();
          set.weight = Math.max(0, displayToKg(displayVal));
        } else {
          set.reps = Math.max(0, set.reps + dir);
        }
      });
      reRenderActiveWorkoutPreserveScroll();
      break;
    }
    case "toggle-set": {
      let justCompleted = false;
      let exerciseId = null;
      withActiveSession((session) => {
        const ex = session.exercises[t.dataset.exerciseIdx];
        const set = ex.sets[t.dataset.setIdx];
        set.completed = !set.completed;
        justCompleted = set.completed;
        exerciseId = ex.exerciseId;
      });
      reRenderActiveWorkoutPreserveScroll();
      if (justCompleted) {
        const settings = Storage.getSettings();
        const seconds = isCompoundExercise(exerciseId) ? settings.restCompoundSeconds : settings.restIsolationSeconds;
        startRestTimer(seconds, "Rest");
      }
      break;
    }
    case "finish-workout":
      finishWorkout();
      break;
    case "confirm-finish-workout":
      confirmFinishWorkout();
      break;
    case "discard-workout":
      discardWorkout();
      break;
    case "confirm-discard-workout":
      confirmDiscardWorkout();
      break;

    // --- Rest timer ---
    case "rest-adjust":
      if (AppState.restTimer) {
        AppState.restTimer.remaining = Math.max(5, AppState.restTimer.remaining + Number(t.dataset.delta));
        updateRestOverlayTime();
      }
      break;
    case "rest-toggle-pause":
      if (AppState.restTimer) {
        AppState.restTimer.paused = !AppState.restTimer.paused;
        renderRestOverlay();
      }
      break;
    case "rest-skip":
      stopRestTimer(false);
      break;

    // --- History ---
    case "filter-history":
      AppState.historyFilter.type = t.dataset.type;
      renderHistory($("#screen-root"));
      break;
    case "open-history-detail":
      openHistoryDetail(t.dataset.sessionId);
      break;
    case "delete-history-entry":
      deleteHistoryEntry(t.dataset.sessionId);
      break;

    // --- Progress ---
    case "open-add-bodyweight":
      openAddBodyweight();
      break;
    case "save-bodyweight":
      saveBodyweight();
      break;
    case "open-add-measurement":
      openAddMeasurement();
      break;
    case "save-measurement":
      saveMeasurement();
      break;

    // --- Settings ---
    case "set-units":
      setUnits(t.dataset.units);
      break;
    case "set-rest":
      setRestDefault(t.dataset.kind, Number(t.dataset.seconds));
      break;
    case "export-data":
      exportData();
      break;
    case "import-data":
      importData();
      break;
    case "reset-data":
      resetData();
      break;
    case "confirm-reset-data":
      confirmResetData();
      break;

    // --- Routine / exercise management ---
    case "goto-edit-routine":
      goToSubScreen("edit-routine", { headerTitle: "Edit Routines", backTo: "settings" });
      break;
    case "edit-day":
      goToSubScreen("edit-day", { dayId: t.dataset.day, headerTitle: "Edit Day", backTo: "edit-routine" });
      break;
    case "goto-manage-exercises":
      goToSubScreen("manage-exercises", { headerTitle: "Manage Exercises", backTo: "settings" });
      break;
    case "goto-manage-exercises-new":
      closeOverlay();
      setTimeout(() => openExerciseForm(null), 210);
      break;
    case "edit-plan-exercise":
      openEditPlanExercise(t.dataset.day, Number(t.dataset.idx));
      break;
    case "confirm-edit-plan-exercise":
      confirmEditPlanExercise(t.dataset.day, Number(t.dataset.idx));
      break;
    case "remove-plan-exercise":
      removePlanExercise(t.dataset.day, Number(t.dataset.idx));
      break;
    case "open-add-plan-exercise":
      openAddPlanExercise(t.dataset.day);
      break;
    case "confirm-add-plan-exercise":
      confirmAddPlanExercise(t.dataset.day);
      break;
    case "open-new-exercise-form":
      openExerciseForm(t.dataset.exerciseId || null);
      break;
    case "save-exercise-form":
      saveExerciseForm(t.dataset.exerciseId || null);
      break;

    // --- Overlays ---
    case "close-overlay":
      closeOverlay();
      break;
  }
});

// --- change events (selects, text inputs that shouldn't re-render on every keystroke) ---
document.addEventListener("change", (e) => {
  if (e.target.id === "import-file-input" && e.target.files.length) {
    handleImportFile(e.target.files[0]);
    return;
  }
  const t = e.target.closest("[data-action]");
  if (!t) return;
  const action = t.dataset.action;

  switch (action) {
    case "input-weight":
      withActiveSession((session) => {
        const set = session.exercises[t.dataset.exerciseIdx].sets[t.dataset.setIdx];
        set.weight = Math.max(0, displayToKg(parseFloat(t.value) || 0));
      });
      break;
    case "input-reps":
      withActiveSession((session) => {
        const set = session.exercises[t.dataset.exerciseIdx].sets[t.dataset.setIdx];
        set.reps = Math.max(0, parseInt(t.value, 10) || 0);
      });
      break;
    case "edit-notes":
      withActiveSession((session) => {
        session.exercises[t.dataset.exerciseIdx].notes = t.value;
      });
      break;
    case "select-progress-exercise":
      AppState.progressExerciseId = t.value;
      renderProgress($("#screen-root"));
      break;
    case "edit-day-title": {
      const plan = Storage.getPlan();
      plan.days.find((d) => d.id === t.dataset.day).title = t.value;
      Storage.savePlan(plan);
      break;
    }
    case "edit-day-focus": {
      const plan = Storage.getPlan();
      plan.days.find((d) => d.id === t.dataset.day).focus = t.value;
      Storage.savePlan(plan);
      break;
    }
  }
});

// ---------------------------------------------------------------------------
// INIT
// ---------------------------------------------------------------------------
$("#bottom-nav").addEventListener("click", (e) => {
  const btn = e.target.closest(".nav-btn");
  if (!btn) return;
  goToScreen(btn.dataset.screen);
});

function init() {
  Storage.seedIfNeeded();
  goToScreen("home");
}

document.addEventListener("DOMContentLoaded", init);
