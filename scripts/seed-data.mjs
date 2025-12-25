import 'dotenv/config';
import mysql from 'mysql2/promise';

const DATABASE_URL = process.env.DATABASE_URL;

if (!DATABASE_URL) {
  console.error('DATABASE_URL is not set');
  process.exit(1);
}

const connection = await mysql.createConnection(DATABASE_URL);

// Demo Comedians
const comedians = [
  {
    name: "Dave Chappelle",
    slug: "dave-chappelle",
    bio: "Dave Chappelle is an American stand-up comedian, actor, writer, and producer. He is known for his satirical comedy sketch series Chappelle's Show and his stand-up specials.",
    imageUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop",
    twitterUrl: "https://twitter.com/DaveChappelle",
    instagramUrl: "https://instagram.com/davechappelle",
    youtubeUrl: "https://youtube.com/@DaveChappelle",
    socialScore: 9500,
    trendingScore: 85,
    followerCount: 15000000,
    isVerified: true,
    isFeatured: true,
    isUpcoming: false,
  },
  {
    name: "Ali Wong",
    slug: "ali-wong",
    bio: "Ali Wong is an American stand-up comedian, actress, and writer. She is best known for her Netflix stand-up specials Baby Cobra and Hard Knock Wife.",
    imageUrl: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&h=400&fit=crop",
    twitterUrl: "https://twitter.com/aliwong",
    instagramUrl: "https://instagram.com/aliwong",
    youtubeUrl: null,
    socialScore: 7800,
    trendingScore: 78,
    followerCount: 5000000,
    isVerified: true,
    isFeatured: true,
    isUpcoming: false,
  },
  {
    name: "Hasan Minhaj",
    slug: "hasan-minhaj",
    bio: "Hasan Minhaj is an American comedian, writer, producer, political commentator, actor, and television host. He was the host of the weekly comedy show Patriot Act with Hasan Minhaj.",
    imageUrl: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&h=400&fit=crop",
    twitterUrl: "https://twitter.com/hasanminhaj",
    instagramUrl: "https://instagram.com/hasanminhaj",
    youtubeUrl: "https://youtube.com/@HasanMinhaj",
    socialScore: 8200,
    trendingScore: 82,
    followerCount: 8000000,
    isVerified: true,
    isFeatured: true,
    isUpcoming: false,
  },
  {
    name: "Taylor Tomlinson",
    slug: "taylor-tomlinson",
    bio: "Taylor Tomlinson is an American stand-up comedian and television host. She hosts the late-night talk show After Midnight on CBS.",
    imageUrl: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400&h=400&fit=crop",
    twitterUrl: "https://twitter.com/taylortomlinson",
    instagramUrl: "https://instagram.com/taylortomlinson",
    youtubeUrl: null,
    socialScore: 6500,
    trendingScore: 92,
    followerCount: 2000000,
    isVerified: true,
    isFeatured: true,
    isUpcoming: true,
  },
  {
    name: "Nate Bargatze",
    slug: "nate-bargatze",
    bio: "Nate Bargatze is an American stand-up comedian and actor from Old Hickory, Tennessee. He is known for his clean comedy and has released several Netflix specials.",
    imageUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&h=400&fit=crop",
    twitterUrl: "https://twitter.com/naborgatze",
    instagramUrl: "https://instagram.com/natebargatze",
    youtubeUrl: "https://youtube.com/@NateBargatze",
    socialScore: 7200,
    trendingScore: 88,
    followerCount: 3500000,
    isVerified: true,
    isFeatured: true,
    isUpcoming: false,
  },
  {
    name: "Sam Morril",
    slug: "sam-morril",
    bio: "Sam Morril is an American stand-up comedian based in New York City. He has appeared on Conan, The Late Show with Stephen Colbert, and has multiple comedy specials.",
    imageUrl: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=400&h=400&fit=crop",
    twitterUrl: "https://twitter.com/sammorril",
    instagramUrl: "https://instagram.com/sammorril",
    youtubeUrl: "https://youtube.com/@SamMorril",
    socialScore: 4500,
    trendingScore: 75,
    followerCount: 800000,
    isVerified: true,
    isFeatured: false,
    isUpcoming: true,
  },
  {
    name: "Dulcé Sloan",
    slug: "dulce-sloan",
    bio: "Dulcé Sloan is an American comedian and actress. She is a correspondent on The Daily Show and has performed stand-up on The Tonight Show.",
    imageUrl: "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=400&h=400&fit=crop",
    twitterUrl: "https://twitter.com/dulcesloan",
    instagramUrl: "https://instagram.com/dulcesloan",
    youtubeUrl: null,
    socialScore: 3800,
    trendingScore: 70,
    followerCount: 500000,
    isVerified: true,
    isFeatured: false,
    isUpcoming: true,
  },
  {
    name: "Mark Normand",
    slug: "mark-normand",
    bio: "Mark Normand is an American stand-up comedian from New Orleans. He co-hosts the podcast Tuesdays with Stories! and has released multiple comedy specials.",
    imageUrl: "https://images.unsplash.com/photo-1507591064344-4c6ce005b128?w=400&h=400&fit=crop",
    twitterUrl: "https://twitter.com/marknormand",
    instagramUrl: "https://instagram.com/marknormand",
    youtubeUrl: "https://youtube.com/@MarkNormand",
    socialScore: 5200,
    trendingScore: 80,
    followerCount: 1200000,
    isVerified: true,
    isFeatured: false,
    isUpcoming: true,
  },
  {
    name: "Michelle Wolf",
    slug: "michelle-wolf",
    bio: "Michelle Wolf is an American comedian, writer, producer, and television host. She was a writer and contributor on Late Night with Seth Meyers and The Daily Show.",
    imageUrl: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400&h=400&fit=crop",
    twitterUrl: "https://twitter.com/michelleisawolf",
    instagramUrl: "https://instagram.com/michelleisawolf",
    youtubeUrl: null,
    socialScore: 4100,
    trendingScore: 68,
    followerCount: 900000,
    isVerified: true,
    isFeatured: false,
    isUpcoming: false,
  },
  {
    name: "Ronny Chieng",
    slug: "ronny-chieng",
    bio: "Ronny Chieng is a Malaysian-born American comedian and actor. He is a senior correspondent on The Daily Show and appeared in Crazy Rich Asians.",
    imageUrl: "https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=400&h=400&fit=crop",
    twitterUrl: "https://twitter.com/ronnychieng",
    instagramUrl: "https://instagram.com/ronnychieng",
    youtubeUrl: null,
    socialScore: 5800,
    trendingScore: 76,
    followerCount: 1500000,
    isVerified: true,
    isFeatured: true,
    isUpcoming: false,
  },
];

