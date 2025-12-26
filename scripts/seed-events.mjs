import mysql from 'mysql2/promise';

const DATABASE_URL = process.env.DATABASE_URL;

if (!DATABASE_URL) {
  console.error('DATABASE_URL environment variable is required');
  process.exit(1);
}

// Real comedy venues across the US
const venues = [
  { name: "The Comedy Store", city: "Los Angeles", state: "CA", address: "8433 Sunset Blvd", lat: 34.0907, lng: -118.3869, capacity: 450 },
  { name: "The Laugh Factory", city: "Los Angeles", state: "CA", address: "8001 Sunset Blvd", lat: 34.0975, lng: -118.3625, capacity: 350 },
  { name: "The Improv", city: "Hollywood", state: "CA", address: "8162 Melrose Ave", lat: 34.0833, lng: -118.3667, capacity: 380 },
  { name: "Comedy Cellar", city: "New York", state: "NY", address: "117 MacDougal St", lat: 40.7295, lng: -74.0003, capacity: 200 },
  { name: "Gotham Comedy Club", city: "New York", state: "NY", address: "208 W 23rd St", lat: 40.7437, lng: -73.9936, capacity: 300 },
  { name: "Caroline's on Broadway", city: "New York", state: "NY", address: "1626 Broadway", lat: 40.7614, lng: -73.9836, capacity: 300 },
  { name: "The Stand", city: "New York", state: "NY", address: "116 E 16th St", lat: 40.7356, lng: -73.9875, capacity: 200 },
  { name: "Zanies Comedy Club", city: "Chicago", state: "IL", address: "1548 N Wells St", lat: 41.9103, lng: -87.6345, capacity: 250 },
  { name: "The Second City", city: "Chicago", state: "IL", address: "1616 N Wells St", lat: 41.9114, lng: -87.6345, capacity: 300 },
  { name: "Laugh Boston", city: "Boston", state: "MA", address: "425 Summer St", lat: 42.3467, lng: -71.0456, capacity: 350 },
  { name: "Helium Comedy Club", city: "Philadelphia", state: "PA", address: "2031 Sansom St", lat: 39.9511, lng: -75.1725, capacity: 300 },
  { name: "Punchline Comedy Club", city: "Atlanta", state: "GA", address: "3652 Roswell Rd", lat: 33.8561, lng: -84.3556, capacity: 400 },
  { name: "Cap City Comedy Club", city: "Austin", state: "TX", address: "8120 Research Blvd", lat: 30.3567, lng: -97.7189, capacity: 350 },
  { name: "Addison Improv", city: "Dallas", state: "TX", address: "4980 Belt Line Rd", lat: 32.9517, lng: -96.8289, capacity: 400 },
  { name: "Houston Improv", city: "Houston", state: "TX", address: "7620 Katy Fwy", lat: 29.7833, lng: -95.4667, capacity: 450 },
  { name: "Cobbs Comedy Club", city: "San Francisco", state: "CA", address: "915 Columbus Ave", lat: 37.8033, lng: -122.4117, capacity: 400 },
  { name: "Punch Line Sacramento", city: "Sacramento", state: "CA", address: "2100 Arden Way", lat: 38.5967, lng: -121.4089, capacity: 300 },
  { name: "Comedy Works", city: "Denver", state: "CO", address: "1226 15th St", lat: 39.7478, lng: -104.9956, capacity: 350 },
  { name: "Acme Comedy Company", city: "Minneapolis", state: "MN", address: "708 N 1st St", lat: 44.9867, lng: -93.2667, capacity: 250 },
  { name: "Funny Bone", city: "Columbus", state: "OH", address: "145 Easton Town Center", lat: 40.0517, lng: -82.9156, capacity: 400 },
  { name: "Hilarities 4th Street Theatre", city: "Cleveland", state: "OH", address: "2035 E 4th St", lat: 41.4989, lng: -81.6878, capacity: 400 },
  { name: "Mark Ridley's Comedy Castle", city: "Detroit", state: "MI", address: "310 S Troy St", lat: 42.5467, lng: -83.1789, capacity: 350 },
  { name: "The Comedy Zone", city: "Charlotte", state: "NC", address: "900 NC Music Factory Blvd", lat: 35.2267, lng: -80.8489, capacity: 400 },
  { name: "Wiseguys Comedy Club", city: "Salt Lake City", state: "UT", address: "194 S 400 W", lat: 40.7633, lng: -111.9017, capacity: 300 },
  { name: "Tempe Improv", city: "Phoenix", state: "AZ", address: "930 E University Dr", lat: 33.4217, lng: -111.9367, capacity: 400 },
  { name: "The Comedy Club of Jacksonville", city: "Jacksonville", state: "FL", address: "11000 Beach Blvd", lat: 30.2867, lng: -81.5156, capacity: 350 },
  { name: "Miami Improv", city: "Miami", state: "FL", address: "5700 Seminole Way", lat: 26.0267, lng: -80.3089, capacity: 400 },
  { name: "Tampa Improv", city: "Tampa", state: "FL", address: "1600 E 8th Ave", lat: 27.9617, lng: -82.4489, capacity: 350 },
  { name: "The Comedy Bar", city: "Nashville", state: "TN", address: "2200 8th Ave S", lat: 36.1367, lng: -86.7856, capacity: 250 },
  { name: "Spokane Comedy Club", city: "Spokane", state: "WA", address: "315 W Sprague Ave", lat: 47.6533, lng: -117.4267, capacity: 300 },
  { name: "Tacoma Comedy Club", city: "Seattle", state: "WA", address: "933 Market St", lat: 47.2533, lng: -122.4389, capacity: 350 },
  { name: "Helium Comedy Club Portland", city: "Portland", state: "OR", address: "1510 SE 9th Ave", lat: 45.5117, lng: -122.6556, capacity: 300 },
  { name: "The Punchline", city: "Sacramento", state: "CA", address: "2100 Arden Way", lat: 38.5967, lng: -121.4089, capacity: 300 },
  { name: "San Jose Improv", city: "San Jose", state: "CA", address: "62 S 2nd St", lat: 37.3333, lng: -121.8889, capacity: 350 },
  { name: "Ontario Improv", city: "Ontario", state: "CA", address: "4555 Mills Circle", lat: 34.0667, lng: -117.5589, capacity: 400 },
  { name: "Irvine Improv", city: "Irvine", state: "CA", address: "527 Spectrum Center Dr", lat: 33.6517, lng: -117.7489, capacity: 400 },
];

