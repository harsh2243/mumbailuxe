export interface Locality {
  name: string;
  slug: string;
  subcity: string; // e.g. "South Mumbai", "Western Suburbs"
  popularRank?: number;
  nearestMetro?: string;
  nearestStation?: string;
  popularLandmark?: string;
}

export interface MetroLine {
  line: string;
  corridor: string;
  stations: string[];
}

export interface Subcity {
  name: string;
  slug: string;
  description: string;
  metaTitle: string;
  metaDescription: string;
  popularLocalities: string[];
}

export const CITIES = [
  {
    name: "Mumbai",
    slug: "mumbai",
    isPrimary: true,
    tagline: "The City of Dreams & India's Financial Capital",
  },
];

export const SUBCITIES: Subcity[] = [
  {
    name: "Western Suburbs",
    slug: "western-suburbs",
    description:
      "From Bandra's coastal luxury and BKC's global finance to Andheri's airport hub and Borivali's business parks, Western Suburbs is Mumbai's largest hospitality belt.",
    metaTitle: "Hotels in Western Suburbs Mumbai | Near Airport T2, Bandra & Andheri Stays",
    metaDescription:
      "Book handpicked budget & 5-star luxury hotels in Mumbai Western Suburbs. Instant phone confirmation, couple friendly, hourly stays near Metro Line 1 & 7.",
    popularLocalities: [
      "Andheri East",
      "Bandra West",
      "Juhu",
      "BKC",
      "Goregaon",
      "Malad",
      "Borivali",
      "Sakinaka",
      "Marol",
    ],
  },
  {
    name: "South Mumbai",
    slug: "south-mumbai",
    description:
      "The historic colonial and financial heart of Mumbai. Home to Colaba, Nariman Point, Marine Drive, CST, and Bombay High Court.",
    metaTitle: "Hotels in South Mumbai | Near Marine Drive, Colaba, CST & Fort",
    metaDescription:
      "Explore verified heritage & sea-facing hotels in South Mumbai. Walk to Gateway of India, Nariman Point & Churchgate with pay-at-hotel flexibility.",
    popularLocalities: [
      "Colaba",
      "Marine Lines",
      "Fort",
      "Churchgate",
      "Nariman Point",
      "Cuffe Parade",
      "Girgaon",
      "Crawford Market",
    ],
  },
  {
    name: "Central Mumbai",
    slug: "central-mumbai",
    description:
      "The prime corridor connecting North and South Mumbai. Hub of textile mill luxury redevelopments, Lower Parel corporate towers, Dadar rail nexus, and Worli Sea Face.",
    metaTitle: "Hotels in Central Mumbai | Lower Parel, Dadar, Worli & Parel Stays",
    metaDescription:
      "Find top corporate suites & boutique hotels in Central Mumbai. Fast transit to Palladium Mall, Dadar Junction & Bandra-Worli Sea Link.",
    popularLocalities: [
      "Lower Parel",
      "Dadar",
      "Worli",
      "Parel",
      "Prabhadevi",
      "Wadala",
      "Sion",
      "Matunga",
    ],
  },
  {
    name: "Eastern Suburbs",
    slug: "eastern-suburbs",
    description:
      "Home to Powai Lake, Hiranandani tech campuses, Ghatkopar metro junction, and Chembur's eastern expressway connectivity.",
    metaTitle: "Hotels in Eastern Suburbs Mumbai | Powai, Ghatkopar & Chembur",
    metaDescription:
      "Book hotels in Eastern Suburbs Mumbai. Near IIT Bombay Powai, R City Mall Ghatkopar, and BKC connector with zero cancellation risk.",
    popularLocalities: [
      "Powai",
      "Ghatkopar",
      "Chembur East",
      "Kurla West",
      "Vikhroli",
      "Mulund West",
      "Bhandup West",
    ],
  },
  {
    name: "Navi Mumbai",
    slug: "navi-mumbai",
    description:
      "Planned modern satellite metropolis with Vashi commercial center, Belapur CBD, Kharghar golf course, and the upcoming Navi Mumbai International Airport.",
    metaTitle: "Hotels in Navi Mumbai | Vashi, Belapur CBD, Kharghar & Airoli",
    metaDescription:
      "Verified hotels in Navi Mumbai for corporate travelers and transit stays. Clean rooms near Palm Beach Road, Vashi Station & Turbhe MIDC.",
    popularLocalities: [
      "Vashi",
      "CBD Belapur",
      "Kharghar",
      "Nerul",
      "Airoli",
      "Ghansoli",
      "Mahape",
      "Panvel",
    ],
  },
  {
    name: "Thane & Extended MMR",
    slug: "thane-mmr",
    description:
      "Rapidly developing luxury residential and commercial hubs along Ghodbunder Road, Viviana Mall, Thane Junction, and Kalyan-Bhiwandi logistics corridor.",
    metaTitle: "Hotels in Thane & Extended MMR | Ghodbunder Road, Kalyan & Mira Road",
    metaDescription:
      "Reserve verified business & family hotels in Thane and extended Mumbai Metropolitan Region. 100% phone confirmed with pay at hotel guarantee.",
    popularLocalities: [
      "Thane West",
      "Thane East",
      "Mira Road",
      "Kalyan",
      "Bhiwandi",
      "Kalwa",
    ],
  },
];