// Demo Venues
const venues = [
  {
    name: "The Comedy Store",
    slug: "the-comedy-store",
    address: "8433 Sunset Blvd",
    city: "Los Angeles",
    state: "CA",
    country: "USA",
    postalCode: "90069",
    latitude: "34.0907",
    longitude: "-118.3862",
    capacity: 450,
    websiteUrl: "https://thecomedystore.com",
    phone: "(323) 650-6268",
  },
  {
    name: "Comedy Cellar",
    slug: "comedy-cellar",
    address: "117 MacDougal St",
    city: "New York",
    state: "NY",
    country: "USA",
    postalCode: "10012",
    latitude: "40.7299",
    longitude: "-74.0007",
    capacity: 115,
    websiteUrl: "https://comedycellar.com",
    phone: "(212) 254-3480",
  },
  {
    name: "The Laugh Factory",
    slug: "the-laugh-factory",
    address: "8001 Sunset Blvd",
    city: "Los Angeles",
    state: "CA",
    country: "USA",
    postalCode: "90046",
    latitude: "34.0975",
    longitude: "-118.3626",
    capacity: 300,
    websiteUrl: "https://laughfactory.com",
    phone: "(323) 656-1336",
  },
  {
    name: "Zanies Comedy Club",
    slug: "zanies-comedy-club-chicago",
    address: "1548 N Wells St",
    city: "Chicago",
    state: "IL",
    country: "USA",
    postalCode: "60610",
    latitude: "41.9103",
    longitude: "-87.6345",
    capacity: 200,
    websiteUrl: "https://chicago.zanies.com",
    phone: "(312) 337-4027",
  },
  {
    name: "Helium Comedy Club",
    slug: "helium-comedy-club-philly",
    address: "2031 Sansom St",
    city: "Philadelphia",
    state: "PA",
    country: "USA",
    postalCode: "19103",
    latitude: "39.9516",
    longitude: "-75.1734",
    capacity: 325,
    websiteUrl: "https://philadelphia.heliumcomedy.com",
    phone: "(215) 496-9001",
  },
  {
    name: "The Improv",
    slug: "the-improv-dc",
    address: "1140 Connecticut Ave NW",
    city: "Washington",
    state: "DC",
    country: "USA",
    postalCode: "20036",
    latitude: "38.9055",
    longitude: "-77.0377",
    capacity: 400,
    websiteUrl: "https://dcimprov.com",
    phone: "(202) 296-7008",
  },
  {
    name: "Punch Line Comedy Club",
    slug: "punch-line-sf",
    address: "444 Battery St",
    city: "San Francisco",
    state: "CA",
    country: "USA",
    postalCode: "94111",
    latitude: "37.7954",
    longitude: "-122.4003",
    capacity: 225,
    websiteUrl: "https://punchlinecomedyclub.com",
    phone: "(415) 397-7573",
  },
  {
    name: "Cap City Comedy Club",
    slug: "cap-city-comedy-austin",
    address: "8120 Research Blvd",
    city: "Austin",
    state: "TX",
    country: "USA",
    postalCode: "78758",
    latitude: "30.3589",
    longitude: "-97.7192",
    capacity: 300,
    websiteUrl: "https://capcitycomedy.com",
    phone: "(512) 467-2333",
  },
];

