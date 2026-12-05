// Data for Dhaka Zoo BD — Bangladesh National Zoo, Mirpur.
// Facts verified by web search 2026-12-05 (see TEST_RESULTS.md).
// Ticket prices are the most-cited current figures; the app labels them
// "typical — confirm at the gate" because sources differ (৳30 vs ৳50).

const ZOO = {
  nameEn: 'Bangladesh National Zoo',
  nameBn: 'বাংলাদেশ জাতীয় চিড়িয়াখানা',
  opened: '1974-06-23',
  areaAcres: 186,
  areaHectares: 75,
  lakesHectares: 13,
  animalsApprox: 2150,
  speciesApprox: 191,
  addressEn: 'Chiriyakhana Road, Mirpur 1, Dhaka 1216',
  addressBn: 'চিড়িয়াখানা রোড, মিরপুর ১, ঢাকা ১২১৬',
  entryAdult: 50,      // ৳ per person aged 2+
  entryMuseum: 10,     // ৳ per person
  studentDiscount: 0.5, // half price with institution ID card
  underTwoFree: true,
};

// Summer = April–October (months 4–10): 09:00–18:00.
// Winter = November–March (months 11,12,1,2,3): 08:00–17:00.
// Closed every Sunday, unless that Sunday is a public holiday.
function hoursFor(date) {
  const m = date.getMonth() + 1;
  const summer = m >= 4 && m <= 10;
  return summer ? { open: 9, close: 18, season: 'summer' }
                : { open: 8, close: 17, season: 'winter' };
}

function isOpenDay(date, isPublicHoliday = false) {
  // Sunday = 0. Closed on Sundays unless a public holiday.
  if (date.getDay() === 0 && !isPublicHoliday) return false;
  return true;
}

function openStatus(date, isPublicHoliday = false) {
  if (!isOpenDay(date, isPublicHoliday)) return { status: 'closed-day' };
  const h = hoursFor(date);
  const now = date.getHours() + date.getMinutes() / 60;
  if (now < h.open) return { status: 'opens-later', ...h };
  if (now >= h.close) return { status: 'closed-hours', ...h };
  return { status: 'open-now', ...h };
}

// Ticket calculator. students: count with valid institution ID (half price).
// museum: whether museum tickets are included.
function ticketTotal({ adults = 0, children = 0, students = 0, museum = false } = {}) {
  const a = Math.max(0, Math.floor(Number(adults) || 0));
  const c = Math.max(0, Math.floor(Number(children) || 0)); // under 2: free
  const s = Math.max(0, Math.floor(Number(students) || 0));
  const entry = a * ZOO.entryAdult + s * ZOO.entryAdult * ZOO.studentDiscount;
  const mus = museum ? (a + s + c) * ZOO.entryMuseum : 0;
  return { adults: a, children: c, students: s, entry, museum: mus, total: entry + mus };
}

const CATEGORIES = [
  { id: 'all', en: 'All animals', bn: 'সব প্রাণী' },
  { id: 'mammal', en: 'Mammals', bn: 'স্তন্যপায়ী' },
  { id: 'bird', en: 'Birds', bn: 'পাখি' },
  { id: 'reptile', en: 'Reptiles', bn: 'সরীসৃপ' },
];