// All P1 Localities directly from user's Excel dataset
export const MUMBAI_LOCALITIES: Locality[] = [
  // SOUTH MUMBAI
  { name: "Colaba", slug: "colaba", subcity: "South Mumbai", popularRank: 5, popularLandmark: "Gateway of India" },
  { name: "Cuffe Parade", slug: "cuffe-parade", subcity: "South Mumbai", nearestMetro: "Cuffe Parade Metro (Line 3)" },
  { name: "Fort", slug: "fort", subcity: "South Mumbai", nearestStation: "CST / CSMT Railway Station" },
  { name: "Ballard Estate", slug: "ballard-estate", subcity: "South Mumbai", popularLandmark: "Port Trust & Heritage Docks" },
  { name: "Churchgate", slug: "churchgate", subcity: "South Mumbai", nearestStation: "Churchgate Railway Station", nearestMetro: "Churchgate Metro (Line 3)" },
  { name: "Nariman Point", slug: "nariman-point", subcity: "South Mumbai", popularLandmark: "Marine Drive Promanade" },
  { name: "Kala Ghoda", slug: "kala-ghoda", subcity: "South Mumbai", popularLandmark: "Kala Ghoda Art Precinct" },
  { name: "Marine Lines", slug: "marine-lines", subcity: "South Mumbai", popularLandmark: "Marine Drive Queen's Necklace" },
  { name: "Girgaon", slug: "girgaon", subcity: "South Mumbai", popularLandmark: "Girgaon Chowpatty" },
  { name: "Grant Road", slug: "grant-road", subcity: "South Mumbai", nearestStation: "Grant Road Station", nearestMetro: "Grant Road Metro (Line 3)" },
  { name: "Kalbadevi", slug: "kalbadevi", subcity: "South Mumbai", popularLandmark: "Zaveri Bazaar" },
  { name: "Malabar Hill", slug: "malabar-hill", subcity: "South Mumbai", popularLandmark: "Hanging Gardens & Walkeshwar" },
  { name: "Kemps Corner", slug: "kemps-corner", subcity: "South Mumbai", popularLandmark: "Altamount Road" },
  { name: "Tardeo", slug: "tardeo", subcity: "South Mumbai", popularLandmark: "AC Market & Haji Ali Dargah" },
  { name: "Byculla", slug: "byculla", subcity: "South Mumbai", nearestStation: "Byculla Railway Station" },
  { name: "Mazgaon", slug: "mazgaon", subcity: "South Mumbai", popularLandmark: "Mazgaon Docks" },
  { name: "Dongri", slug: "dongri", subcity: "South Mumbai", popularLandmark: "Sandhurst Road" },
  { name: "Mumbai Central", slug: "mumbai-central", subcity: "South Mumbai", nearestStation: "Mumbai Central Railway Station", nearestMetro: "Mumbai Central Metro (Line 3)" },
  { name: "Crawford Market", slug: "crawford-market", subcity: "South Mumbai", popularLandmark: "Crawford Market" },

  // CENTRAL MUMBAI
  { name: "Dadar", slug: "dadar", subcity: "Central Mumbai", nearestStation: "Dadar Railway Junction", popularRank: 6 },
  { name: "Dadar East", slug: "dadar-east", subcity: "Central Mumbai", nearestStation: "Dadar Central" },
  { name: "Dadar West", slug: "dadar-west", subcity: "Central Mumbai", popularLandmark: "Shivaji Park & Siddhivinayak Temple" },
  { name: "Parel", slug: "parel", subcity: "Central Mumbai", nearestStation: "Parel Station / KEM Hospital" },
  { name: "Lower Parel", slug: "lower-parel", subcity: "Central Mumbai", popularRank: 4, popularLandmark: "High Street Phoenix & Palladium Mall" },
  { name: "Prabhadevi", slug: "prabhadevi", subcity: "Central Mumbai", popularLandmark: "Siddhivinayak Temple" },
  { name: "Worli", slug: "worli", subcity: "Central Mumbai", popularRank: 8, popularLandmark: "Worli Sea Face & Bandra-Worli Sea Link", nearestMetro: "Worli Metro (Line 3)" },
  { name: "Mahalaxmi", slug: "mahalaxmi", subcity: "Central Mumbai", popularLandmark: "Mahalaxmi Racecourse & Haji Ali Dargah", nearestMetro: "Mahalaxmi Metro (Line 3)" },
  { name: "Lalbaug", slug: "lalbaug", subcity: "Central Mumbai", popularLandmark: "Lalbaugcha Raja" },
  { name: "Chinchpokli", slug: "chinchpokli", subcity: "Central Mumbai", nearestStation: "Chinchpokli Station" },
  { name: "Wadala", slug: "wadala", subcity: "Central Mumbai", nearestStation: "Wadala Monorail / Harbor" },
  { name: "Wadala East", slug: "wadala-east", subcity: "Central Mumbai", nearestMetro: "Wadala Metro (Line 4)" },
  { name: "Wadala West", slug: "wadala-west", subcity: "Central Mumbai", popularLandmark: "IMAX Wadala" },
  { name: "Sion", slug: "sion", subcity: "Central Mumbai", nearestStation: "Sion Station" },
  { name: "Sion West", slug: "sion-west", subcity: "Central Mumbai", popularLandmark: "Sion Fort & Somaiya Campus" },
  { name: "Matunga", slug: "matunga", subcity: "Central Mumbai", popularLandmark: "King's Circle & Matunga Flower Market" },
  { name: "Dharavi", slug: "dharavi", subcity: "Central Mumbai", nearestStation: "Sion / Mahim" },

  // WESTERN SUBURBS
  { name: "Bandra", slug: "bandra", subcity: "Western Suburbs", popularRank: 2, popularLandmark: "Bandra Terminus & Bandstand", nearestStation: "Bandra Railway Station" },
  { name: "Bandra East", slug: "bandra-east", subcity: "Western Suburbs", popularLandmark: "BKC Connector & Kalanagar", nearestStation: "Bandra Terminus" },
  { name: "Bandra West", slug: "bandra-west", subcity: "Western Suburbs", popularRank: 2, popularLandmark: "Carter Road & Mannat" },
  { name: "Khar", slug: "khar", subcity: "Western Suburbs", nearestStation: "Khar Road Station" },
  { name: "Khar East", slug: "khar-east", subcity: "Western Suburbs", popularLandmark: "Western Express Highway Khar" },
  { name: "Khar West", slug: "khar-west", subcity: "Western Suburbs", popularLandmark: "14th Road & Linking Road" },
  { name: "Linking Road", slug: "linking-road", subcity: "Western Suburbs", popularLandmark: "Linking Road Shopping Hub" },
  { name: "Santacruz", slug: "santacruz", subcity: "Western Suburbs", nearestStation: "Santacruz Railway Station" },
  { name: "Santacruz East", slug: "santacruz-east", subcity: "Western Suburbs", popularLandmark: "Mumbai Domestic Airport Terminal 1" },
  { name: "Santacruz West", slug: "santacruz-west", subcity: "Western Suburbs", popularLandmark: "Juhu Tara Road Junction" },
  { name: "Vile Parle", slug: "vile-parle", subcity: "Western Suburbs", nearestStation: "Vile Parle Station" },
  { name: "Vile Parle East", slug: "vile-parle-east", subcity: "Western Suburbs", popularLandmark: "Near Domestic Airport T1 & NMIMS" },
  { name: "Vile Parle West", slug: "vile-parle-west", subcity: "Western Suburbs", popularLandmark: "Juhu Vile Parle Development (JVPD)" },
  { name: "Juhu", slug: "juhu", subcity: "Western Suburbs", popularRank: 3, popularLandmark: "Juhu Beach & Prithvi Theatre" },
  { name: "Andheri", slug: "andheri", subcity: "Western Suburbs", popularRank: 1, nearestStation: "Andheri Railway Station", nearestMetro: "Andheri Metro (Line 1)" },
  { name: "Andheri East", slug: "andheri-east", subcity: "Western Suburbs", popularRank: 1, popularLandmark: "Mumbai Airport T2 & SEEPZ", nearestMetro: "Western Express Highway / Airport Road" },
  { name: "Andheri West", slug: "andheri-west", subcity: "Western Suburbs", popularRank: 3, popularLandmark: "Lokhandwala Complex & Infinity Mall", nearestMetro: "Andheri West (Line 2A) / DN Nagar" },
  { name: "Andheri MIDC", slug: "andheri-midc", subcity: "Western Suburbs", popularLandmark: "MIDC Industrial Area", nearestMetro: "MIDC Metro (Line 3)" },
  { name: "Chakala", slug: "chakala", subcity: "Western Suburbs", nearestMetro: "Chakala Metro (Line 1) / Solitaire Park" },
  { name: "JB Nagar", slug: "jb-nagar", subcity: "Western Suburbs", nearestMetro: "JB Nagar Chakala Metro" },
  { name: "Marol", slug: "marol", subcity: "Western Suburbs", popularLandmark: "Marol Fire Brigade & SevenHills Hospital", nearestMetro: "Marol Metro (Line 3)" },
  { name: "Marol Naka", slug: "marol-naka", subcity: "Western Suburbs", nearestMetro: "Marol Naka Metro (Line 1)" },
  { name: "Marol Maroshi Road", slug: "marol-maroshi-road", subcity: "Western Suburbs", popularLandmark: "Aarey Colony Entry" },
  { name: "Sakinaka", slug: "sakinaka", subcity: "Western Suburbs", popularLandmark: "Sakinaka Junction & 90 Feet Road", nearestMetro: "Saki Naka Metro (Line 1)" },
  { name: "Jogeshwari", slug: "jogeshwari", subcity: "Western Suburbs", nearestStation: "Jogeshwari Station" },
  { name: "Jogeshwari East", slug: "jogeshwari-east", subcity: "Western Suburbs", nearestMetro: "Jogeshwari East Metro (Line 7)" },
  { name: "Jogeshwari West", slug: "jogeshwari-west", subcity: "Western Suburbs", popularLandmark: "SV Road Jogeshwari" },
  { name: "Amboli", slug: "amboli", subcity: "Western Suburbs", popularLandmark: "Ceasars Road & St. Blaise" },
  { name: "Madh Island", slug: "madh-island", subcity: "Western Suburbs", popularLandmark: "Erangal Beach & Madh Fort" },
  { name: "Goregaon", slug: "goregaon", subcity: "Western Suburbs", popularRank: 7, popularLandmark: "NESCO Exhibition Centre", nearestStation: "Goregaon Railway Station" },
  { name: "Goregaon East", slug: "goregaon-east", subcity: "Western Suburbs", popularLandmark: "Oberoi Mall & NESCO", nearestMetro: "Goregaon East Metro (Line 7)" },
  { name: "Goregaon West", slug: "goregaon-west", subcity: "Western Suburbs", popularLandmark: "Inorbit Mall Link Road", nearestMetro: "Goregaon Metro (Line 2A)" },
  { name: "Mindspace", slug: "mindspace", subcity: "Western Suburbs", popularLandmark: "Mindspace IT Park Malad" },
  { name: "Malad", slug: "malad", subcity: "Western Suburbs", nearestStation: "Malad Railway Station" },
  { name: "Malad East", slug: "malad-east", subcity: "Western Suburbs", popularLandmark: "Western Express Highway Malad", nearestMetro: "Malad East Metro (Line 7)" },
  { name: "Malad West", slug: "malad-west", subcity: "Western Suburbs", popularLandmark: "Infiniti Mall Malad & Marve Road", nearestMetro: "Malad West Metro (Line 2A)" },
  { name: "Kandivali", slug: "kandivali", subcity: "Western Suburbs", nearestStation: "Kandivali Station" },
  { name: "Kandivali West", slug: "kandivali-west", subcity: "Western Suburbs", nearestMetro: "Kandivali Metro (Line 2A)" },
  { name: "Borivali East", slug: "borivali-east", subcity: "Western Suburbs", popularLandmark: "Sanjay Gandhi National Park", nearestMetro: "Borivali East Metro (Line 7)" },
  { name: "Borivali West", slug: "borivali-west", subcity: "Western Suburbs", nearestStation: "Borivali Railway Station", popularLandmark: "Gorai Ferry & EsselWorld" },
  { name: "Dahisar", slug: "dahisar", subcity: "Western Suburbs", nearestStation: "Dahisar Station", nearestMetro: "Dahisar Metro (Line 2A & 7)" },
  { name: "Dahisar East", slug: "dahisar-east", subcity: "Western Suburbs", popularLandmark: "Mumbai City Toll Naka" },
  { name: "Aksa", slug: "aksa", subcity: "Western Suburbs", popularLandmark: "Aksa Beach Resort" },
  { name: "Marve", slug: "marve", subcity: "Western Suburbs", popularLandmark: "Marve Beach & Manori Ferry" },

  // EASTERN SUBURBS
  { name: "Kurla", slug: "kurla", subcity: "Eastern Suburbs", nearestStation: "Kurla Junction / Lokmanya Tilak Terminus" },
  { name: "Kurla West", slug: "kurla-west", subcity: "Eastern Suburbs", popularLandmark: "Phoenix Marketcity Kurla" },
  { name: "Chembur East", slug: "chembur-east", subcity: "Eastern Suburbs", nearestMetro: "Chembur Metro (Line 4)" },
  { name: "Chembur West", slug: "chembur-west", subcity: "Eastern Suburbs", popularLandmark: "Eastern Freeway Chembur" },
  { name: "Ghatkopar", slug: "ghatkopar", subcity: "Eastern Suburbs", nearestStation: "Ghatkopar Railway Station", nearestMetro: "Ghatkopar Metro (Line 1 & 4)" },
  { name: "Ghatkopar West", slug: "ghatkopar-west", subcity: "Eastern Suburbs", popularLandmark: "R City Mall Ghatkopar" },
  { name: "Vikhroli", slug: "vikhroli", subcity: "Eastern Suburbs", popularLandmark: "Godrej One & Eastern Express Highway", nearestMetro: "Vikhroli Metro (Line 6)" },
  { name: "Bhandup West", slug: "bhandup-west", subcity: "Eastern Suburbs", nearestMetro: "Bhandup Metro (Line 4)" },
  { name: "Mulund West", slug: "mulund-west", subcity: "Eastern Suburbs", popularLandmark: "R Mall Mulund", nearestMetro: "Mulund Metro (Line 4)" },
  { name: "Powai", slug: "powai", subcity: "Eastern Suburbs", popularRank: 4, popularLandmark: "Powai Lake & Hiranandani Gardens", nearestMetro: "Powai Metro (Line 6)" },
  { name: "Chandivali", slug: "chandivali", subcity: "Eastern Suburbs", popularLandmark: "Chandivali Film Studios" },
  { name: "Gandhi Nagar", slug: "gandhi-nagar-powai", subcity: "Eastern Suburbs", popularLandmark: "JVLR Powai Junction" },
  { name: "Indira Nagar", slug: "indira-nagar", subcity: "Eastern Suburbs", popularLandmark: "Kanjurmarg Link" },
  { name: "Gautam Nagar", slug: "gautam-nagar", subcity: "Eastern Suburbs", popularLandmark: "Powai Hill" },
  { name: "Ekta Nagar", slug: "ekta-nagar", subcity: "Eastern Suburbs", popularLandmark: "Vikhroli Park" },

  // NAVI MUMBAI
  { name: "Navi Mumbai", slug: "navi-mumbai", subcity: "Navi Mumbai", popularRank: 9, popularLandmark: "Vashi Inorbit Mall" },
  { name: "Vashi", slug: "vashi", subcity: "Navi Mumbai", popularRank: 9, nearestStation: "Vashi Railway Station", popularLandmark: "Salarpuria & Inorbit Mall Vashi" },
  { name: "Sanpada", slug: "sanpada", subcity: "Navi Mumbai", nearestStation: "Sanpada Railway Station", popularLandmark: "Palm Beach Road Junction" },
  { name: "Nerul", slug: "nerul", subcity: "Navi Mumbai", popularLandmark: "DY Patil Stadium & Nerul Seawoods" },
  { name: "CBD Belapur", slug: "cbd-belapur", subcity: "Navi Mumbai", popularLandmark: "Belapur Corporate Tower & CIDCO" },
  { name: "Belapur CBD", slug: "belapur-cbd", subcity: "Navi Mumbai", popularLandmark: "Belapur Railway Station" },
  { name: "Kharghar", slug: "kharghar", subcity: "Navi Mumbai", popularLandmark: "Utsav Chowk & Central Park Kharghar" },
  { name: "Kopar Khairane", slug: "kopar-khairane", subcity: "Navi Mumbai", popularLandmark: "Dhirubhai Ambani Knowledge City (DAKC)" },
  { name: "Ghansoli", slug: "ghansoli", subcity: "Navi Mumbai", popularLandmark: "Reliance Corporate Park (RCP)" },
  { name: "Airoli", slug: "airoli", subcity: "Navi Mumbai", popularLandmark: "Mindspace IT Park Airoli" },
  { name: "Rabale", slug: "rabale", subcity: "Navi Mumbai", popularLandmark: "MIDC Rabale" },
  { name: "Mahape", slug: "mahape", subcity: "Navi Mumbai", popularLandmark: "Millennium Business Park (MBP)" },
  { name: "Turbhe", slug: "turbhe", subcity: "Navi Mumbai", popularLandmark: "APMC Fruit & Grain Market" },
  { name: "Kalamboli", slug: "kalamboli", subcity: "Navi Mumbai", popularLandmark: "Mumbai-Pune Expressway Start Point" },
  { name: "Kamothe", slug: "kamothe", subcity: "Navi Mumbai", popularLandmark: "Mansarovar Station" },
  { name: "Ulwe", slug: "ulwe", subcity: "Navi Mumbai", popularLandmark: "Navi Mumbai International Airport (NMIA)" },
  { name: "Panvel", slug: "panvel", subcity: "Navi Mumbai", nearestStation: "Panvel Railway Junction" },
  { name: "Palm Beach Road", slug: "palm-beach-road", subcity: "Navi Mumbai", popularLandmark: "Palm Beach Scenic Corridor" },

  // THANE & EXTENDED MMR
  { name: "Thane", slug: "thane", subcity: "Thane & Extended MMR", popularRank: 10, nearestStation: "Thane Railway Station", nearestMetro: "Thane Metro (Line 4)" },
  { name: "Thane East", slug: "thane-east", subcity: "Thane & Extended MMR", popularLandmark: "Kopri Thane" },
  { name: "Thane West", slug: "thane-west", subcity: "Thane & Extended MMR", popularLandmark: "Viviana Mall & Ghodbunder Road" },
  { name: "Kalwa", slug: "kalwa", subcity: "Thane & Extended MMR", nearestStation: "Kalwa Station" },
  { name: "Mira Road", slug: "mira-road", subcity: "Thane & Extended MMR", nearestStation: "Mira Road Station" },
  { name: "Bhiwandi", slug: "bhiwandi", subcity: "Thane & Extended MMR", popularLandmark: "Logistics Hub & Mankoli" },
  { name: "Kalyan", slug: "kalyan", subcity: "Thane & Extended MMR", nearestStation: "Kalyan Junction" },
  { name: "Shahapur", slug: "shahapur", subcity: "Thane & Extended MMR", popularLandmark: "Bhatsa Dam & Mumbai-Nashik Highway" },
  { name: "Ganeshpuri", slug: "ganeshpuri", subcity: "Thane & Extended MMR", popularLandmark: "Ganeshpuri Hot Springs & Vajreshwari" },
];

