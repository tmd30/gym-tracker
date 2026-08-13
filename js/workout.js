/**
 * workout.js
 * -----------------------------------------------------------------------
 * Application logic for an in-progress (or about-to-start) workout.
 * Talks to Storage for persistence, and exposes plain functions that
 * app.js calls to render the UI. Contains no DOM code.
 * -----------------------------------------------------------------------
 */

const WorkoutEngine = (() => {
  function todayIndex() {
    // 0 = Sunday in JS Date, but our plan is Monday-first. Convert.
    const jsDay = new Date().getDay(); // 0 Sun .. 6 Sat
    return jsDay === 0 ? 6 : jsDay - 1; // 0 Mon .. 6 Sun
  }

  function getDayForToday() {
    const plan = Storage.getPlan();
    return plan.days[todayIndex()];
  }

  function getDayById(dayId) {
    const plan = Storage.getPlan();
    return plan.days.find((d) => d.id === dayId) || null;
  }

  function estimateMinutes(day) {
    if (!day || !day.exercises.length) return 0;
    return Math.round(day.exercises.length * MINUTES_PER_EXERCISE_ESTIMATE);
  }

  // --- Starting a workout ---------------------------------------------------
  function buildSessionFromDay(day) {
    const exercises = day.exercises.map((planEx) => {
      const dbEx = Storage.getExerciseById(planEx.exerciseId);
      const previous = Storage.getMostRecentSetsForExercise(planEx.exerciseId);
      const startingSets = [];
      const numSets = planEx.sets || 3;
      for (let i = 0; i < numSets; i++) {
        const prevSet = previous && previous.sets[i];
        startingSets.push({
          weight: prevSet ? prevSet.weight : 0,
          reps: prevSet ? prevSet.reps : planEx.repMin,
          completed: false
        });
      }
      return {
        exerciseId: planEx.exerciseId,
        name: dbEx ? dbEx.name : "Unknown Exercise",
        sets: startingSets,
        repMin: planEx.repMin,
        repMax: planEx.repMax,
        notes: ""
      };
    });

    return {
      id: Storage.uid("session"),
      dayId: day.id,
      title: day.title,
      focus: day.focus,
      dateStart: new Date().toISOString(),
      dateEnd: null,
      durationSeconds: 0,
      exercises
    };
  }

  function startWorkout(dayId) {
    const day = getDayById(dayId);
    if (!day) throw new Error("Unknown workout day");
    const session = buildSessionFromDay(day);
    Storage.saveActiveSession(session);
    return session;
  }

  function getActiveSession() {
    return Storage.getActiveSession();
  }

  function resumeOrNull() {
    return Storage.getActiveSession();
  }

  function updateActiveSession(session) {
    Storage.saveActiveSession(session);
  }

  function discardActiveSession() {
    Storage.clearActiveSession();
  }

  function completeWorkout(session) {
    session.dateEnd = new Date().toISOString();
    session.durationSeconds = Math.round(
      (new Date(session.dateEnd) - new Date(session.dateStart)) / 1000
    );
    Storage.addHistoryEntry(session);
    Storage.clearActiveSession();
    return session;
  }

  // --- Previous performance & progressive overload --------------------------
  function getPreviousPerformance(exerciseId) {
    return Storage.getMostRecentSetsForExercise(exerciseId);
  }

  /**
   * Very small, conservative overload heuristic:
   * If every completed set last time hit (or exceeded) the top of the rep
   * range, suggest a modest weight increase next time. Otherwise suggest
   * repeating the same weight and pushing for +1 rep. Never auto-applies —
   * only returns a suggestion object for the UI to show.
   */
  function getOverloadSuggestion(exerciseId, repMin, repMax) {
    const previous = getPreviousPerformance(exerciseId);
    if (!previous || !previous.sets.length) return null;
    const sets = previous.sets.filter((s) => s.completed !== false);
    if (!sets.length) return null;

    const allAtTop = sets.every((s) => s.reps >= repMax);
    const topWeight = Math.max(...sets.map((s) => s.weight));

    if (allAtTop && topWeight > 0) {
      const bump = topWeight >= 20 ? 2.5 : topWeight >= 5 ? 1.25 : 0.5;
      return {
        type: "increase_weight",
        suggestedWeightKg: round(topWeight + bump),
        repMin,
        repMax
      };
    }
    return {
      type: "same_weight",
      suggestedWeightKg: topWeight,
      repMin,
      repMax
    };
  }

  function round(n) {
    return Math.round(n * 100) / 100;
  }

  // --- Streak / weekly stats --------------------------------------------------
  function getWeeklyStats() {
    const history = Storage.getHistory();
    const now = new Date();
    const startOfWeek = new Date(now);
    const dow = (now.getDay() + 6) % 7; // Mon = 0
    startOfWeek.setDate(now.getDate() - dow);
    startOfWeek.setHours(0, 0, 0, 0);

    const thisWeek = history.filter((s) => new Date(s.dateStart) >= startOfWeek);
    const plan = Storage.getPlan();
    const trainingDaysCount = plan.days.filter((d) => d.exercises.length > 0).length;
    return { completed: thisWeek.length, target: trainingDaysCount };
  }

  function getCurrentStreak() {
    const history = Storage.getHistory();
    if (!history.length) return 0;
    const dates = new Set(
      history.map((s) => new Date(s.dateStart).toDateString())
    );
    let streak = 0;
    const cursor = new Date();
    // If nothing logged today yet, still allow streak to count from yesterday.
    if (!dates.has(cursor.toDateString())) {
      cursor.setDate(cursor.getDate() - 1);
    }
    while (dates.has(cursor.toDateString())) {
      streak++;
      cursor.setDate(cursor.getDate() - 1);
    }
    return streak;
  }

  function getLastWorkout() {
    const history = Storage.getHistory();
    return history.length ? history[0] : null;
  }

  // --- Progress metrics for a single exercise --------------------------------
  function getExerciseProgress(exerciseId) {
    const history = Storage.getHistory();
    const points = [];
    // oldest -> newest for charting
    const sorted = [...history].sort(
      (a, b) => new Date(a.dateStart) - new Date(b.dateStart)
    );
    for (const session of sorted) {
      const ex = session.exercises.find((e) => e.exerciseId === exerciseId);
      if (!ex) continue;
      const completedSets = ex.sets.filter((s) => s.completed);
      if (!completedSets.length) continue;
      const bestSet = completedSets.reduce((best, s) =>
        s.weight > best.weight ? s : best
      );
      const volume = completedSets.reduce((sum, s) => sum + s.weight * s.reps, 0);
      points.push({
        date: session.dateStart,
        bestWeight: bestSet.weight,
        bestReps: bestSet.reps,
        volume,
        estimated1RM: round(bestSet.weight * (1 + bestSet.reps / 30))
      });
    }
    return points;
  }

  return {
    todayIndex,
    getDayForToday,
    getDayById,
    estimateMinutes,
    startWorkout,
    getActiveSession,
    resumeOrNull,
    updateActiveSession,
    discardActiveSession,
    completeWorkout,
    getPreviousPerformance,
    getOverloadSuggestion,
    getWeeklyStats,
    getCurrentStreak,
    getLastWorkout,
    getExerciseProgress
  };
})();
