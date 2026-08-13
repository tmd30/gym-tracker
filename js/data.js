/**
 * data.js
 * -----------------------------------------------------------------------
 * Static seed data: the exercise database and the default workout plan.
 * This module never touches storage — it only describes what a *fresh*
 * install looks like. storage.js decides whether to write it.
 * -----------------------------------------------------------------------
 */

const EXERCISE_DB = [
  {
    id: "incline_dumbbell_press",
    name: "Incline Dumbbell Press",
    primaryMuscle: "Upper Chest",
    secondaryMuscles: ["Front Delts", "Triceps"],
    description: "A pressing movement on an incline bench that shifts emphasis onto the upper/clavicular chest fibers.",
    formCues: [
      "Keep shoulder blades gently retracted",
      "Keep feet planted",
      "Lower dumbbells under control",
      "Keep elbows slightly tucked",
      "Press without bouncing"
    ],
    commonMistakes: [
      "Excessive bench angle",
      "Flaring elbows",
      "Using momentum",
      "Dropping the dumbbells too quickly"
    ]
  },
  {
    id: "flat_bench_press",
    name: "Flat Dumbbell/Barbell Press",
    primaryMuscle: "Chest",
    secondaryMuscles: ["Front Delts", "Triceps"],
    description: "A horizontal press that builds overall chest thickness.",
    formCues: [
      "Plant feet flat on the floor",
      "Retract shoulder blades before unracking",
      "Lower to mid-chest with control",
      "Drive through your whole hand"
    ],
    commonMistakes: [
      "Bouncing the bar off the chest",
      "Flaring elbows to 90°",
      "Losing shoulder blade position",
      "Partial range of motion"
    ]
  },
  {
    id: "low_to_high_cable_fly",
    name: "Low-to-High Cable Fly",
    primaryMuscle: "Upper Chest",
    secondaryMuscles: ["Front Delts"],
    description: "An isolation fly pulling from low pulleys upward, targeting the clavicular chest through a stretch-to-squeeze path.",
    formCues: [
      "Slight forward lean",
      "Soft bend in the elbows",
      "Squeeze at the top, don't just meet hands",
      "Control the eccentric stretch"
    ],
    commonMistakes: [
      "Turning it into a press",
      "Using too much weight and losing range",
      "Locking the elbows straight"
    ]
  },
  {
    id: "machine_lateral_raise",
    name: "Machine Lateral Raise",
    primaryMuscle: "Side Delts",
    secondaryMuscles: [],
    description: "A machine isolation raise that keeps constant tension on the side delts without needing to stabilize free weight.",
    formCues: [
      "Set pad height so elbow is level with shoulder",
      "Lead with the elbow, not the hand",
      "Pause briefly at the top",
      "Control the lowering phase"
    ],
    commonMistakes: [
      "Shrugging the traps",
      "Using too much weight and short-stroking reps",
      "Leaning away from the machine"
    ]
  },
  {
    id: "dumbbell_lateral_raise",
    name: "Dumbbell Lateral Raise",
    primaryMuscle: "Side Delts",
    secondaryMuscles: ["Traps"],
    description: "A free-weight raise that builds shoulder width via the medial deltoid.",
    formCues: [
      "Slight bend in the elbows",
      "Raise to roughly shoulder height",
      "Lead with the elbows",
      "Control the descent, don't just drop"
    ],
    commonMistakes: [
      "Swinging the torso for momentum",
      "Raising past shoulder height",
      "Using wrists to muscle the weight up"
    ]
  },
  {
    id: "rope_triceps_pushdown",
    name: "Rope Triceps Pushdown",
    primaryMuscle: "Triceps",
    secondaryMuscles: [],
    description: "A cable pushdown using a rope attachment allowing the hands to split apart at the bottom for a full triceps contraction.",
    formCues: [
      "Keep elbows pinned to your sides",
      "Extend fully and spread the rope at the bottom",
      "Control the return, don't let the weight yank you up"
    ],
    commonMistakes: [
      "Letting elbows drift forward",
      "Using body weight/leaning to move the load",
      "Partial extension"
    ]
  },
  {
    id: "overhead_rope_extension",
    name: "Overhead Rope Extension",
    primaryMuscle: "Triceps",
    secondaryMuscles: [],
    description: "An overhead cable extension that stretches the long head of the triceps under load.",
    formCues: [
      "Keep elbows fixed and pointed forward",
      "Lower until you feel a full stretch",
      "Extend fully without locking out violently"
    ],
    commonMistakes: [
      "Elbows flaring out",
      "Using shoulders to drive the movement",
      "Cutting the stretch short"
    ]
  },
  {
    id: "assisted_pull_up",
    name: "Assisted Pull-Up",
    primaryMuscle: "Lats",
    secondaryMuscles: ["Biceps", "Rear Delts"],
    description: "A vertical pull using a machine or band assistance to build toward unassisted pull-ups.",
    formCues: [
      "Start from a dead hang",
      "Pull elbows down and back",
      "Lead with the chest toward the bar",
      "Control the descent"
    ],
    commonMistakes: [
      "Using too much assistance to feel the lats",
      "Kipping or swinging",
      "Not reaching full extension at the bottom"
    ]
  },
  {
    id: "lat_pulldown",
    name: "Lat Pulldown",
    primaryMuscle: "Lats",
    secondaryMuscles: ["Biceps", "Rear Delts"],
    description: "A machine vertical pull that builds lat width.",
    formCues: [
      "Grip slightly wider than shoulders",
      "Drive elbows down toward hips",
      "Lean back only slightly",
      "Control the weight on the way up"
    ],
    commonMistakes: [
      "Pulling with the arms instead of the back",
      "Excessive leaning back",
      "Using momentum/bouncing"
    ]
  },
  {
    id: "single_arm_cable_lat_pulldown",
    name: "Single-Arm Cable Lat Pulldown",
    primaryMuscle: "Lats",
    secondaryMuscles: ["Biceps"],
    description: "A unilateral pulldown that lets each side of the back work independently and through a longer stretch.",
    formCues: [
      "Let the working shoulder reach up into a full stretch",
      "Pull the elbow down and back",
      "Avoid rotating the torso to cheat the pull"
    ],
    commonMistakes: [
      "Twisting the torso for leverage",
      "Short range of motion",
      "Gripping too hard with the forearm instead of pulling with the back"
    ]
  },
  {
    id: "chest_supported_row",
    name: "Chest-Supported Row",
    primaryMuscle: "Mid Back",
    secondaryMuscles: ["Lats", "Biceps", "Rear Delts"],
    description: "A horizontal pulling row braced against a pad, removing lower-back involvement so the back can be trained hard.",
    formCues: [
      "Chest stays pinned to the pad",
      "Drive elbows back, squeeze shoulder blades",
      "Control the stretch forward"
    ],
    commonMistakes: [
      "Lifting the chest off the pad to cheat the row",
      "Shrugging instead of retracting",
      "Using only the arms"
    ]
  },
  {
    id: "face_pull",
    name: "Face Pull",
    primaryMuscle: "Rear Delts",
    secondaryMuscles: ["Traps", "Rotator Cuff"],
    description: "A cable pull to the face that strengthens the rear delts and external rotators for shoulder health.",
    formCues: [
      "Pull to eye/forehead level",
      "Externally rotate at the end of the pull",
      "Keep elbows high"
    ],
    commonMistakes: [
      "Pulling too low, turning it into a row",
      "Using too much weight and losing rotation",
      "Shrugging the shoulders up"
    ]
  },
  {
    id: "incline_dumbbell_curl",
    name: "Incline Dumbbell Curl",
    primaryMuscle: "Biceps",
    secondaryMuscles: [],
    description: "A curl performed lying back on an incline bench, placing the biceps in a stretched position for the whole set.",
    formCues: [
      "Let arms hang straight down at the start",
      "Curl without swinging the shoulders forward",
      "Control the lowering phase fully"
    ],
    commonMistakes: [
      "Sitting too upright and losing the stretch",
      "Using momentum",
      "Not fully lowering the weight"
    ]
  },
  {
    id: "hammer_curl",
    name: "Hammer Curl",
    primaryMuscle: "Biceps",
    secondaryMuscles: ["Forearms"],
    description: "A neutral-grip curl that emphasizes the brachialis and forearms alongside the biceps.",
    formCues: [
      "Keep palms facing each other throughout",
      "Curl without swinging the elbows forward",
      "Squeeze at the top"
    ],
    commonMistakes: [
      "Swinging the torso",
      "Using shoulder momentum",
      "Only doing partial reps"
    ]
  },
  {
    id: "squat",
    name: "Squat / Smith Squat",
    primaryMuscle: "Quads",
    secondaryMuscles: ["Glutes", "Hamstrings"],
    description: "A foundational compound lift for lower-body strength and quad development.",
    formCues: [
      "Brace your core before descending",
      "Keep knees tracking over toes",
      "Descend to at least parallel",
      "Drive through mid-foot on the way up"
    ],
    commonMistakes: [
      "Knees caving inward",
      "Rounding the lower back",
      "Rising onto the toes",
      "Cutting depth short"
    ]
  },
  {
    id: "leg_press",
    name: "Leg Press",
    primaryMuscle: "Quads",
    secondaryMuscles: ["Glutes", "Hamstrings"],
    description: "A machine compound movement that loads the quads and glutes with reduced stabilizer demand.",
    formCues: [
      "Feet shoulder-width on the platform",
      "Lower until knees reach roughly 90°",
      "Don't let the lower back round off the pad",
      "Drive evenly through both feet"
    ],
    commonMistakes: [
      "Locking knees out hard at the top",
      "Letting hips round off the seat at the bottom",
      "Placing feet too low, stressing the knees"
    ]
  },
  {
    id: "walking_lunges",
    name: "Walking Lunges",
    primaryMuscle: "Quads",
    secondaryMuscles: ["Glutes", "Hamstrings"],
    description: "A unilateral, dynamic lower-body movement that also challenges balance and stability.",
    formCues: [
      "Take a controlled step, don't lunge too far",
      "Keep torso upright",
      "Drop the back knee toward the floor",
      "Push through the front heel to rise"
    ],
    commonMistakes: [
      "Letting the front knee cave inward",
      "Taking too short a step, stressing the knee",
      "Leaning far forward"
    ]
  },
  {
    id: "leg_extension",
    name: "Leg Extension",
    primaryMuscle: "Quads",
    secondaryMuscles: [],
    description: "A machine isolation movement that isolates the quadriceps through knee extension.",
    formCues: [
      "Align knee joint with the machine pivot",
      "Extend fully and squeeze",
      "Lower under control, don't drop the weight"
    ],
    commonMistakes: [
      "Using momentum/kicking the weight up",
      "Only performing partial reps",
      "Gripping the handles too hard instead of focusing on the quads"
    ]
  },
  {
    id: "leg_curl",
    name: "Leg Curl",
    primaryMuscle: "Hamstrings",
    secondaryMuscles: [],
    description: "A machine isolation movement that targets the hamstrings through knee flexion.",
    formCues: [
      "Keep hips pressed into the pad",
      "Curl through a full range",
      "Control the weight back down"
    ],
    commonMistakes: [
      "Hips rising off the pad",
      "Using momentum",
      "Short range of motion"
    ]
  },
  {
    id: "standing_calf_raise",
    name: "Standing Calf Raise",
    primaryMuscle: "Calves",
    secondaryMuscles: [],
    description: "A standing raise that trains the gastrocnemius through a full stretch-to-contraction range.",
    formCues: [
      "Lower into a full stretch at the bottom",
      "Rise fully onto the toes",
      "Pause briefly at the top"
    ],
    commonMistakes: [
      "Bouncing at the bottom",
      "Only using a short range of motion",
      "Rushing the tempo"
    ]
  },
  {
    id: "seated_shoulder_press",
    name: "Seated Machine/DB Shoulder Press",
    primaryMuscle: "Shoulders",
    secondaryMuscles: ["Triceps", "Upper Chest"],
    description: "A vertical press that builds overall shoulder size and pressing strength.",
    formCues: [
      "Keep core braced against the backrest",
      "Press up without arching the lower back excessively",
      "Lower under control to ear level"
    ],
    commonMistakes: [
      "Excessive lower-back arch",
      "Flaring elbows too far back",
      "Partial lockout"
    ]
  },
  {
    id: "cable_lateral_raise",
    name: "Cable Lateral Raise",
    primaryMuscle: "Side Delts",
    secondaryMuscles: [],
    description: "A single-arm lateral raise using a low cable pulley, providing constant tension unlike dumbbells.",
    formCues: [
      "Stand side-on to the pulley",
      "Lead with the elbow to shoulder height",
      "Control the lowering phase"
    ],
    commonMistakes: [
      "Leaning the torso away to cheat the raise",
      "Shrugging the traps",
      "Raising past shoulder height"
    ]
  },
  {
    id: "incline_chest_press",
    name: "Incline Chest Press",
    primaryMuscle: "Upper Chest",
    secondaryMuscles: ["Front Delts", "Triceps"],
    description: "A machine or dumbbell incline press for upper chest development, useful as a second push-day chest movement.",
    formCues: [
      "Retract shoulder blades",
      "Press in line with the incline angle",
      "Control the descent"
    ],
    commonMistakes: [
      "Flaring elbows",
      "Using a bench angle that's too steep",
      "Bouncing the weight at the bottom"
    ]
  },
  {
    id: "pec_deck",
    name: "Pec Deck",
    primaryMuscle: "Chest",
    secondaryMuscles: ["Front Delts"],
    description: "A machine fly isolation movement that squeezes the chest through a fixed arc.",
    formCues: [
      "Set the seat so handles sit at chest height",
      "Squeeze at the midpoint",
      "Control the stretch back out"
    ],
    commonMistakes: [
      "Slamming the handles together",
      "Using too much weight and shortening range",
      "Shrugging the shoulders"
    ]
  },
  {
    id: "seated_triceps_press",
    name: "Seated Triceps Press",
    primaryMuscle: "Triceps",
    secondaryMuscles: [],
    description: "A machine or dumbbell overhead/seated press that isolates the triceps.",
    formCues: [
      "Keep elbows fixed in place",
      "Extend fully",
      "Lower under control"
    ],
    commonMistakes: [
      "Letting elbows flare out",
      "Using the shoulders to assist",
      "Partial extension"
    ]
  },
  {
    id: "overhead_db_rope_extension",
    name: "Overhead Dumbbell/Rope Extension",
    primaryMuscle: "Triceps",
    secondaryMuscles: [],
    description: "An overhead extension targeting the long head of the triceps, performed with either a dumbbell or rope.",
    formCues: [
      "Keep elbows pointed forward and fixed",
      "Lower to a full stretch",
      "Extend without locking out harshly"
    ],
    commonMistakes: [
      "Elbows drifting outward",
      "Using momentum from the shoulders",
      "Cutting the stretch short"
    ]
  },
  {
    id: "t_bar_row",
    name: "T-Bar Row",
    primaryMuscle: "Mid Back",
    secondaryMuscles: ["Lats", "Biceps", "Rear Delts"],
    description: "A loaded horizontal row that builds back thickness.",
    formCues: [
      "Hinge at the hips with a flat back",
      "Pull elbows back, squeeze shoulder blades",
      "Control the weight down"
    ],
    commonMistakes: [
      "Rounding the lower back",
      "Using momentum/jerking the weight",
      "Standing too upright, turning it into a shrug"
    ]
  },
  {
    id: "seated_cable_row",
    name: "Seated Cable Row",
    primaryMuscle: "Mid Back",
    secondaryMuscles: ["Lats", "Biceps"],
    description: "A seated horizontal pull that builds back thickness with a controlled, stable base.",
    formCues: [
      "Sit tall, hinge slightly at the hips",
      "Pull elbows back past the torso",
      "Control the stretch forward"
    ],
    commonMistakes: [
      "Rocking the torso to cheat the pull",
      "Rounding the shoulders forward on the stretch",
      "Using only the arms"
    ]
  },
  {
    id: "neutral_grip_lat_pulldown",
    name: "Neutral-Grip Lat Pulldown",
    primaryMuscle: "Lats",
    secondaryMuscles: ["Biceps", "Mid Back"],
    description: "A pulldown variation using a neutral grip that shifts emphasis slightly toward the lower lats and back thickness.",
    formCues: [
      "Pull elbows straight down toward the hips",
      "Keep a slight lean back only",
      "Control the ascent"
    ],
    commonMistakes: [
      "Excessive leaning back",
      "Using momentum",
      "Shrugging instead of pulling with the lats"
    ]
  },
  {
    id: "reverse_pec_deck",
    name: "Reverse Pec Deck",
    primaryMuscle: "Rear Delts",
    secondaryMuscles: ["Traps", "Mid Back"],
    description: "A machine reverse fly that isolates the rear delts and upper back.",
    formCues: [
      "Keep a slight bend in the elbows",
      "Lead with the elbows, squeeze the shoulder blades",
      "Control the return"
    ],
    commonMistakes: [
      "Using too much weight and losing range",
      "Shrugging the traps",
      "Turning it into a row with the arms"
    ]
  },
  {
    id: "hyperextension",
    name: "Hyperextension",
    primaryMuscle: "Lower Back",
    secondaryMuscles: ["Glutes", "Hamstrings"],
    description: "A posterior-chain movement on a hyperextension bench that reinforces hip hinge strength.",
    formCues: [
      "Hinge from the hips, not the lower back",
      "Keep a neutral spine throughout",
      "Squeeze glutes at the top"
    ],
    commonMistakes: [
      "Overextending into hyperlordosis at the top",
      "Rounding the back on the way down",
      "Using momentum to bounce up"
    ]
  },
  {
    id: "preacher_curl",
    name: "Preacher Curl",
    primaryMuscle: "Biceps",
    secondaryMuscles: [],
    description: "A curl performed with the arms braced on an angled pad, removing shoulder momentum from the movement.",
    formCues: [
      "Keep upper arms flush against the pad",
      "Curl through a full range",
      "Control the lowering phase, don't let it drop"
    ],
    commonMistakes: [
      "Lifting the elbows off the pad",
      "Using momentum",
      "Not fully extending at the bottom"
    ]
  },
  {
    id: "cable_curl",
    name: "Cable Curl",
    primaryMuscle: "Biceps",
    secondaryMuscles: [],
    description: "A curl using a cable and bar, providing constant tension through the whole range unlike free weights.",
    formCues: [
      "Keep elbows pinned to your sides",
      "Curl through a full range",
      "Control the return"
    ],
    commonMistakes: [
      "Swinging the torso",
      "Letting elbows drift forward",
      "Using shoulder momentum"
    ]
  },
  {
    id: "romanian_deadlift",
    name: "Romanian Deadlift",
    primaryMuscle: "Hamstrings",
    secondaryMuscles: ["Glutes", "Lower Back"],
    description: "A hip-hinge movement that stretches and loads the hamstrings and glutes with a straighter-leg pattern.",
    formCues: [
      "Push hips back first, soft knee bend",
      "Keep the bar/dumbbells close to the legs",
      "Keep a neutral spine throughout",
      "Stop the descent when hamstrings feel fully stretched"
    ],
    commonMistakes: [
      "Rounding the lower back",
      "Bending the knees too much, turning it into a squat",
      "Bar drifting away from the legs"
    ]
  },
  {
    id: "hip_thrust",
    name: "Hip Thrust",
    primaryMuscle: "Glutes",
    secondaryMuscles: ["Hamstrings"],
    description: "A hip-extension movement performed with the upper back supported on a bench, heavily loading the glutes.",
    formCues: [
      "Chin tucked, ribs down",
      "Drive through heels, extend hips fully",
      "Squeeze the glutes hard at the top",
      "Control the lowering phase"
    ],
    commonMistakes: [
      "Overextending the lower back at the top",
      "Pushing through the toes instead of heels",
      "Not reaching full hip extension"
    ]
  },
  {
    id: "seated_lying_leg_curl",
    name: "Seated/Lying Leg Curl",
    primaryMuscle: "Hamstrings",
    secondaryMuscles: [],
    description: "A machine isolation movement for the hamstrings, done seated or lying depending on the equipment available.",
    formCues: [
      "Keep hips pinned to the pad or seat",
      "Curl through a full range",
      "Control the weight back down"
    ],
    commonMistakes: [
      "Hips lifting off the pad",
      "Using momentum",
      "Short range of motion"
    ]
  },
  {
    id: "bulgarian_split_squat",
    name: "Bulgarian Split Squat",
    primaryMuscle: "Glutes",
    secondaryMuscles: ["Quads", "Hamstrings"],
    description: "A rear-foot-elevated unilateral squat that heavily loads the front leg's glutes and quads.",
    formCues: [
      "Keep most of the weight on the front foot",
      "Torso slightly forward, hips square",
      "Lower until the back knee nears the floor",
      "Drive through the front heel"
    ],
    commonMistakes: [
      "Placing the back foot too high, limiting depth",
      "Letting the front knee cave inward",
      "Pushing off the back foot too much"
    ]
  },
  {
    id: "seated_calf_raise",
    name: "Seated Calf Raise",
    primaryMuscle: "Calves",
    secondaryMuscles: [],
    description: "A seated raise that emphasizes the soleus with the knee bent.",
    formCues: [
      "Lower into a full stretch",
      "Rise fully onto the toes",
      "Pause briefly at the top"
    ],
    commonMistakes: [
      "Bouncing at the bottom",
      "Using a short range of motion",
      "Rushing the tempo"
    ]
  },
  {
    id: "hanging_leg_raise",
    name: "Hanging Leg Raise",
    primaryMuscle: "Abs",
    secondaryMuscles: ["Hip Flexors"],
    description: "A hanging core movement that trains the lower abdominals through hip flexion.",
    formCues: [
      "Avoid swinging, keep the body controlled",
      "Curl the pelvis up, don't just swing the legs",
      "Lower with control"
    ],
    commonMistakes: [
      "Using momentum and swinging",
      "Only moving from the hips without a pelvic curl",
      "Rushing through reps"
    ]
  },
  {
    id: "cable_crunch",
    name: "Cable Crunch",
    primaryMuscle: "Abs",
    secondaryMuscles: [],
    description: "A kneeling cable crunch that loads the abs directly through spinal flexion.",
    formCues: [
      "Keep hips fixed, flex from the spine",
      "Crunch down toward the knees",
      "Control the return to a full stretch"
    ],
    commonMistakes: [
      "Pulling with the arms instead of crunching",
      "Using the hips to bend instead of the spine",
      "Using too much weight and losing range"
    ]
  }
];