// 24 animals. Facts are general, widely documented traits — no invented
// counts or claims about this zoo's individual animals.
const ANIMALS = [
  { id: 'tiger', en: 'Royal Bengal Tiger', bn: 'রয়েল বেঙ্গল টাইগার', cat: 'mammal', factEn: "Bangladesh's national animal and the zoo's star attraction.", factBn: 'বাংলাদেশের জাতীয় পশু এবং চিড়িয়াখানার প্রধান আকর্ষণ।' },
  { id: 'lion', en: 'Lion', bn: 'সিংহ', cat: 'mammal', factEn: 'The only big cat that lives in a pride — a family group.', factBn: 'একমাত্র বড় বিড়াল যা দলবদ্ধভাবে থাকে — পারিবারিক দলে।' },
  { id: 'leopard', en: 'Leopard', bn: 'চিতাবাঘ', cat: 'mammal', factEn: 'A spotted climber that rests in trees and hunts mostly at night.', factBn: 'দাগযুক্ত গাছে চড়া প্রাণী, রাতে শিকার করে।' },
  { id: 'elephant', en: 'Asian Elephant', bn: 'এশীয় হাতি', cat: 'mammal', factEn: 'The largest land animal in Asia; uses its trunk to eat and drink.', factBn: 'এশিয়ার সবচেয়ে বড় স্থলজ প্রাণী; শুঁড় দিয়ে খায় ও পানি পান করে।' },
  { id: 'giraffe', en: 'Giraffe', bn: 'জিরাফ', cat: 'mammal', factEn: 'The tallest land animal on Earth — its neck alone can be 2 metres long.', factBn: 'পৃথিবীর সবচেয়ে লম্বা স্থলজ প্রাণী — গলাই প্রায় ২ মিটার লম্বা।' },
  { id: 'zebra', en: 'Zebra', bn: 'জেব্রা', cat: 'mammal', factEn: 'Every zebra has a unique stripe pattern, like a human fingerprint.', factBn: 'প্রতিটি জেব্রার ডোরাকাটা নকশা আলাদা — মানুষের আঙুলের ছাপের মতো।' },
  { id: 'hippo', en: 'Hippopotamus', bn: 'জলহস্তী', cat: 'mammal', factEn: 'Spends most of the day in water to keep its skin cool and moist.', factBn: 'দিনের বেশিরভাগ সময় পানিতে কাটায়, ত্বক ঠান্ডা ও আর্দ্র রাখতে।' },
  { id: 'rhino', en: 'Indian Rhinoceros', bn: 'ভারতীয় গণ্ডার', cat: 'mammal', factEn: 'A one-horned giant that loves wallowing in mud and shallow water.', factBn: 'এক শিংবিশিষ্ট বিশাল প্রাণী; কাদা ও অগভীর পানিতে গড়াগড়ি পছন্দ করে।' },
  { id: 'chimp', en: 'Chimpanzee', bn: 'শিম্পাঞ্জি', cat: 'mammal', factEn: 'Our closest living relative in the animal kingdom; famously clever with tools.', factBn: 'প্রাণিজগতে মানুষের সবচেয়ে কাছের আত্মীয়; যন্ত্র ব্যবহারে খুব চালাক।' },
  { id: 'macaque', en: 'Rhesus Macaque', bn: 'রেসাস বানর', cat: 'mammal', factEn: 'Bangladesh\'s most common monkey — curious, quick and very social.', factBn: 'বাংলাদেশের সবচেয়ে পরিচিত বানর — কৌতূহলী, দ্রুতগামী ও সামাজিক।' },
  { id: 'deer-spotted', en: 'Spotted Deer', bn: 'চিত্রা হরিণ', cat: 'mammal', factEn: 'Also called chital — the white-spotted deer of the Sundarbans.', factBn: 'চিতল নামেও পরিচিত — সুন্দরবনের সাদা দাগযুক্ত হরিণ।' },
  { id: 'deer-sambar', en: 'Sambar Deer', bn: 'সম্বর হরিণ', cat: 'mammal', factEn: 'The largest deer in South Asia; stags grow impressive antlers.', factBn: 'দক্ষিণ এশিয়ার সবচেয়ে বড় হরিণ; পুরুষদের চমৎকার শিং থাকে।' },
  { id: 'nilgai', en: 'Nilgai', bn: 'নীলগাই', cat: 'mammal', factEn: 'Asia\'s largest antelope — once extinct in the wild in Bangladesh, now kept here.', factBn: 'এশিয়ার সবচেয়ে বড় হরিণজাতীয় প্রাণী — একসময় বাংলাদেশে বিলুপ্ত ছিল।' },
  { id: 'camel', en: 'Camel', bn: 'উট', cat: 'mammal', factEn: 'Stores fat in its hump and can go many days without drinking water.', factBn: 'কুঁজে চর্বি জমা রাখে এবং অনেক দিন পানি না খেয়ে থাকতে পারে।' },
  { id: 'hyena', en: 'Striped Hyena', bn: 'ডোরাকাটা হায়েনা', cat: 'mammal', factEn: 'A night scavenger with one of the strongest bites of any land mammal.', factBn: 'রাতের মেথর প্রাণী; স্থলজ স্তন্যপায়ীদের মধ্যে সবচেয়ে শক্তিশালী কামড়ের একটি।' },
  { id: 'fox', en: 'Bengal Fox', bn: 'বাংলা শিয়াল', cat: 'mammal', factEn: 'A small desert fox of the Indian subcontinent with big upright ears.', factBn: 'ভারতীয় উপমহাদেশের ছোট মরু শিয়াল, বড় খাড়া কান।' },
  { id: 'bear', en: 'Sloth Bear', bn: 'ভালুক', cat: 'mammal', factEn: 'Shaggy and insect-loving — it sucks up termites with its long snout.', factBn: 'লোমশ ও পোকা-প্রিয় — লম্বা নাক দিয়ে উইপোকা চুষে খায়।' },
  { id: 'croc', en: 'Estuarine Crocodile', bn: 'লোনা পানির কুমির', cat: 'reptile', factEn: 'The largest living reptile — it can grow longer than a small bus.', factBn: 'জীবিত সবচেয়ে বড় সরীসৃপ — ছোট বাসের চেয়েও লম্বা হতে পারে।' },
  { id: 'python', en: 'Indian Python', bn: 'অজগর', cat: 'reptile', factEn: 'A non-venomous constrictor that squeezes its prey and swallows it whole.', factBn: 'বিষহীন সাপ; শিকারকে পেঁচিয়ে ধরে গিলে খায়।' },
  { id: 'ostrich', en: 'Ostrich', bn: 'উটপাখি', cat: 'bird', factEn: "The world's largest bird — it cannot fly, but it is the fastest runner on two legs.", factBn: 'বিশ্বের সবচেয়ে বড় পাখি — উড়তে পারে না, তবে দুই পায়ে সবচেয়ে দ্রুত দৌড়ায়।' },
  { id: 'flamingo', en: 'Greater Flamingo', bn: 'বড় ফ্লেমিঙ্গো', cat: 'bird', factEn: 'Its pink colour comes from the food it eats; it feeds with its head upside down.', factBn: 'গোলাপি রং আসে খাবার থেকে; মাথা উল্টো করে খাবার খায়।' },
  { id: 'peacock', en: 'Indian Peafowl', bn: 'ময়ূর', cat: 'bird', factEn: 'The male\'s shimmering train can be over 1.5 metres long when fanned out.', factBn: 'পুরুষ ময়ূরের ঝলমলে পালক মেললে ১.৫ মিটারের বেশি লম্বা হয়।' },
  { id: 'pelican', en: 'Great White Pelican', bn: 'পেলিকান', cat: 'bird', factEn: 'Scoops fish with its huge pouch bill over the zoo\'s two lakes.', factBn: 'বিশাল ঠোঁটের থলি দিয়ে মাছ ধরে — চিড়িয়াখানার দুই হ্রদে দেখা যায়।' },
  { id: 'kingfisher', en: 'Kingfisher', bn: 'মাছরাঙা', cat: 'bird', factEn: 'A tiny jewel-coloured fisher that dives head-first for small fish.', factBn: 'রত্নের মতো রঙিন ছোট পাখি; মাথা নিচু করে ডুব দিয়ে ছোট মাছ ধরে।' },
];