// Metro Corridors from user's Excel
export const METRO_CORRIDORS: MetroLine[] = [
  {
    line: "Line 1 – Versova to Ghatkopar",
    corridor: "Blue Line (East-West Connectivity)",
    stations: [
      "Versova",
      "DN Nagar",
      "Azad Nagar",
      "Andheri",
      "Western Express Highway",
      "Chakala",
      "Airport Road",
      "Marol Naka",
      "Saki Naka",
      "Asalpha",
      "Ghatkopar",
    ],
  },
  {
    line: "Line 2A – Dahisar to Andheri West",
    corridor: "Yellow Line (Link Road Suburbs)",
    stations: [
      "Dahisar",
      "Kandivali",
      "Malad",
      "Goregaon",
      "Oshiwara",
      "Andheri West",
    ],
  },
  {
    line: "Line 7 – Dahisar to Andheri East",
    corridor: "Red Line (Western Express Highway Corridor)",
    stations: [
      "Dahisar",
      "Borivali",
      "Kandivali",
      "Malad",
      "Goregaon",
      "Jogeshwari",
      "Andheri East",
    ],
  },
  {
    line: "Line 3 – Aqua Line",
    corridor: "Underground Coastal & Business Spine",
    stations: [
      "Aarey",
      "SEEPZ",
      "MIDC",
      "Marol",
      "Airport Road",
      "Sahar Road",
      "BKC",
      "Bandra",
      "Worli",
      "Mahalaxmi",
      "Mumbai Central",
      "Grant Road",
      "Churchgate",
      "Cuffe Parade",
    ],
  },
  {
    line: "Line 4 – Green Line",
    corridor: "Wadala to Thane Corridor",
    stations: [
      "Wadala",
      "Chembur",
      "Ghatkopar",
      "Bhandup",
      "Mulund",
      "Thane",
    ],
  },
  {
    line: "Line 6 – Pink Line",
    corridor: "JVLR Trans-Suburban Link",
    stations: [
      "Vikhroli",
      "Powai",
      "Kanjurmarg",
      "Jogeshwari",
    ],
  },
];

