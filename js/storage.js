/**
 * storage.js
 * -----------------------------------------------------------------------
 * The ONLY module allowed to talk to localStorage directly.
 *
 *   UI (app.js) → Application Logic (workout.js) → Storage (this file) → LocalStorage
 *
 * Everything else in the app calls the `Storage` object below. That means
 * a future backend (e.g. Supabase) can be introduced by rewriting the
 * bodies of these functions to call an API instead of localStorage — no
 * other file needs to change. See README notes at the end of this file.
 * -----------------------------------------------------------------------
 */

const Storage = (() => {
  const KEYS = {
    PLAN: "gymtracker_plan",
    EXERCISES: "gymtracker_exercises",
    HISTORY: "gymtracker_history",
    ACTIVE: "gymtracker_active_session",
    BODYWEIGHT: "gymtracker_bodyweight",
    MEASUREMENTS: "gymtracker_measurements",
    SETTINGS: "gymtracker_settings",
    SEEDED: "gymtracker_seeded_v1"
  };

  const DEFAULT_SETTINGS = {
    units: "kg",
    theme: "dark",
    restCompoundSeconds: 150,
    restIsolationSeconds: 75
  };

  function read(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (raw === null) return fallback;
      return JSON.parse(raw);
    } catch (e) {
      console.error("Storage read failed for", key, e);
      return fallback;
    }
  }

  function write(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (e) {
      console.error("Storage write failed for", key, e);
      return false;
    }
  }

  function uid(prefix) {
    return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  }

  // --- First-run seeding -------------------------------------------------
  function seedIfNeeded() {
    if (read(KEYS.SEEDED, false)) return;
    write(KEYS.PLAN, DEFAULT_PLAN);
    write(KEYS.EXERCISES, EXERCISE_DB);
    write(KEYS.HISTORY, []);
    write(KEYS.BODYWEIGHT, []);
    write(KEYS.MEASUREMENTS, []);
    write(KEYS.SETTINGS, DEFAULT_SETTINGS);
    write(KEYS.SEEDED, true);
  }

  // --- Plan ---------------------------------------------------------------
  function getPlan() {
    return read(KEYS.PLAN, DEFAULT_PLAN);
  }
  function savePlan(plan) {
    return write(KEYS.PLAN, plan);
  }

  // --- Exercise database ----------------------------------------------------
  function getExercises() {
    return read(KEYS.EXERCISES, EXERCISE_DB);
  }
  function saveExercises(list) {
    return write(KEYS.EXERCISES, list);
  }
  function getExerciseById(id) {
    return getExercises().find((e) => e.id === id) || null;
  }
  function upsertExercise(exercise) {
    const list = getExercises();
    const idx = list.findIndex((e) => e.id === exercise.id);
    if (idx >= 0) list[idx] = exercise;
    else list.push(exercise);
    saveExercises(list);
    return exercise;
  }

  // --- Active (in-progress) workout session -------------------------------
  function getActiveSession() {
    return read(KEYS.ACTIVE, null);
  }
  function saveActiveSession(session) {
    return write(KEYS.ACTIVE, session);
  }
  function clearActiveSession() {
    localStorage.removeItem(KEYS.ACTIVE);
  }

  // --- Workout history ------------------------------------------------------
  function getHistory() {
    return read(KEYS.HISTORY, []);
  }
  function addHistoryEntry(session) {
    const history = getHistory();
    history.unshift(session); // newest first
    write(KEYS.HISTORY, history);
    return session;
  }
  function deleteHistoryEntry(sessionId) {
    const history = getHistory().filter((s) => s.id !== sessionId);
    write(KEYS.HISTORY, history);
  }
  function getMostRecentSessionForDay(dayId, excludeSessionId) {
    return (
      getHistory().find((s) => s.dayId === dayId && s.id !== excludeSessionId) ||
      null
    );
  }
  function getMostRecentSetsForExercise(exerciseId) {
    const history = getHistory();
    for (const session of history) {
      const ex = session.exercises.find((e) => e.exerciseId === exerciseId);
      if (ex && ex.sets && ex.sets.length) {
        return { date: session.dateEnd || session.dateStart, sets: ex.sets };
      }
    }
    return null;
  }

  // --- Bodyweight -----------------------------------------------------------
  function getBodyweightEntries() {
    return read(KEYS.BODYWEIGHT, []);
  }
  function addBodyweightEntry(entry) {
    const list = getBodyweightEntries();
    // one entry per date — overwrite if same date already logged
    const idx = list.findIndex((e) => e.date === entry.date);
    if (idx >= 0) list[idx] = entry;
    else list.push(entry);
    list.sort((a, b) => new Date(a.date) - new Date(b.date));
    write(KEYS.BODYWEIGHT, list);
    return list;
  }
  function deleteBodyweightEntry(date) {
    const list = getBodyweightEntries().filter((e) => e.date !== date);
    write(KEYS.BODYWEIGHT, list);
  }

  // --- Body measurements ------------------------------------------------------
  function getMeasurements() {
    return read(KEYS.MEASUREMENTS, []);
  }
  function addMeasurementEntry(entry) {
    const list = getMeasurements();
    const idx = list.findIndex((e) => e.date === entry.date);
    if (idx >= 0) list[idx] = { ...list[idx], ...entry };
    else list.push(entry);
    list.sort((a, b) => new Date(a.date) - new Date(b.date));
    write(KEYS.MEASUREMENTS, list);
    return list;
  }
  function deleteMeasurementEntry(date) {
    const list = getMeasurements().filter((e) => e.date !== date);
    write(KEYS.MEASUREMENTS, list);
  }

  // --- Settings ---------------------------------------------------------------
  function getSettings() {
    return { ...DEFAULT_SETTINGS, ...read(KEYS.SETTINGS, {}) };
  }
  function saveSettings(settings) {
    return write(KEYS.SETTINGS, { ...getSettings(), ...settings });
  }

  // --- Export / Import / Reset -------------------------------------------------
  function exportAll() {
    return {
      exportedAt: new Date().toISOString(),
      version: 1,
      plan: getPlan(),
      exercises: getExercises(),
      history: getHistory(),
      bodyweight: getBodyweightEntries(),
      measurements: getMeasurements(),
      settings: getSettings()
    };
  }
  function importAll(data) {
    if (!data || typeof data !== "object") throw new Error("Invalid backup file");
    if (data.plan) write(KEYS.PLAN, data.plan);
    if (data.exercises) write(KEYS.EXERCISES, data.exercises);
    if (data.history) write(KEYS.HISTORY, data.history);
    if (data.bodyweight) write(KEYS.BODYWEIGHT, data.bodyweight);
    if (data.measurements) write(KEYS.MEASUREMENTS, data.measurements);
    if (data.settings) write(KEYS.SETTINGS, data.settings);
    write(KEYS.SEEDED, true);
  }
  function resetAll() {
    Object.values(KEYS).forEach((k) => localStorage.removeItem(k));
    seedIfNeeded();
  }

  return {
    uid,
    seedIfNeeded,
    getPlan,
    savePlan,
    getExercises,
    saveExercises,
    getExerciseById,
    upsertExercise,
    getActiveSession,
    saveActiveSession,
    clearActiveSession,
    getHistory,
    addHistoryEntry,
    deleteHistoryEntry,
    getMostRecentSessionForDay,
    getMostRecentSetsForExercise,
    getBodyweightEntries,
    addBodyweightEntry,
    deleteBodyweightEntry,
    getMeasurements,
    addMeasurementEntry,
    deleteMeasurementEntry,
    getSettings,
    saveSettings,
    exportAll,
    importAll,
    resetAll
  };
})();

/**
 * FUTURE BACKEND MIGRATION NOTES
 * -----------------------------------------------------------------------
 * To move to Supabase (or any REST/Realtime backend) later:
 *  1. Keep this exact function signature list (getPlan, addHistoryEntry, …).
 *  2. Replace each function body with a `fetch`/Supabase client call.
 *  3. Most functions become `async` — calling code in workout.js/app.js
 *     will need `await`, but the shape of the data returned stays the same.
 *  4. Add an `auth.js` module for login/session, and gate calls behind it.
 * Nothing outside this file needs to know where the data actually lives.
 */