const ROUTES = [
  { id: 'metro', en: 'Metro rail (MRT-6)', bn: 'মেট্রোরেল (এমআরটি-৬)', enDetail: 'Take MRT Line 6 to Mirpur 10 station, then a rickshaw or bus about 3 km west to Mirpur 1 and the zoo gate.', bnDetail: 'এমআরটি লাইন ৬-এ মিরপুর ১০ স্টেশনে নেমে রিকশা বা বাসে প্রায় ৩ কিমি পশ্চিমে মিরপুর ১ হয়ে চিড়িয়াখানার গেটে যান।', timeEn: '20–30 min + rickshaw', timeBn: '২০–৩০ মিনিট + রিকশা', costEn: '৳20–৳100 metro fare', costBn: 'মেট্রো ভাড়া ৳২০–৳১০০' },
  { id: 'cng', en: 'CNG / ride-hailing', bn: 'সিএনজি / রাইড-হেইলিং', enDetail: 'Ask for "Chiriakhana, Mirpur 1" — the main gate is at the end of Chiriyakhana Road.', bnDetail: '"চিড়িয়াখানা, মিরপুর ১" বলুন — প্রধান গেট চিড়িয়াখানা রোডের শেষে।', timeEn: '30–75 min (traffic)', timeBn: '৩০–৭৫ মিনিট (জ্যাম)', costEn: '৳150–৳450 per ride', costBn: 'প্রতি রাইড ৳১৫০–৳৪৫০' },
  { id: 'bus', en: 'Bus', bn: 'বাস', enDetail: 'Buses to Mirpur 1 / Sony Cinema Hall circle, then a short rickshaw ride north to the zoo gate (about ৳20–৳25).', bnDetail: 'মিরপুর ১ / সনি সিনেমা হল মোড় পর্যন্ত বাস, তারপর উত্তরে রিকশায় অল্প পথ (প্রায় ৳২০–৳২৫)।', timeEn: '45–90 min (traffic)', timeBn: '৪৫–৯০ মিনিট (জ্যাম)', costEn: '৳10–৳50 per person', costBn: 'জনপ্রতি ৳১০–৳৫০' },
];

