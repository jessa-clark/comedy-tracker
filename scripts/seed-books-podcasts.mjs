// Seed script to add books, podcasts, and TV specials to existing comedians
import mysql from 'mysql2/promise';

const DATABASE_URL = process.env.DATABASE_URL;

if (!DATABASE_URL) {
  console.error('DATABASE_URL environment variable is required');
  process.exit(1);
}

// Books data for comedians
const comedianBooks = {
  'kevin-hart': [
    {
      title: "I Can't Make This Up: Life Lessons",
      coverUrl: "https://m.media-amazon.com/images/I/51Zy+QzHwjL._SY445_SX342_.jpg",
      amazonUrl: "https://www.amazon.com/Cant-Make-This-Up-Lessons/dp/1501155563",
      year: 2017,
      type: "book"
    },
    {
      title: "The Decision: Overcoming Today's BS for Tomorrow's Success",
      coverUrl: "https://m.media-amazon.com/images/I/41+LnJJLxNL._SY445_SX342_.jpg",
      amazonUrl: "https://www.amazon.com/Decision-Overcoming-Todays-Tomorrows-Success/dp/1982132566",
      year: 2020,
      type: "book"
    }
  ],
  'ali-wong': [
    {
      title: "Dear Girls: Intimate Tales, Untold Secrets & Advice for Living Your Best Life",
      coverUrl: "https://m.media-amazon.com/images/I/41Zy+QzHwjL._SY445_SX342_.jpg",
      amazonUrl: "https://www.amazon.com/Dear-Girls-Intimate-Secrets-Living/dp/0525508961",
      year: 2019,
      type: "book"
    }
  ],
  'nate-bargatze': [
    {
      title: "Big Dumb Eyes",
      coverUrl: "https://m.media-amazon.com/images/I/41+LnJJLxNL._SY445_SX342_.jpg",
      amazonUrl: "https://www.amazon.com/Big-Dumb-Eyes-Nate-Bargatze/dp/0593713389",
      year: 2024,
      type: "book"
    }
  ],
  'tig-notaro': [
    {
      title: "I'm Just a Person",
      coverUrl: "https://m.media-amazon.com/images/I/41Zy+QzHwjL._SY445_SX342_.jpg",
      amazonUrl: "https://www.amazon.com/Im-Just-Person-Tig-Notaro/dp/0062266640",
      year: 2016,
      type: "book"
    }
  ]
};

// Podcast data for comedians
const comedianPodcasts = {
  'kevin-hart': {
    podcastName: "Comedy Gold Minds with Kevin Hart",
    podcastUrl: "https://www.siriusxm.com/channels/comedy-gold-minds",
    podcastAppleUrl: "https://podcasts.apple.com/us/podcast/comedy-gold-minds-with-kevin-hart/id1553825398",
    podcastSpotifyUrl: "https://open.spotify.com/show/0mJJqXGPJMPvYbWJlKbXqZ",
    podcastDescription: "Kevin Hart sits down with the biggest names in comedy to discuss their journey, craft, and what makes them laugh."
  },
  'matt-rife': {
    podcastName: "Matt Rife's Problematic",
    podcastUrl: "https://www.youtube.com/@MattRife",
    podcastSpotifyUrl: "https://open.spotify.com/show/problematic",
    podcastDescription: "Matt Rife discusses comedy, life, and everything in between with guests and solo episodes."
  },
  'mark-normand': {
    podcastName: "Tuesdays with Stories!",
    podcastUrl: "https://tuesdayswithstories.com/",
    podcastAppleUrl: "https://podcasts.apple.com/us/podcast/tuesdays-with-stories/id903017644",
    podcastSpotifyUrl: "https://open.spotify.com/show/6Yx4WGj1zZJJqLiGHvEz7o",
    podcastDescription: "Mark Normand and Joe List share hilarious stories from their lives as stand-up comedians in NYC."
  },
  'shane-gillis': {
    podcastName: "Matt and Shane's Secret Podcast",
    podcastUrl: "https://www.patreon.com/MSsecretpod",
    podcastAppleUrl: "https://podcasts.apple.com/us/podcast/matt-and-shanes-secret-podcast/id1177424913",
    podcastSpotifyUrl: "https://open.spotify.com/show/3Uy5dHRBjGTRLXKCZnZCwL",
    podcastDescription: "Shane Gillis and Matt McCusker discuss comedy, current events, and share outrageous stories."
  },
  'stavros-halkias': {
    podcastName: "Stavvy's World",
    podcastUrl: "https://www.patreon.com/stavvysworld",
    podcastAppleUrl: "https://podcasts.apple.com/us/podcast/stavvys-world/id1613152516",
    podcastSpotifyUrl: "https://open.spotify.com/show/4RlTBJiJpJBqVBfMGRkpqN",
    podcastDescription: "Stavros Halkias hosts conversations with comedians, friends, and interesting people."
  },
  'tig-notaro': {
    podcastName: "Don't Ask Tig",
    podcastUrl: "https://www.dontasktig.org/",
    podcastAppleUrl: "https://podcasts.apple.com/us/podcast/dont-ask-tig/id1489024045",
    podcastSpotifyUrl: "https://open.spotify.com/show/3K5Qc8qxJCBLLqwVJgZCsF",
    podcastDescription: "Tig Notaro answers questions from listeners and interviews celebrity guests about life's big and small dilemmas."
  }
};

