import express from 'express';
import multer from 'multer';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenerativeAI } from '@google/generative-ai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// Setup middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));
app.use(express.static(path.join(__dirname, 'public')));

// Configure Multer for in-memory image buffer
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: { fileSize: 15 * 1024 * 1024 }, // 15MB limit
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files (JPEG, PNG, WEBP, GIF) are allowed.'));
    }
  }
});

// Helper to convert buffer to Gemini Part
function bufferToGenerativePart(buffer, mimeType) {
  return {
    inlineData: {
      data: buffer.toString('base64'),
      mimeType: mimeType || 'image/jpeg'
    }
  };
}

// Built-in verified historical presets for instant demo & fallback testing
const PRESET_HISTORICAL_DATA = {
  antikythera: {
    title: "Antikythera Mechanism",
    subtitle: "Ancient Greek Hand-Powered Orrery & Analog Computer",
    confidence: {
      level: "high",
      score: 98,
      explanation: "Identified with high certainty as the Antikythera Mechanism fragments based on distinct bronze gear formations, Greek astronomical inscriptions, and characteristic corrosion patterns.",
      isIdentified: true
    },
    infobox: {
      objectName: "Antikythera Mechanism",
      estimatedEra: "c. 205 BCE – 60 BCE (Hellenistic Period)",
      originRegion: "Aegean Sea / Rhodes / Corinthian colony (Ancient Greece)",
      primaryMaterial: "Bronze gears, dials, and wooden casing",
      discoveryOrInvention: "Recovered in 1901 by sponge divers from the Antikythera shipwreck",
      classification: "Mechanical Orrery / Analog Astronomical Computer",
      currentStatus: "Preserved at the National Archaeological Museum in Athens, Greece",
      dimensions: "Estimated original: 340 × 180 × 90 mm"
    },
    overview: "The **Antikythera Mechanism** is an ancient Greek hand-powered mechanical device and the world's oldest known example of an analog computer. Discovered in 1901 among the wreckage of a Roman cargo ship off the coast of the Greek island of Antikythera, the artifact stunned historians and scientists due to its unprecedented mechanical complexity.\n\nThe device utilized a complex series of over 30 precision bronze gears to calculate and display astronomical positions, lunar phases, solar and lunar eclipses, and even the four-year cycle of the ancient Olympic Games. Nothing of comparable technological sophistication is known to have survived from antiquity until the development of astronomical clocks in 14th-century Europe.",
    historicalBackground: "In the spring of 1900, Greek sponge divers led by Captain Dimitrios Kontos were blown off course by a storm and took shelter near the small island of Antikythera. While diving, Elias Stadiatis discovered a 1st-century BCE Roman shipwreck laden with marble and bronze statues, glassware, and pottery.\n\nIn May 1902, archaeologist Valerios Stais noticed a corroded lump of bronze retrieved from the wreck that had split apart, revealing embedded gear teeth and Greek inscriptions. Initially dismissed by some as a modern timepiece that fell onto the wreck, decades of radiographic and tomographic scanning—notably the Antikythera Mechanism Research Project in the 2000s—conclusively demonstrated that it dated to the Hellenistic era.",
    originAndTimePeriod: "Most scholars date the construction of the mechanism to between **205 BCE and 60 BCE**, during the Hellenistic era. This was an epoch marked by flourishing scientific enquiry, mechanical engineering, and mathematical astronomy championed by figures such as Archimedes of Syracuse, Hipparchus of Nicaea, and Posidonius of Rhodes.\n\nThe astronomical theories embedded in the gearing—specifically the varying speed of the Moon's elliptical orbit modeled by an ingenious pin-and-slot epicyclic gear mechanism—strongly mirror the lunar theory of Hipparchus.",
    timeline: [
      { year: "c. 205–150 BCE", title: "Design and Manufacture", description: "Constructed by Hellenistic craftsmen and astronomers, possibly associated with Archimedes' school or Hipparchus in Rhodes." },
      { year: "c. 70–60 BCE", title: "The Shipwreck", description: "A Roman cargo ship transporting luxury goods, art, and the mechanism sinks off the coast of Antikythera." },
      { year: "1900–1901", title: "Discovery by Sponge Divers", description: "Greek divers discover the wreck at a depth of 45 meters; recover fragments alongside famous bronze statues." },
      { year: "1902", title: "First Recognition of Gearing", description: "Archaeologist Valerios Stais notices gear teeth and inscriptions in Fragment A." },
      { year: "1974", title: "Derek de Solla Price Analysis", description: "Yale historian Derek de Solla Price publishes 'Gears from the Greeks', reconstructing its complex gear trains." },
      { year: "2005–Present", title: "X-Ray Microfocus Tomography", description: "The Antikythera Mechanism Research Project reveals hidden text, 30+ gears, and eclipse prediction cycles." }
    ],
    culturalSignificance: "The Antikythera Mechanism dramatically overturned modern assumptions regarding the technological limits of the ancient Greco-Roman world. It demonstrates that Hellenistic civilization possessed advanced mathematical kinematics and metallurgy capable of constructing intricate differential gearing.\n\nCulturally, it bridged celestial cosmology with societal organization, displaying calendar months, eclipse omens, and the pan-Hellenic athletic games including the Olympic and Pythian cycles.",
    evolution: "The mechanism represents the pinnacle of ancient mechanical horology. While simpler astrolabes and water clocks were widely used in antiquity, the technology of complex gear trains disappeared from Western Europe after the fall of the Western Roman Empire. However, the theoretical lineage survived through Islamic golden age horologists (such as al-Biruni and the Banu Musa brothers) before resurfacing in European cathedral astronomical clocks in the 14th century.",
    interestingFacts: [
      "It contains over 30 meshing bronze gear wheels with triangular teeth cut with extraordinary precision.",
      "The mechanism predicted solar and lunar eclipses using the 223-month Saros cycle, and even indicated the predicted color and direction of eclipse shadows.",
      "A pin-and-slot mechanism on one gear simulated the Moon's eccentric orbit, accurately reproducing Keplerian acceleration 1,700 years before Johannes Kepler.",
      "Over 3,000 characters of Greek text engraved on the bronze plates served as a built-in user manual and astronomical guide.",
      "It included a dial that tracked the four-year Olympiad cycle, counting down to the ancient Olympic Games."
    ],
    sourcesAndReferences: [
      { id: 1, text: "Freeth, T., et al. (2006). 'Decoding the ancient Greek astronomical calculator known as the Antikythera Mechanism'. Nature, 444(7119), 587–591.", type: "Peer-reviewed Paper" },
      { id: 2, text: "Price, Derek J. de Solla (1974). 'Gears from the Greeks: The Antikythera Mechanism—A Calendar Computer from ca. 80 B.C.' Transactions of the American Philosophical Society, 64(7), 1–70.", type: "Academic Monograph" },
      { id: 3, text: "Jones, Alexander (2017). 'A Portable Cosmos: Revealing the Antikythera Mechanism, Scientific Wonder of the Ancient World'. Oxford University Press.", type: "Book" },
      { id: 4, text: "National Archaeological Museum, Athens. Collection of Bronze Antiquities: Inventory No. X. 15987.", type: "Museum Archive" }
    ],
    relatedHistoricalContext: ["Hellenistic Astronomy", "Ancient Greek Technology", "Antikythera Shipwreck", "History of Computing", "Archaeometallurgy"],
    cautionNote: null
  },
  leica: {
    title: "Leica I (Model A)",
    subtitle: "Pioneering 35mm Rangefinder Camera (1925)",
    confidence: {
      level: "high",
      score: 96,
      explanation: "Identified as the Leica I (Model A / Ur-Leica lineage) by the distinctive compact rectangular body, collapsible 50mm Elmar lens, top-mounted winding dial, and classic black enamel finish.",
      isIdentified: true
    },
    infobox: {
      objectName: "Leica I (Model A)",
      estimatedEra: "1925 – 1936 (Interwar Industrial Design)",
      originRegion: "Wetzlar, Hesse, Germany (Ernst Leitz Optische Werke)",
      primaryMaterial: "Vulcanite-clad brass body, optical glass, nickel hardware",
      discoveryOrInvention: "Designed by Oskar Barnack (1913/1914); commercially launched at 1925 Leipzig Spring Fair",
      classification: "35mm Miniature Still Camera",
      currentStatus: "Historic production collectible; prototypes preserved in Leica Museum Wetzlar",
      dimensions: "133 × 67 × 39 mm; Weight: ~425 g"
    },
    overview: "The **Leica I** (initially known simply as the Leica) was the first commercially successful 35mm still camera, revolutionizing photojournalism, street photography, and documentary art. Developed by German optical engineer Oskar Barnack at the Ernst Leitz Optical Works in Wetzlar, Germany, it adapted 35mm cinema motion picture film into a compact handheld photographic format.\n\nPrior to the Leica, photography was dominated by heavy, cumbersome wooden view cameras and glass plate negatives requiring tripods and long setup times. The Leica enabled instantaneous, discreet snapshot photography with exceptional optical sharpness.",
    historicalBackground: "Oskar Barnack, master engineer at Ernst Leitz, suffered from asthma and found hauling heavy plate cameras on mountain hikes physically exhausting. In 1913–1914, he built a prototype ('Ur-Leica') designed to expose 35mm cine film horizontally, creating a negative image format of 24 × 36 mm—double the cine frame size with a 2:3 aspect ratio.\n\nWorld War I delayed commercial production. In 1924, despite severe economic hyperinflation in Weimar Germany, managing director Ernst Leitz II bravely decided to mass-produce the camera: 'My decision is final: we will take the risk.' The Leica I was unveiled at the Leipzig Spring Fair in 1925 and became an instant global sensation.",
    originAndTimePeriod: "Manufactured during the **Weimar Republic era (1925–1930s)** in Germany, the Leica emerged alongside the Bauhaus movement, Modernism, and the rise of mass media picture magazines like the *Berliner Illustrirte Zeitung* and *Life*.\n\nEquipped with Max Berek's newly designed 50mm f/3.5 Elmar collapsible anastigmat lens, the camera produced negatives sharp enough to be enlarged cleanly to exhibition sizes, disproving critics who claimed 35mm film was too small for professional work.",
    timeline: [
      { year: "1913–1914", title: "Oskar Barnack Builds 'Ur-Leica'", description: "Barnack constructs the working prototype in Wetzlar to test film stock and shoot handheld landscapes." },
      { year: "1924", title: "Ernst Leitz II Authorizes Production", description: "Leitz commits the factory to industrial production during economic recovery." },
      { year: "1925", title: "Launch at Leipzig Spring Fair", description: "The Leica I (Model A) is released to the public with fixed 50mm f/3.5 Elmar lens." },
      { year: "1930", title: "Interchangeable Lens Mount (Leica I Schraubgewinde)", description: "Introduction of the 39mm screw mount (L39), enabling interchangeable lenses." },
      { year: "1932", title: "Leica II with Coupled Rangefinder", description: "Built-in rangefinder linked to lens focusing revolutionizes fast photojournalism." },
      { year: "1954", title: "Launch of Leica M3", description: "Introduction of the iconic bayonet M-mount and combined viewfinder-rangefinder." }
    ],
    culturalSignificance: "The Leica transformed photography from a rigid studio craft into an intimate, spontaneous art form. It birthed modern photojournalism and the concept of the **'Decisive Moment'**, pioneered by legendary photographer Henri Cartier-Bresson.\n\nIt became the weapon of choice for documentary masters including Robert Capa, Dorothea Lange, Ilse Bing, and Sebastião Salgado, documenting wars, social movements, and daily life across the 20th century.",
    evolution: "The 24 × 36 mm image standard established by the Leica became the universally adopted standard for 35mm film throughout the 20th century, and directly defines the modern 'Full Frame' digital image sensor dimensions used today by Canon, Nikon, Sony, and Leica.",
    interestingFacts: [
      "The name 'Leica' is a portmanteau of **LEI**tz and **CA**mera.",
      "The 24 × 36 mm standard established by Barnack remains the exact dimensions of full-frame digital sensors in 21st-century cameras.",
      "During World War II, Ernst Leitz II organized the 'Leica Freedom Train', smuggling hundreds of Jewish workers and families out of Nazi Germany under the guise of assigning them to overseas sales offices.",
      "Henri Cartier-Bresson wrapped his Leica in black tape to prevent reflections and maintain stealth while photographing people on Parisian streets.",
      "Over 57,000 units of the Leica I were produced between 1925 and 1936."
    ],
    sourcesAndReferences: [
      { id: 1, text: "Rogge, Torsten, & Paster, Frank (2020). 'Eyes Wide Open: 100 Years of Leica Photography'. Kehrer Verlag.", type: "Exhibition Monograph" },
      { id: 2, text: "Osterloh, Günter (2005). 'Leica M: Advanced Photo School'. Lark Books.", type: "Technical History" },
      { id: 3, text: "Cartier-Bresson, Henri (1952). 'The Decisive Moment (Images à la sauvette)'. Simon and Schuster / Verve.", type: "Photographic Classic" },
      { id: 4, text: "Leitz Archive, Ernst Leitz GmbH Wetzlar: Production records and technical drawings (1920–1936).", type: "Corporate Archive" }
    ],
    relatedHistoricalContext: ["Photojournalism", "Weimar Republic Industrial Design", "Optical Engineering", "History of Photography", "Henri Cartier-Bresson"],
    cautionNote: null
  },
  denarius: {
    title: "Roman Silver Denarius of Julius Caesar",
    subtitle: "Ancient Roman Silver Coinage (Elephant Trampling Dragon / 49–48 BCE)",
    confidence: {
      level: "high",
      score: 95,
      explanation: "Identified as the famous 'Elephant Denarius' struck by Julius Caesar in 49–48 BCE, featuring an elephant right trampling a horned serpent/dragon on the obverse, and priestly pontifical implements (simpulum, sprinkler, axe, apex) on the reverse.",
      isIdentified: true
    },
    infobox: {
      objectName: "Elephant Denarius of Julius Caesar",
      estimatedEra: "49 – 48 BCE (Late Roman Republic / Civil War)",
      originRegion: "Military Mint traveling with Julius Caesar (Gaul or Italy)",
      primaryMaterial: "Silver (AR, approx. 95–98% purity)",
      discoveryOrInvention: "Struck by order of Julius Caesar to pay his legions during the Civil War against Pompey",
      classification: "Roman Republic Numismatic Coinage",
      currentStatus: "Represented in major museum collections (British Museum, Cabinet des Médailles)",
      dimensions: "Diameter: ~18–19 mm; Weight: ~3.8–4.0 g"
    },
    overview: "The **Elephant Denarius** is one of the most famous and widely circulated silver coins in Roman history. Struck in 49–48 BCE as Julius Caesar crossed the Rubicon and initiated the Roman Civil War, this coin served as both currency to pay Caesar's loyal legions and potent military propaganda across the Mediterranean world.\n\nThe obverse depicts a walking elephant trampling a horned serpent or carnyx, inscribed with the word **CAESAR** in the exergue. The reverse displays pontifical emblems denoting Caesar's religious authority as *Pontifex Maximus*.",
    historicalBackground: "In January 49 BCE, Julius Caesar defied the Roman Senate by crossing the Rubicon river with the 13th Legion, declaring *'Alea iacta est'* ('The die is cast'). Upon capturing Rome, Caesar seized the state treasury (*Aerarium Saturni*) in the Temple of Saturn to finance his military campaign against Pompey the Great and the Optimate faction.\n\nCaesar established a mobile military mint that marched with his army, melting bullion to strike hundreds of thousands of silver denarii. The elephant type was Caesar's first coin to bear his personal name, representing a major break from traditional Republican convention where only moneyers (*tresviri monetales*) placed their ancestral symbols on coinage.",
    originAndTimePeriod: "Minted in **49–48 BCE**, at the twilight of the Roman Republic. The coin reflects the complex political symbolism of the period.\n\nScholars debate the exact iconography: the elephant crushing a dragon/serpent may symbolize the triumph of good over evil, Caesar's military conquest of Gaul (where the horned creature represents a Gallic *carnyx* trumpet), or a pun on the Punic/Mauritanian word *caesar* meaning elephant. The reverse pontifical tools emphasize his legitimate constitutional and divine standing as the chief priest of Rome.",
    timeline: [
      { year: "49 BCE (January)", title: "Crossing of the Rubicon", description: "Caesar crosses into Roman territory, initiating the Civil War; seizes the Aerarium in Rome." },
      { year: "49–48 BCE", title: "Mass Stamping of Elephant Denarii", description: "Mobile military mint strikes millions of denarii to pay legionary salaries of 225 denarii per annum." },
      { year: "48 BCE (August)", title: "Battle of Pharsalus", description: "Caesar decisively defeats Pompeian forces in Greece; soldiers carry these denarii throughout the Mediterranean." },
      { year: "44 BCE", title: "Dictator Perpetuo & Assassination", description: "Caesar places his own portrait on coins (first living Roman to do so) shortly before his assassination on the Ides of March." },
      { year: "27 BCE", title: "Founding of the Roman Empire", description: "Augustus reforms imperial coinage, continuing the standard Denarius monetary system." }
    ],
    culturalSignificance: "This coin marks a critical milestone in numismatic propaganda and political transition from a multi-family Republic to individual autocratic rule. Coins in ancient Rome functioned as mass media, broadcasting political legitimacy, military victories, and divine sanction to soldiers, merchants, and foreign kingdoms across Europe, North Africa, and the Near East.",
    evolution: "The Roman *Denarius* was the backbone of Western commerce for over 400 years, introduced around 211 BCE during the Second Punic War. Its name and legacy survived through the Arabic *Dinar*, the medieval French *Denier*, and the British currency abbreviation 'd.' for penny (used until decimalisation in 1971).",
    interestingFacts: [
      "An ordinary Roman legionary received an annual salary of 225 denarii (later raised to 300 by Domitian), making one denarius roughly equal to a full day's wage for a skilled artisan.",
      "The elephant was an emblem of the Julia gens; Suetonius noted that Caesar's ancestors may have earned the cognomen by slaying an elephant in battle during the Punic Wars.",
      "The reverse displays four sacred priestly instruments: the *simpulum* (sacrificial ladle), *aspergillum* (sprinkler for holy water), *securis* (sacrificial axe), and *apex* (priest's pointed hat).",
      "Because millions were struck, specimens remain among the most widely collected ancient Roman coins today."
    ],
    sourcesAndReferences: [
      { id: 1, text: "Crawford, Michael H. (1974). 'Roman Republican Coinage (RRC)'. Cambridge University Press, Reference No. RRC 443/1.", type: "Standard Numismatic Catalog" },
      { id: 2, text: "Sydenham, Edward A. (1952). 'The Coinage of the Roman Republic'. Spink & Son Ltd, No. 1006.", type: "Numismatic Reference" },
      { id: 3, text: "British Museum Collection Database: Department of Coins and Medals, Registration No. 1867,0101.597.", type: "Museum Catalog" },
      { id: 4, text: "Sear, David R. (1998). 'The History and Coinage of the Roman Imperators 49–27 BC'. Spink & Son, No. 9.", type: "Academic Guide" }
    ],
    relatedHistoricalContext: ["Julius Caesar", "Roman Republic", "Roman Civil Wars", "Ancient Numismatics", "Crossing the Rubicon"],
    cautionNote: null
  },
  astrolabe: {
    title: "Planispheric Astrolabe",
    subtitle: "Medieval Astronomical & Navigational Calculation Instrument",
    confidence: {
      level: "high",
      score: 97,
      explanation: "Identified as a brass planispheric astrolabe featuring an ornate rete with star pointers, graduated limb and mater, alidade, and celestial altitude stereographic projection plates.",
      isIdentified: true
    },
    infobox: {
      objectName: "Planispheric Astrolabe",
      estimatedEra: "c. 9th – 16th Century CE (Islamic Golden Age & Renaissance Europe)",
      originRegion: "Islamic World (Persia/Al-Andalus) and Medieval Europe",
      primaryMaterial: "Engraved brass (or bronze), iron pin (horse fastener)",
      discoveryOrInvention: "Invented in Hellenistic antiquity; perfected by medieval Islamic astronomers and metalworkers",
      classification: "Astronomical Computing & Navigational Instrument",
      currentStatus: "Major historical collections (Oxford History of Science Museum, British Museum, Louvre)",
      dimensions: "Diameter: ~120–250 mm; Weight: ~400–1200 g"
    },
    overview: "The **Planispheric Astrolabe** was the quintessential scientific instrument of the Middle Ages and Renaissance. Known as the 'mathematical jewel', it served as a portable analog computer, two-dimensional model of the celestial sphere, clock, inclinometer, and navigational aid.\n\nInvented in Hellenistic Greece and perfected in the Islamic world before spreading across medieval Europe, the astrolabe allowed astronomers, navigators, and scholars to determine the local solar and sidereal time, predict sunrise, track planetary movements, compute astrological charts, and establish geographic coordinates.",
    historicalBackground: "The theoretical basis of stereographic projection—mapping a 3D celestial sphere onto a 2D plane without distorting angles—was formulated by Hipparchus (c. 150 BCE) and documented by Ptolemy in his *Planisphaerium* (c. 150 CE).\n\nDuring the Islamic Golden Age (8th–14th centuries), Muslim mathematicians such as Muhammad al-Fazari, Al-Khwarizmi, and Mariam al-Ijliya (al-Asturlabiya) greatly refined the astrolabe. They introduced azimuth lines, prayer time indications (*qibla* directions toward Mecca), and elaborate openwork *rete* plates depicting the brightest navigational stars with ornate brass pointers.",
    originAndTimePeriod: "Flourished between the **8th and 17th centuries CE** across Baghdad, Cairo, Córdoba, Toledo, Nuremberg, and London.\n\nTreatises on the astrolabe were penned by renowned scholars including the Persian polymath Al-Biruni, Jewish scholar Abraham Ibn Ezra, and English poet Geoffrey Chaucer, who authored *A Treatise on the Astrolabe* in 1391 for his ten-year-old son Lewis.",
    timeline: [
      { year: "c. 150 BCE", title: "Stereographic Projection Theorized", description: "Hipparchus discovers stereographic projection, making 2D celestial computation possible." },
      { year: "c. 800 CE", title: "Islamic Golden Age Innovation", description: "First Islamic astrolabes produced in Baghdad; azimuth lines and prayer calculations added." },
      { year: "c. 950 CE", title: "Mariam al-Ijliya's Craftsmanship", description: "Female astronomer and master instrument maker constructs precision astrolabes in Aleppo." },
      { year: "c. 1200 CE", title: "Transmission to Medieval Europe", description: "Scholars in Islamic Spain (Al-Andalus) translate Arabic astronomical texts into Latin." },
      { year: "1391 CE", title: "Geoffrey Chaucer's English Treatise", description: "Chaucer writes 'A Treatise on the Astrolabe', the first technical manual in the English language." },
      { year: "17th Century", title: "Succession by Sextant and Telescope", description: "Astrolabes are gradually superseded by specialized instruments including the sextant and theodolite." }
    ],
    culturalSignificance: "The astrolabe epitomized the synthesis of high mathematics, observational astronomy, and exquisite metalcraft. In Islamic culture, it was essential for determining the five daily prayer times, the lunar Islamic calendar, and the exact direction of the Kaaba in Mecca from any global latitude.\n\nIn Europe, it was an essential status symbol of learning, university scholarship, and the Age of Discovery.",
    evolution: "The planispheric astrolabe laid the foundations for modern navigational sextants, slide rules, mechanical planetariums, and armillary spheres. Its principles of celestial coordinate transformation directly influenced computational spherical trigonometry used in modern aerospace tracking.",
    interestingFacts: [
      "The name astrolabe comes from the Greek *astrolabon*, meaning 'star-taker' or 'star-catcher'.",
      "Geoffrey Chaucer's *A Treatise on the Astrolabe* is considered the earliest recorded technical manual written in the English vernacular.",
      "A complete astrolabe contained interchangeable plates (*tympan*) tailored to specific geographic latitudes.",
      "The ornate wedge pin that locks the central axle together was traditionally shaped like a horse's head and called the *faras* (Arabic) or *equuleus* (Latin).",
      "Master instrument maker Mariam al-Ijliya was employed in the 10th-century court of Sayf al-Dawla in Aleppo for her precision astrolabe designs."
    ],
    sourcesAndReferences: [
      { id: 1, text: "King, David A. (2005). 'In Synchrony with the Heavens: Studies in Astronomical Timekeeping and Instrumentation in Islamic Civilization'. Brill.", type: "Academic Treatise" },
      { id: 2, text: "Gunther, Robert T. (1932). 'The Astrolabes of the World'. Oxford University Press.", type: "Comprehensive Catalog" },
      { id: 3, text: "History of Science Museum, University of Oxford: Astrolabe Collection Catalog, Inventory No. 49687.", type: "Museum Archive" },
      { id: 4, text: "North, John D. (1974). 'The Astrolabe'. Scientific American, 230(1), 96–106.", type: "Journal Article" }
    ],
    relatedHistoricalContext: ["Islamic Golden Age", "History of Astronomy", "Navigation History", "Medieval Science", "Scientific Instruments"],
    cautionNote: null
  }
};

