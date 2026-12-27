/* the programmes a new phone starts with, with no weights filled in. Nothing you log is ever kept here */
const START={
 "pins": [],
 "sessions": [],
 "pain": [],
 "rehab": [],
 "programs": [
  {
   "id": "p2",
   "name": "Bench + vertical jump",
   "days": [
    {
     "day": "Monday",
     "ex": [
      {
       "id": "cmj",
       "name": "Countermovement jump",
       "w": 0,
       "s": [
        3,
        3,
        3,
        3
       ],
       "m": {
        "quads": 1,
        "glutes": 1,
        "calves": 0.5
       },
       "note": "Jump and reach: touch a wall as high as you can, full effort. 90 s rest"
      },
      {
       "id": "lbsq",
       "name": "Low-bar back squat",
       "w": null,
       "s": [
        4,
        4,
        4,
        4
       ],
       "m": {
        "quads": 1,
        "glutes": 1,
        "adductors": 1,
        "lowerBack": 0.5
       },
       "note": "RPE 8, drive up fast. 3 min rest"
      },
      {
       "id": "rdl",
       "name": "Romanian deadlift",
       "w": null,
       "s": [
        6,
        6,
        6
       ],
       "m": {
        "hamstrings": 1,
        "glutes": 1,
        "lowerBack": 0.5,
        "forearms": 0.5
       },
       "note": "RPE 7, slow on the way down. 2 min rest"
      },
      {
       "id": "bss",
       "name": "Bulgarian split squat",
       "w": null,
       "s": [
        8,
        8
       ],
       "m": {
        "quads": 1,
        "glutes": 1,
        "adductors": 0.5
       },
       "note": "Reps each leg. 90 s rest"
      },
      {
       "id": "calfm",
       "name": "Calf raise machine",
       "w": null,
       "s": [
        10,
        10,
        10
       ],
       "m": {
        "calves": 1
       },
       "note": "2 s pause at the bottom. Superset with tibialis raise"
      },
      {
       "id": "tib",
       "name": "Tibialis raise",
       "w": 0,
       "s": [
        15,
        15
       ],
       "m": {
        "tibialis": 1
       },
       "note": "Back against a wall"
      },
      {
       "id": "pallof",
       "name": "Pallof press",
       "w": null,
       "s": [
        10,
        10
       ],
       "m": {
        "obliques": 1,
        "abs": 0.5
       },
       "note": "Reps each side. Superset with hanging leg raise"
      },
      {
       "id": "hlr",
       "name": "Hanging leg raise",
       "w": 0,
       "s": [
        "F",
        "F"
       ],
       "m": {
        "abs": 1
       }
      }
     ]
    },
    {
     "day": "Tuesday",
     "ex": [
      {
       "id": "bc2",
       "name": "Bench clusters: doubles",
       "w": null,
       "s": [
        2,
        2,
        2,
        2,
        2
       ],
       "m": {
        "chest": 1,
        "upperChest": 0.5,
        "frontDelt": 0.5,
        "triceps": 0.5
       },
       "note": "30 s between reps, then 5 min rest"
      },
      {
       "id": "bc1",
       "name": "Bench clusters: singles",
       "w": null,
       "s": [
        1,
        1,
        1,
        1,
        1
       ],
       "m": {
        "chest": 1,
        "upperChest": 0.5,
        "frontDelt": 0.5,
        "triceps": 0.5
       },
       "note": "30 s between reps"
      },
      {
       "id": "chin",
       "name": "Chin-up",
       "w": 0,
       "s": [
        8,
        8,
        8
       ],
       "m": {
        "lats": 1,
        "biceps": 1,
        "upperBack": 0.5
       },
       "note": "6–10 reps, stop 1–2 short of failure. 2 min rest"
      },
      {
       "id": "seal",
       "name": "Seal row",
       "w": null,
       "s": [
        8,
        8,
        8
       ],
       "m": {
        "upperBack": 1,
        "lats": 1,
        "rearDelt": 0.5,
        "biceps": 0.5
       },
       "note": "RPE 8. 90 s rest"
      },
      {
       "id": "tpd",
       "name": "Triceps pushdown",
       "w": null,
       "s": [
        "F",
        "F"
       ],
       "m": {
        "triceps": 1
       },
       "note": "10–12 rep weight. Superset with EZ-bar curl"
      },
      {
       "id": "ezc",
       "name": "EZ-bar curl",
       "w": null,
       "s": [
        "F",
        "F"
       ],
       "m": {
        "biceps": 1,
        "forearms": 0.5
       },
       "note": "10–12 rep weight"
      },
      {
       "id": "lr",
       "name": "Lateral raise",
       "w": null,
       "s": [
        "F",
        "F",
        "F"
       ],
       "m": {
        "sideDelt": 1
       },
       "note": "60 s rest"
      }
     ]
    },
    {
     "day": "Thursday",
     "ex": [
      {
       "id": "pbench",
       "name": "Paused bench press",
       "w": null,
       "s": [
        6,
        6
       ],
       "m": {
        "chest": 1,
        "upperChest": 0.5,
        "frontDelt": 0.5,
        "triceps": 0.5
       },
       "note": "1 s pause on the chest. 2 min rest"
      },
      {
       "id": "idb",
       "name": "Incline DB press",
       "w": null,
       "s": [
        10,
        "F"
       ],
       "m": {
        "upperChest": 1,
        "chest": 0.5,
        "frontDelt": 0.5,
        "triceps": 0.5
       },
       "note": "Per dumbbell. 90 s rest"
      },
      {
       "id": "lpd",
       "name": "Lat pulldown",
       "w": null,
       "s": [
        10,
        10,
        10
       ],
       "m": {
        "lats": 1,
        "biceps": 0.5,
        "upperBack": 0.5
       },
       "note": "RPE 8. 90 s rest"
      },
      {
       "id": "fp",
       "name": "Face pull",
       "w": null,
       "s": [
        15,
        15
       ],
       "m": {
        "rearDelt": 1,
        "upperBack": 0.5
       },
       "note": "Superset with lateral raise"
      },
      {
       "id": "lr2",
       "name": "Lateral raise",
       "w": null,
       "s": [
        "F",
        "F"
       ],
       "m": {
        "sideDelt": 1
       }
      },
      {
       "id": "idbc",
       "name": "Incline DB curl",
       "w": null,
       "s": [
        "F",
        "F"
       ],
       "m": {
        "biceps": 1
       },
       "note": "10–12 rep weight. Superset with triceps dip"
      },
      {
       "id": "dip",
       "name": "Triceps dip",
       "w": 0,
       "s": [
        "F",
        "F"
       ],
       "m": {
        "triceps": 1,
        "chest": 0.5,
        "frontDelt": 0.5
       },
       "note": "Stay upright, stop when upper arms are level with the floor"
      }
     ]
    }
   ]
  },
  {
   "id": "p3",
   "name": "75 Hard",
   "byDay": true,
   "days": [
    {
     "day": "Monday",
     "ex": [
      {
       "id": "lbsq",
       "name": "Low-bar back squat",
       "w": null,
       "s": [
        4,
        4,
        4,
        4
       ],
       "m": {
        "quads": 1,
        "glutes": 1,
        "adductors": 1,
        "lowerBack": 0.5
       },
       "note": "Pick a weight you can do for every rep. Add 2.5 kg a week if every rep is good",
       "rest": 240
      },
      {
       "id": "rdl",
       "name": "Romanian deadlift",
       "w": null,
       "s": [
        6,
        6,
        6
       ],
       "m": {
        "hamstrings": 1,
        "glutes": 1,
        "lowerBack": 0.5,
        "forearms": 0.5
       },
       "note": "Slow on the way down",
       "rest": 180
      },
      {
       "id": "stepup",
       "name": "Step-up to hip lock",
       "w": null,
       "s": [
        6,
        6,
        6
       ],
       "m": {
        "quads": 1,
        "glutes": 1,
        "adductors": 0.5
       },
       "note": "Reps each leg, onto a bench. Weight per dumbbell",
       "rest": 180
      },
      {
       "id": "ssq",
       "name": "Split squat",
       "w": null,
       "s": [
        8,
        8,
        8
       ],
       "m": {
        "quads": 1,
        "glutes": 1,
        "adductors": 0.5
       },
       "note": "Reps each leg. Weight per dumbbell. Drop this first if you are short of time",
       "rest": 180
      },
      {
       "id": "calfm",
       "name": "Calf raise machine",
       "w": null,
       "s": [
        10,
        10,
        10,
        10
       ],
       "m": {
        "calves": 1
       },
       "note": "2 s pause at the bottom",
       "rest": 60
      },
      {
       "id": "tib",
       "name": "Tibialis raise",
       "w": null,
       "s": [
        "15-20",
        "15-20",
        "15-20"
       ],
       "m": {
        "tibialis": 1
       },
       "note": "Back against a wall, heels about 30 cm out, lower for 2–3 s. At 20 on every set, step your feet further out. Alternate with calf raises",
       "k": "r",
       "rest": 60
      }
     ],
     "title": "Legs"
    },
    {
     "day": "Monday cardio",
     "ex": [
      {
       "id": "ecardio",
       "name": "Easy swim or bike",
       "w": null,
       "s": [],
       "m": {},
       "note": "Easy pace, from 3:30",
       "k": "tickw",
       "tgt": "30–40 min"
      }
     ],
     "title": "Easy cardio"
    },
    {
     "day": "Tuesday",
     "ex": [
      {
       "id": "bc2",
       "name": "Bench clusters: doubles",
       "w": null,
       "s": [
        2,
        2,
        2,
        2,
        2
       ],
       "m": {
        "chest": 1,
        "upperChest": 0.5,
        "frontDelt": 0.5,
        "triceps": 0.5
       },
       "note": "30 s between the 2 reps, 5 min between sets",
       "rest": 300
      },
      {
       "id": "bc1",
       "name": "Bench clusters: singles",
       "w": null,
       "s": [
        1,
        1,
        1,
        1,
        1
       ],
       "m": {
        "chest": 1,
        "upperChest": 0.5,
        "frontDelt": 0.5,
        "triceps": 0.5
       },
       "note": "1 min between singles",
       "rest": 60
      },
      {
       "id": "idb",
       "name": "Incline DB press",
       "w": null,
       "s": [
        "6-8",
        "6-8",
        "6-8"
       ],
       "m": {
        "upperChest": 1,
        "chest": 0.5,
        "frontDelt": 0.5,
        "triceps": 0.5
       },
       "note": "Per dumbbell",
       "rest": 180
      },
      {
       "id": "dbc",
       "name": "Dumbbell curl",
       "w": null,
       "s": [
        "6-8",
        "6-8",
        "6-8"
       ],
       "m": {
        "biceps": 1,
        "forearms": 0.5
       },
       "note": "Per dumbbell. Alternate with pushdowns",
       "rest": 180
      },
      {
       "id": "tpd",
       "name": "Triceps pushdown",
       "w": null,
       "s": [
        "6-8",
        "6-8",
        "6-8"
       ],
       "m": {
        "triceps": 1
       },
       "rest": 180
      }
     ],
     "title": "Heavy bench and arms"
    },
    {
     "day": "Wednesday",
     "ex": [
      {
       "id": "wcmj",
       "name": "Weighted countermovement jump",
       "w": null,
       "s": [
        3,
        3,
        3
       ],
       "m": {},
       "note": "Light dumbbell in each hand",
       "rest": 120
      },
      {
       "id": "tbar",
       "name": "Trap-bar deadlift",
       "w": null,
       "s": [
        3,
        3,
        3,
        3,
        3
       ],
       "m": {
        "glutes": 1,
        "quads": 0.5,
        "hamstrings": 0.5,
        "lowerBack": 0.5,
        "traps": 0.5,
        "forearms": 0.5
       },
       "note": "Light and fast",
       "rest": 180
      },
      {
       "id": "hamc",
       "name": "Hamstring curl",
       "w": null,
       "s": [
        8,
        8,
        8
       ],
       "m": {
        "hamstrings": 1
       },
       "rest": 120
      },
      {
       "id": "slgb",
       "name": "Single-leg glute bridge, hip lock",
       "w": 0,
       "s": [
        8,
        8,
        8
       ],
       "m": {
        "glutes": 1,
        "hamstrings": 0.5
       },
       "note": "Reps each leg, other knee held high",
       "rest": 120
      },
      {
       "id": "chin",
       "name": "Chin-up",
       "w": 0,
       "s": [
        6,
        6,
        6,
        6
       ],
       "m": {
        "lats": 1,
        "biceps": 1,
        "upperBack": 0.5
       },
       "note": "Added weight",
       "rest": 180
      },
      {
       "id": "seal",
       "name": "Wide-grip seal row",
       "w": null,
       "s": [
        "6-8",
        "6-8",
        "6-8",
        "6-8"
       ],
       "m": {
        "upperBack": 1,
        "lats": 1,
        "rearDelt": 0.5,
        "biceps": 0.5
       },
       "note": "Pause at the top",
       "rest": 180
      },
      {
       "id": "calfm",
       "name": "Calf raise machine",
       "w": null,
       "s": [
        10,
        10,
        10
       ],
       "m": {
        "calves": 1
       },
       "note": "2 s pause at the bottom",
       "rest": 60
      },
      {
       "id": "tib",
       "name": "Tibialis raise",
       "w": null,
       "s": [
        "15-20",
        "15-20",
        "15-20"
       ],
       "m": {
        "tibialis": 1
       },
       "note": "Back against a wall, heels about 30 cm out, lower for 2–3 s. At 20 on every set, step your feet further out. Alternate with calf raises",
       "k": "r",
       "rest": 60
      },
      {
       "id": "hlr",
       "name": "Hanging leg raise",
       "w": null,
       "s": [
        "8-12",
        "8-12",
        "8-12"
       ],
       "m": {
        "abs": 1
       },
       "note": "Alternate with side planks",
       "k": "r",
       "rest": 60
      },
      {
       "id": "splank",
       "name": "Side plank",
       "w": null,
       "s": [],
       "m": {
        "obliques": 1,
        "abs": 0.5
       },
       "note": "Each side",
       "k": "tick",
       "tgt": "3×30–45 s",
       "n": 3,
       "rest": 60
      }
     ],
     "title": "Leg power and back"
    },
    {
     "day": "Wednesday bike",
     "ex": [
      {
       "id": "bikei",
       "name": "Bike intervals",
       "w": null,
       "s": [],
       "m": {},
       "note": "60 s hard, 30 s easy. Hold the same power every round",
       "k": "watts",
       "tgt": "15×60 s"
      }
     ],
     "title": "Bike intervals"
    },
    {
     "day": "Thursday",
     "ex": [
      {
       "id": "bvol",
       "name": "Bench press",
       "w": null,
       "s": [
        6,
        6,
        6,
        6
       ],
       "m": {
        "chest": 1,
        "upperChest": 0.5,
        "frontDelt": 0.5,
        "triceps": 0.5
       },
       "note": "Lighter than your clusters",
       "rest": 180
      },
      {
       "id": "dip",
       "name": "Triceps dip",
       "w": 0,
       "s": [
        8,
        8,
        8
       ],
       "m": {
        "triceps": 1,
        "chest": 0.5,
        "frontDelt": 0.5
       },
       "note": "Added weight",
       "rest": 180
      },
      {
       "id": "ohp",
       "name": "Overhead press",
       "w": null,
       "s": [
        "6-8",
        "6-8",
        "6-8"
       ],
       "m": {
        "frontDelt": 1,
        "sideDelt": 0.5,
        "triceps": 0.5
       },
       "note": "Drop this first if you are short of time",
       "rest": 180
      },
      {
       "id": "lpd",
       "name": "Lat pulldown",
       "w": null,
       "s": [
        "6-8",
        "6-8",
        "6-8"
       ],
       "m": {
        "lats": 1,
        "biceps": 0.5,
        "upperBack": 0.5
       },
       "note": "Alternate with rows",
       "rest": 180
      },
      {
       "id": "seal",
       "name": "Wide-grip seal row",
       "w": null,
       "s": [
        "6-8",
        "6-8",
        "6-8"
       ],
       "m": {
        "upperBack": 1,
        "lats": 1,
        "rearDelt": 0.5,
        "biceps": 0.5
       },
       "note": "Pause at the top",
       "rest": 180
      },
      {
       "id": "hamr",
       "name": "Hammer curl",
       "w": null,
       "s": [
        "6-8",
        "6-8",
        "6-8"
       ],
       "m": {
        "biceps": 1,
        "forearms": 1
       },
       "note": "Per dumbbell. Alternate with pushdowns",
       "rest": 180
      },
      {
       "id": "tpd",
       "name": "Triceps pushdown",
       "w": null,
       "s": [
        "6-8",
        "6-8",
        "6-8"
       ],
       "m": {
        "triceps": 1
       },
       "rest": 180
      },
      {
       "id": "neckw",
       "name": "Neck curls and extensions",
       "w": null,
       "s": [
        15,
        15,
        15
       ],
       "m": {
        "neck": 1
       },
       "note": "Light and slow",
       "rest": 60
      }
     ],
     "title": "Bench, back and arms"
    },
    {
     "day": "Friday",
     "ex": [
      {
       "id": "bball",
       "name": "Basketball",
       "w": null,
       "s": [],
       "m": {},
       "k": "tick",
       "tgt": "7:30–10 pm"
      }
     ],
     "title": "Basketball, 7:30 pm"
    },
    {
     "day": "Saturday",
     "ex": [
      {
       "id": "bjump",
       "name": "Broad jump",
       "w": null,
       "s": [
        "5-8"
       ],
       "m": {},
       "note": "Total jumps, on grass after a 10 min warm-up",
       "k": "r",
       "rest": 120
      },
      {
       "id": "sprint",
       "name": "Sprints",
       "w": null,
       "s": [],
       "m": {},
       "note": "Full rest between",
       "k": "tick",
       "tgt": "3×10–20 m",
       "rest": 120
      },
      {
       "id": "mob",
       "name": "Mobility",
       "w": null,
       "s": [],
       "m": {},
       "k": "tick",
       "tgt": "20 min"
      },
      {
       "id": "wsit",
       "name": "Wall sit",
       "w": null,
       "s": [],
       "m": {},
       "k": "tick",
       "tgt": "4×30–45 s",
       "rest": 60
      },
      {
       "id": "chold",
       "name": "Single-leg calf hold",
       "w": null,
       "s": [],
       "m": {},
       "note": "Each leg",
       "k": "tick",
       "tgt": "4×30–45 s",
       "rest": 60
      },
      {
       "id": "tib",
       "name": "Tibialis raise",
       "w": null,
       "s": [
        "15-20",
        "15-20",
        "15-20"
       ],
       "m": {
        "tibialis": 1
       },
       "note": "Back against a wall, heels about 30 cm out, lower for 2–3 s. At 20 on every set, step your feet further out. Alternate with calf holds",
       "k": "r",
       "rest": 60
      },
      {
       "id": "llr",
       "name": "Lying leg raise",
       "w": null,
       "s": [
        "8-12",
        "8-12",
        "8-12"
       ],
       "m": {
        "abs": 1
       },
       "note": "Hanging if you have a bar",
       "k": "r",
       "rest": 60
      },
      {
       "id": "splank",
       "name": "Side plank",
       "w": null,
       "s": [],
       "m": {
        "obliques": 1,
        "abs": 0.5
       },
       "note": "Each side",
       "k": "tick",
       "tgt": "3×30–45 s",
       "n": 3,
       "rest": 60
      }
     ],
     "title": "Speed and core"
    },
    {
     "day": "Sunday",
     "ex": [
      {
       "id": "walk",
       "name": "Easy walk",
       "w": null,
       "s": [],
       "m": {},
       "note": "Rest day. Counts as your pass",
       "k": "tick",
       "tgt": "30–45 min"
      }
     ],
     "title": "Rest day walk"
    }
   ]
  }
 ],
 "active": "p3"
};