// Generate dates for the next 6 months
function generateEventDates(count) {
  const dates = [];
  const now = new Date();
  for (let i = 0; i < count; i++) {
    const daysAhead = Math.floor(Math.random() * 180) + 1; // 1-180 days
    const date = new Date(now);
    date.setDate(date.getDate() + daysAhead);
    // Set time to evening (7pm, 8pm, 9pm, or 10pm)
    const hours = [19, 20, 21, 22][Math.floor(Math.random() * 4)];
    date.setHours(hours, 0, 0, 0);
    dates.push(date);
  }
  return dates.sort((a, b) => a - b);
}

// Event title templates
const titleTemplates = [
  "{name} Live",
  "{name}: Stand-Up Comedy",
  "An Evening with {name}",
  "{name} Comedy Tour",
  "{name} - Live Stand-Up",
  "{name} Presents",
  "The {name} Experience",
  "{name}: Unfiltered",
  "{name} Live in Concert",
  "{name}: Comedy Night",
];

// Ticket price ranges based on comedian popularity
function getTicketPrice(trendingScore) {
  if (trendingScore >= 90) return Math.floor(Math.random() * 50) + 75; // $75-125
  if (trendingScore >= 80) return Math.floor(Math.random() * 40) + 45; // $45-85
  if (trendingScore >= 70) return Math.floor(Math.random() * 30) + 30; // $30-60
  return Math.floor(Math.random() * 20) + 20; // $20-40
}