// TV Specials data
const comedianTvSpecials = {
  'kevin-hart': [
    { title: "I'm a Grown Little Man", year: 2009, network: "Comedy Central", streamingUrl: "" },
    { title: "Seriously Funny", year: 2010, network: "Comedy Central", streamingUrl: "" },
    { title: "Laugh at My Pain", year: 2011, network: "Theatrical", streamingUrl: "" }
  ],
  'ali-wong': [
    { title: "Ali Wong: Baby Cobra", year: 2016, network: "Netflix", streamingUrl: "https://www.netflix.com/title/80101493" },
    { title: "Ali Wong: Hard Knock Wife", year: 2018, network: "Netflix", streamingUrl: "https://www.netflix.com/title/80186940" }
  ],
  'nate-bargatze': [
    { title: "Full Time Magic", year: 2015, network: "Comedy Central", streamingUrl: "" },
    { title: "The Tennessee Kid", year: 2019, network: "Netflix", streamingUrl: "https://www.netflix.com/title/81002880" },
    { title: "The Greatest Average American", year: 2021, network: "Netflix", streamingUrl: "https://www.netflix.com/title/81258746" }
  ],
  'taylor-tomlinson': [
    { title: "Quarter-Life Crisis", year: 2020, network: "Netflix", streamingUrl: "https://www.netflix.com/title/81011598" },
    { title: "Look At You", year: 2022, network: "Netflix", streamingUrl: "https://www.netflix.com/title/81396771" }
  ],
  'tig-notaro': [
    { title: "Boyish Girl Interrupted", year: 2015, network: "HBO", streamingUrl: "https://www.hbo.com/specials/tig-notaro-boyish-girl-interrupted" },
    { title: "Happy To Be Here", year: 2018, network: "Netflix", streamingUrl: "https://www.netflix.com/title/80198943" }
  ]
};

async function seedBooksAndPodcasts() {
  const connection = await mysql.createConnection(DATABASE_URL);
  
  try {
    console.log('Connected to database');
    
    // Update books for each comedian
    for (const [slug, books] of Object.entries(comedianBooks)) {
      const booksJson = JSON.stringify(books);
      await connection.execute(
        'UPDATE comedians SET books = ? WHERE slug = ?',
        [booksJson, slug]
      );
      console.log(`Updated books for ${slug}`);
    }
    
    // Update podcasts for each comedian
    for (const [slug, podcast] of Object.entries(comedianPodcasts)) {
      await connection.execute(
        `UPDATE comedians SET 
          podcastName = ?,
          podcastUrl = ?,
          podcastAppleUrl = ?,
          podcastSpotifyUrl = ?,
          podcastDescription = ?
        WHERE slug = ?`,
        [
          podcast.podcastName,
          podcast.podcastUrl,
          podcast.podcastAppleUrl || null,
          podcast.podcastSpotifyUrl || null,
          podcast.podcastDescription,
          slug
        ]
      );
      console.log(`Updated podcast for ${slug}`);
    }
    
    // Update TV specials for each comedian
    for (const [slug, tvSpecials] of Object.entries(comedianTvSpecials)) {
      const tvSpecialsJson = JSON.stringify(tvSpecials);
      await connection.execute(
        'UPDATE comedians SET tvSpecials = ? WHERE slug = ?',
        [tvSpecialsJson, slug]
      );
      console.log(`Updated TV specials for ${slug}`);
    }
    
    console.log('Successfully seeded books, podcasts, and TV specials!');
  } catch (error) {
    console.error('Error seeding data:', error);
    throw error;
  } finally {
    await connection.end();
  }
}

seedBooksAndPodcasts().catch(console.error);