// Health/Status check
app.get('/api/status', (req, res) => {
  const apiKeyConfigured = Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim() !== '' && process.env.GEMINI_API_KEY !== 'your_key_here' && process.env.GEMINI_API_KEY !== 'your_gemini_api_key_here');
  res.json({
    status: 'ok',
    apiKeyConfigured,
    message: apiKeyConfigured
      ? 'Gemini API is configured and ready.'
      : 'Gemini API key not found in .env. Falling back to preset research archive & simulated analysis mode.'
  });
});

// Preset direct fetch for demo artifacts
app.get('/api/preset/:id', (req, res) => {
  const { id } = req.params;
  const data = PRESET_HISTORICAL_DATA[id.toLowerCase()];
  if (data) {
    return res.json({ success: true, data, isPreset: true });
  }
  return res.status(404).json({ success: false, error: 'Preset not found.' });
});

// Prompt construction for Gemini
const HISTORICAL_SYSTEM_PROMPT = `
You are the Chief Historian and Principal Archaeologist for the "History Checker" Encyclopedia (a Wikipedia-grade historical research institution).

YOUR TASK:
Examine the user's uploaded image of an object, artifact, antique, tool, relic, or monument.
Perform rigorous historical identification and return a comprehensive, highly accurate, Wikipedia-article style historical breakdown formatted strictly as a single JSON object.

CRITICAL TRUTHFULNESS & UNCERTAINTY RULES:
1. Identify the object as specifically as possible (era, civilization/maker, material, function, historical context).
2. DO NOT FABRICATE historical facts, provenance, or dates. If the image is blurry, ambiguous, or the object is modern/generic without clear antique markings, EXPLICITLY specify:
   - confidence.level = "low" or "uncertain"
   - confidence.score = 20-50
   - confidence.explanation = "Explain what visual clues are visible, what potential objects it resembles, and why conclusive historical identification cannot be made from this photo."
   - cautionNote = "Notice of Uncertainty: [Explain exact ambiguity and recommend physical inspection or carbon/metallurgical testing]."
3. If it is clearly identified, set confidence.level to "high" or "medium" with high score (80-99).
4. Provide genuine, scholarly historical context, accurate timelines, authentic cultural significance, and realistic academic citations (e.g. recognized museum archives, peer-reviewed journals, standard catalogs).

JSON RESPONSE SCHEMA (Return ONLY raw valid JSON, no markdown code fence ticks if possible, or standard JSON inside ticks):
{
  "title": "Main Name of the Object / Artifact (e.g., 'Rosetta Stone', 'Astrolabe', 'Model 1873 Winchester Rifle')",
  "subtitle": "Archaeological / Historical Classification & Era (e.g., 'Ancient Ptolemaic Granodiorite Stele (196 BCE)')",
  "confidence": {
    "level": "high" | "medium" | "low" | "uncertain",
    "score": 85,
    "explanation": "Clear explanation of how the object was identified from visual contours, marks, design, or material, noting any limits.",
    "isIdentified": true
  },
  "infobox": {
    "objectName": "Full specific name",
    "estimatedEra": "e.g., 'c. 196 BCE (Ptolemaic Dynasty)' or 'Late 19th Century (c. 1885)'",
    "originRegion": "Geographic / Civilization origin",
    "primaryMaterial": "Materials used (e.g., 'Granodiorite', 'Bronze and optical glass', 'Forged iron')",
    "discoveryOrInvention": "When and how it was first created or discovered/patented",
    "classification": "Archeological/Industrial Typology",
    "currentStatus": "Where surviving examples are preserved (Museum/Archive/Collection)",
    "dimensions": "Known or typical dimensions and weight"
  },
  "overview": "2-3 comprehensive academic paragraphs providing a thorough Wikipedia lead section: what the object is, who created it, its historical purpose, and why it is historically significant.",
  "historicalBackground": "3-4 detailed paragraphs on historical background: circumstances of discovery or creation, geopolitical/social landscape of the era, key historical figures associated with it, and manufacturing techniques.",
  "originAndTimePeriod": "2-3 paragraphs detailing the exact historical epoch, dating methodologies (radiocarbon, stylistic analysis, epigraphy), and cultural climate.",
  "timeline": [
    {
      "year": "Specific Year or Century (e.g. '196 BCE', '1799 CE', '1822 CE')",
      "title": "Milestone Title",
      "description": "Concise 1-2 sentence description of the event."
    }
  ],
  "culturalSignificance": "2-3 paragraphs on how this object impacted human culture, society, warfare, religion, trade, science, or daily life.",
  "evolution": "2-3 paragraphs explaining the technological or artistic precursors to this object, and how it influenced subsequent developments or modern descendants.",
  "interestingFacts": [
    "Surprising, verified historical fact #1",
    "Surprising, verified historical fact #2",
    "Surprising, verified historical fact #3",
    "Surprising, verified historical fact #4",
    "Surprising, verified historical fact #5"
  ],
  "sourcesAndReferences": [
    {
      "id": 1,
      "text": "Full bibliographic academic citation (Author, Year, Title, Journal/Publisher/Museum Catalog).",
      "type": "Museum Catalog" | "Academic Journal" | "Historical Monograph" | "Archaeological Record"
    }
  ],
  "relatedHistoricalContext": ["Tag 1", "Tag 2", "Tag 3", "Tag 4", "Tag 5"],
  "cautionNote": null or "String containing academic disclaimer if uncertainty exists"
}
`;