const TIPS = [
  { id: 'early', en: 'Arrive in the morning — animals are most active and the heat is lower.', bn: 'সকালে আসুন — প্রাণীরা তখন সবচেয়ে সক্রিয় থাকে এবং গরম কম থাকে।' },
  { id: 'winter', en: 'Best months: November to February, when the weather is cool and dry.', bn: 'সেরা সময়: নভেম্বর থেকে ফেব্রুয়ারি, যখন আবহাওয়া ঠান্ডা ও শুষ্ক।' },
  { id: 'sunday', en: 'Closed every Sunday (open if Sunday is a public holiday). Avoid Eid holidays — it gets extremely crowded.', bn: 'প্রতি রবিবার বন্ধ (সরকারি ছুটি হলে খোলা)। ঈদের ছুটিতে ভিড় প্রচণ্ড হয় — এড়িয়ে চলুন।' },
  { id: 'walk', en: 'The zoo covers 186 acres — wear comfortable shoes and allow 3–4 hours.', bn: 'চিড়িয়াখানা ১৮৬ একর — আরামদায়ক জুতা পরুন এবং ৩–৪ ঘণ্টা সময় রাখুন।' },
  { id: 'feed', en: 'Do not feed the animals or tap on enclosures — it harms them and is not allowed.', bn: 'প্রাণীদের খাবার দেবেন না বা খাঁচায় আঘাত করবেন না — এতে তাদের ক্ষতি হয় এবং নিষিদ্ধ।' },
  { id: 'water', en: 'Carry drinking water and a hat; shade is limited in the open lawns.', bn: 'পানির বোতল ও টুপি নিন; খোলা মাঠে ছায়া কম।' },
  { id: 'museum', en: 'Don\'t miss the small zoological museum — about 240 stuffed birds and animals on display.', bn: 'ছোট প্রাণিবিদ্যা জাদুঘরটি দেখতে ভুলবেন না — প্রায় ২৪০টি সংরক্ষিত পাখি ও প্রাণী আছে।' },
  { id: 'garden', en: 'The National Botanical Garden sits right next door — plan both in one trip.', bn: 'জাতীয় উদ্ভিদ উদ্যান ঠিক পাশেই — এক ভ্রমণে দুটোই দেখে নিন।' },
];

const CHECKLIST = [
  { id: 'tickets', en: 'Buy entry tickets (৳50 per person, under-2 free)', bn: 'প্রবেশ টিকিট কিনুন (জনপ্রতি ৳৫০, ২ বছরের কম ফ্রি)' },
  { id: 'student-id', en: 'Student ID card (half-price entry)', bn: 'শিক্ষার্থীর পরিচয়পত্র (অর্ধেক দামে প্রবেশ)' },
  { id: 'water', en: 'Drinking water bottles', bn: 'পানির বোতল' },
  { id: 'hat', en: 'Hat / cap and sunscreen', bn: 'টুপি ও সানস্ক্রিন' },
  { id: 'shoes', en: 'Comfortable walking shoes', bn: 'আরামদায়ক হাঁটার জুতা' },
  { id: 'camera', en: 'Camera / charged phone', bn: 'ক্যামেরা / চার্জ করা ফোন' },
  { id: 'snacks', en: 'Snacks for the kids', bn: 'বাচ্চাদের জন্য হালকা খাবার' },
  { id: 'cash', en: 'Small cash (tickets, rides, food)', bn: 'খুচরা টাকা (টিকিট, রাইড, খাবার)' },
  { id: 'tiger', en: 'See the Royal Bengal Tiger first (busiest enclosure)', bn: 'প্রথমে রয়েল বেঙ্গল টাইগার দেখুন (সবচেয়ে ভিড়)' },
  { id: 'museum', en: 'Visit the animal museum (৳10)', bn: 'প্রাণী জাদুঘর দেখুন (৳১০)' },
  { id: 'lakes', en: 'Walk by the two lakes (pelicans & migratory ducks in winter)', bn: 'দুই হ্রদ ঘুরে দেখুন (শীতে পেলিকান ও পরিযায়ী হাঁস)' },
  { id: 'garden', en: 'Stop by the Botanical Garden next door', bn: 'পাশের উদ্ভিদ উদ্যানে থামুন' },
];

