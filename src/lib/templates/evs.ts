import type { SubjectTemplate } from "../types.ts";

export const EVS_TEMPLATE: SubjectTemplate = {
  key: "evs",
  title: "Environmental Studies",
  subtitle: "Natural Resources, Biodiversity Hotspots, Pollution Control, Disasters & Environmental Acts",
  badge: "MCC102A • 4 Topics",
  accentColor: "lime",
  iconName: "Leaf",
  defaultGoal: "Master ecosystem sustainability, Indian biodiversity conservation, pollutant pathways, and statutory Environmental Acts.",
  recommendedExamId: "exam-evs-core",
  chapters: [
    {
      id: "evs-ch-1",
      title: "Ecosystems, Forests, Water & Biodiversity",
      description: "Multidisciplinary EVS, perpetual vs non-renewable resources, reliable runoff, and hotspot conservation.",
      order: 1,
    },
    {
      id: "evs-ch-2",
      title: "Pollution Control, Disasters & Environmental Law",
      description: "Air, water, thermal, noise & marine pollution, rainwater harvesting, GHG/acid rain, and Indian Acts.",
      order: 2,
    },
  ],
  topics: [
    {
      id: "evs-env-resources",
      chapterId: "evs-ch-1",
      title: "Environment, Forests, Water & Mineral Resources",
      summary: "Biotic/abiotic systems, protective/regulative forest roles, reliable runoff, mining impacts & IPM agriculture.",
      estimatedMinutes: 25,
      prerequisites: [],
      objectives: [
        "Explain the multidisciplinary integration of ecology, hydrology, economics, and sociology in EVS.",
        "Describe forest functions (Protective, Productive, Regulative, Accessory) and India's dominant Tropical Dry Deciduous cover.",
        "Analyze global water reliability (~34% reliable runoff withdrawn, mostly agriculture), mining tailings/subsidence, and Drip vs Flood irrigation.",
      ],
      examTags: ["MCC102A Lectures 1-9", "Natural Resources"],
      lesson: {
        intuition:
          "Earth provides a tight budget of forests (~30% global cover), minerals, and reliable freshwater runoff; engineering decisions determine whether usage stays sustainable or triggers erosion, subsidence, and drought.",
        coreConcepts: [
          "Forest Functions: Etymology Latin 'Foris' (outside). Protective (checks soil erosion, noise), Regulative (CO2/O2 via photosynthesis, water recharge sponge), Productive (timber, honey, resin).",
          "Water & Mining Resources: Oceans cover ~71% of Earth; reliable surface runoff is ~1/3 of total runoff (~70% withdrawn globally goes to agriculture). Solution mining dissolves underground minerals with hot water; tailings are waste left post-extraction.",
          "Sustainable Food Systems: Over-irrigation causes waterlogging & salinization; Drip irrigation conserves maximum water; Integrated Pest Management (IPM) keeps pests below economic thresholds rather than blanket spraying.",
        ],
        workedExample: {
          problem: "Contrast the per capita forest area in India with the global average from the MCC102A lecture notes.",
          steps: [
            "World average forest area per capita is ~0.64 hectares.",
            "India's per capita forest area is ~0.075 hectares (roughly 21% geographical green cover shared across >1.1B people).",
          ],
          answer: "India: 0.075 ha/person vs Global average: 0.64 ha/person.",
        },
        realWorldLink: "Drives water-saving drip irrigation, mine-tailings remediation, and watershed management across India.",
        commonMistake: "Confusing perpetual resources (solar energy) with potentially renewable resources (forests, groundwater) that deplete if harvested faster than sustainable yield.",
        checkQuestion: "Why does deforestation simultaneously increase flash-flood risk and lower the underground water table?",
      },
      questions: [
        {
          id: "evs-res-q1",
          topicId: "evs-env-resources",
          tier: "foundation",
          source: "official-syllabus",
          prompt: "Which is the most common type of forest in India by area coverage?",
          options: ["Tropical moist evergreen", "Tropical dry deciduous", "Sub-alpine scrub", "Temperate coniferous"],
          correctIndex: 1,
          hint: "Think of seasonal monsoon forests across central India.",
          explanation: "Tropical dry deciduous forests cover the largest share of India's forest area (per MCC102A Question Bank).",
          misconceptionNote: "Tropical wet evergreen forests dominate only heavy-rainfall zones like the Western Ghats.",
        },
      ],
      flashcards: [
        { id: "fc-evs-1", topicId: "evs-env-resources", front: "IPM Goal", back: "Integrated Pest Management reduces pest populations to acceptable levels rather than trying to sterilize ecosystems with heavy chemicals.", tag: "Agriculture" },
      ],
    },
    {
      id: "evs-biodiversity",
      chapterId: "evs-ch-1",
      title: "Biodiversity, Threats & Conservation Strategies",
      summary: "Genetic/Species/Ecosystem diversity, Hotspot criteria, Eutrophication, In-situ vs Ex-situ & Bioremediation.",
      estimatedMinutes: 25,
      prerequisites: ["evs-env-resources"],
      objectives: [
        "Differentiate the 3 levels of biodiversity: Genetic, Species, and Ecological/Ecosystem diversity.",
        "State Myers' two criteria to qualify as a Biodiversity Hotspot (>=1500 endemic vascular plant species & >=70% habitat lost).",
        "Compare In-situ conservation (National Parks, Biosphere Reserves) vs Ex-situ (Botanical Gardens, Zoos, DNA banks), plus Bioremediation & Eutrophication.",
      ],
      examTags: ["MCC102A Lectures 10-12", "Biodiversity"],
      lesson: {
        intuition:
          "Biodiversity acts like an ecological insurance policy across genes, species, and whole habitats—once habitat fragmentation, eutrophication, or overexploitation pushes endemic species past a threshold, collapse cascades.",
        coreConcepts: [
          "Three Pillars of Biodiversity: Genetic (variation within a species), Species (count/evenness in an area), and Ecological/Ecosystem (deserts, forests, mangroves, wetlands, coral reefs).",
          "Major Threats & Eutrophication: Habitat fragmentation breaks large habitats into isolated fragments creating harsh Edge Effects; Fertilizer/nutrient runoff triggers algal blooms (Eutrophication) that deplete dissolved O2.",
          "Conservation & Cleanup: In-situ protects species within natural ecosystems (National Parks, Wildlife Sanctuaries); Ex-situ safeguards critically threatened species off-site (Zoos, Seed/DNA banks). Bioremediation uses microbes to break down pollutants (accelerated by Biological Augmentation).",
        ],
        workedExample: {
          problem: "Check whether a tropical mountain range with 1,800 endemic vascular plant species and 75% original habitat loss qualifies as a Biodiversity Hotspot.",
          steps: [
            "Criterion 1: Must contain >= 1,500 endemic vascular plant species -> 1,800 >= 1,500 (Met).",
            "Criterion 2: Must have lost >= 70% of original habitat -> 75% >= 70% (Met).",
          ],
          answer: "Yes, it meets both Conservation International Hotspot criteria.",
        },
        realWorldLink: "Explains Western Ghats & Eastern Himalayas hotspot status and India's Kani tribe 'Aarogyappacha' (Jeevani) bioprospecting case study.",
        commonMistake: "Listing Botanical Gardens or Seed Banks under In-situ conservation instead of Ex-situ conservation.",
        checkQuestion: "How does excessive agricultural fertilizer runoff cause fish kills in downstream lakes?",
      },
      questions: [
        {
          id: "evs-bio-q1",
          topicId: "evs-biodiversity",
          tier: "application",
          source: "official-syllabus",
          prompt: "Which pair correctly gives BOTH criteria required for a region to qualify as a Biodiversity Hotspot?",
          options: [
            "At least 500 endemic animals AND 50% forest cover left",
            "At least 1,500 endemic vascular plant species AND >=70% habitat loss",
            "Zero human population AND active volcano",
            "Exclusively marine coral reefs AND <10% loss",
          ],
          correctIndex: 1,
          hint: "Both high irreplaceability (endemic plants) and high threat (habitat loss) must hold.",
          explanation: "Hotspots require at least 1,500 endemic vascular plant species and loss of at least 70% of original habitat.",
          misconceptionNote: "Both criteria must hold simultaneously.",
        },
      ],
      flashcards: [
        { id: "fc-evs-2", topicId: "evs-biodiversity", front: "In-situ vs Ex-situ Examples", back: "In-situ: National Parks, Biosphere Reserves; Ex-situ: Botanical gardens, Zoos, DNA/Seed banks.", tag: "Conservation" },
      ],
    },
    {
      id: "evs-pollution",
      chapterId: "evs-ch-2",
      title: "Air, Water, Thermal, Noise, Nuclear & Marine Pollution",
      summary: "Pollutant sources, occupational/environmental diseases (Asbestosis, Minamata, Tinnitus), thermal plumes & MSW.",
      estimatedMinutes: 30,
      prerequisites: ["evs-biodiversity"],
      objectives: [
        "Link specific air & water pollutants to health disorders (Silicosis/Pneumoconiosis, SO2/COPD, NOx/Bronchiolitis, Hg/Minamata, Nitrates/Methemoglobinemia).",
        "Explain Thermal Pollution (heated cooling discharge lowering dissolved O2) and Heat Island effects.",
        "Summarize Nuclear radiation hazards, Noise (>80 dB tinnitus/hearing damage), Solid Waste (~1,20,000 tons MSW/day in Urban India) & Marine oil/runoff pollution.",
      ],
      examTags: ["MCC102A Lectures 13-17", "Pollution"],
      lesson: {
        intuition:
          "Pollution is matter or energy introduced faster than ecosystems can disperse or degrade it—whether toxic mercury bioaccumulating in fish, hot turbine cooling water suffocating streams, or noise above 80 dB.",
        coreConcepts: [
          "Air & Occupational Illness: SO2 aggravates COPD/asthma; NOx causes bronchiolitis & eye irritation; Asbestos fibers cause Asbestosis; chronic mineral dust triggers Pneumoconiosis.",
          "Water & Marine Pollution: Only ~3% of Earth's water is fresh. Sewage depletes dissolved O2; Industrial mercury discharge caused Minamata neurological poisoning in seafood; ocean threats stem from direct discharge, atmospheric fallout, and urban/agricultural surface runoff.",
          "Thermal, Noise & Nuclear: Power plant cooling raises stream temperature by 5–10 deg C, starving aquatic life of oxygen (mitigated via Cooling Towers/Ponds). Acoustic insulation/double-glazing mitigates >80 dB noise hazards.",
        ],
        workedExample: {
          problem: "Why do thermal power plants route heated condenser discharge through cooling towers rather than straight into a river?",
          steps: [
            "Heated water lowers gas solubility, cutting dissolved oxygen levels needed by fish and benthic life.",
            "Sudden thermal shock kills immobile aquatic organisms like shellfish and aquatic plants.",
            "Cooling towers reject excess heat to the atmosphere before water returns to ambient river temperature.",
          ],
          answer: "Prevents thermal shock and dissolved-oxygen depletion in receiving waterways.",
        },
        realWorldLink: "Underpins ambient air quality monitoring, industrial effluent standards, and municipal solid waste (MSW) segregation.",
        commonMistake: "Assuming thermal discharge only adds harmless warmth rather than triggering hypoxia by reducing O2 solubility.",
        checkQuestion: "Which metal pollutant caused Minamata disease via contaminated coastal seafood?",
      },
      questions: [
        {
          id: "evs-pol-q1",
          topicId: "evs-pollution",
          tier: "foundation",
          source: "official-syllabus",
          prompt: "Minamata disease was caused by human consumption of seafood contaminated with industrial:",
          options: ["Lead", "Mercury", "Arsenic", "Cadmium"],
          correctIndex: 1,
          hint: "Think of methylmercury bioaccumulation in Minimata Bay.",
          explanation: "Minamata disease is mercury toxicosis from eating contaminated marine fish and shellfish (MCC102A Lecture 14).",
          misconceptionNote: "Lead poisoning damages hematologic/neurological systems via pipes/batteries, distinct from Minamata mercury toxicosis.",
        },
      ],
      flashcards: [
        { id: "fc-evs-3", topicId: "evs-pollution", front: "Urban India MSW Load (Notes)", back: "Approx. 1,20,000 tons of Municipal Solid Waste generated per day.", tag: "Solid Waste" },
      ],
    },
    {
      id: "evs-sustainability",
      chapterId: "evs-ch-2",
      title: "Disasters, Climate, Rainwater Harvesting & Environmental Acts",
      summary: "Disaster cycle, Roof/Land rainwater harvesting, GHG/Acid rain (pH), EPA 1986, Water/Air/Forest/Wildlife Acts & Article 48A.",
      estimatedMinutes: 25,
      prerequisites: ["evs-pollution"],
      objectives: [
        "Explain Pre-Disaster, During-Disaster, and Post-Disaster management stages across cyclones, floods, earthquakes & landslides.",
        "Design rooftop vs land-based Rainwater Harvesting systems and explain GHG / Acid Rain chemistry.",
        "Recall major Indian statutes: Wildlife Protection Act (1972), Water Act (1974), Forest Conservation Act (1980), Air Act (1981), Environment Protection Act (1986), & Constitution Article 48A.",
      ],
      examTags: ["MCC102A Lectures 18-22", "Environmental Law"],
      lesson: {
        intuition:
          "Engineering sustainability pairs hardware fixes (rainwater recharge pits, cyclone early warning, catalytic scrubbers) with enforceable legal guardrails enacted from 1972 through 1986.",
        coreConcepts: [
          "Climate & Rainwater Harvesting: Greenhouse gases (CO2 +31%, CH4 +151%, N2O +17% since pre-industrial times) trap outgoing IR radiation. Acid rain drops precipitation pH via SOx/NOx. Roof & land rainwater harvesting rebuilds aquifers and cuts pumping energy.",
          "Disaster Management Cycle: Aims to avoid or reduce hazard losses via preparedness/mitigation before impact, emergency response during impact, and resilient recovery afterward.",
          "Key Indian Environmental Laws: Wildlife Protection Act (1972), Water Prevention & Control of Pollution Act (1974), Forest Conservation Act (1980), Air Act (1981), Environment Protection Act (1986 - umbrella Bhopal aftermath act), plus Constitutional Article 48A.",
        ],
        workedExample: {
          problem: "Arrange India's 5 landmark environmental statutes in chronological order.",
          steps: [
            "1972: Wildlife Protection Act",
            "1974: Water (Prevention & Control of Pollution) Act",
            "1980: Forest Conservation Act",
            "1981: Air (Prevention & Control of Pollution) Act",
            "1986: Environment (Protection) Act (umbrella legislation)",
          ],
          answer: "1972 Wildlife -> 1974 Water -> 1980 Forest -> 1981 Air -> 1986 EPA.",
        },
        realWorldLink: "Governs Environmental Impact Assessments (EIA), PCB factory clearances, and Narmada Bachao Andolan socio-ecological debates.",
        commonMistake: "Swapping the years of the Water Act (1974), Air Act (1981), and umbrella Environment Protection Act (1986).",
        checkQuestion: "Which Indian statute enacted in 1986 serves as the umbrella framework for air, water, and hazardous waste rules?",
      },
      questions: [
        {
          id: "evs-sus-q1",
          topicId: "evs-sustainability",
          tier: "foundation",
          source: "official-syllabus",
          prompt: "In which year was the umbrella Environment (Protection) Act enacted in India?",
          options: ["1972", "1974", "1981", "1986"],
          correctIndex: 3,
          hint: "Passed shortly after the Bhopal gas tragedy.",
          explanation: "The Environment (Protection) Act was enacted in 1986 (following 1972 Wildlife, 1974 Water, 1980 Forest, 1981 Air Acts).",
          misconceptionNote: "1974 was the Water Act; 1981 was the Air Act.",
        },
      ],
      flashcards: [
        { id: "fc-evs-4", topicId: "evs-sustainability", front: "Constitution Article 48A", back: "State Directive Principle to protect and improve the environment and safeguard forests and wildlife.", tag: "Policy" },
      ],
    },
  ],
};