// Major Railway Stations & Terminals from user's Excel
export const TRANSIT_STATIONS = [
  { name: "Chhatrapati Shivaji Maharaj Terminus (CST / CSMT)", subcity: "South Mumbai", code: "CSMT" },
  { name: "Mumbai Central Railway Station", subcity: "South Mumbai", code: "MMCT" },
  { name: "Dadar Railway Station (Central & Western Junction)", subcity: "Central Mumbai", code: "DR / DDR" },
  { name: "Bandra Railway Station", subcity: "Western Suburbs", code: "BA" },
  { name: "Bandra Terminus", subcity: "Western Suburbs", code: "BDTS" },
  { name: "Andheri Railway Station", subcity: "Western Suburbs", code: "ADH" },
  { name: "Borivali Railway Station", subcity: "Western Suburbs", code: "BVI" },
  { name: "Ghatkopar Railway Station", subcity: "Eastern Suburbs", code: "GC" },
  { name: "Lokmanya Tilak Terminus (LTT Kurla)", subcity: "Eastern Suburbs", code: "LTT" },
  { name: "Vashi Railway Station", subcity: "Navi Mumbai", code: "VSH" },
  { name: "Sanpada Railway Station", subcity: "Navi Mumbai", code: "SNCR" },
  { name: "Thane Railway Station", subcity: "Thane & Extended MMR", code: "TNA" },
];

