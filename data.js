/* =========================================================
   Eko Space content file — edit this to add models, subjects & questions.
   Plain JS (no build step). Loaded before app.js as window.EDU.
   ========================================================= */
window.EDU = {

  /* ---------- 3D MODELS ----------
     EASY MODE: just drop a .glb into  models/<subject>/  (e.g. brain.glb)
     and double-click start.bat. It's picked up automatically — no code needed.

     This list is OPTIONAL extra info (nice name, emoji, fun facts) for each file.
     Entries whose file doesn't exist yet show as "coming soon" slots.         */
  models: [
    {
      id: "tilapia", name: "Tilapia Fish", sci: "Oreochromis niloticus",
      subject: "biology", file: "fish.glb", ready: true, emoji: "🐟",
      blurb: "Freshwater bony fish, big in Nigerian fish farming. Animated swim cycle included.",
      facts: [
        ["Gills", "Gas exchange: water flows over gill filaments and oxygen diffuses into the blood."],
        ["Lateral line", "A row of sense organs along each side that detects vibrations and water movement."],
        ["Caudal fin", "The tail fin. Main source of forward thrust when swimming."],
        ["Dorsal & anal fins", "Keep the fish steady and stop it rolling (stability)."],
        ["Pectoral & pelvic fins", "Paired fins for steering, braking and balance."],
        ["Scales", "Overlapping cycloid/ctenoid scales covered in mucus to protect the body and cut friction."],
        ["Swim bladder", "Gas-filled sac that controls buoyancy so the fish can float at different depths."],
        ["Mouthbrooding", "Tilapia mothers carry fertilised eggs and fry in their mouths to protect them."]
      ]
    },
    { id: "brain",    name: "Human Brain",     subject: "biology",   file: "brain.glb",    ready: false, emoji: "🧠",
      blurb: "Cerebrum, cerebellum, medulla oblongata.",
      facts: [["Cerebrum","Thinking, memory, voluntary actions."],["Cerebellum","Balance and muscle coordination."],["Medulla oblongata","Controls breathing and heartbeat (involuntary actions)."]] },
    { id: "skeleton", name: "Human Skeleton",  subject: "biology",   file: "skeleton.glb", ready: false, emoji: "💀",
      blurb: "206 bones in an adult. Axial + appendicular skeleton.",
      facts: [["Femur","Longest and strongest bone in the body."],["Skull","Protects the brain."],["Rib cage","Protects heart and lungs."]] },
    { id: "heart",    name: "Human Heart",     subject: "biology",   file: "heart.glb",    ready: false, emoji: "🫀",
      blurb: "Four chambers, double circulation.",
      facts: [["Left ventricle","Thickest wall — pumps oxygenated blood to the whole body."],["Valves","Stop blood flowing backwards."]] },
    { id: "cell",     name: "Animal Cell",     subject: "biology",   file: "cell.glb",     ready: false, emoji: "🦠",
      blurb: "Nucleus, mitochondria, cell membrane & co.", facts: [["Mitochondria","Site of aerobic respiration — energy (ATP)."]] },
    { id: "atom",     name: "Atom (Bohr model)", subject: "chemistry", file: "atom.glb",   ready: false, emoji: "⚛️",
      blurb: "Protons, neutrons and electron shells.", facts: [["Nucleus","Holds protons and neutrons — nearly all the mass."]] },
    { id: "water",    name: "Water Molecule",  subject: "chemistry", file: "water.glb",    ready: false, emoji: "💧",
      blurb: "H₂O — bent shape, ~104.5° bond angle.", facts: [["Polarity","Oxygen is more electronegative, so water is a polar molecule."]] },
    { id: "pendulum", name: "Simple Pendulum", subject: "physics",   file: "pendulum.glb", ready: false, emoji: "🕰️",
      blurb: "Period depends on length, not mass.", facts: [["Period","T = 2π√(L/g)"]] },
    { id: "circuit",  name: "Electric Circuit", subject: "physics",  file: "circuit.glb",  ready: false, emoji: "🔌",
      blurb: "Cells, resistors, series vs parallel.", facts: [["Ohm's law","V = IR"]] },
    { id: "hibiscus", name: "Hibiscus Flower", subject: "agric",     file: "hibiscus.glb", ready: false, emoji: "🌺",
      blurb: "Parts of a flower: stamen, pistil, petals.", facts: [["Stamen","Male part — anther + filament."]] }
  ],

  /* ---------- TRACKS & SUBJECTS ---------- */
  tracks: {
    science:  { name: "Science",  emoji: "🧪", color: "#c6ff3d", tagline: "labs, formulas & big brain energy",
                subjects: ["biology","chemistry","physics","maths","agric","further-maths","english"] },
    art:      { name: "Arts",     emoji: "🎭", color: "#ff4fd8", tagline: "stories, power & culture",
                subjects: ["literature","government","history","crs","visual-art","music","english"] },
    commerce: { name: "Commerce", emoji: "📈", color: "#38e1ff", tagline: "money moves only",
                subjects: ["economics","accounting","commerce","business","marketing","maths","english"] }
  },

  subjects: {
    "biology":       { name: "Biology",            emoji: "🧬", topics: ["Cell biology","Classification of living things","Nutrition","Respiration","Transport systems","Ecology","Genetics & heredity","Evolution","Reproduction"] },
    "chemistry":     { name: "Chemistry",          emoji: "⚗️", topics: ["Atomic structure","Periodic table","Chemical bonding","Stoichiometry & the mole","Acids, bases & salts","Redox reactions","Organic chemistry","Electrolysis"] },
    "physics":       { name: "Physics",            emoji: "🪐", topics: ["Measurement & units","Motion","Newton's laws","Work, energy & power","Heat","Waves & sound","Light & optics","Electricity","Magnetism","Modern physics"] },
    "maths":         { name: "Mathematics",        emoji: "📐", topics: ["Number & numeration","Indices & logarithms","Algebra","Quadratic equations","Geometry","Trigonometry","Statistics","Probability","Calculus basics"] },
    "further-maths": { name: "Further Maths",      emoji: "∑",  topics: ["Sets & functions","Matrices","Vectors","Binomial theorem","Differentiation","Integration","Mechanics"] },
    "agric":         { name: "Agric Science",      emoji: "🌱", topics: ["Soil science","Crop production","Animal production","Fisheries & aquaculture","Farm machinery","Agric economics"] },
    "english":       { name: "Use of English",     emoji: "🗣️", topics: ["Comprehension","Summary","Lexis & structure","Synonyms & antonyms","Oral English","Registers","Essay writing"] },
    "literature":    { name: "Literature",         emoji: "📖", topics: ["Literary devices","Prose","Drama","Poetry (African & non-African)","Set texts"] },
    "government":    { name: "Government",         emoji: "🏛️", topics: ["Basic concepts","Constitutions","Arms of government","Federalism","Nigerian political history","Political parties","International organisations"] },
    "history":       { name: "History",            emoji: "🏺", topics: ["Pre-colonial Nigeria","Colonial rule","Nationalism","Independence & republics","Civil war","Military regimes"] },
    "crs":           { name: "CRS / IRS",          emoji: "🕊️", topics: ["Creation","Leadership","Prophets","Teachings","Moral lessons"] },
    "visual-art":    { name: "Visual Art",         emoji: "🎨", topics: ["Elements of art","Principles of design","Nigerian art history","Drawing & painting","Sculpture","Graphics"] },
    "music":         { name: "Music",              emoji: "🎵", topics: ["Rudiments of music","Harmony","History of music","African music","Instruments"] },
    "economics":     { name: "Economics",          emoji: "💹", topics: ["Basic concepts","Demand & supply","Elasticity","Production","Market structures","Money & inflation","Public finance","International trade"] },
    "accounting":    { name: "Financial Accounting", emoji: "🧾", topics: ["Double entry","Books of original entry","Ledger","Trial balance","Final accounts","Bank reconciliation","Depreciation","Partnership accounts"] },
    "commerce":      { name: "Commerce",           emoji: "🛒", topics: ["Trade","Retail & wholesale","Banking","Insurance","Transport","Communication","Stock exchange","Business documents"] },
    "business":      { name: "Business Studies",   emoji: "💼", topics: ["Office practice","Book-keeping","Business ethics","Entrepreneurship"] },
    "marketing":     { name: "Marketing",          emoji: "📣", topics: ["Marketing concept","Marketing mix (4Ps)","Consumer behaviour","Advertising","Market research"] }
  },

  /* ---------- QUESTION BANK ----------
     Format: [question, [options...], correctIndex, explanation]
     Add as many as you like. Every subject with questions shows up in JAMB/WAEC practice. */
  questions: {
    biology: [
      ["The basic structural and functional unit of life is the…", ["Tissue","Cell","Organ","Nucleus"], 1, "All living things are made of cells — the smallest unit that can carry out life processes."],
      ["Which organ does a tilapia use for gas exchange?", ["Lungs","Swim bladder","Gills","Lateral line"], 2, "Fish extract dissolved oxygen from water through their gills."],
      ["The organelle known as the 'powerhouse of the cell' is the…", ["Ribosome","Mitochondrion","Golgi body","Vacuole"], 1, "Aerobic respiration happens in mitochondria, releasing energy as ATP."],
      ["Which fin gives a fish its main forward thrust?", ["Dorsal","Pectoral","Caudal","Pelvic"], 2, "The caudal (tail) fin sweeps side to side to push the fish forward."],
      ["How many chambers does the human heart have?", ["2","3","4","5"], 2, "Two atria and two ventricles."],
      ["The longest bone in the human body is the…", ["Humerus","Tibia","Femur","Radius"], 2, "The femur (thigh bone) is the longest and strongest bone."],
      ["Green plants make their food by…", ["Respiration","Photosynthesis","Transpiration","Osmosis"], 1, "6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂ in the presence of light and chlorophyll."],
      ["The part of the brain that controls balance is the…", ["Cerebrum","Cerebellum","Medulla oblongata","Hypothalamus"], 1, "The cerebellum coordinates movement and balance."]
    ],
    chemistry: [
      ["The atomic number of carbon is…", ["4","6","12","14"], 1, "Carbon has 6 protons. 12 is its mass number."],
      ["The pH of pure water at 25 °C is…", ["0","5","7","14"], 2, "Pure water is neutral: pH 7."],
      ["Zinc reacts with dilute HCl to give…", ["Oxygen","Chlorine","Hydrogen","Carbon dioxide"], 2, "Zn + 2HCl → ZnCl₂ + H₂"],
      ["The chemical formula of common salt is…", ["NaCl","KCl","Na₂CO₃","CaCl₂"], 0, "Sodium chloride: NaCl."],
      ["Which of these is a noble gas?", ["Nitrogen","Argon","Chlorine","Oxygen"], 1, "Argon is in Group 18 (noble gases) — full outer shell."],
      ["Avogadro's constant is approximately…", ["6.02 × 10²³","3.0 × 10⁸","9.8","1.6 × 10⁻¹⁹"], 0, "One mole contains 6.02 × 10²³ particles."]
    ],
    physics: [
      ["The SI unit of force is the…", ["Joule","Watt","Newton","Pascal"], 2, "1 N = 1 kg·m/s²."],
      ["The speed of light in a vacuum is about…", ["3.0 × 10⁸ m/s","3.4 × 10² m/s","1.5 × 10⁶ m/s","9.8 m/s"], 0, "c ≈ 3.0 × 10⁸ m/s. 340 m/s is roughly the speed of sound in air."],
      ["'A body stays at rest or in uniform motion unless acted on by a force' is…", ["Newton's 1st law","Newton's 2nd law","Newton's 3rd law","Hooke's law"], 0, "Newton's first law — the law of inertia."],
      ["The unit of electrical resistance is the…", ["Ampere","Volt","Ohm","Coulomb"], 2, "R = V/I, measured in ohms (Ω)."],
      ["A 10 N force moves a box 5 m in its direction. Work done is…", ["2 J","15 J","50 J","500 J"], 2, "W = F × d = 10 × 5 = 50 J."],
      ["The period of a simple pendulum depends on its…", ["Mass","Length","Colour","Amplitude only"], 1, "T = 2π√(L/g) — mass doesn't matter."]
    ],
    maths: [
      ["Solve: 2x + 3 = 11", ["x = 3","x = 4","x = 5","x = 7"], 1, "2x = 8, so x = 4."],
      ["√144 = ?", ["11","12","14","72"], 1, "12 × 12 = 144."],
      ["Simplify a³ × a²", ["a⁵","a⁶","2a⁵","a"], 0, "Add indices when multiplying: 3 + 2 = 5."],
      ["The angles in a triangle add up to…", ["90°","180°","270°","360°"], 1, "Interior angles of a triangle sum to 180°."],
      ["A fair coin is tossed once. P(head) = ?", ["0","1/4","1/2","1"], 2, "Two equally likely outcomes, one is a head."],
      ["Evaluate log₁₀ 1000", ["2","3","10","100"], 1, "10³ = 1000."]
    ],
    english: [
      ["Choose the word closest in meaning to CANDID:", ["Frank","Sweet","Secretive","Careless"], 0, "Candid = honest and direct."],
      ["Choose the word opposite in meaning to SCARCE:", ["Rare","Abundant","Expensive","Few"], 1, "Scarce = in short supply; abundant = plenty."],
      ["He ___ to school every day.", ["go","going","goes","gone"], 2, "Third person singular, simple present: goes."],
      ["The plural of 'criterion' is…", ["criterions","criterias","criteria","criterium"], 2, "Criterion → criteria (Greek origin)."],
      ["Which word is spelt correctly?", ["Accomodation","Acommodation","Accommodation","Acomodation"], 2, "Double c, double m."]
    ],
    literature: [
      ["A poem of fourteen lines is a…", ["Ode","Sonnet","Elegy","Ballad"], 1, "Sonnets have 14 lines (Petrarchan or Shakespearean)."],
      ["'Things Fall Apart' was written by…", ["Wole Soyinka","Chinua Achebe","Ngugi wa Thiong'o","Chimamanda Adichie"], 1, "Published in 1958."],
      ["'She is as brave as a lion' is an example of…", ["Metaphor","Simile","Hyperbole","Irony"], 1, "A simile compares using 'like' or 'as'."],
      ["Giving human qualities to non-human things is…", ["Personification","Alliteration","Onomatopoeia","Pun"], 0, "e.g. 'The wind whispered.'"]
    ],
    government: [
      ["Nigeria gained independence in…", ["1914","1960","1963","1966"], 1, "1st October 1960."],
      ["Nigeria became a republic in…", ["1960","1963","1979","1999"], 1, "1st October 1963."],
      ["The arm of government that interprets laws is the…", ["Executive","Legislature","Judiciary","Civil service"], 2, "Courts interpret laws."],
      ["The theory of separation of powers is linked with…", ["Karl Marx","Montesquieu","A.V. Dicey","John Locke"], 1, "Baron de Montesquieu, The Spirit of the Laws (1748)."],
      ["How many states are in Nigeria?", ["30","36","37","19"], 1, "36 states plus the FCT."]
    ],
    history: [
      ["The Northern and Southern Protectorates were amalgamated in…", ["1900","1914","1922","1946"], 1, "By Lord Lugard in 1914."],
      ["Nigeria's first Prime Minister was…", ["Nnamdi Azikiwe","Obafemi Awolowo","Tafawa Balewa","Ahmadu Bello"], 2, "Sir Abubakar Tafawa Balewa."],
      ["The Nigerian Civil War began in…", ["1960","1966","1967","1970"], 2, "July 1967 – January 1970."]
    ],
    economics: [
      ["The basic economic problem is…", ["Inflation","Scarcity","Unemployment","Taxation"], 1, "Unlimited wants vs limited resources."],
      ["Opportunity cost is…", ["Money cost","The next best alternative forgone","Total cost","Fixed cost"], 1, "What you give up when you make a choice."],
      ["The law of demand says that, other things equal, as price rises…", ["Demand rises","Quantity demanded falls","Supply falls","Nothing changes"], 1, "Inverse relationship between price and quantity demanded."],
      ["Inflation is a persistent rise in the…", ["Rate of interest","General price level","Population","Exchange rate only"], 1, "General price level rising over time."],
      ["Which is NOT a factor of production?", ["Land","Labour","Money","Entrepreneur"], 2, "Factors: land, labour, capital, entrepreneur. Money is a medium of exchange."]
    ],
    accounting: [
      ["The accounting equation is…", ["Assets = Liabilities − Capital","Assets = Liabilities + Capital","Capital = Assets + Liabilities","Liabilities = Assets + Capital"], 1, "A = L + C"],
      ["A trial balance is prepared mainly to…", ["Find profit","Check arithmetical accuracy of the ledger","Pay tax","Record sales"], 1, "Total debits should equal total credits."],
      ["Which of these is a current asset?", ["Land","Machinery","Inventory","Buildings"], 2, "Inventory is expected to be converted to cash within a year."],
      ["Depreciation is charged on…", ["Non-current assets","Cash","Inventory","Capital"], 0, "Long-term assets lose value through use and time."]
    ],
    commerce: [
      ["The middleman between manufacturer and retailer is the…", ["Consumer","Wholesaler","Agent","Banker"], 1, "Wholesalers buy in bulk and sell in smaller lots to retailers."],
      ["A document from seller to buyer showing goods supplied and amount due is…", ["Receipt","Invoice","Quotation","Order"], 1, "An invoice is a bill for goods supplied."],
      ["The insurance principle 'uberrimae fidei' means…", ["Indemnity","Utmost good faith","Subrogation","Contribution"], 1, "Both sides must disclose all material facts."],
      ["Trade between two countries is…", ["Home trade","Retail trade","Foreign trade","Barter"], 2, "Also called international trade."]
    ],
    agric: [
      ["Which of these is a leguminous crop?", ["Maize","Cowpea","Yam","Cassava"], 1, "Legumes fix nitrogen via root nodules."],
      ["Removal of excess water from soil is…", ["Irrigation","Drainage","Mulching","Tillage"], 1, "Drainage improves aeration."],
      ["Tilapia is commonly raised in…", ["Aquaculture","Apiculture","Sericulture","Horticulture"], 0, "Aquaculture = fish farming."]
    ]
  },

  /* Gen Z copy for feedback */
  hype: {
    right: ["W answer 🔥","No cap, correct ✅","Big brain move 🧠","Ate that 💅","Sheesh! 🥶","Understood the assignment ✨"],
    wrong: ["L, but we move 💪","Not it chief 😅","Plot twist… nope 🫠","Close-ish 👀","It's giving almost 🤏"]
  }
};
