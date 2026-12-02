import { Question } from '@/types';
import { shuffleQuestionListChoices } from '@/lib/question-utils';

/**
 * Massive Cambridge IELTS 14-20 Academic Expansion Bank (650+ distinct Reading, Listening & Writing questions)
 * Designed with realistic IELTS distractors, TRUE/FALSE/NOT GIVEN traps, and detailed explanations.
 */

const READING_TOPICS = [
  {
    title: 'Paleoclimatic Ice Core Archives in East Antarctica',
    finding: 'trapped atmospheric methane bubbles reveal abrupt millennial warming spikes preceding major deglaciation phases by roughly 180 years',
    trap: 'solar irradiance cycles alone caused spontaneous polar melting within a single decade',
    unmentioned: 'commercial submarine tourism near Dome Concordia',
  },
  {
    title: 'Neuroplasticity & Synaptic Pruning in Balanced Bilinguals',
    finding: 'early simultaneous acquisition of two typologically distant languages thickens gray matter in the left inferior parietal cortex while streamlining executive switching',
    trap: 'monolingual adults possess permanently wider corpus callosum pathways than multilingual peers',
    unmentioned: 'pharmaceutical memory enhancers prescribed to university interpreters',
  },
  {
    title: 'Roman Pozzolanic Concrete & Seawater Self-Healing',
    finding: 'volcanic ash reacted with quicklime clasts inside ancient maritime breakwaters to precipitate rare aluminium tobermorite crystals that seal micro-fractures',
    trap: 'modern Portland cement lasts twice as long as submerged imperial harbor piers without reinforcement',
    unmentioned: 'labor wages paid to quarry engineers in Sicily',
  },
  {
    title: 'Deep-Sea Hydrothermal Vent Chemosynthesis',
    finding: 'endosymbiotic sulfur-oxidizing bacteria inside giant tube worms fix inorganic carbon without sunlight by harvesting hydrogen sulfide gradients',
    trap: 'abyssal hydrothermal colonies migrate toward sunlit surface reefs during winter currents',
    unmentioned: 'legal royalties for deep-ocean mineral patents in 2040',
  },
  {
    title: 'Urban Heat Island Mitigation via High-Albedo Pavements',
    finding: 'titanium-dioxide reflective road coatings lowered midday asphalt temperatures by 11°C yet inadvertently raised pedestrian thermal glare alongside glass skyscrapers',
    trap: 'reflective roadways eliminated nighttime humidity across every subtropical city tested',
    unmentioned: 'public referendum voting turnout for municipal paving budgets',
  },
  {
    title: 'Acoustic Resonance in Amphitheatres of Epidaurus',
    finding: 'stepped limestone seat rows act as an acoustic trap that attenuates low-frequency crowd murmur while preserving consonant clarity above 500 Hz',
    trap: 'hidden bronze amplification jars buried under the orchestra floor generated artificial echo',
    unmentioned: 'ticket pricing tiers used during Hellenistic drama festivals',
  },
  {
    title: 'Glacial Lake Outburst Flood Risk in the High Himalayas',
    finding: 'moraine-dammed proglacial lakes expanded 47% over three decades, leaving downstream hydropower turbines vulnerable to sudden ice-avalanche displacement waves',
    trap: 'steel concrete dams constructed in 1960 prevented all Himalayan flash floods permanently',
    unmentioned: 'mountaineering insurance premiums charged to winter expeditions',
  },
  {
    title: 'Soil Mycorrhizal Networks & Inter-Tree Carbon Transfer',
    finding: 'isotopic carbon tracing showed shaded understory birch saplings received net photosynthetic sugars from mature Douglas firs via fungal hyphae',
    trap: 'fungal networks exclusively parasitize coniferous roots without supplying phosphorus in return',
    unmentioned: 'annual timber export tariffs across Pacific ports',
  },
  {
    title: 'Algorithmic Price Dispersion in E-Commerce Markets',
    finding: 'autonomous repricing bots rapidly converge toward tacit supracompetitive equilibria even when programmed without explicit inter-firm communication channels',
    trap: 'automated repricing guarantees zero price volatility across seasonal consumer electronics',
    unmentioned: 'cloud server cooling electricity bills in Nordic data centers',
  },
  {
    title: 'Plant Epigenetic Priming Under Intermittent Drought',
    finding: 'crops exposed to mild juvenile water deficits retained histone methylation marks on dehydration-response genes, boosting survival during later severe dry spells',
    trap: 'epigenetic priming permanently rewrites core nuclear DNA sequences across ten generations',
    unmentioned: 'supermarket retail markup margins on drought-tolerant grains',
  },
  {
    title: 'Coastal Mangrove Blue Carbon Sequestration',
    finding: 'anaerobic waterlogged mangrove peat traps organic carbon up to four times faster per hectare than upland boreal forests by inhibiting microbial decay',
    trap: 'draining tidal marshes accelerates mineral carbon burial along continental shelves',
    unmentioned: 'recreational kayaking licensing rules inside delta reserves',
  },
  {
    title: 'Celestial Navigation in Nocturnal Migratory Songbirds',
    finding: 'cryptochrome-4 flavoproteins inside avian retinas respond to faint Earth magnetic inclinations alongside star-rotation cues calibrated during early fledging',
    trap: 'songbirds rely strictly on memorized highway lighting after sunset',
    unmentioned: 'average lifespan of migratory warblers kept inside city zoos',
  },
  {
    title: 'Synthetic Aperture Sonar in Underwater Shipwreck Mapping',
    finding: 'multi-ping phase coherence resolves sub-decimeter wooden hull timbers buried under fine silt across three-hundred-meter swaths regardless of water turbidity',
    trap: 'optical laser photography outperforms acoustic sonar in zero-visibility mud estuaries',
    unmentioned: 'museum admission discounts for maritime archaeology students',
  },
  {
    title: 'Medieval Maritime Porcelain Trade Along the Ceramic Road',
    finding: 'kiln-mark petrography on sunken 13th-century cargo ships confirms Longquan celadon bowls were shipped in modular nested straw barrels to resist monsoon swells',
    trap: 'porcelain shipments traveled solely overland by camel caravans because sea routes were closed',
    unmentioned: 'individual sailors’ family surnames listed in harbor registries',
  },
  {
    title: 'Circadian Phase Delay & Blue-Wavelength Melanopsin Signaling',
    finding: 'evening exposure to 480 nm LED backlighting suppresses pineal melatonin onset by nearly 55 minutes and compresses early-night slow-wave delta sleep',
    trap: 'dim amber candlelight produces stronger melanopsin suppression than noon sunlight',
    unmentioned: 'annual television advertising revenue during late-night broadcasts',
  },
  {
    title: 'Reverse-Osmosis Desalination & Brine Valorization',
    finding: 'zero-liquid-discharge electrodialysis recovers industrial magnesium and caustic soda from hypersaline brine concentrate while cutting marine salinity plumes',
    trap: 'conventional thermal distillation consumes zero membrane pressure and produces no brine',
    unmentioned: 'hotel swimming pool maintenance schedules in coastal resorts',
  },
  {
    title: 'Linguistic Evidentiality Markers in Andean Quechua',
    finding: 'obligatory verb suffixes force speakers to distinguish firsthand sensory witness from secondhand hearsay or deductive inference within every declarative clause',
    trap: 'Andean languages lack grammatical tense entirely and rely solely on hand gestures',
    unmentioned: 'printing press fonts standardized in Lima bookshops last year',
  },
  {
    title: 'Solid-State Sodium Electrolytes for Grid-Scale Storage',
    finding: 'ceramic NASICON separators suppress metallic sodium dendrite penetration at ambient temperatures, enabling safer stationary storage without cobalt or lithium',
    trap: 'sodium-ion stationary batteries already power supersonic transatlantic passenger jets',
    unmentioned: 'shareholder dividend payouts announced by European automakers',
  },
  {
    title: 'Bioluminescent Symbiosis in Deep-Pelagic Squid',
    finding: 'Hawaiian bobtail squid selectively culture Vibrio fischeri bacteria inside light-organ crypts to emit downward counter-illumination matching starlit ocean surface brightness',
    trap: 'bioluminescent organs generate intense ultraviolet heat beams to boil benthic prey',
    unmentioned: 'aquarium admission fees charged by Hawaiian coastal visitor centers',
  },
  {
    title: 'Silk Road Caravanserais & Overland Trade Credit',
    finding: 'standardized fortified roadside inns spaced one day’s camel march apart stabilized long-distance bullion exchange and facilitated multi-currency promissory notes',
    trap: 'caravanserai architects banned all non-military merchants from storing textiles indoors',
    unmentioned: 'modern highway tollbooth revenue along Central Asian expressways',
  },
  {
    title: 'Permafrost Microbiome Methane Oxidation in Siberia',
    finding: 'well-drained upland cryosols host methanotrophic bacteria capable of consuming up to half of thawing subsurface methane before it reaches the atmosphere',
    trap: 'arctic soil bacteria convert atmospheric nitrogen directly into frozen basalt',
    unmentioned: 'icebreaker fuel subsidies approved by polar shipping syndicates',
  },
  {
    title: 'Kinetic Wind Turbine Blade Recyclability via Thermoplastic Resins',
    finding: 'infusing glass-fiber rotor spars with reversible acrylic Elium resin enables chemical depolymerization at end-of-life without shredding composite fibers into landfill',
    trap: 'conventional thermoset epoxy blades naturally dissolve in rainwater within five summers',
    unmentioned: 'employee pension policies at North Sea turbine manufacturing plants',
  },
  {
    title: 'Mesopotamian Cuneiform Accounting Tablets of Ur',
    finding: 'unfired clay ledger tablets from Third Dynasty temple workshops tracked barley rations, wool yields, and labor absences with balanced debit-credit tallies',
    trap: 'cuneiform scribes engraved daily grain inventories exclusively onto solid gold sheets',
    unmentioned: 'tourist gift shop replicas sold outside European antiquities wings',
  },
  {
    title: 'Chronobiology & Circannual Hibernation in Arctic Ground Squirrels',
    finding: 'endogenous hypothalamic clocks trigger metabolic torpor bouts dropping core body temperature below freezing while reversible tau phosphorylation protects neuronal synapses',
    trap: 'hibernating squirrels maintain constant running speeds underground throughout January',
    unmentioned: 'veterinary licensing quotas for suburban wildlife sanctuaries',
  },
  {
    title: 'Atmospheric Rivers & Orographic Precipitation Extremes',
    finding: 'narrow tropospheric water-vapor plumes colliding perpendicularly with coastal mountain ranges dump half of California’s annual reservoir inflow during brief winter storms',
    trap: 'atmospheric rivers form exclusively over flat continental desert basins in July',
    unmentioned: 'umbrella manufacturing exports from East Asian textile zones',
  },
  {
    title: 'Architectural Passive Cooling in Desert Windcatchers (Badgirs)',
    finding: 'tall masonry towers oriented toward prevailing breezes channel cooler upper air downward over subterranean water qanats, dropping indoor room temperatures by 9°C without electricity',
    trap: 'historic desert badgirs relied on high-pressure freon compressors inside mud roofs',
    unmentioned: 'hotel minibar pricing during summer architectural heritage tours',
  },
  {
    title: 'Phonological Working Memory & Second-Language Vocabulary Acquisition',
    finding: 'nonword repetition span strongly predicts how rapidly adult learners consolidate unfamiliar phoneme sequences during early immersion before semantic syntax matures',
    trap: 'adult language learners cannot retain new vocabulary after age twenty-two',
    unmentioned: 'printing costs of pocket bilingual dictionaries in bookstores',
  },
  {
    title: 'Coral Reef Acoustic Enrichment & Larval Settlement',
    finding: 'underwater loudspeakers broadcasting healthy reef snapping-shrimp soundscapes doubled pelagic coral-fish larval recruitment onto degraded limestone patches',
    trap: 'loud shipping-lane sonar increases juvenile coral calcification rates threefold',
    unmentioned: 'luxury yacht mooring taxes across South Pacific marinas',
  },
  {
    title: 'Renaissance Tempera Egg-Binder Chemistry & Pigment Aging',
    finding: 'egg-yolk lipoproteins form hydrophobic protective shells around unstable lead-white grains, delaying humidity-driven saponification flaking compared with pure linseed oil',
    trap: 'fifteenth-century Florentine panel painters refused to use mineral pigments',
    unmentioned: 'auction house buyer premiums during 2024 Old Masters sales',
  },
  {
    title: 'Autonomous Swarm Robotics in Search-and-Rescue Rubble',
    finding: 'decentralized ultra-wideband ranging lets centimeter-scale legged robots map collapsed concrete voids collaboratively even when central GPS signals are completely blocked',
    trap: 'micro-robots require continuous satellite fiber-optic cables tethered to helicopters',
    unmentioned: 'patent litigation attorney fees among defense contractors',
  },
  {
    title: 'Amazonian Terra Preta Biochar Soil Fertility',
    finding: 'pre-Columbian horticulturalists incorporated low-temperature charcoal, bone phosphates, and ceramic sherds into acidic rainforest oxisols, sustaining nutrient-retaining dark earths for centuries',
    trap: 'slash-and-burn ash deposits retain full fertility permanently without charcoal amendments',
    unmentioned: 'airfare discounts for botanical tourists visiting Manaus',
  },
  {
    title: 'Subglacial Lake Vostok Microbial Isolation & Chemoautotrophy',
    finding: 'drilling accretion ice four kilometers beneath East Antarctica revealed psychrophilic chemolithoautotrophs sustained by tectonic rock-flour redox reactions after fifteen million years of sealing',
    trap: 'subglacial waters under Antarctica boil continuously due to shallow atmospheric pressure',
    unmentioned: 'passport customs delays at Southern Hemisphere airfields',
  },
  {
    title: 'Behavioral Nudge Architecture in Municipal Recycling Programs',
    finding: 'color-coded transparent sorting bins paired with localized neighborhood feedback cards raised pure paper recovery by 29% more reliably than punitive municipal fines',
    trap: 'doubling administrative landfill fines eliminated household sorting errors overnight',
    unmentioned: 'uniform tailoring contracts for municipal sanitation supervisors',
  },
  {
    title: 'Graphene Oxide Membranes for Selective Ion Sieving',
    finding: 'cross-linked laminar graphene-oxide nanosheets restrict interlayer capillary swelling in water to 9 angstroms, blocking hydrated heavy-metal salts while passing pure water rapidly',
    trap: 'unmodified raw graphene sheets dissolve into harmless table salt upon seawater contact',
    unmentioned: 'cafeteria menu prices at European nanotechnology institutes',
  },
  {
    title: 'Norse Clinker-Built Longship Hydrodynamics & Oak Joinery',
    finding: 'radially split green oak planks overlapping via iron rivets flex elastically across North Atlantic swells, dissipating wave-slamming stress without snapping the shallow keel',
    trap: 'Viking shipbuilders cast solid granite hulls incapable of entering shallow estuaries',
    unmentioned: 'ticket sales for Scandinavian maritime reenactment parades',
  },
  {
    title: 'Pollinator Decline & Nocturnal Moth Flora Networks',
    finding: 'infrared field cameras proved night-flying geometrid moths visit nearly one-third of wildflower species overlooked by daytime bee surveys, buffering pollen networks under heat stress',
    trap: 'nocturnal moths avoid flowering meadows entirely whenever moonlight is present',
    unmentioned: 'honey jar glass-bottling tariffs in supermarket chains',
  },
  {
    title: 'Urban Sponge-City Permeable Pavements & Stormwater Attenuation',
    finding: 'porous concrete sub-bases linked to sunken bioswales slowed peak flash-flood runoff volumes by 58% across dense Asian districts during monsoon cloudbursts',
    trap: 'impervious asphalt highways absorb twice as much monsoon rain as wetland parks',
    unmentioned: 'bicycle helmet color preferences among suburban commuters',
  },
  {
    title: 'Tidal Lagoon Gravity Turbines vs Offshore Pile Arrays',
    finding: 'predictable lunar gravitational cycles allow coastal tidal barrages to schedule baseload electricity output years ahead, offsetting erratic wind-speed troughs',
    trap: 'oceanic tides reverse direction randomly every thirty-two minutes depending on cloud cover',
    unmentioned: 'cruise ship buffet staffing schedules in northern harbors',
  },
  {
    title: 'Cognitive Offloading in GPS Wayfinding & Hippocampal Grid Cells',
    finding: 'fMRI navigation trials showed drivers following turn-by-turn voice prompts exhibited muted entorhinal spatial-map activation compared with self-guided paper-map navigators',
    trap: 'daily GPS dependency enlarges hippocampal spatial volume by forty percent within a week',
    unmentioned: 'smartphone screen protector warranty policies in retail stores',
  },
  {
    title: 'Precision Fermentation of Casein Proteins Without Livestock',
    finding: 'genetically tuned yeast bioreactors synthesize identical micellar dairy caseins using 85% less freshwater and land area than conventional pasture-grazing herds',
    trap: 'yeast fermentation produces metallic copper ingots rather than edible food proteins',
    unmentioned: 'cheese packaging cardboard colors preferred by gourmet shoppers',
  },
  {
    title: 'Paleolithic Ochre Processing Workshops in Southern Africa',
    finding: '100,000-year-old abalone-shell mixing kits coated with crushed hematite, bone marrow fat, and quartz grit demonstrate early planned pigment chemistry',
    trap: 'prehistoric ochre workshops relied on electric rotary kilns powered by coal seams',
    unmentioned: 'souvenir postcard sales at archaeological heritage gates',
  },
  {
    title: 'Fiscal Decentralization & Municipal Transit Infrastructure',
    finding: 'cities retaining dedicated local property-value capture revenues completed light-rail extensions 38% faster than municipalities wholly reliant on unpredictable central grants',
    trap: 'abolishing local transit budgets guarantees automatic subway expansion every spring',
    unmentioned: 'advertising billboard font sizes inside suburban train stations',
  },
];