// Major Landmarks from user's Excel
export const ICONIC_LANDMARKS = [
  { name: "Chhatrapati Shivaji Maharaj International Airport (T2)", subcity: "Western Suburbs", locality: "Andheri East" },
  { name: "Mumbai Domestic Airport (T1)", subcity: "Western Suburbs", locality: "Santacruz East" },
  { name: "Bandra Kurla Complex (BKC)", subcity: "Western Suburbs", locality: "BKC" },
  { name: "Gateway of India", subcity: "South Mumbai", locality: "Colaba" },
  { name: "Marine Drive (Queen's Necklace)", subcity: "South Mumbai", locality: "Marine Lines" },
  { name: "US Consulate General Mumbai", subcity: "Western Suburbs", locality: "BKC" },
  { name: "Powai Lake & Hiranandani", subcity: "Eastern Suburbs", locality: "Powai" },
  { name: "Haji Ali Dargah", subcity: "Central Mumbai", locality: "Worli" },
  { name: "Crawford Market", subcity: "South Mumbai", locality: "Crawford Market" },
  { name: "Lilavati Hospital & Research Centre", subcity: "Western Suburbs", locality: "Bandra West" },
  { name: "Nanavati Max Super Speciality Hospital", subcity: "Western Suburbs", locality: "Vile Parle West" },
  { name: "Tata Memorial Hospital", subcity: "Central Mumbai", locality: "Parel" },
  { name: "Bombay Hospital & Medical Research Centre", subcity: "South Mumbai", locality: "Marine Lines" },
  { name: "Inorbit Mall Malad", subcity: "Western Suburbs", locality: "Malad West" },
  { name: "R City Mall Ghatkopar", subcity: "Eastern Suburbs", locality: "Ghatkopar West" },
  { name: "Viviana Mall Thane", subcity: "Thane & Extended MMR", locality: "Thane West" },
];

/**
 * Helper to get all localities under a given Subcity
 */
export function getLocalitiesBySubcity(subcitySlug: string): Locality[] {
  const sub = SUBCITIES.find((s) => s.slug === subcitySlug);
  if (!sub) return [];
  return MUMBAI_LOCALITIES.filter((l) => l.subcity.toLowerCase() === sub.name.toLowerCase());
}

/**
 * Helper to find a locality by slug
 */
export function getLocalityBySlug(slug: string): Locality | undefined {
  return MUMBAI_LOCALITIES.find((l) => l.slug === slug);
}

/**
 * Helper to find a subcity by slug
 */
export function getSubcityBySlug(slug: string): Subcity | undefined {
  return SUBCITIES.find((s) => s.slug === slug);
}