const QUIZ = [
  { qEn: 'When was the Bangladesh National Zoo opened to the public at Mirpur?', qBn: 'মিরপুরে বাংলাদেশ জাতীয় চিড়িয়াখানা কবে জনসাধারণের জন্য খোলা হয়?', optionsEn: ['23 June 1974', '16 December 1971', '26 March 1950', '1 January 1980'], optionsBn: ['২৩ জুন ১৯৭৪', '১৬ ডিসেম্বর ১৯৭১', '২৬ মার্চ ১৯৫০', '১ জানুয়ারি ১৯৮০'], answer: 0, factEn: 'The zoo began in 1950 at the High Court premises and moved to Mirpur, opening on 23 June 1974.', factBn: '১৯৫০ সালে হাইকোর্ট প্রাঙ্গণে শুরু হয়ে চিড়িয়াখানাটি মিরপুরে স্থানান্তরিত হয় ও ২৩ জুন ১৯৭৪ খোলে।' },
  { qEn: 'How large is the zoo?', qBn: 'চিড়িয়াখানাটি কত বড়?', optionsEn: ['About 186 acres (75 hectares)', 'About 20 acres', 'About 500 acres', 'About 5 acres'], optionsBn: ['প্রায় ১৮৬ একর (৭৫ হেক্টর)', 'প্রায় ২০ একর', 'প্রায় ৫০০ একর', 'প্রায় ৫ একর'], answer: 0, factEn: 'About 186 acres, including two lakes covering 13 hectares.', factBn: 'প্রায় ১৮৬ একর, যার মধ্যে দুটি হ্রদ ১৩ হেক্টর জুড়ে।' },
  { qEn: 'Which animal is the zoo\'s main attraction?', qBn: 'চিড়িয়াখানার প্রধান আকর্ষণ কোন প্রাণী?', optionsEn: ['Royal Bengal Tiger', 'Giraffe', 'Ostrich', 'Camel'], optionsBn: ['রয়েল বেঙ্গল টাইগার', 'জিরাফ', 'উটপাখি', 'উট'], answer: 0, factEn: 'The Royal Bengal Tiger — Bangladesh\'s national animal — is the star of the zoo.', factBn: 'রয়েল বেঙ্গল টাইগার — বাংলাদেশের জাতীয় পশু — চিড়িয়াখানার প্রধান আকর্ষণ।' },
  { qEn: 'On which day of the week is the zoo closed?', qBn: 'সপ্তাহের কোন দিন চিড়িয়াখানা বন্ধ থাকে?', optionsEn: ['Sunday', 'Friday', 'Saturday', 'Monday'], optionsBn: ['রবিবার', 'শুক্রবার', 'শনিবার', 'সোমবার'], answer: 0, factEn: 'Closed every Sunday — but it stays open if Sunday is a public holiday.', factBn: 'প্রতি রবিবার বন্ধ — তবে রবিবার সরকারি ছুটি হলে খোলা থাকে।' },
  { qEn: 'What is the standard adult entry ticket?', qBn: 'সাধারণ প্রাপ্তবয়স্ক প্রবেশ টিকিট কত?', optionsEn: ['৳50', '৳10', '৳200', '৳500'], optionsBn: ['৳৫০', '৳১০', '৳২০০', '৳৫০০'], answer: 0, factEn: 'Entry is ৳50 for visitors over 2 years old; under-2s enter free and students pay half with an ID card.', factBn: '২ বছরের বেশি বয়সীদের প্রবেশ ৳৫০; ২ বছরের কম ফ্রি, শিক্ষার্থীরা পরিচয়পত্র দেখালে অর্ধেক দামে ঢুকতে পারে।' },
  { qEn: 'In winter (November–March), when does the zoo open and close?', qBn: 'শীতকালে (নভেম্বর–মার্চ) চিড়িয়াখানা কখন খোলে ও বন্ধ হয়?', optionsEn: ['8:00 AM – 5:00 PM', '9:00 AM – 6:00 PM', '10:00 AM – 4:00 PM', '7:00 AM – 8:00 PM'], optionsBn: ['সকাল ৮টা – বিকেল ৫টা', 'সকাল ৯টা – সন্ধ্যা ৬টা', 'সকাল ১০টা – বিকেল ৪টা', 'সকাল ৭টা – রাত ৮টা'], answer: 0, factEn: 'Winter hours are 8 AM–5 PM; summer (April–October) hours are 9 AM–6 PM.', factBn: 'শীতকালে ৮টা–৫টা; গ্রীষ্মে (এপ্রিল–অক্টোবর) ৯টা–৬টা।' },
  { qEn: 'About how many animals and species does the zoo keep?', qBn: 'চিড়িয়াখানায় প্রায় কত প্রাণী ও প্রজাতি আছে?', optionsEn: ['About 2,150 animals, 191 species', 'About 200 animals, 20 species', 'About 10,000 animals, 500 species', 'About 500 animals, 50 species'], optionsBn: ['প্রায় ২,১৫০টি প্রাণী, ১৯১ প্রজাতি', 'প্রায় ২০০টি প্রাণী, ২০ প্রজাতি', 'প্রায় ১০,০০০টি প্রাণী, ৫০০ প্রজাতি', 'প্রায় ৫০০টি প্রাণী, ৫০ প্রজাতি'], answer: 0, factEn: 'Around 2,150 animals from about 191 native and foreign species.', factBn: 'প্রায় ২,১৫০টি প্রাণী, প্রায় ১৯১টি দেশি-বিদেশি প্রজাতি।' },
  { qEn: 'Which place sits right next to the zoo?', qBn: 'চিড়িয়াখানার ঠিক পাশে কোন জায়গাটি?', optionsEn: ['National Botanical Garden', 'National Parliament House', 'Lalbagh Fort', 'Ahsan Manzil'], optionsBn: ['জাতীয় উদ্ভিদ উদ্যান', 'জাতীয় সংসদ ভবন', 'লালবাগ কেল্লা', 'আহসান মঞ্জিল'], answer: 0, factEn: 'The National Botanical Garden shares the Mirpur site with the zoo.', factBn: 'জাতীয় উদ্ভিদ উদ্যান মিরপুরে চিড়িয়াখানার পাশেই অবস্থিত।' },
];

