import type { SubjectTemplate } from "../types.ts";

export const MECHANICAL_ENGINEERING_TEMPLATE: SubjectTemplate = {
  key: "mechanical-engineering",
  title: "Mechanical Engineering",
  subtitle: "Power Plants, IC Engines & EVs, Lathe/Drilling/Welding & Belt/Gear Transmission",
  badge: "MED101A • 4 Topics",
  accentColor: "amber",
  iconName: "Cog",
  defaultGoal: "Connect thermal/renewable energy systems, IC & EV powertrains, workshop machining, and mechanical belt/gear numericals.",
  recommendedExamId: "exam-mech-core",
  chapters: [
    {
      id: "mech-ch-1",
      title: "Energy Conversion & Powertrains",
      description: "Renewable vs conventional power plants, 4-stroke & 2-stroke IC engines, and EV/Hybrid drives.",
      order: 1,
    },
    {
      id: "mech-ch-2",
      title: "Machining, Joining & Power Transmission",
      description: "Lathe turning, twist-drill geometry, welding joints, belt velocity ratios, and gear trains.",
      order: 2,
    },
  ],
  topics: [
    {
      id: "mech-energy",
      chapterId: "mech-ch-1",
      title: "Energy Sources & Power Plants",
      summary: "Thermal steam cycles, nuclear fission reactors, solar PV/collectors, wind turbines & tidal barrages.",
      estimatedMinutes: 25,
      prerequisites: [],
      objectives: [
        "Classify conventional (coal, oil, gas) vs non-conventional/renewable (solar, wind, tidal, biomass) sources.",
        "Explain key components of a Thermal Power Plant (Boiler, Superheater, Economizer, Air Preheater, Condenser).",
        "Describe Nuclear Fission reactor control rods/moderators and Solar PV (Helio-Electric) vs Collector (Helio-Thermal) systems.",
      ],
      examTags: ["MED101A Unit 1", "Energy Systems"],
      lesson: {
        intuition:
          "Every power plant converts primary stored energy—chemical coal bonds, uranium nuclear binding energy, sunlight photons, or ocean tides—into rotating shaft work that spins an electrical alternator.",
        coreConcepts: [
          "Thermal Power Plant: Water-tube boiler makes high-pressure steam -> turbine expands steam -> condenser cools exhaust back to feedwater; economizer and air preheater recover flue-gas heat.",
          "Nuclear Fission Plant: Heavy unstable fissile nuclei (U-235) split under neutron bombardment; moderator slows neutrons while Boron/Cadmium control rods absorb excess neutrons.",
          "Solar & Tidal Energy: Solar PV converts sunlight directly into DC power (Helio-Electric); Tidal barrages trap high-tide water driven by lunar/solar gravity (largest during spring tides).",
        ],
        workedExample: {
          problem: "Identify why thermal power plants include an Economizer and Air Preheater alongside the boiler.",
          steps: [
            "Hot flue gases leaving the boiler still contain substantial waste thermal energy.",
            "The Economizer preheats incoming feedwater, reducing fuel needed in the boiler.",
            "The Air Preheater warms combustion air before furnace entry, raising thermal efficiency.",
          ],
          answer: "Waste heat recovery in Economizer & Air Preheater boosts overall cycle efficiency.",
        },
        realWorldLink: "India's grid blends super-critical coal plants, nuclear stations, rooftop PV, and coastal tidal studies.",
        commonMistake: "Confusing moderators (which slow fast neutrons to thermal speeds) with control rods (which absorb neutrons to shut down/throttle fission).",
        checkQuestion: "What is the essential difference between a Solar PV module and a Flat-Plate Collector?",
      },
      questions: [
        {
          id: "mech-en-q1",
          topicId: "mech-energy",
          tier: "foundation",
          source: "official-syllabus",
          prompt: "In a nuclear fission reactor, which component absorbs excess neutrons to control the chain reaction rate?",
          options: ["Moderator", "Control rods", "Condenser", "Turbine nozzle"],
          correctIndex: 1,
          hint: "Cadmium or boron rods move in and out of the core.",
          explanation: "Control rods absorb neutrons to regulate or halt fission, while moderators slow neutrons down.",
          misconceptionNote: "Graphite/heavy water act as moderators, not absorbers.",
        },
      ],
      flashcards: [
        { id: "fc-mech-1", topicId: "mech-energy", front: "Spring Tide vs Neap Tide", back: "Spring tides yield peak tidal head when Sun, Moon & Earth align.", tag: "Tidal Energy" },
      ],
    },
    {
      id: "mech-ice",
      chapterId: "mech-ch-1",
      title: "IC Engines, Principal Parts & EV/Hybrid Vehicles",
      summary: "4-Stroke Otto (SI) & Diesel (CI) cycles, 2-Stroke scavenge cycles, engine anatomy & BEV/HEV drives.",
      estimatedMinutes: 30,
      prerequisites: ["mech-energy"],
      objectives: [
        "Explain Cylinder, Piston rings, Connecting rod, Crankshaft, Valves, and Flywheel functions.",
        "Contrast 4-Stroke Petrol (Spark Ignition, Otto cycle, 2 rev/cycle) vs 4-Stroke Diesel (Compression Ignition, no spark plug) vs 2-Stroke engines.",
        "Identify key Electric Vehicle (BEV) & Hybrid components: traction battery, inverter, electric motor, onboard charger.",
      ],
      examTags: ["MED101A Unit 2", "IC Engines & EV"],
      lesson: {
        intuition:
          "An IC engine traps fuel + air inside a sealed cylinder and turns explosive expansion into reciprocating piston motion—converted by the connecting rod and crank into continuous rotary torque.",
        coreConcepts: [
          "Principal Parts: Gray cast-iron Cylinder guides Piston; Connecting rod joins piston to Crankshaft (converting reciprocation to rotation); Flywheel smooths torque pulses.",
          "SI vs CI 4-Stroke: Petrol (SI) compresses air-fuel mixture and fires a Spark Plug (Otto cycle); Diesel (CI) compresses only air to high pressure/temperature and sprays diesel via an injector for auto-ignition (2 crank revolutions = 1 power stroke).",
          "2-Stroke & EVs: 2-stroke fires once every crank revolution (ports replace valves). BEVs replace multi-cylinder combustion with DC traction batteries, DC-AC inverters, and electric traction motors achieving high low-end torque and zero tailpipe CO2.",
        ],
        workedExample: {
          problem: "How many crankshaft revolutions and power strokes occur in a 4-stroke engine running at 3000 RPM over 1 minute?",
          steps: [
            "Crankshaft turns 3000 revolutions in 1 minute.",
            "In a 4-stroke engine, 1 power stroke occurs every 2 crankshaft revolutions.",
            "Number of power strokes per minute = 3000 / 2 = 1500 power strokes/min.",
          ],
          answer: "1500 power strokes per minute (half of RPM).",
        },
        realWorldLink: "Explains automotive engine sizing, diesel compression ratios, and modern EV power electronics architecture.",
        commonMistake: "Assuming a 4-stroke engine produces one power stroke per revolution instead of every TWO revolutions.",
        checkQuestion: "Why do single-cylinder 4-stroke engines require heavier flywheels than 6-cylinder engines?",
      },
      questions: [
        {
          id: "mech-ice-q1",
          topicId: "mech-ice",
          tier: "foundation",
          source: "official-syllabus",
          prompt: "How many crankshaft revolutions are required to complete one full working cycle in a 4-stroke IC engine?",
          options: ["1 revolution", "2 revolutions", "4 revolutions", "0.5 revolution"],
          correctIndex: 1,
          hint: "Each stroke equals half a turn (180 deg) of the crankshaft.",
          explanation: "4 strokes x 180 deg = 720 deg = 2 complete revolutions of the crankshaft.",
          misconceptionNote: "A 2-stroke engine completes its cycle in 1 revolution (360 deg).",
        },
      ],
      flashcards: [
        { id: "fc-mech-2", topicId: "mech-ice", front: "SI vs CI Ignition Source", back: "SI (Petrol): Spark plug + carburetor/fuel injector; CI (Diesel): High-pressure fuel spray self-igniting in hot compressed air.", tag: "IC Engines" },
      ],
    },
    {
      id: "mech-machining",
      chapterId: "mech-ch-2",
      title: "Lathe, Drilling & Welding Joints",
      summary: "Facing, plain & taper turning on Lathe; twist drill geometry & hole operations; mechanical joints & AC/DC arc welding.",
      estimatedMinutes: 30,
      prerequisites: [],
      objectives: [
        "Explain core Lathe operations: Plain Turning, Facing (perpendicular to axis), and Taper Turning methods.",
        "Differentiate hole-making operations: Drilling, Reaming (precision finishing), Boring (enlarging), Counterboring, Countersinking, Tapping.",
        "Classify Temporary (threaded fasteners) vs Permanent (riveting, brazing, welding) joints and 5 weld joint types.",
      ],
      examTags: ["MED101A Machining & Welding", "Workshop Practice"],
      lesson: {
        intuition:
          "Manufacturing turns rough stock into precise machines by subtracting material (turning rotating work on a Lathe, feeding rotating Twist Drills) or permanently fusing parts (Arc Welding).",
        coreConcepts: [
          "Lathe Operations: Work rotates in the chuck while a single-point tool translates. Facing feeds perpendicular to axis for flat ends; Plain Turning feeds parallel for cylinders; Taper Turning uses compound rest, tailstock set-over, or form tool.",
          "Drilling Operations: Drilling originates cylindrical holes; Boring enlarges existing holes for concentricity; Reaming finishes to tight tolerance; Tapping cuts internal threads.",
          "Joining & Arc Welding: Temporary fasteners (bolts/nuts) disassemble nondestructively; Welding creates permanent coalescence using heat/pressure across Butt, Lap, Corner, Tee, and Edge joints (step-down AC/DC 80–100 V arc).",
        ],
        workedExample: {
          problem: "Choose the correct sequence of operations on a drilling machine to create an accurate M10 internal threaded hole or precision dowel hole.",
          steps: [
            "Center punch and drill a pilot/undersized hole using a Twist Drill.",
            "For an accurate smooth dowel diameter: follow drilling with a multi-flute Reamer.",
            "For internal threads: follow a tap-size drill with a Tapping tool.",
          ],
          answer: "Drill -> Ream (precision fit) or Drill -> Tap (internal threads).",
        },
        realWorldLink: "Directly supports B.Tech Workshop Practice (`MED101A`) step-turning, sheet-metal joints, and fitting jobs.",
        commonMistake: "Confusing Reaming (minor sizing/smooth finish) with Boring (truing & enlarging existing holes with a single-point tool).",
        checkQuestion: "Which lathe feed direction distinguishes Facing from Plain Turning?",
      },
      questions: [
        {
          id: "mech-mac-q1",
          topicId: "mech-machining",
          tier: "foundation",
          source: "official-syllabus",
          prompt: "Which lathe operation feeds the cutting tool perpendicular to the workpiece axis of rotation to square the end?",
          options: ["Plain Turning", "Facing", "Taper Turning", "Knurling"],
          correctIndex: 1,
          hint: "You are trimming the flat circular face at the end of a bar.",
          explanation: "Facing feeds the tool radially/perpendicular to the spindle axis to machine a flat end face.",
          misconceptionNote: "Plain turning feeds parallel to the spindle axis to reduce diameter.",
        },
      ],
      flashcards: [
        { id: "fc-mech-3", topicId: "mech-machining", front: "5 Basic Weld Joint Types", back: "Butt, Lap, Corner, Tee (T), and Edge joints.", tag: "Welding" },
      ],
    },
    {
      id: "mech-drives",
      chapterId: "mech-ch-2",
      title: "Belt Drives & Gear Trains (Numericals)",
      summary: "Velocity ratio, belt speed (pi*d*N), open vs crossed belts, Spur/Helical/Bevel gears & Compound gear trains.",
      estimatedMinutes: 30,
      prerequisites: ["mech-machining"],
      objectives: [
        "Compute Velocity Ratio N1/N2 = d2/d1 and belt linear speed v = pi*d*N / 60 for belt drives.",
        "Classify Parallel (Spur, Helical, Herringbone), Intersecting (Bevel), and Non-intersecting (Worm) gears.",
        "Solve Simple and Compound Gear Train velocity ratio & output speed numericals with correct direction of rotation.",
      ],
      examTags: ["MED101A Power Transmission", "Numericals"],
      lesson: {
        intuition:
          "Electric motors spin fast at low torque; machines need lower speeds and higher torque. Belt drives span long center distances via friction, while meshing Gear Trains deliver positive zero-slip transmission.",
        coreConcepts: [
          "Belt Drive Velocity Ratio: Neglecting belt thickness/slip, linear belt speed v = pi*d1*N1/60 = pi*d2*N2/60 -> N1/N2 = d2/d1 (larger pulley rotates slower!).",
          "Gear Classification: Gears are positive (no-slip) drives. Spur (parallel teeth, simple/cheap), Helical (angled teeth, smoother/quieter), Bevel (intersecting shafts at 90 deg).",
          "Gear Trains: In a Simple Gear Train, intermediate idler gears change rotation direction without altering overall speed ratio (VR = N1/Nn = Tn/T1). In a Compound Train (two gears fixed on the same shaft): Speed of driven = Speed_1 * (product of driver teeth) / (product of driven teeth).",
        ],
        workedExample: {
          problem: "In a belt drive, velocity ratio N1/N2 = 2. Driver speed N1 = 800 rpm and driven pulley diameter d2 = 0.4 m. Find driven speed N2 and driver diameter d1.",
          steps: [
            "N2 = N1 / VR = 800 / 2 = 400 rpm.",
            "Since N1/N2 = d2/d1 -> 2 = 0.4 / d1.",
            "d1 = 0.4 / 2 = 0.2 m (200 mm).",
          ],
          answer: "N2 = 400 rpm, d1 = 0.2 m (200 mm).",
        },
        realWorldLink: "Applies directly to MED101A Assignment Part B (bicycle sprockets, lathe headstock gearboxes, drill press stepped pulleys).",
        commonMistake: "Multiplying driver/driven speeds directly when two gears are keyed to the SAME compound shaft (compound gears have equal RPM, N_B = N_C).",
        checkQuestion: "If an odd number of external meshing gears sit in a simple gear train, how does the last gear rotate relative to the first?",
      },
      questions: [
        {
          id: "mech-dr-q1",
          topicId: "mech-drives",
          tier: "application",
          source: "official-syllabus",
          prompt: "In a simple gear train with 4 external gears having teeth T1=30, T2=40, T3=50, T4=60, if gear 1 turns at 500 rpm clockwise, what is gear 4's speed and direction?",
          options: [
            "250 rpm counter-clockwise",
            "250 rpm clockwise",
            "1000 rpm counter-clockwise",
            "125 rpm clockwise",
          ],
          correctIndex: 0,
          hint: "In a simple train, overall VR = T4 / T1, and every mesh reverses direction.",
          explanation: "N4 = N1*(T1/T4) = 500*(30/60) = 250 rpm. Three meshes flip direction 3 times -> counter-clockwise.",
          misconceptionNote: "Intermediate gears T2 and T3 act as idlers and cancel out in simple train speed ratio.",
        },
      ],
      flashcards: [
        { id: "fc-mech-4", topicId: "mech-drives", front: "Compound Gear Train Equation", back: "N_last / N_first = (Product of teeth on Drivers) / (Product of teeth on Driven gears).", tag: "Numericals" },
      ],
    },
  ],
};