// Default 6-day Push/Pull/Legs plan. Each exercise entry stores its own
// target rep RANGE ("min"/"max") — this is what "3 x 8-10" means in the model.
const DEFAULT_PLAN = {
  days: [
    {
      id: "monday",
      label: "MONDAY",
      title: "PUSH A",
      focus: "Upper Chest + Side Delts",
      exercises: [
        { exerciseId: "incline_dumbbell_press", sets: 3, repMin: 8, repMax: 10 },
        { exerciseId: "flat_bench_press", sets: 3, repMin: 8, repMax: 12 },
        { exerciseId: "low_to_high_cable_fly", sets: 3, repMin: 12, repMax: 15 },
        { exerciseId: "machine_lateral_raise", sets: 4, repMin: 12, repMax: 15 },
        { exerciseId: "dumbbell_lateral_raise", sets: 2, repMin: 15, repMax: 20 },
        { exerciseId: "rope_triceps_pushdown", sets: 3, repMin: 10, repMax: 12 },
        { exerciseId: "overhead_rope_extension", sets: 3, repMin: 12, repMax: 15 }
      ]
    },
    {
      id: "tuesday",
      label: "TUESDAY",
      title: "PULL A",
      focus: "Lat Width + Biceps",
      exercises: [
        { exerciseId: "assisted_pull_up", sets: 3, repMin: 6, repMax: 10 },
        { exerciseId: "lat_pulldown", sets: 3, repMin: 8, repMax: 12 },
        { exerciseId: "single_arm_cable_lat_pulldown", sets: 3, repMin: 10, repMax: 12 },
        { exerciseId: "chest_supported_row", sets: 3, repMin: 8, repMax: 12 },
        { exerciseId: "face_pull", sets: 3, repMin: 12, repMax: 15 },
        { exerciseId: "incline_dumbbell_curl", sets: 3, repMin: 10, repMax: 12 },
        { exerciseId: "hammer_curl", sets: 3, repMin: 10, repMax: 12 }
      ]
    },
    {
      id: "wednesday",
      label: "WEDNESDAY",
      title: "LEGS A",
      focus: "Quad Priority",
      exercises: [
        { exerciseId: "squat", sets: 3, repMin: 8, repMax: 10 },
        { exerciseId: "leg_press", sets: 3, repMin: 10, repMax: 12 },
        { exerciseId: "walking_lunges", sets: 2, repMin: 10, repMax: 12 },
        { exerciseId: "leg_extension", sets: 3, repMin: 12, repMax: 15 },
        { exerciseId: "leg_curl", sets: 3, repMin: 10, repMax: 15 },
        { exerciseId: "standing_calf_raise", sets: 4, repMin: 12, repMax: 20 }
      ]
    },
    {
      id: "thursday",
      label: "THURSDAY",
      title: "PUSH B",
      focus: "Shoulders + Chest + Triceps",
      exercises: [
        { exerciseId: "seated_shoulder_press", sets: 3, repMin: 8, repMax: 10 },
        { exerciseId: "cable_lateral_raise", sets: 3, repMin: 12, repMax: 15 },
        { exerciseId: "machine_lateral_raise", sets: 3, repMin: 15, repMax: 20 },
        { exerciseId: "incline_chest_press", sets: 3, repMin: 8, repMax: 12 },
        { exerciseId: "pec_deck", sets: 2, repMin: 12, repMax: 15 },
        { exerciseId: "seated_triceps_press", sets: 3, repMin: 10, repMax: 12 },
        { exerciseId: "overhead_db_rope_extension", sets: 3, repMin: 12, repMax: 15 }
      ]
    },
    {
      id: "friday",
      label: "FRIDAY",
      title: "PULL B",
      focus: "Back Thickness + Rear Delts",
      exercises: [
        { exerciseId: "t_bar_row", sets: 3, repMin: 8, repMax: 10 },
        { exerciseId: "seated_cable_row", sets: 3, repMin: 10, repMax: 12 },
        { exerciseId: "neutral_grip_lat_pulldown", sets: 3, repMin: 10, repMax: 12 },
        { exerciseId: "reverse_pec_deck", sets: 3, repMin: 12, repMax: 15 },
        { exerciseId: "hyperextension", sets: 2, repMin: 12, repMax: 15 },
        { exerciseId: "preacher_curl", sets: 3, repMin: 10, repMax: 12 },
        { exerciseId: "cable_curl", sets: 2, repMin: 12, repMax: 15 }
      ]
    },
    {
      id: "saturday",
      label: "SATURDAY",
      title: "LEGS B",
      focus: "Hamstrings + Glutes + Abs",
      exercises: [
        { exerciseId: "romanian_deadlift", sets: 3, repMin: 8, repMax: 10 },
        { exerciseId: "hip_thrust", sets: 3, repMin: 8, repMax: 12 },
        { exerciseId: "leg_press", sets: 3, repMin: 10, repMax: 12 },
        { exerciseId: "seated_lying_leg_curl", sets: 3, repMin: 10, repMax: 15 },
        { exerciseId: "bulgarian_split_squat", sets: 2, repMin: 8, repMax: 10 },
        { exerciseId: "seated_calf_raise", sets: 4, repMin: 12, repMax: 20 },
        { exerciseId: "hanging_leg_raise", sets: 3, repMin: 10, repMax: 15 },
        { exerciseId: "cable_crunch", sets: 3, repMin: 10, repMax: 15 }
      ]
    },
    {
      id: "sunday",
      label: "SUNDAY",
      title: "REST",
      focus: "",
      exercises: []
    }
  ]
};

// Roughly 8-10 minutes per exercise including rest — used only to show an
// estimated duration on the Home screen before a workout has started.
const MINUTES_PER_EXERCISE_ESTIMATE = 10.5;