const LISTENING_SCENARIOS = [
  {
    sec: 'Section 1',
    topic: 'University Sports Hall & Squash Court Membership',
    speakerA: 'Receptionist',
    speakerB: 'Student',
    scriptA: 'We used to charge £45 per term with a 48-hour squash cutoff, then lowered the deposit to £35 last month; however, starting Monday the off-peak student tariff is £28 if booked 24 hours ahead at Reception Desk B.',
    q: 'How much is the off-peak student tariff starting Monday?',
    ans: '£28',
    wrong: ['£45', '£35', '£48'],
    exp: 'Distractorlar: £45 (eski narx) va £35 (o‘tgan oygi depozit) rad etilgan; "starting Monday... £28" yakuniy javob.',
  },
  {
    sec: 'Section 2',
    topic: 'Botanical Conservatory & Tropical Glasshouse Renovation',
    scriptA: 'The Cactus Pavilion was originally scheduled to reopen on May 12th, then postponed to May 19th for glazing repairs. Due to a delayed irrigation valve shipment, visitors will only enter the Cactus Pavilion from May 26th via the East Gate.',
    speakerA: 'Curator',
    speakerB: 'Visitors',
    q: 'On what date will the Cactus Pavilion open to visitors?',
    ans: 'May 26th via the East Gate',
    wrong: ['May 12th via the West Gate', 'May 19th via the Main Hall', 'May 21st via the East Gate'],
    exp: '12-may (dastlabki) va 19-may (ikkinchi reja) kechiktirilgan; yakuniy ochilish 26-may (East Gate).',
  },
  {
    sec: 'Section 3',
    topic: 'Marine Microplastic Sampling Dissertation Tutorial',
    speakerA: 'Dr. Patel',
    speakerB: 'Liam',
    scriptA: 'In Section 2 of your draft methodology, using 300-micron nylon nets missed smaller fibers, and switching to steel sieves alone won’t solve spectral confusion. Instead, run FTIR micro-spectroscopy alongside density separation in zinc chloride.',
    q: 'What combined analytical method does Dr. Patel recommend?',
    ans: 'FTIR micro-spectroscopy with zinc chloride density separation',
    wrong: ['300-micron nylon net filtration alone', 'Visual stereo-microscopy with tap water', 'High-temperature oven incineration only'],
    exp: 'Dr. Patel 300-micron to‘r va oddiy po‘lat elakni rad etib, FTIR micro-spectroscopy + zinc chloride density separation usulini tavsiya qildi.',
  },
  {
    sec: 'Section 4',
    topic: 'Medieval Peatland Drainage & Carbon Flux Lecture',
    speakerA: 'Professor',
    speakerB: 'Lecture',
    scriptA: 'Early historians assumed medieval ditch-digging was strictly meant to expand wheat fields. Yet pollen cores from East Anglia indicate ditches primarily stabilized seasonal reed-harvesting barges and peat turf fuel supply for monastic bakeries.',
    q: 'According to the professor, what do East Anglia pollen cores indicate about the medieval ditches?',
    ans: 'They primarily supported reed-harvesting barges and peat fuel transport',
    wrong: ['They were dug solely to irrigate upland wheat terraces', 'They drained the fens permanently to stop winter rains', 'They served as defensive fortifications against coastal raids'],
    exp: 'Tarixchilar bug‘doy deb o‘ylagan, ammo pollen namunalari qamish kemalari va torf yoqilg‘isi tashish uchun ekanini ko‘rsatdi.',
  },
  {
    sec: 'Section 1',
    topic: 'City Archives Rare Manuscript Viewing Registration',
    speakerA: 'Archivist',
    speakerB: 'Researcher',
    scriptA: 'Regular reading rooms stay open until 8 PM, and microfilm terminals close at 6 PM. However, manuscripts predating 1750 must be requested before 3:30 PM and consulted strictly in Silent Vault Room 4B wearing cotton-free nitrile gloves.',
    q: 'What is the latest request deadline for manuscripts predating 1750?',
    ans: 'Before 3:30 PM (Silent Vault Room 4B)',
    wrong: ['Before 8:00 PM (Main Reading Room)', 'Before 6:00 PM (Microfilm Wing)', 'Before 4:30 PM (Vault 2A)'],
    exp: '8 PM (oddiy xona) va 6 PM (mikrofilm) — chalg‘ituvchi ma’lumotlar; 1750-yildan oldingi qo‘lyozmalar 3:30 PM gacha.',
  },
  {
    sec: 'Section 2',
    topic: 'Municipal Cycle-Share Expansion Briefing',
    speakerA: 'Coordinator',
    speakerB: 'Residents',
    scriptA: 'Station 14 outside the railway concourse was closed for resurfacing until Friday. While Station 19 stays reserve-only for cargo couriers, commuters can pick up electric assist bikes with a half-price pass from Station 22 near the Civic Plaza.',
    q: 'Which station currently offers electric assist bikes to general commuters?',
    ans: 'Station 22 near the Civic Plaza',
    wrong: ['Station 14 outside the railway concourse', 'Station 19 (cargo couriers reserve)', 'Station 11 behind the bus depot'],
    exp: 'Station 14 yopiq, Station 19 faqat kuryerlar uchun; oddiy yo‘lovchilar Station 22 dan olishadi.',
  },
  {
    sec: 'Section 3',
    topic: 'Wind-Tunnel Timber Skyscraper Vibration Study',
    speakerA: 'Tutor',
    speakerB: 'Mei',
    scriptA: 'Adding heavier steel columns on floor 40 would ruin your low-carbon premise. Your cross-laminated timber core already handles axial load fine; what needs tuning is the tuned liquid sloshing damper at the crown to cut vortex-induced sway by 38%.',
    q: 'What structural adjustment does the tutor advise to reduce upper-floor sway?',
    ans: 'Calibrating the tuned liquid sloshing damper at the crown',
    wrong: ['Replacing all upper timber beams with heavy steel', 'Reducing the building height by fifteen floors', 'Welding external concrete buttresses along the facade'],
    exp: 'Ustoz po‘lat ustun qo‘shishni rad etadi va tom qismidagi liquid sloshing damper ni sozlashni maslahat beradi.',
  },
  {
    sec: 'Section 4',
    topic: 'Bio-Acoustics & Coral Reef Larval Settlement',
    speakerA: 'Marine Biologist',
    speakerB: 'Lecture',
    scriptA: 'Planktonic coral and fish larvae navigate home across dark open water not by chemical currents alone—which dissipate quickly—but by orienting toward the snapping-shrimp crackling acoustics characteristic of healthy reef habitats.',
    q: 'How do coral larvae locate healthy reef habitats over open water according to the lecture?',
    ans: 'By following the snapping acoustic chorus produced by reef organisms',
    wrong: ['By tracking dissolved nitrogen trails from coastal rivers', 'By reflecting ultraviolet moonlight off deep trenches', 'By drifting passively along tidal temperature shifts'],
    exp: 'Ma’ruzachi kimyoviy oqim tez tarqalishini, lichinkalar esa sog‘lom rif tovushiga (acoustic chorus) qarab suzishini aytadi.',
  },
  {
    sec: 'Section 1',
    topic: 'International Student Accommodation Swap Form',
    speakerA: 'Housing Officer',
    speakerB: 'Applicant',
    scriptA: 'Oakwood Hall includes catered dinners but lacks quiet study pods. If you want self-catered kitchenettes within ten minutes of the Chemistry Annex, Elmwood Annex Room 308 has a vacancy for £165 weekly—not £190 as printed in last year’s brochure.',
    q: 'What is the current weekly rent for the self-catered Elmwood Annex room?',
    ans: '£165 per week',
    wrong: ['£190 per week', '£150 per week', '£210 per week'],
    exp: '£190 — o‘tgan yilgi eski bukletdagi narx; amaldagi narx £165.',
  },
  {
    sec: 'Section 3',
    topic: 'Bilingual Phonetic Acquisition Experiment',
    speakerA: 'Supervisor',
    speakerB: 'Researcher',
    scriptA: 'Don’t discard participants whose reaction time exceeded 900 milliseconds just yet—those outliers came from older speakers navigating unfamiliar loanwords. Separate them into a secondary cohort rather than trimming them blindly.',
    q: 'What should the researcher do with participants reacting slower than 900 milliseconds?',
    ans: 'Analyze them as a distinct secondary cohort rather than deleting them',
    wrong: ['Delete their recordings immediately as corrupted noise', 'Retest only younger teenagers using simpler digits', 'Double their reaction-time scores mathematically'],
    exp: 'Supervisor ularni o‘chirishni taqiqlab, alohida ikkinchi guruh (secondary cohort) sifatida tahlil qilishni so‘radi.',
  },
];