async function seedEvents() {
  const connection = await mysql.createConnection(DATABASE_URL);
  
  console.log('Seeding venues...');
  
  // First, add all venues
  for (const venue of venues) {
    try {
      const [existing] = await connection.execute(
        'SELECT id FROM venues WHERE name = ? AND city = ?',
        [venue.name, venue.city]
      );
      
      if (existing.length === 0) {
        const venueSlug = `${venue.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${venue.city.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
        await connection.execute(
          `INSERT INTO venues (name, slug, address, city, state, country, latitude, longitude, capacity)
           VALUES (?, ?, ?, ?, ?, 'USA', ?, ?, ?)`,
          [venue.name, venueSlug, venue.address, venue.city, venue.state, venue.lat, venue.lng, venue.capacity]
        );
        console.log(`Added venue: ${venue.name}`);
      }
    } catch (error) {
      console.error(`Error adding venue ${venue.name}:`, error.message);
    }
  }
  
  // Get all venues with their IDs
  const [venueRows] = await connection.execute('SELECT id, name, city FROM venues');
  const venueMap = {};
  venueRows.forEach(v => {
    venueMap[`${v.name}-${v.city}`] = v.id;
  });
  
  // Get all comedians
  const [comedians] = await connection.execute(
    'SELECT id, name, trendingScore, isUpcoming, isFeatured FROM comedians'
  );
  
  console.log(`\nSeeding events for ${comedians.length} comedians...`);
  
  // Clear existing events
  await connection.execute('DELETE FROM events');
  console.log('Cleared existing events');
  
  let eventCount = 0;
  
  for (const comedian of comedians) {
    // Determine number of events based on popularity
    let numEvents;
    if (comedian.isFeatured) {
      numEvents = Math.floor(Math.random() * 8) + 8; // 8-15 events
    } else if (comedian.isUpcoming) {
      numEvents = Math.floor(Math.random() * 6) + 4; // 4-9 events
    } else {
      numEvents = Math.floor(Math.random() * 4) + 2; // 2-5 events
    }
    
    const dates = generateEventDates(numEvents);
    const usedVenues = new Set();
    
    for (const date of dates) {
      // Pick a random venue (avoid duplicates for same comedian)
      let venue;
      let attempts = 0;
      do {
        venue = venues[Math.floor(Math.random() * venues.length)];
        attempts++;
      } while (usedVenues.has(venue.name) && attempts < 10);
      
      usedVenues.add(venue.name);
      
      const venueId = venueMap[`${venue.name}-${venue.city}`];
      if (!venueId) continue;
      
      const title = titleTemplates[Math.floor(Math.random() * titleTemplates.length)]
        .replace('{name}', comedian.name);
      
      const ticketPrice = getTicketPrice(comedian.trendingScore || 70);
      const ticketUrl = `https://www.ticketmaster.com/search?q=${encodeURIComponent(comedian.name)}`;
      
      try {
        const slug = `${comedian.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${venue.city.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${date.getTime()}`;
        await connection.execute(
          `INSERT INTO events (
            title, slug, description, comedianId, venueId, eventDate, minPrice, maxPrice, ticketUrl, isFeatured
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            title,
            slug,
            `Don't miss ${comedian.name} performing live at ${venue.name} in ${venue.city}, ${venue.state}! Get your tickets now for an unforgettable night of comedy.`,
            comedian.id,
            venueId,
            date.getTime(),
            ticketPrice,
            ticketPrice + 30,
            ticketUrl,
            comedian.isFeatured ? 1 : 0
          ]
        );
        eventCount++;
      } catch (error) {
        console.error(`Error adding event for ${comedian.name}:`, error.message);
      }
    }
    
    console.log(`Added ${dates.length} events for ${comedian.name}`);
  }
  
  await connection.end();
  console.log(`\nDone! Added ${eventCount} events across ${venues.length} venues.`);
}

seedEvents().catch(console.error);
