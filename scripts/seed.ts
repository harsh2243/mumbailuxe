import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";

// Load environment variables
dotenv.config({ path: ".env.local" });
dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/mumbai_hotel_booking";

// Schemas & Models
import User from "../models/User";
import Area from "../models/Area";
import Hotel from "../models/Hotel";
import Room from "../models/Room";
import Booking from "../models/Booking";

async function seed() {
  console.log("Connecting to MongoDB for seeding...");
  await mongoose.connect(MONGODB_URI, { serverSelectionTimeoutMS: 8000 });
  console.log("MongoDB connection established.");

  // Clear existing data for fresh initial seed
  console.log("Clearing existing collections...");
  await Promise.all([
    User.deleteMany({}),
    Area.deleteMany({}),
    Hotel.deleteMany({}),
    Room.deleteMany({}),
    Booking.deleteMany({}),
  ]);

  // 1. Seed Users
  console.log("Seeding Users...");
  const adminPassword = await bcrypt.hash("Admin@123456", 12);
  const userPassword = await bcrypt.hash("User@123456", 12);
  const hotelPassword = await bcrypt.hash("Hotel@123456", 12);

  const admin = await User.create({
    name: "Mumbai Luxe Admin Concierge",
    email: "admin@mumbaihotels.com",
    phone: "+91 98200 12345",
    passwordHash: adminPassword,
    role: "admin",
    emailVerified: new Date(),
  });

  const sampleCustomer = await User.create({
    name: "Rahul Sharma",
    email: "rahul@example.com",
    phone: "+91 98765 43210",
    passwordHash: userPassword,
    role: "user",
    emailVerified: new Date(),
  });

  console.log("Created Admin:", admin.email, "and Customer:", sampleCustomer.email);

  // 2. Seed 8 Iconic Mumbai SEO Areas
  console.log("Seeding 8 Key Mumbai SEO Areas...");
  const areaData = [
    {
      city: "Mumbai",
      name: "Andheri East & Airport Hub",
      slug: "andheri-east",
      popularRank: 1,
      heroImage: "https://images.unsplash.com/photo-1570168007204-dfb528c6958f?auto=format&fit=crop&w=1200&q=80",
      metaTitle: "Best Hotels in Andheri East Mumbai | Near Airport T2 & Metro Stays",
      metaDescription: "Book handpicked boutique & luxury hotels in Andheri East, Mumbai. Fast access to Mumbai Airport T2, MIDC, SEEPZ, and Western Express Highway. Instant phone confirmation.",
      description: `Andheri East is Mumbai's premier commercial epicenter and aviation gateway. Located minutes from Chhatrapati Shivaji Maharaj International Airport (T2), it is the prime choice for business executives, transit flyers, and medical tourists visiting SevenHills and Holy Spirit Hospitals. Connected seamlessly by the Mumbai Metro Line 1 and Western Express Highway, staying in Andheri East ensures effortless mobility between South Mumbai and North Mumbai suburbs. Our verified hotel partners offer 24-hour check-in, complimentary airport transfers, high-speed fiber Wi-Fi, and executive conference spaces.`,
      richSeoContent: `Finding the right hotel in Andheri East, Mumbai is crucial for both corporate travelers and transit flyers. Located directly adjacent to Chhatrapati Shivaji Maharaj International Airport (T2), Andheri East is home to major industrial parks including SEEPZ (Special Economic Zone), MIDC Industrial Area, and Solitaire Corporate Park. Whether you need a 24-hour transit suite between connecting flights, an executive business hotel near Chakala or Marol Naka Metro Stations, or a 100% couple-friendly hotel welcoming unmarried couples with adult Indian Government IDs, Andheri East provides the widest selection of accommodations in Mumbai. With direct access to the Western Express Highway and Mumbai Metro Line 1, guests can reach Bandra Kurla Complex (BKC) in 20 minutes and South Mumbai via the Coastal Road. All hotels featured on Mumbai Luxe guarantee pay-at-hotel check-in, zero cancellation charges, and manual phone confirmation directly with the hotel manager.`,
      geo: { lat: 19.1136, lng: 72.8697 },
      landmarks: [
        "Chhatrapati Shivaji Maharaj International Airport T2 (10 mins)",
        "SEEPZ & MIDC Business District (5 mins)",
        "Western Express Highway & Gundavali Metro Station",
        "Nesco Exhibition Centre Goregaon (15 mins)",
      ],
      faqs: [
        {
          question: "How far is Andheri East from Mumbai International Airport?",
          answer: "Most hotels in Andheri East are located between 2 to 5 kilometers (8 to 15 minutes drive) from Mumbai Airport Terminal 2 (T2).",
        },
        {
          question: "Can I book couple-friendly hotels in Andheri East without advance card payment?",
          answer: "Yes! All couple-friendly hotels on Mumbai Luxe accept local Indian Gov IDs (Aadhaar, Passport) and allow you to pay directly upon check-in.",
        },
        {
          question: "Are early check-in and late checkout available near Mumbai Airport?",
          answer: "Yes, our manual concierge service contacts the property directly to arrange flexible early check-ins for guests arriving on early morning flights.",
        },
      ],
    },
    {
      city: "Mumbai",
      name: "Bandra West (Queen of Suburbs)",
      slug: "bandra-west",
      popularRank: 2,
      heroImage: "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80",
      metaTitle: "Luxury Boutique Hotels in Bandra West Mumbai | Sea-Facing & Trendy Stays",
      metaDescription: "Experience the vibrant heart of Mumbai in Bandra West. Handpicked boutique hotels near Bandstand, Carter Road, Pali Hill, and celebrity enclaves with verified best rates.",
      description: `Revered as the 'Queen of Suburbs', Bandra West is Mumbai's cultural, culinary, and lifestyle jewel. From the scenic coastal promenades of Carter Road and Bandstand overlooking the Arabian Sea, to the trendy boutique cafes of Pali Hill and designer fashion stores on Linking Road, Bandra offers an unforgettable stay. It also provides immediate access to the Bandra-Worli Sea Link for 15-minute connectivity into South Mumbai. Our curated luxury and boutique hotels in Bandra feature chic aesthetics, rooftop dining, ocean vistas, and personalized concierge hospitality.`,
      geo: { lat: 19.0596, lng: 72.8295 },
      landmarks: [
        "Bandstand Promenade & Mannat (5 mins)",
        "Carter Road Seafront (3 mins)",
        "Bandra-Worli Sea Link Entrance (7 mins)",
        "Linking Road Fashion District (5 mins)",
      ],
      faqs: [
        {
          question: "Why should I stay in Bandra West when visiting Mumbai?",
          answer: "Bandra West offers the finest dining scene, coastal walks, nightlife, and cultural vibe in Mumbai, while remaining strategically central between South Mumbai and the suburbs.",
        },
        {
          question: "Are hotels in Bandra West suitable for couples and creative professionals?",
          answer: "Absolutely. Bandra is renowned for artist-friendly boutique hotels, tranquil leafy lanes, and couple-welcoming hospitality.",
        },
      ],
    },
    {
      city: "Mumbai",
      name: "BKC (Bandra Kurla Complex)",
      slug: "bkc",
      popularRank: 3,
      heroImage: "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=80",
      metaTitle: "5-Star & Business Hotels in BKC Mumbai | Near Jio World & NMACC",
      metaDescription: "Premium luxury business hotels in Bandra Kurla Complex (BKC). Walking distance to Jio World Centre, NMACC, US Consulate, and major multinational headquarters.",
      description: `Bandra Kurla Complex (BKC) is India's leading international financial center and Mumbai's premier corporate address. Home to the Mumbai head offices of Fortune 500 banks, the US Consulate General, the state-of-the-art Jio World Convention Centre, and the Nita Mukesh Ambani Cultural Centre (NMACC), BKC represents modern Indian luxury at its finest. Our handpicked BKC hotel partners provide soundproof executive rooms, Michelin-standard dining, grand ballrooms, and express check-in privileges tailored for corporate delegations and luxury leisure travelers.`,
      geo: { lat: 19.0657, lng: 72.8687 },
      landmarks: [
        "Jio World Convention Centre & NMACC (3 mins)",
        "US Consulate General Mumbai (5 mins)",
        "National Stock Exchange & SEBI Headquarters",
        "Bandra Kurla Complex Metro Line 3",
      ],
      faqs: [
        {
          question: "Which hotels are closest to the US Consulate in BKC Mumbai?",
          answer: "We partner with verified premium hotels situated within a 5 to 10-minute radius of the US Consulate, perfect for visa applicants and business travelers.",
        },
        {
          question: "Can I host business meetings and corporate guests at these hotels?",
          answer: "Yes, our BKC hotel collection features executive boardrooms, high-speed banqueting infrastructure, and dedicated event coordinators.",
        },
      ],
    },
    {
      city: "Mumbai",
      name: "Juhu Beach & Coastal Enclave",
      slug: "juhu",
      popularRank: 4,
      heroImage: "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=80",
      metaTitle: "Beachfront & Luxury Hotels in Juhu Beach Mumbai | Celebrity Enclave",
      metaDescription: "Reserve ocean-view luxury hotels in Juhu Beach, Mumbai. Enjoy iconic beach sunsets, celebrity dining, spa wellness, and relaxed coastal ambiance.",
      description: `Juhu Beach is synonymous with Mumbai's glamorous coastal lifestyle. Famous for its sprawling sandy beaches, sunset Arabian Sea vistas, and celebrity residences, Juhu is a haven for travelers seeking leisurely elegance without compromising on city access. Explore the iconic Prithvi Theatre, indulge in beachside dining at prestigious five-star cafes, or unwind with holistic Ayurvedic spa therapies. Our Juhu hotels feature infinity pools overlooking the sea, spacious balconies, and bespoke butler services.`,
      geo: { lat: 19.0988, lng: 72.8264 },
      landmarks: [
        "Juhu Beach Promenade (Direct Access / 2 mins)",
        "Prithvi Theatre & Cultural Arts Centre (5 mins)",
        "Mumbai Domestic Airport T1 (15 mins)",
        "JW Marriott & High-end Seaside Lounges",
      ],
      faqs: [
        {
          question: "Do Juhu hotels offer sea-facing rooms with private balconies?",
          answer: "Yes! Several of our curated partner properties in Juhu offer direct Arabian Sea views with floor-to-ceiling glass windows and open sun terraces.",
        },
      ],
    },
    {
      city: "Mumbai",
      name: "Colaba & South Mumbai Heritage",
      slug: "colaba",
      popularRank: 5,
      heroImage: "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1200&q=80",
      metaTitle: "Heritage & 5-Star Hotels in Colaba Mumbai | Near Gateway of India",
      metaDescription: "Immerse yourself in historic South Mumbai. Book handpicked heritage hotels in Colaba near Gateway of India, Marine Drive, and Kala Ghoda Arts Precinct.",
      description: `Steeped in colonial history and aristocratic splendor, Colaba is the historic crown of Mumbai. Anchored by the majestic Gateway of India overlooking Mumbai Harbor, Colaba offers a walk through Victorian Gothic architecture, vibrant cafes like Leopold Cafe, and the Kala Ghoda Arts District. Staying in Colaba places you minutes from Marine Drive's Queen's Necklace and Nariman Point's commercial towers. Our handpicked Colaba hotels preserve timeless architectural grandeur while delivering ultra-modern 21st-century comfort.`,
      geo: { lat: 18.9067, lng: 72.8147 },
      landmarks: [
        "Gateway of India & Elephanta Ferries (3 mins)",
        "Kala Ghoda Art Galleries & Museums (7 mins)",
        "Marine Drive & Queen's Necklace (10 mins)",
        "Colaba Causeway Shopping Street (2 mins)",
      ],
      faqs: [
        {
          question: "Can I walk to the Gateway of India from Colaba hotels?",
          answer: "Yes, our selected Colaba hotels are within easy 3 to 10-minute strolling distance to the Gateway of India and harbor docks.",
        },
      ],
    },
    {
      city: "Mumbai",
      name: "Powai & Hiranandani Gardens",
      slug: "powai",
      popularRank: 6,
      heroImage: "https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1200&q=80",
      metaTitle: "Upscale & Lakeside Hotels in Powai Mumbai | Hiranandani & IIT Bombay",
      metaDescription: "Find tranquility in Powai, Mumbai. Luxury lakeside hotels near Hiranandani Gardens, IIT Bombay, and prime tech IT parks with stunning lake views.",
      description: `Nestled around picturesque Powai Lake, Powai is Mumbai's tranquil European-inspired oasis. Characterized by the neoclassical Romanesque architecture of Hiranandani Gardens, pedestrian-friendly boulevards, gourmet delicatessens, and technology headquarters, Powai is the preferred haven for expatriates, tech founders, and IIT visitors. Our partner hotels in Powai offer panoramic views of the hills and lake, lush landscaped gardens, and serene resort-style stays within the city.`,
      geo: { lat: 19.1176, lng: 72.906 },
      landmarks: [
        "Powai Lake & Lakeside Promenade (3 mins)",
        "Hiranandani High Street & Galleria (5 mins)",
        "IIT Bombay Main Campus (7 mins)",
        "Kanjurmarg & JVLR Expressway (10 mins)",
      ],
      faqs: [
        {
          question: "Is Powai quiet compared to the rest of Mumbai?",
          answer: "Yes! Powai offers significantly greener, more relaxed, and quieter residential and commercial surroundings with lakeside strolls and wide boulevards.",
        },
      ],
    },
    {
      city: "Mumbai",
      name: "Mumbai International Airport (T2 Transit)",
      slug: "mumbai-airport",
      popularRank: 7,
      heroImage: "https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=80",
      metaTitle: "Best Hotels near Mumbai Airport T2 & T1 | 24-Hour Check-in Transit",
      metaDescription: "Book premier hotels located within 5 minutes of Chhatrapati Shivaji Maharaj International Airport (T2 & T1). Soundproof rooms, 24/7 dining, and free airport shuttle.",
      description: `For flight crews, international stopovers, and quick business layovers, our Mumbai Airport hotel collection guarantees total tranquility and seamless transit. Located within 1 to 3 kilometers of Terminal 2 (International) and Terminal 1 (Domestic), these properties feature triple-glazed soundproof acoustic windows, 24-hour room service, express laundry, and complimentary airport shuttle arrangements. Relax between flights without the stress of Mumbai traffic.`,
      geo: { lat: 19.0896, lng: 72.8656 },
      landmarks: [
        "Terminal 2 CSMIA (International Departure Gate 5 mins)",
        "Terminal 1 Domestic Vile Parle (12 mins)",
        "Airport Road Metro Station (4 mins)",
      ],
      faqs: [
        {
          question: "Do airport hotels provide free airport pickup and drop?",
          answer: "Most of our airport partner hotels offer complimentary or low-cost 24/7 luxury shuttle services to Terminals 1 and 2.",
        },
      ],
    },
    {
      city: "Mumbai",
      name: "Worli & Lower Parel High Street",
      slug: "worli",
      popularRank: 8,
      heroImage: "https://images.unsplash.com/photo-1568084680786-a84f91d1153c?auto=format&fit=crop&w=1200&q=80",
      metaTitle: "Ultra-Luxury Hotels in Worli & Lower Parel Mumbai | Sea Link Stays",
      metaDescription: "Stay in Mumbai's skyline district. Luxury hotels in Worli and Lower Parel near Palladium Mall, High Street Phoenix, and Bandra-Worli Sea Link.",
      description: `Worli and Lower Parel epitomize modern Mumbai's skyline and high-octane luxury. Once historic textile mills, Lower Parel is now the pulsating home of High Street Phoenix, Palladium luxury mall, rooftop celebrity lounges, and corporate headquarters. Worli Sea Face offers dramatic open sea views with direct access across the Bandra-Worli Sea Link. Our luxury hotel partners here provide sky-high infinity pools, award-winning specialty restaurants, and panoramic city views.`,
      geo: { lat: 19.0134, lng: 72.8156 },
      landmarks: [
        "Worli Sea Face Promenade (5 mins)",
        "Palladium Luxury Mall & High Street Phoenix (5 mins)",
        "Bandra-Worli Sea Link Worli Gate (4 mins)",
        "Nehru Science Centre & Planetarium (8 mins)",
      ],
      faqs: [
        {
          question: "Are these hotels close to luxury shopping in Mumbai?",
          answer: "Yes, you are within 5 minutes of Palladium Mall, India's most prestigious luxury fashion destination featuring Gucci, Armani, and luxury boutiques.",
        },
      ],
    },
  ];

  const createdAreas = await Area.insertMany(areaData);
  console.log(`Seeded ${createdAreas.length} Mumbai areas successfully.`);

  const areaMap: Record<string, any> = {};
  for (const a of createdAreas) {
    areaMap[a.slug] = a;
  }

  // 3. Seed 5 Handpicked Luxury Mumbai Hotels
  console.log("Seeding 5 Luxury Mumbai Hotels with Rooms & Pricing...");

  const hotelsData = [
    {
      name: "The Grand Starlight Mumbai Airport",
      slug: "the-grand-starlight-mumbai-airport",
      city: "Mumbai",
      areaId: areaMap["andheri-east"]._id,
      address: "Sahar Airport Road, Near T2 Terminal, Andheri East, Mumbai 400099",
      geo: {
        type: "Point",
        coordinates: [72.8697, 19.1136],
      },
      starRating: 5,
      shortDescription: "An oasis of five-star luxury situated 5 minutes from Mumbai Airport T2. Featuring soundproof suites, heated outdoor pool, and 24/7 gourmet dining.",
      fullDescription: `The Grand Starlight Mumbai Airport represents the pinnacle of hospitality for international travelers and executive visitors. Designed with tranquil water features, Italian marble flooring, and whisper-quiet soundproofing, every guestroom provides complete rejuvenation from travel fatigue. Enjoy all-day global dining at 'The Pavilion', unwind at the signature Aura Spa, or catch up on business in our high-tech executive lounge with dedicated butler service.`,
      amenities: [
        "Free High-Speed Wi-Fi",
        "Free Airport T2 Shuttle",
        "24/7 Room Service",
        "Swimming Pool",
        "Luxury Spa & Sauna",
        "Couple Friendly",
        "Valet Parking",
        "Fitness Center",
        "Restaurant & Bar",
      ],
      photos: [
        {
          url: "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80",
          alt: "The Grand Starlight Luxury Suite",
          order: 1,
          isCover: true,
        },
        {
          url: "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=80",
          alt: "Grand Starlight Swimming Pool",
          order: 2,
        },
        {
          url: "https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1200&q=80",
          alt: "Deluxe King Bedroom",
          order: 3,
        },
      ],
      policies: {
        checkIn: "14:00 (Early check-in on request)",
        checkOut: "12:00",
        cancellation: "Free cancellation up to 24 hours prior to check-in.",
        coupleFriendly: true,
        idRequired: "Valid Government ID (Passport, Aadhaar, Driving License) required at check-in. PAN card not accepted.",
        pets: false,
      },
      landmarksNearby: [
        { name: "Mumbai Airport T2", distanceKm: 1.5 },
        { name: "Sahar Metro Station", distanceKm: 0.4 },
        { name: "Nesco Goregaon", distanceKm: 7.2 },
      ],
      contactPhone: "+91 22 6677 8899",
      commissionPercent: 20,
      status: "published",
      isFeatured: true,
      startingPrice: 5499,
      avgRating: 4.85,
      reviewCount: 142,
      seo: {
        metaTitle: "The Grand Starlight Mumbai Airport | 5-Star Hotel near T2",
        metaDescription: "Reserve luxury rooms at The Grand Starlight Mumbai Airport in Andheri East. Free airport shuttle, soundproof suites, and instant phone confirmation.",
        keywords: ["airport hotel mumbai", "grand starlight andheri", "hotels near t2 mumbai"],
      },
      rooms: [
        {
          name: "Deluxe Executive King",
          description: "Spacious 380 sq.ft room with king bed, triple-glazed soundproof windows, and marble rain shower.",
          maxGuests: 2,
          bedType: "1 King Bed",
          sizeSqft: 380,
          amenities: ["Free Wi-Fi", "49-inch 4K TV", "Soundproof Windows", "Rain Shower", "Tea/Coffee Maker"],
          photos: ["https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=800&q=80"],
          basePrice: 5499,
          taxesPercent: 12,
          mealPlans: ["Room Only", "Free Breakfast Included"],
          totalRooms: 15,
        },
        {
          name: "Club Presidential Suite",
          description: "Opulent 650 sq.ft suite with separate living parlor, deep soaking bathtub, and executive lounge access.",
          maxGuests: 3,
          bedType: "1 King Bed + Daybed",
          sizeSqft: 650,
          amenities: ["Lounge Access", "Bathtub", "Espresso Machine", "Complimentary High Tea", "Airport Transfer"],
          photos: ["https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=800&q=80"],
          basePrice: 9499,
          taxesPercent: 18,
          mealPlans: ["Breakfast & Evening Cocktails Included"],
          totalRooms: 6,
        },
      ],
    },
    {
      name: "Bandra Heritage Sea Boutique",
      slug: "bandra-heritage-sea-boutique",
      city: "Mumbai",
      areaId: areaMap["bandra-west"]._id,
      address: "Pali Hill Road, Off Bandstand Promenade, Bandra West, Mumbai 400050",
      geo: {
        type: "Point",
        coordinates: [72.8295, 19.0596],
      },
      starRating: 4,
      shortDescription: "Chic boutique property in celebrity enclave Pali Hill with rooftop sea views, bespoke art interiors, and artisan cafe.",
      fullDescription: `Set amidst the bougainvillea-lined avenues of prestigious Pali Hill, Bandra Heritage Sea Boutique is tailored for discerning travelers who appreciate understated elegance and creative charm. Enjoy sunset cocktails with views of the Arabian Sea from our rooftop deck 'The Salsette', explore vintage Bandra heritage bungalows on complimentary cycles, and retreat to artist-designed suites with handcrafted teakwood furnishings.`,
      amenities: [
        "Free High-Speed Wi-Fi",
        "Rooftop Sunset Lounge",
        "Couple Friendly",
        "Artisan Coffee Cafe",
        "Complimentary City Bicycles",
        "Pet Friendly (On Request)",
        "24/7 Concierge",
      ],
      photos: [
        {
          url: "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=80",
          alt: "Bandra Boutique Hotel Exterior",
          order: 1,
          isCover: true,
        },
        {
          url: "https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1200&q=80",
          alt: "Boutique Bedroom with Teak Wood",
          order: 2,
        },
      ],
      policies: {
        checkIn: "14:00",
        checkOut: "11:00",
        cancellation: "Free cancellation up to 48 hours before arrival.",
        coupleFriendly: true,
        idRequired: "Valid Government ID required for all guests.",
        pets: true,
      },
      landmarksNearby: [
        { name: "Carter Road Promenade", distanceKm: 0.8 },
        { name: "Bandstand & Mannat", distanceKm: 1.2 },
        { name: "Bandra-Worli Sea Link", distanceKm: 2.5 },
      ],
      contactPhone: "+91 22 2644 1122",
      commissionPercent: 20,
      status: "published",
      isFeatured: true,
      startingPrice: 4899,
      avgRating: 4.9,
      reviewCount: 98,
      seo: {
        metaTitle: "Bandra Heritage Sea Boutique | Boutique Stays in Bandra West Mumbai",
        metaDescription: "Experience bespoke boutique luxury in Bandra West, Mumbai. Steps from Carter Road and Pali Hill with rooftop ocean views and couple-friendly rooms.",
        keywords: ["bandra hotels", "boutique hotel pali hill", "couple friendly bandra"],
      },
      rooms: [
        {
          name: "Heritage Studio Suite",
          description: "Elegantly styled 320 sq.ft studio with private sit-out balcony and custom artisan decor.",
          maxGuests: 2,
          bedType: "1 Queen Bed",
          sizeSqft: 320,
          amenities: ["Free Wi-Fi", "Private Balcony", "Smart TV with Netflix", "Pour-over Coffee Kit"],
          photos: ["https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=800&q=80"],
          basePrice: 4899,
          taxesPercent: 12,
          mealPlans: ["Room Only", "Artisan Breakfast Included"],
          totalRooms: 8,
        },
      ],
    },
    {
      name: "The Sovereign Suites BKC",
      slug: "the-sovereign-suites-bkc",
      city: "Mumbai",
      areaId: areaMap["bkc"]._id,
      address: "G Block, BKC Road, Opposite Jio World Centre, Bandra Kurla Complex, Mumbai 400051",
      geo: {
        type: "Point",
        coordinates: [72.8687, 19.0657],
      },
      starRating: 5,
      shortDescription: "Premier corporate luxury hotel across from Jio World Centre & US Consulate. Features executive boardrooms and Olympic-sized lap pool.",
      fullDescription: `The Sovereign Suites BKC commands an unrivaled position in Mumbai's international financial district. Built specifically for high-level executives, conference delegates, and visa travelers, the property merges contemporary architectural sleekness with impeccable business services. Revel in high-speed 500Mbps optical Wi-Fi, ergonomic Herman Miller work desks, soundproof acoustic architecture, and fine dining at our signature pan-Asian restaurant.`,
      amenities: [
        "Free High-Speed Wi-Fi (500 Mbps)",
        "Walking Distance to Jio World & NMACC",
        "Business Center & Boardrooms",
        "Olympic Lap Pool",
        "Couple Friendly",
        "Valet Parking",
        "24/7 Fitness Center",
      ],
      photos: [
        {
          url: "https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1200&q=80",
          alt: "The Sovereign Suites BKC Exterior",
          order: 1,
          isCover: true,
        },
        {
          url: "https://images.unsplash.com/photo-1591088398332-8a7791972843?auto=format&fit=crop&w=1200&q=80",
          alt: "Executive Business Suite",
          order: 2,
        },
      ],
      policies: {
        checkIn: "14:00",
        checkOut: "12:00",
        cancellation: "Free cancellation up to 24 hours prior to check-in.",
        coupleFriendly: true,
        idRequired: "Government Photo ID mandatory.",
        pets: false,
      },
      landmarksNearby: [
        { name: "Jio World Convention Centre", distanceKm: 0.3 },
        { name: "US Consulate General", distanceKm: 0.8 },
        { name: "NMACC", distanceKm: 0.4 },
      ],
      contactPhone: "+91 22 4000 5500",
      commissionPercent: 20,
      status: "published",
      isFeatured: true,
      startingPrice: 6999,
      avgRating: 4.92,
      reviewCount: 167,
      seo: {
        metaTitle: "The Sovereign Suites BKC | 5-Star Business Hotel near Jio World",
        metaDescription: "Reserve executive rooms at The Sovereign Suites BKC Mumbai. Across from Jio World Centre & US Consulate with meeting rooms, lap pool, and best rates.",
        keywords: ["hotels in bkc", "business hotel mumbai", "jio world convention centre hotel"],
      },
      rooms: [
        {
          name: "Executive Premier King",
          description: "420 sq.ft high-floor room with ergonomic workstation, king posturepedic bed, and automated climate controls.",
          maxGuests: 2,
          bedType: "1 King Bed",
          sizeSqft: 420,
          amenities: ["High Speed 500 Mbps Wi-Fi", "Workstation", "Nespresso Machine", "Rain Shower", "Ironing Station"],
          photos: ["https://images.unsplash.com/photo-1591088398332-8a7791972843?auto=format&fit=crop&w=800&q=80"],
          basePrice: 6999,
          taxesPercent: 18,
          mealPlans: ["Room Only", "Gourmet Buffet Breakfast"],
          totalRooms: 20,
        },
      ],
    },
    {
      name: "Juhu Sands Beachfront Retreat",
      slug: "juhu-sands-beachfront-retreat",
      city: "Mumbai",
      areaId: areaMap["juhu"]._id,
      address: "Juhu Tara Road, Direct Beach Access, Juhu, Mumbai 400049",
      geo: {
        type: "Point",
        coordinates: [72.8264, 19.0988],
      },
      starRating: 5,
      shortDescription: "Direct beach access on Juhu shore. Experience Arabian Sea sunsets, infinity beachfront pool, and coastal seafood dining.",
      fullDescription: `Where the golden shores of Juhu meet refined luxury, Juhu Sands Beachfront Retreat offers an unforgettable coastal escape within Mumbai. Wake up to the soothing rhythm of ocean waves, step straight onto the private beach access boardwalk, and spend sun-drenched afternoons by the infinity pool. Our renowned chef crafts fresh coastal delicacies while our spa specialists offer invigorating sea-salt scrubs.`,
      amenities: [
        "Direct Juhu Beach Access",
        "Infinity Oceanfront Pool",
        "Free High-Speed Wi-Fi",
        "Coastal Seafood Restaurant",
        "Ayurvedic Spa & Jacuzzi",
        "Couple Friendly",
        "24/7 Room Service",
      ],
      photos: [
        {
          url: "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=80",
          alt: "Juhu Sands Oceanfront Hotel",
          order: 1,
          isCover: true,
        },
        {
          url: "https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1200&q=80",
          alt: "Ocean View Luxury Room",
          order: 2,
        },
      ],
      policies: {
        checkIn: "15:00",
        checkOut: "11:00",
        cancellation: "Free cancellation up to 48 hours prior to check-in.",
        coupleFriendly: true,
        idRequired: "Valid Government ID required at check-in.",
        pets: false,
      },
      landmarksNearby: [
        { name: "Juhu Beach Boardwalk", distanceKm: 0.1 },
        { name: "Prithvi Theatre", distanceKm: 1.1 },
        { name: "Mumbai Domestic Airport T1", distanceKm: 4.8 },
      ],
      contactPhone: "+91 22 2618 3344",
      commissionPercent: 20,
      status: "published",
      isFeatured: true,
      startingPrice: 6299,
      avgRating: 4.88,
      reviewCount: 114,
      seo: {
        metaTitle: "Juhu Sands Beachfront Retreat | Luxury Hotel on Juhu Beach Mumbai",
        metaDescription: "Stay on the beach in Juhu, Mumbai. Ocean-facing rooms, infinity pool, direct beach access, and authentic coastal dining with manual booking confirmation.",
        keywords: ["juhu beach hotels", "sea facing hotels mumbai", "juhu luxury resort"],
      },
      rooms: [
        {
          name: "Sea View Sun Terrace Room",
          description: "360 sq.ft ocean-facing room featuring private sun balcony with uninterrupted sunset views of the Arabian Sea.",
          maxGuests: 2,
          bedType: "1 King Bed",
          sizeSqft: 360,
          amenities: ["Ocean View Balcony", "Free Wi-Fi", "Minibar", "Luxury Toiletries", "Coffee Machine"],
          photos: ["https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=800&q=80"],
          basePrice: 6299,
          taxesPercent: 12,
          mealPlans: ["Room Only", "Seaside Breakfast Included"],
          totalRooms: 12,
        },
      ],
    },
    {
      name: "The Imperial Pavilion Colaba",
      slug: "the-imperial-pavilion-colaba",
      city: "Mumbai",
      areaId: areaMap["colaba"]._id,
      address: "B.K. Boman Behram Marg, Behind Taj Mahal Palace, Colaba, Mumbai 400001",
      geo: {
        type: "Point",
        coordinates: [72.8147, 18.9067],
      },
      starRating: 5,
      shortDescription: "Historic luxury manor 200 meters from Gateway of India. Victorian high ceilings, crystal chandeliers, and English afternoon tea.",
      fullDescription: `The Imperial Pavilion Colaba captures the golden romantic era of Bombay. Situated a gentle 3-minute walk from the Gateway of India and Arabian Sea harbor, this boutique heritage manor features soaring 14-foot high ceilings, restored Burma teakwood staircases, antique brass fittings, and curated black-and-white colonial photography. Indulge in classic High Tea at 'The Viceroy Lounge' before setting out to explore the bustling art galleries of South Mumbai.`,
      amenities: [
        "Walk to Gateway of India (3 mins)",
        "Free High-Speed Wi-Fi",
        "Heritage Architecture & Decor",
        "Viceroy High Tea Lounge",
        "Couple Friendly",
        "24/7 Butler & Concierge",
        "Fine Dining Restaurant",
      ],
      photos: [
        {
          url: "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1200&q=80",
          alt: "The Imperial Pavilion Colaba Exterior",
          order: 1,
          isCover: true,
        },
        {
          url: "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80",
          alt: "Heritage Grand Bedroom",
          order: 2,
        },
      ],
      policies: {
        checkIn: "14:00",
        checkOut: "12:00",
        cancellation: "Free cancellation up to 24 hours prior to check-in.",
        coupleFriendly: true,
        idRequired: "Valid Passport or National ID required.",
        pets: false,
      },
      landmarksNearby: [
        { name: "Gateway of India", distanceKm: 0.2 },
        { name: "Colaba Causeway", distanceKm: 0.4 },
        { name: "Marine Drive", distanceKm: 2.1 },
      ],
      contactPhone: "+91 22 2288 9900",
      commissionPercent: 20,
      status: "published",
      isFeatured: true,
      startingPrice: 5999,
      avgRating: 4.87,
      reviewCount: 136,
      seo: {
        metaTitle: "The Imperial Pavilion Colaba | Heritage Hotel near Gateway of India",
        metaDescription: "Stay in colonial luxury at The Imperial Pavilion Colaba. 200m from Gateway of India with Victorian architecture, high tea lounge, and best verified rates.",
        keywords: ["colaba hotels", "heritage hotel south mumbai", "hotels near gateway of india"],
      },
      rooms: [
        {
          name: "Victorian Heritage Chamber",
          description: "Classic 350 sq.ft room with high timber ceilings, four-poster bed, clawfoot bathtub, and heirloom furnishings.",
          maxGuests: 2,
          bedType: "1 Four-Poster King Bed",
          sizeSqft: 350,
          amenities: ["Free Wi-Fi", "Clawfoot Bathtub", "Afternoon Tea Included", "Smart TV", "Safe"],
          photos: ["https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=80"],
          basePrice: 5999,
          taxesPercent: 12,
          mealPlans: ["Room Only", "English & Indian Breakfast Included"],
          totalRooms: 10,
        },
      ],
    },
  ];

  const createdHotels: any[] = [];
  const createdRooms: any[] = [];

  for (const h of hotelsData) {
    const { rooms, ...hotelFields } = h;
    const hotelDoc: any = await Hotel.create({
      ...hotelFields,
      verificationStatus: "verified",
      documents: [
        {
          type: "gst",
          name: "GST Registration Certificate",
          fileUrl: "https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=800&q=80",
          uploadedAt: new Date(),
          status: "verified",
        },
        {
          type: "trade_license",
          name: "Municipal Lodging License",
          fileUrl: "https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=800&q=80",
          uploadedAt: new Date(),
          status: "verified",
        },
        {
          type: "owner_id",
          name: "Owner Aadhaar & PAN Card",
          fileUrl: "https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=800&q=80",
          uploadedAt: new Date(),
          status: "verified",
        },
        {
          type: "bank_cheque",
          name: "Bank Payout Cancelled Cheque",
          fileUrl: "https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=800&q=80",
          uploadedAt: new Date(),
          status: "verified",
        },
      ],
    } as any);
    createdHotels.push(hotelDoc);

    // Update area hotelCount
    await Area.findByIdAndUpdate(hotelDoc.areaId, { $inc: { hotelCount: 1 } });

    for (const r of rooms) {
      const roomDoc = await Room.create({
        ...r,
        hotelId: hotelDoc._id,
      });
      createdRooms.push(roomDoc);
    }
  }

  console.log(`Seeded ${createdHotels.length} luxury hotels and ${createdRooms.length} room types.`);

  // Create Sample Hotelier Partner Account
  const partnerPassword = await bcrypt.hash("Partner@123456", 12);
  const samplePartner = await User.create({
    name: "Vikram Singhania (Hotel Partner)",
    email: "partner@andherigrand.com",
    phone: "+91 98200 99887",
    passwordHash: partnerPassword,
    role: "hotelier",
    hotelId: createdHotels[0]._id,
    businessName: createdHotels[0].name,
    emailVerified: new Date(),
  });

  await Hotel.findByIdAndUpdate(createdHotels[0]._id, {
    ownerId: samplePartner._id,
  });

  console.log("Created Sample Hotel Partner:", samplePartner.email, "(Password: Partner@123456)");

  // 4. Seed Sample Bookings (including Overnight & Hourly Stays)
  console.log("Seeding sample bookings...");
  const sampleBooking1 = await Booking.create({
    bookingCode: "MB-2026-1001",
    userId: sampleCustomer._id,
    hotelId: createdHotels[0]._id,
    roomId: createdRooms[0]._id,
    guest: {
      name: "Rahul Sharma",
      phone: "+91 98765 43210",
      email: "rahul@example.com",
    },
    checkIn: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), // In 2 days
    checkOut: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000), // 2 nights
    nights: 2,
    rooms: 1,
    adults: 2,
    children: 0,
    specialRequests: "Arriving on flight AI-602 at 11:30 AM. Kindly arrange airport shuttle pickup if possible.",
    totalAmount: 10998,
    commissionPercent: 20,
    commissionAmount: 2199.6,
    hotelPayable: 8798.4,
    status: "confirmed",
    statusHistory: [
      {
        status: "requested",
        changedBy: "Guest (Website)",
        note: "Booking request submitted online",
        timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000),
      },
      {
        status: "confirmed",
        changedBy: "Admin Concierge",
        note: "Spoke with Hotel Front Desk Manager Rajesh. Room blocked and shuttle noted.",
        timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000),
      },
    ],
    adminNotes: "Confirmed with hotel front desk. Guest requested early check-in shuttle.",
    commissionStatus: "pending",
    source: "website",
  });

  const sampleBooking2 = await Booking.create({
    bookingCode: "MB-2026-1002",
    hotelId: createdHotels[1]._id,
    roomId: createdRooms[2]._id,
    guest: {
      name: "Pooja Malhotra",
      phone: "+91 98111 22334",
      email: "pooja.m@example.com",
    },
    checkIn: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
    checkOut: new Date(Date.now() + 6 * 24 * 60 * 60 * 1000),
    nights: 1,
    rooms: 1,
    adults: 2,
    children: 0,
    specialRequests: "Quiet corner room requested on higher floor.",
    totalAmount: 4899,
    commissionPercent: 20,
    commissionAmount: 979.8,
    hotelPayable: 3919.2,
    status: "requested",
    statusHistory: [
      {
        status: "requested",
        changedBy: "Guest (Website)",
        note: "Initial booking request",
        timestamp: new Date(),
      },
    ],
    adminNotes: "Needs verification call with hotel manager tomorrow morning.",
    commissionStatus: "pending",
    source: "website",
  });

  const sampleBooking3 = await Booking.create({
    bookingCode: "MB-2026-1003",
    hotelId: createdHotels[0]._id,
    roomId: createdRooms[0]._id,
    stayType: "hourly",
    hours: 4,
    timeSlot: "11:00 AM – 03:00 PM (4 Hours)",
    guest: {
      name: "Amit Deshmukh",
      phone: "+91 98333 44556",
      email: "amit.d@example.com",
    },
    checkIn: new Date(),
    checkOut: new Date(),
    nights: 0,
    rooms: 1,
    adults: 2,
    children: 0,
    specialRequests: "Airport transit layover between flights. Quiet room requested.",
    totalAmount: 1499,
    commissionPercent: 20,
    commissionAmount: 299.8,
    hotelPayable: 1199.2,
    status: "confirmed",
    statusHistory: [
      {
        status: "confirmed",
        changedBy: "Front Desk Manager",
        note: "Confirmed 4-hour micro-stay transit booking",
        timestamp: new Date(),
      },
    ],
    adminNotes: "4-hour micro-stay booking verified.",
    commissionStatus: "pending",
    source: "website",
  });

  console.log(`Seeded bookings ${sampleBooking1.bookingCode}, ${sampleBooking2.bookingCode}, and ${sampleBooking3.bookingCode}`);
  console.log("Seeding completed successfully!");

  await mongoose.disconnect();
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seeding failed with error:", err);
  process.exit(1);
});