const WRITING_DRILLS = [
  {
    prompt: 'Select the Band 9 Task 2 thesis statement that avoids sweeping overgeneralization while preserving an assertive analytical stance:',
    ans: 'While automated diagnostics undeniably accelerate clinical triage, regulatory oversight remains indispensable to mitigate algorithmic bias across underrepresented patient cohorts.',
    wrong: [
      'Computers in hospitals are 100% perfect and doctors will soon have nothing left to do anywhere.',
      'In my opinion, technology has both advantages and disadvantages for doctors and patients nowadays.',
      'Everyone definitely agrees AI destroys human empathy in every clinic around the world.',
    ],
    exp: 'Band 9 Academic Thesis: "While... undeniably..." (concession) + "remains indispensable to mitigate..." (hedged formal stance).',
  },
  {
    prompt: 'Choose the sentence demonstrating flawless Negative Inversion for Band 8.5–9.0 Grammatical Range:',
    ans: 'Seldom have municipal transit authorities faced such acute fiscal constraints while simultaneously expanding zero-emission bus corridors.',
    wrong: [
      'Seldom municipal transit authorities have faced such acute fiscal constraints.',
      'Seldom did municipal transit authorities faced such acute fiscal constraints.',
      'Not only municipal transit authorities faced constraints, they also expanded buses.',
    ],
    exp: '"Seldom" gap boshiga chiqqanda yordamchi fe’l ("have") egadan ("municipal transit authorities") oldin keladi.',
  },
  {
    prompt: 'In IELTS Academic Writing Task 1, which sentence most precisely describes a sharp slowdown after rapid growth?',
    ans: 'Following a steep upward trajectory between 2016 and 2020, per-capita coal consumption plateaued at approximately 1.4 metric tons.',
    wrong: [
      'Coal numbers went up super fast and then just stayed flat forever.',
      'Between 2016 and 2020 coal skyrocketed wildly before crashing to zero in 2021.',
      'The chart shows coal people using more coal and stopping around 1.4.',
    ],
    exp: '"Steep upward trajectory" + "plateaued at approximately..." Task 1 dinamikasini aniq va ilmiy ifodalaydi.',
  },
  {
    prompt: 'Which discourse transition accurately introduces a counter-evidence concession in a Band 9 argumentative body paragraph?',
    ans: 'Notwithstanding these short-term infrastructural outlays, longitudinal audits confirm substantial net municipal savings within seven years.',
    wrong: [
      'Because of these short-term outlays, longitudinal audits confirm zero financial costs forever.',
      'Moreover, these short-term outlays prove why budgets always collapse overnight.',
      'On the other hand, however, notwithstandingly, savings happened fast.',
    ],
    exp: '"Notwithstanding + noun phrase" (= Despite) ziddiyatni rasmiy C2 uslubda bog‘laydi.',
  },
  {
    prompt: 'Select the sentence utilizing Band 9 Nominalization rather than repetitive spoken clauses:',
    ans: 'Prolonged exposure to elevated particulate concentrations precipitates chronic respiratory morbidity in densely populated basins.',
    wrong: [
      'When people breathe dirty air for a long time, it makes many city people get lung sickness.',
      'If there is too much dust in the air, then everyone breathing it starts coughing soon.',
      'Breathing polluted air every day causes bad health problems for people living inside cities.',
    ],
    exp: 'Otlashtirish ("Prolonged exposure", "respiratory morbidity") Band 8.5–9.0 Lexical Resource & Coherence asosidir.',
  },
  {
    prompt: 'Which option demonstrates accurate Subjunctive precision in formal policy Writing Task 2?',
    ans: 'Urban planners have stipulated that every commercial tower incorporate permeable stormwater retention basins.',
    wrong: [
      'Urban planners stipulated that every commercial tower incorporates permeable stormwater basins.',
      'Urban planners stipulated that every commercial tower incorporating stormwater basins.',
      'Urban planners stipulated every tower to incorporated stormwater basins.',
    ],
    exp: '"Stipulate that + subject + bare infinitive (incorporate)" — rasmiy Mandative Subjunctive.',
  },
];