async function seedData() {
  console.log('Starting to seed demo data...');

  try {
    // Insert comedians
    console.log('Inserting comedians...');
    for (const comedian of comedians) {
      await connection.execute(
        `INSERT INTO comedians (name, slug, bio, imageUrl, twitterUrl, instagramUrl, youtubeUrl, socialScore, trendingScore, followerCount, isVerified, isFeatured, isUpcoming) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE name = name`,
        [
          comedian.name,
          comedian.slug,
          comedian.bio,
          comedian.imageUrl,
          comedian.twitterUrl,
          comedian.instagramUrl,
          comedian.youtubeUrl,
          comedian.socialScore,
          comedian.trendingScore,
          comedian.followerCount,
          comedian.isVerified,
          comedian.isFeatured,
          comedian.isUpcoming,
        ]
      );
    }
    console.log(`Inserted ${comedians.length} comedians`);

    // Insert venues
    console.log('Inserting venues...');
    for (const venue of venues) {
      await connection.execute(
        `INSERT INTO venues (name, slug, address, city, state, country, postalCode, latitude, longitude, capacity, websiteUrl, phone) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE name = name`,
        [
          venue.name,
          venue.slug,
          venue.address,
          venue.city,
          venue.state,
          venue.country,
          venue.postalCode,
          venue.latitude,
          venue.longitude,
          venue.capacity,
          venue.websiteUrl,
          venue.phone,
        ]
      );
    }
    console.log(`Inserted ${venues.length} venues`);

    // Get inserted comedians and venues for creating events
    const [comedianRows] = await connection.execute('SELECT id, name, slug FROM comedians');
    const [venueRows] = await connection.execute('SELECT id, name, city FROM venues');

    // Create events
    console.log('Inserting events...');
    const now = Date.now();
    const day = 24 * 60 * 60 * 1000;
    
    const events = [
      { comedianIdx: 0, venueIdx: 0, daysFromNow: 7, title: "Dave Chappelle: Live at The Comedy Store", price: [75, 150], featured: true },
      { comedianIdx: 0, venueIdx: 1, daysFromNow: 14, title: "Dave Chappelle: NYC Special", price: [85, 175], featured: true },
      { comedianIdx: 1, venueIdx: 0, daysFromNow: 10, title: "Ali Wong: Don Wong Tour", price: [55, 120], featured: true },
      { comedianIdx: 1, venueIdx: 6, daysFromNow: 21, title: "Ali Wong: SF Homecoming", price: [60, 130], featured: false },
      { comedianIdx: 2, venueIdx: 1, daysFromNow: 5, title: "Hasan Minhaj: Off With His Head", price: [45, 95], featured: true },
      { comedianIdx: 2, venueIdx: 5, daysFromNow: 18, title: "Hasan Minhaj: DC Special", price: [50, 100], featured: false },
      { comedianIdx: 3, venueIdx: 2, daysFromNow: 3, title: "Taylor Tomlinson: Have It All Tour", price: [35, 75], featured: true },
      { comedianIdx: 3, venueIdx: 3, daysFromNow: 12, title: "Taylor Tomlinson: Chicago Night", price: [40, 80], featured: false },
      { comedianIdx: 4, venueIdx: 7, daysFromNow: 8, title: "Nate Bargatze: The Be Funny Tour", price: [45, 90], featured: true },
      { comedianIdx: 4, venueIdx: 4, daysFromNow: 22, title: "Nate Bargatze: Philly Show", price: [50, 95], featured: false },
      { comedianIdx: 5, venueIdx: 1, daysFromNow: 2, title: "Sam Morril: Class Act Tour", price: [25, 50], featured: false },
      { comedianIdx: 5, venueIdx: 0, daysFromNow: 15, title: "Sam Morril: LA Laughs", price: [30, 55], featured: false },
      { comedianIdx: 6, venueIdx: 5, daysFromNow: 6, title: "Dulcé Sloan: Live in DC", price: [30, 60], featured: false },
      { comedianIdx: 7, venueIdx: 1, daysFromNow: 4, title: "Mark Normand: Out to Lunch Tour", price: [28, 55], featured: true },
      { comedianIdx: 7, venueIdx: 3, daysFromNow: 16, title: "Mark Normand: Chicago Comedy", price: [32, 60], featured: false },
      { comedianIdx: 8, venueIdx: 2, daysFromNow: 9, title: "Michelle Wolf: It's Great to Be Here", price: [35, 70], featured: false },
      { comedianIdx: 9, venueIdx: 6, daysFromNow: 11, title: "Ronny Chieng: The Hope You Get Rich Tour", price: [40, 85], featured: true },
      { comedianIdx: 9, venueIdx: 1, daysFromNow: 25, title: "Ronny Chieng: NYC Nights", price: [45, 90], featured: false },
    ];

    for (const event of events) {
      const comedian = comedianRows[event.comedianIdx];
      const venue = venueRows[event.venueIdx];
      const eventDate = now + (event.daysFromNow * day);
      const slug = event.title.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + Date.now();
      
      await connection.execute(
        `INSERT INTO events (title, slug, description, comedianId, venueId, eventDate, ticketUrl, ticketProvider, minPrice, maxPrice, ageRestriction, isFeatured, isSoldOut, ticketsAvailable) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          event.title,
          slug,
          `Join ${comedian.name} for an unforgettable night of comedy at ${venue.name} in ${venue.city}. This show is part of their latest tour and promises to deliver non-stop laughs.`,
          comedian.id,
          venue.id,
          eventDate,
          `https://www.ticketmaster.com/event/${Math.random().toString(36).substr(2, 9)}`,
          'Ticketmaster',
          event.price[0].toString(),
          event.price[1].toString(),
          '18+',
          event.featured,
          false,
          true,
        ]
      );
    }
    console.log(`Inserted ${events.length} events`);

    console.log('Demo data seeded successfully!');
  } catch (error) {
    console.error('Error seeding data:', error);
  } finally {
    await connection.end();
  }
}

seedData();