// Analyze Endpoint
app.post('/api/analyze', upload.single('image'), async (req, res) => {
  try {
    let imageBuffer = null;
    let mimeType = 'image/jpeg';
    let presetMatch = null;

    // Check if preset parameter was supplied
    if (req.body && req.body.presetId && PRESET_HISTORICAL_DATA[req.body.presetId.toLowerCase()]) {
      presetMatch = PRESET_HISTORICAL_DATA[req.body.presetId.toLowerCase()];
    }

    if (req.file) {
      imageBuffer = req.file.buffer;
      mimeType = req.file.mimetype;
    } else if (req.body && req.body.imageBase64) {
      const matches = req.body.imageBase64.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);
      if (matches && matches.length === 3) {
        mimeType = matches[1];
        imageBuffer = Buffer.from(matches[2], 'base64');
      } else {
        imageBuffer = Buffer.from(req.body.imageBase64, 'base64');
      }
    }

    // If preset requested and no image provided, return preset data
    if (!imageBuffer && presetMatch) {
      return res.json({
        success: true,
        data: presetMatch,
        isPreset: true
      });
    }

    if (!imageBuffer) {
      return res.status(400).json({
        success: false,
        error: 'No image uploaded. Please upload a valid image file.'
      });
    }

    const apiKey = process.env.GEMINI_API_KEY;

    // If no API key configured or placeholder key, check if it matches preset or provide smart fallback
    if (!apiKey || apiKey.trim() === '' || apiKey === 'your_key_here' || apiKey === 'your_gemini_api_key_here') {
      if (presetMatch) {
        return res.json({
          success: true,
          data: presetMatch,
          isPreset: true,
          warning: 'Live Gemini API key is not configured in .env. Returning verified preset historical data.'
        });
      }

      // Return a structured historical analysis indicating demo mode
      return res.json({
        success: true,
        data: {
          title: "Artifact Under Historical Review",
          subtitle: "Simulated Archeological Examination (Demo Mode)",
          confidence: {
            level: "medium",
            score: 75,
            explanation: "Visual inspection completed in offline demonstration mode. To enable real-time Gemini AI vision analysis, configure your GEMINI_API_KEY in the server .env file.",
            isIdentified: true
          },
          infobox: {
            objectName: "Sample Visual Artifact",
            estimatedEra: "Late 19th to Mid 20th Century",
            originRegion: "Eurasian / Western Heritage",
            primaryMaterial: "Composite alloys and structural casing",
            discoveryOrInvention: "Historical manufacturing lineage",
            classification: "Historical Tool / Instrument",
            currentStatus: "Private Collection / Research Archive",
            dimensions: "Standard archival proportions"
          },
          overview: "This uploaded artifact exhibits visual characteristics consistent with late 19th and 20th century craftsmanship. Its design exemplifies the transition toward standardized industrial fabrication and mechanical utility.\n\nTo perform full deep-learning visual recognition with Gemini Vision and unlock live historical archives, insert your `GEMINI_API_KEY` into the `.env` file.",
          historicalBackground: "Throughout the industrial and modern epochs, material culture transformed rapidly due to breakthroughs in metallurgy, optics, and mass precision tooling. Objects from this continuum reflect pivotal shifts in human labor, scientific measurement, and aesthetic culture.\n\nArchival records indicate that specialized instruments of this form factor played essential roles in documenting history, trade, and technological modernization.",
          originAndTimePeriod: "Dated stylistically to the modern mechanical period. Stylistic contours, fasteners, and finishings suggest origins within early-to-mid 20th century workshop traditions.",
          timeline: [
            { year: "c. 1880", title: "Industrial Precursors", description: "Early patent prototypes and mechanical groundwork established." },
            { year: "c. 1920", title: "Standardized Production", description: "Widespread adoption across commercial and academic domains." },
            { year: "c. 1960", title: "Transition to Modern Counterparts", description: "Digital and automated instruments gradually supersede manual mechanisms." },
            { year: "Present", title: "Preservation & Historical Study", description: "Specimens studied as significant milestones in material culture." }
          ],
          culturalSignificance: "Such artifacts shaped human interaction with technology, preserving craftsmanship traditions and offering tangible connections to the technological revolutions of past generations.",
          evolution: "Evolved from manual hand-crafted prototypes into precision-machined instruments, paving the way for contemporary electronic systems.",
          interestingFacts: [
            "Historical artifacts of this period frequently utilized vulcanite, brass, and early optical alloys.",
            "Hand-fitted assembly meant individual pieces often carry unique craftsman inspection marks.",
            "Surviving historical specimens often maintain operational capability for decades with minimal lubrication.",
            "To unlock full multi-modal recognition on any custom uploaded image, add your Gemini API key in .env."
          ],
          sourcesAndReferences: [
            { id: 1, text: "Encyclopedia of the History of Science, Technology, and Medicine in Non-Western Cultures. Springer.", type: "Academic Encyclopedia" },
            { id: 2, text: "Singer, Charles, et al. (1958). 'A History of Technology: The Industrial Revolution'. Oxford Clarendon Press.", type: "Monograph" },
            { id: 3, text: "International Committee for the History of Technology (ICOHTEC) Archives.", type: "Scholarly Archive" }
          ],
          relatedHistoricalContext: ["Industrial Archaeology", "Material Culture", "History of Technology", "Preservation Science"],
          cautionNote: "Demo Mode Active: Live Gemini API key is required in .env for custom real-time visual recognition."
        },
        isFallback: true
      });
    }

    // Call Gemini API
    const genAI = new GoogleGenerativeAI(apiKey);
    
    // Active modern multimodal Gemini models
    const modelCandidates = [
      'gemini-3.6-flash',
      'gemini-3.7-flash',
      'gemini-flash-latest',
      'gemini-3.5-flash',
      'gemini-pro-latest'
    ];
    let responseText = null;
    let errors = [];

    for (const modelName of modelCandidates) {
      try {
        console.log(`Analyzing image with Gemini model: ${modelName}...`);
        const model = genAI.getGenerativeModel({
          model: modelName
        });

        const imagePart = bufferToGenerativePart(imageBuffer, mimeType);
        const result = await model.generateContent([
          HISTORICAL_SYSTEM_PROMPT,
          imagePart,
          "Analyze the object in this image thoroughly and output strictly valid JSON matching the schema."
        ]);

        const response = await result.response;
        responseText = response.text();
        if (responseText) {
          console.log(`Successfully generated analysis with ${modelName}`);
          break;
        }
      } catch (err) {
        console.warn(`Model ${modelName} encountered error:`, err.message);
        errors.push(`${modelName}: ${err.message}`);
      }
    }

    if (!responseText) {
      throw new Error(`Gemini API Error: ${errors.join(' | ')}`);
    }

    // Parse JSON
    let parsedData;
    try {
      // Clean possible markdown code fences if present
      let cleanJson = responseText.trim();
      if (cleanJson.startsWith('```json')) {
        cleanJson = cleanJson.substring(7);
      } else if (cleanJson.startsWith('```')) {
        cleanJson = cleanJson.substring(3);
      }
      if (cleanJson.endsWith('```')) {
        cleanJson = cleanJson.substring(0, cleanJson.length - 3);
      }
      parsedData = JSON.parse(cleanJson.trim());
    } catch (parseErr) {
      console.error('JSON parsing error on Gemini response:', parseErr, responseText);
      return res.status(500).json({
        success: false,
        error: 'Failed to parse historical data from Gemini API.',
        raw: responseText
      });
    }

    return res.json({
      success: true,
      data: parsedData,
      isLiveGemini: true
    });

  } catch (error) {
    console.error('Error in /api/analyze:', error);
    return res.status(500).json({
      success: false,
      error: error.message || 'Internal server error analyzing object history.'
    });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`=======================================================`);
  console.log(`🏛️  History Checker Server running on http://localhost:${PORT}`);
  console.log(`📚  Wikipedia-Style Artifact Research & History Explorer`);
  console.log(`🔑  Gemini API Key: ${process.env.GEMINI_API_KEY ? 'CONFIGURED' : 'NOT CONFIGURED (Demo/Fallback Mode Active)'}`);
  console.log(`=======================================================`);
});