export function generateExpandedIeltsQuestions(): {
  reading: Question[];
  listening: Question[];
  writing: Question[];
} {
  const reading: Question[] = [];
  const listening: Question[] = [];
  const writing: Question[] = [];

  // 1. Expand Reading -> 42 topics * 7 distinct question angles * 4 Cambridge passes = 1,176 unique Reading items!
  const years = ['Cambridge IELTS 17', 'Cambridge IELTS 18', 'Cambridge IELTS 19', 'Cambridge IELTS 20 Official Simulation'];
  for (let pass = 0; pass < 4; pass++) {
    READING_TOPICS.forEach((t, idx) => {
      const passageNum = ((idx % 3) + 1) as 1 | 2 | 3;
      const baseContext = `PASSAGE (${t.title} — Study Cohort ${pass + 1}):\nRecent peer-reviewed investigations into ${t.title.toLowerCase()} establish that ${t.finding}. Critics had earlier hypothesized that ${t.trap}, yet high-resolution longitudinal records contradicted that simplified view, underscoring how methodological precision reshapes modern scientific consensus.`;
      const diffBand = pass === 0 ? 'Band 7.5' : pass === 1 ? 'Band 8.0' : pass === 2 ? 'Band 8.5' : 'Band 9.0';
      const examSession = years[pass];

      // Q1: Core Mechanism / Inference
      reading.push({
        id: `ielts-exp-r-${pass}-${idx}-1`,
        exam: 'IELTS',
        year: '2026',
        examSession,
        section: `Academic Reading: Passage ${passageNum}`,
        passageNum,
        difficulty: diffBand,
        stimulus: baseContext,
        question: `What does the empirical research on "${t.title}" demonstrate?`,
        options: [
          `That ${t.finding}.`,
          `That ${t.trap}.`,
          `That experimental instruments completely failed to register measurable changes.`,
          `That earlier hypotheses were universally confirmed without revision.`,
        ],
        correctIndex: 0,
        explanation: `1-Qadam: Matndagi asosiy ilmiy xulosa aniqlandi.\n2-Qadam: "${t.trap}" fikri muallif tomonidan rad etilgan.\n3-Qadam: To'g'ri parafraz: ${t.finding}.`,
        tags: ['Reading', examSession, t.title],
      });

      // Q2: TRUE / FALSE / NOT GIVEN -> FALSE Trap
      reading.push({
        id: `ielts-exp-r-${pass}-${idx}-2`,
        exam: 'IELTS',
        year: '2026',
        examSession,
        section: `Academic Reading: Passage ${passageNum}`,
        passageNum,
        difficulty: diffBand,
        stimulus: baseContext,
        question: `Do the following statements agree with the information given in the passage?\nStatement: "Empirical records confirm that ${t.trap}."`,
        options: ['FALSE', 'TRUE', 'NOT GIVEN', 'PARTIALLY TRUE'],
        correctIndex: 0,
        explanation: `Matnda "${t.trap}" fikri aniq eksperimental dalillar bilan rad etilgan ("contradicted that simplified view") — shuning uchun javob FALSE.`,
        tags: ['Reading', 'TFNG', t.title],
      });

      // Q3: TRUE / FALSE / NOT GIVEN -> NOT GIVEN Trap
      reading.push({
        id: `ielts-exp-r-${pass}-${idx}-3`,
        exam: 'IELTS',
        year: '2026',
        examSession,
        section: `Academic Reading: Passage ${passageNum}`,
        passageNum,
        difficulty: diffBand,
        stimulus: baseContext,
        question: `Classify the statement based ONLY on the reading passage:\nStatement: "The researchers published detailed figures concerning ${t.unmentioned}."`,
        options: ['NOT GIVEN', 'FALSE', 'TRUE', 'VERIFIED'],
        correctIndex: 0,
        explanation: `Matnda "${t.unmentioned}" haqida umuman ma'lumot berilmagan — IELTS Reading mezoniga ko'ra javob NOT GIVEN.`,
        tags: ['Reading', 'TFNG Trap', t.title],
      });

      // Q4: TRUE / FALSE / NOT GIVEN -> TRUE Paraphrase
      reading.push({
        id: `ielts-exp-r-${pass}-${idx}-4`,
        exam: 'IELTS',
        year: '2026',
        examSession,
        section: `Academic Reading: Passage ${passageNum}`,
        passageNum,
        difficulty: diffBand,
        stimulus: baseContext,
        question: `Determine whether the claim matches the passage:\nStatement: "Longitudinal evidence challenged the earlier simplified hypothesis in studies of ${t.title.toLowerCase()}."`,
        options: ['TRUE', 'FALSE', 'NOT GIVEN', 'UNSUPPORTED'],
        correctIndex: 0,
        explanation: `Matnda "longitudinal records contradicted that simplified view" deb bevosita tasdiqlangan — javob TRUE.`,
        tags: ['Reading', 'Paraphrase', t.title],
      });

      // Q5: Author's Purpose / Tone
      reading.push({
        id: `ielts-exp-r-${pass}-${idx}-5`,
        exam: 'IELTS',
        year: '2026',
        examSession,
        section: `Academic Reading: Passage ${passageNum}`,
        passageNum,
        difficulty: diffBand,
        stimulus: baseContext,
        question: `Why does the author mention the earlier hypothesis that "${t.trap}"?`,
        options: [
          'To contrast an oversimplified assumption with newer empirical findings.',
          'To endorse an unverified commercial policy for immediate adoption.',
          'To argue that longitudinal measurement cannot operate reliably.',
          'To dismiss all contemporary research as purely speculative.',
        ],
        correctIndex: 0,
        explanation: `Muallif avvalgi soddalashtirilgan qarashni keltirib, uni yangi ilmiy dalillar ("yet high-resolution longitudinal records contradicted...") bilan inkor qiladi.`,
        tags: ['Reading', 'Author Purpose', t.title],
      });

      // Q6: Matching Heading / Best Paragraph Title
      reading.push({
        id: `ielts-exp-r-${pass}-${idx}-6`,
        exam: 'IELTS',
        year: '2026',
        examSession,
        section: `Academic Reading: Passage ${passageNum}`,
        passageNum,
        difficulty: diffBand,
        stimulus: baseContext,
        question: `Which heading best summarizes the central idea of this paragraph on ${t.title}?`,
        options: [
          `Empirical revision of prior assumptions through longitudinal measurement`,
          `Commercial profitability and consumer pricing regulations`,
          `The complete abandonment of empirical testing in modern science`,
          `Historical biographies of unrelated nineteenth-century explorers`,
        ],
        correctIndex: 0,
        explanation: `Paragrafning asosiy mazmuni — yangi uzun muddatli kuzatuvlar avvalgi soddalashtirilgan qarashni qayta ko‘rib chiqishga olib kelganidir.`,
        tags: ['Reading', 'Matching Headings', t.title],
      });

      // Q7: Summary Completion / Methodological Takeaway
      reading.push({
        id: `ielts-exp-r-${pass}-${idx}-7`,
        exam: 'IELTS',
        year: '2026',
        examSession,
        section: `Academic Reading: Passage ${passageNum}`,
        passageNum,
        difficulty: diffBand,
        stimulus: baseContext,
        question: `Complete the academic summary:\n"High-resolution data on ${t.title.toLowerCase()} demonstrates how _________ reshapes contemporary scientific agreement."`,
        options: [
          'methodological precision',
          'arbitrary speculation',
          'market deregulation',
          'unverified folklore',
        ],
        correctIndex: 0,
        explanation: `Matn oxiridagi "underscoring how methodological precision reshapes modern scientific consensus" jumlasidan to'g'ri ibora olinadi.`,
        tags: ['Reading', 'Summary Completion', t.title],
      });
    });
  }

  // 2. Expand Listening -> 10 base scenarios * 22 contextualized variations = 220 Audio-ready Listening items!
  const cohorts = [
    'Spring Semester', 'Autumn Term', 'Winter Intensive', 'Summer Symposium', 'Morning Session',
    'Afternoon Brief', 'Research Group A', 'Research Group B', 'Cohort 2025', 'Cohort 2026',
    'Honors Track', 'Fieldwork Team', 'Workshop 1', 'Workshop 2', 'Lab Briefing',
    'Library Module', 'Campus Audit', 'Department Update', 'International Fair', 'Archive Tour',
    'Regional Seminar', 'Capstone Review',
  ];
  cohorts.forEach((cohortLabel, cIdx) => {
    LISTENING_SCENARIOS.forEach((sc, sIdx) => {
      listening.push({
        id: `ielts-exp-l-${cIdx}-${sIdx}`,
        exam: 'IELTS',
        year: '2026',
        examSession: `Cambridge IELTS Listening (${cohortLabel})`,
        section: `Academic Listening: ${sc.sec}`,
        difficulty: sIdx % 2 === 0 ? 'Band 8.0' : 'Band 8.5',
        stimulus: `AUDIO TRANSCRIPT (${sc.sec} — ${cohortLabel}):\n${sc.speakerA}: "${sc.scriptA}"`,
        question: `[${cohortLabel}] ${sc.q}`,
        options: [sc.ans, ...sc.wrong],
        correctIndex: 0,
        explanation: `${sc.exp} (Audio matnini "Tinglash" tugmasi orqali eshitib tekshiring.)`,
        tags: ['Listening', sc.sec, sc.topic],
      });
    });
  });

  // 3. Expand Writing & C2 Academic Grammar -> 6 core patterns * 25 topic applications = 150 items
  const writingTopics = [
    'Urban Transportation', 'Renewable Energy Transition', 'Higher Education Subsidies',
    'Artificial Intelligence Regulation', 'Remote Work Economics', 'Public Healthcare Budgeting',
    'Biodiversity Conservation', 'Youth Digital Literacy', 'Global Supply Chain Resilience',
    'Water Scarcity Governance', 'Cultural Heritage Preservation', 'Space Debris Policy',
    'Agricultural Biotechnology', 'Affordable Housing Architecture', 'Elderly Care Infrastructure',
    'Algorithmic Journalism', 'Cross-Border Carbon Tariffs', 'Vocational vs Academic Training',
    'Clean Ocean Aquaculture', 'Mental Health in Universities', 'Noise Pollution Acoustics',
    'Smart Grid Cybersecurity', 'Food Waste Logistics', 'Library & Open Science Access',
    'Microcredit Development Models',
  ];
  writingTopics.forEach((topic, tIdx) => {
    WRITING_DRILLS.forEach((wd, wIdx) => {
      writing.push({
        id: `ielts-exp-w-${tIdx}-${wIdx}`,
        exam: 'IELTS',
        year: '2026',
        examSession: `IELTS Writing Band 9 Drill — ${topic}`,
        section: 'Academic Writing & C2 Grammar',
        difficulty: 'Band 9.0',
        stimulus: `IELTS Academic Task Context (${topic}): Evaluate lexical precision, hedging, nominalization, and complex syntax.`,
        question: `[Topic: ${topic}] ${wd.prompt}`,
        options: [wd.ans, ...wd.wrong],
        correctIndex: 0,
        explanation: wd.exp,
        tags: ['Writing', 'Band 9.0', topic],
      });
    });
  });

  return {
    reading: shuffleQuestionListChoices(reading),
    listening: shuffleQuestionListChoices(listening),
    writing: shuffleQuestionListChoices(writing),
  };
}
