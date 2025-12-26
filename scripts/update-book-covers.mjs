import mysql from 'mysql2/promise';

const DATABASE_URL = process.env.DATABASE_URL;

if (!DATABASE_URL) {
  console.error('DATABASE_URL environment variable is required');
  process.exit(1);
}

// Updated book data with local image paths
const comedianBooks = {
  'kevin-hart': JSON.stringify([
    {
      title: "I Can't Make This Up: Life Lessons",
      coverUrl: "/books/kevin-hart-cant-make-this-up.jpg",
      amazonUrl: "https://www.amazon.com/Cant-Make-This-Up-Lessons/dp/1501155563",
      year: 2017,
      type: "book"
    },
    {
      title: "The Decision: Overcoming Today's BS for Tomorrow's Success",
      coverUrl: "/books/kevin-hart-the-decision.jpg",
      amazonUrl: "https://www.amazon.com/Decision-Overcoming-Todays-Tomorrows-Success/dp/1982132566",
      year: 2020,
      type: "book"
    }
  ]),
  'ali-wong': JSON.stringify([
    {
      title: "Dear Girls: Intimate Tales, Untold Secrets & Advice for Living Your Best Life",
      coverUrl: "/books/ali-wong-dear-girls.jpg",
      amazonUrl: "https://www.amazon.com/Dear-Girls-Intimate-Secrets-Living/dp/0525508961",
      year: 2019,
      type: "book"
    }
  ]),
  'nate-bargatze': JSON.stringify([
    {
      title: "Big Dumb Eyes: Stories from a Simpler Mind",
      coverUrl: "/books/nate-bargatze-big-dumb-eyes.jpg",
      amazonUrl: "https://www.amazon.com/Big-Dumb-Eyes-Nate-Bargatze/dp/0593713389",
      year: 2024,
      type: "book"
    }
  ]),
  'tig-notaro': JSON.stringify([
    {
      title: "I'm Just a Person",
      coverUrl: "/books/tig-notaro-im-just-a-person.jpg",
      amazonUrl: "https://www.amazon.com/Im-Just-Person-Tig-Notaro/dp/0062266640",
      year: 2016,
      type: "book"
    }
  ])
};

async function updateBookCovers() {
  const connection = await mysql.createConnection(DATABASE_URL);
  
  console.log('Updating book cover URLs...');
  
  for (const [slug, booksJson] of Object.entries(comedianBooks)) {
    try {
      await connection.execute(
        `UPDATE comedians SET books = ? WHERE slug = ?`,
        [booksJson, slug]
      );
      console.log(`Updated books for ${slug}`);
    } catch (error) {
      console.error(`Error updating ${slug}:`, error.message);
    }
  }
  
  await connection.end();
  console.log('Done updating book covers!');
}

updateBookCovers().catch(console.error);