const I18N = {
  en: {
    tagline: 'Your offline guide to Bangladesh National Zoo, Mirpur',
    tabAnimals: 'Animals', tabPlan: 'Plan Visit', tabQuiz: 'Quiz', tabMine: 'My Visit',
    searchPh: 'Search animals… e.g. tiger, হাতি',
    all: 'All', favsOnly: 'Favourites only',
    fav: 'Favourite', unfav: 'Remove favourite',
    animalsFound: 'animals',
    planTitle: 'Plan your visit',
    openNow: 'Open now', opensLater: 'Opens today at', closedNow: 'Closed now', closedDay: 'Closed today (Sunday)',
    hoursToday: 'Hours today',
    summerHours: 'Summer (Apr–Oct): 9:00 AM – 6:00 PM',
    winterHours: 'Winter (Nov–Mar): 8:00 AM – 5:00 PM',
    closedSun: 'Closed every Sunday (open on public holidays)',
    ticketTitle: 'Ticket calculator',
    adults: 'Adults (2+)', children: 'Children under 2', students: 'Students (with ID)',
    museum: 'Add museum tickets (৳10 each)',
    entry: 'Entry', museumFee: 'Museum', total: 'Total',
    priceNote: 'Typical prices — confirm at the gate; prices can change.',
    free: 'Free',
    routesTitle: 'How to get there',
    tipsTitle: 'Visitor tips',
    quizTitle: 'Zoo quiz',
    quizStart: 'Start quiz',
    questionOf: 'Question', of: 'of', correct: 'Correct!', wrong: 'Not quite.',
    next: 'Next', finish: 'See result', again: 'Play again',
    score: 'Your score', best: 'Best',
    checkTitle: 'Visit checklist',
    reset: 'Reset checklist',
    exportBtn: 'Export data', importBtn: 'Import data', eraseBtn: 'Erase all data',
    eraseConfirm: 'Type DELETE to erase all saved data.',
    importOk: 'Imported successfully.', importBad: 'Import failed: file is not valid zoo data.',
    langBtn: 'বাংলা',
    statsAnimals: 'animals', statsSpecies: 'species', statsAcres: 'acres', statsOpened: 'opened 1974',
    noResults: 'No animals match your search.',
    holidayNote: 'Sunday is a public holiday? The zoo stays open.',
    holidayLabel: 'Today is a public holiday',
    addressLabel: 'Address',
  },
  bn: {
    tagline: 'বাংলাদেশ জাতীয় চিড়িয়াখানা, মিরপুর — আপনার অফলাইন গাইড',
    tabAnimals: 'প্রাণী', tabPlan: 'ভ্রমণ পরিকল্পনা', tabQuiz: 'কুইজ', tabMine: 'আমার ভ্রমণ',
    searchPh: 'প্রাণী খুঁজুন… যেমন tiger, হাতি',
    all: 'সব', favsOnly: 'শুধু প্রিয়',
    fav: 'প্রিয় করুন', unfav: 'প্রিয় থেকে সরান',
    animalsFound: 'টি প্রাণী',
    planTitle: 'ভ্রমণের পরিকল্পনা',
    openNow: 'এখন খোলা', opensLater: 'আজ খুলবে', closedNow: 'এখন বন্ধ', closedDay: 'আজ বন্ধ (রবিবার)',
    hoursToday: 'আজকের সময়',
    summerHours: 'গ্রীষ্ম (এপ্রিল–অক্টোবর): সকাল ৯টা – সন্ধ্যা ৬টা',
    winterHours: 'শীত (নভেম্বর–মার্চ): সকাল ৮টা – বিকেল ৫টা',
    closedSun: 'প্রতি রবিবার বন্ধ (সরকারি ছুটিতে খোলা)',
    ticketTitle: 'টিকিট হিসাব',
    adults: 'প্রাপ্তবয়স্ক (২+)', children: '২ বছরের কম শিশু', students: 'শিক্ষার্থী (পরিচয়পত্রসহ)',
    museum: 'জাদুঘরের টিকিট যোগ করুন (জনপ্রতি ৳১০)',
    entry: 'প্রবেশ', museumFee: 'জাদুঘর', total: 'মোট',
    priceNote: 'সাধারণ দাম — গেটে নিশ্চিত করুন; দাম পরিবর্তন হতে পারে।',
    free: 'ফ্রি',
    routesTitle: 'যেভাবে যাবেন',
    tipsTitle: 'দর্শনার্থী টিপস',
    quizTitle: 'চিড়িয়াখানা কুইজ',
    quizStart: 'কুইজ শুরু করুন',
    questionOf: 'প্রশ্ন', of: '/', correct: 'সঠিক!', wrong: 'হয়নি।',
    next: 'পরেরটি', finish: 'ফলাফল দেখুন', again: 'আবার খেলুন',
    score: 'আপনার স্কোর', best: 'সেরা',
    checkTitle: 'ভ্রমণ চেকলিস্ট',
    reset: 'চেকলিস্ট রিসেট',
    exportBtn: 'ডেটা এক্সপোর্ট', importBtn: 'ডেটা ইমপোর্ট', eraseBtn: 'সব ডেটা মুছুন',
    eraseConfirm: 'সব সংরক্ষিত ডেটা মুছতে DELETE লিখুন।',
    importOk: 'ইমপোর্ট সফল হয়েছে।', importBad: 'ইমপোর্ট ব্যর্থ: ফাইলটি বৈধ চিড়িয়াখানা ডেটা নয়।',
    langBtn: 'English',
    statsAnimals: 'টি প্রাণী', statsSpecies: 'টি প্রজাতি', statsAcres: 'একর', statsOpened: 'খোলা ১৯৭৪',
    noResults: 'আপনার খোঁজের সাথে কোনো প্রাণী মেলেনি।',
    holidayNote: 'আজ সরকারি ছুটি? তাহলে রবিবারও চিড়িয়াখানা খোলা থাকে।',
    holidayLabel: 'আজ সরকারি ছুটি',
    addressLabel: 'ঠিকানা',
  },
};

function bnDigits(s) {
  return String(s).replace(/[0-9]/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)]);
}

// Browser global (classic script; file:// cannot load ES modules).
window.DhakaZooData = { ZOO, CATEGORIES, ANIMALS, ROUTES, TIPS, CHECKLIST, QUIZ, I18N, hoursFor, isOpenDay, openStatus, ticketTotal, bnDigits };
