import mysql from "mysql2/promise";

const DATABASE_URL = process.env.DATABASE_URL;

// Additional popular comedians to add
const moreComedians = [
  {
    name: "Jerry Seinfeld",
    slug: "jerry-seinfeld",
    bio: "Jerome Allen Seinfeld is an American stand-up comedian, actor, writer, and producer. He is best known for playing a semi-fictionalized version of himself in the sitcom Seinfeld, which he created and wrote with Larry David. The show ran for nine seasons on NBC and became one of the most acclaimed and popular sitcoms of all time.",
    imageUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/9/93/Jerry_Seinfeld_2016_-_2.jpg/440px-Jerry_Seinfeld_2016_-_2.jpg",
    websiteUrl: "https://www.jerryseinfeld.com",
    twitterUrl: "https://twitter.com/JerrySeinfeld",
    instagramUrl: "https://instagram.com/jerryseinfeld",
    youtubeUrl: null,
    tiktokUrl: null,
    facebookUrl: "https://facebook.com/JerrySeinfeld",
    podcastUrl: null,
    podcastName: null,
    imdbUrl: "https://www.imdb.com/name/nm0000632/",
    wikipediaUrl: "https://en.wikipedia.org/wiki/Jerry_Seinfeld",
    netflixUrl: "https://www.netflix.com/title/80106871",
    hometown: "Brooklyn, New York",
    birthYear: 1954,
    debutYear: 1976,
    genres: JSON.stringify(["observational", "absurdist", "everyday life"]),
    specials: JSON.stringify([
      { title: "23 Hours to Kill", year: 2020, platform: "Netflix" },
      { title: "Jerry Before Seinfeld", year: 2017, platform: "Netflix" },
      { title: "I'm Telling You for the Last Time", year: 1998, platform: "HBO" }
    ]),
    awards: JSON.stringify([
      "Emmy Award for Outstanding Comedy Series (1993)",
      "Golden Globe Award for Best Actor (1994)",
      "Screen Actors Guild Award (1995, 1997, 1998)"
    ]),
    featuredVideos: JSON.stringify([
      { id: "dNF6sVurAuI", title: "Jerry Seinfeld Stand-Up" }
    ]),
    isVerified: true,
    isFeatured: true,
    isUpcoming: false,
    socialScore: 8500,
    followerCount: 5000000,
    trendingScore: 78
  },
  {
    name: "Dave Chappelle",
    slug: "dave-chappelle",
    bio: "David Khari Webber Chappelle is an American stand-up comedian, actor, writer, and producer. Known for his satirical comedy sketch series Chappelle's Show, he is widely regarded as one of the greatest stand-up comedians of all time. His Netflix specials have won multiple Grammy Awards.",
    imageUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/4/41/Dave_Chappelle_Tribeca_2014_%28cropped%29.jpg/440px-Dave_Chappelle_Tribeca_2014_%28cropped%29.jpg",
    websiteUrl: "https://www.davechappelle.com",
    twitterUrl: null,
    instagramUrl: "https://instagram.com/davechappelle",
    youtubeUrl: null,
    tiktokUrl: null,
    facebookUrl: null,
    podcastUrl: null,
    podcastName: null,
    imdbUrl: "https://www.imdb.com/name/nm0152638/",
    wikipediaUrl: "https://en.wikipedia.org/wiki/Dave_Chappelle",
    netflixUrl: "https://www.netflix.com/title/80171965",
    hometown: "Washington, D.C.",
    birthYear: 1973,
    debutYear: 1991,
    genres: JSON.stringify(["observational", "political", "racial commentary", "storytelling"]),
    specials: JSON.stringify([
      { title: "The Dreamer", year: 2023, platform: "Netflix" },
      { title: "The Closer", year: 2021, platform: "Netflix" },
      { title: "Sticks & Stones", year: 2019, platform: "Netflix" },
      { title: "Equanimity & The Bird Revelation", year: 2017, platform: "Netflix" }
    ]),
    awards: JSON.stringify([
      "Grammy Award for Best Comedy Album (2018, 2019, 2020)",
      "Emmy Award for Outstanding Variety Special (2017)",
      "Mark Twain Prize for American Humor (2019)"
    ]),
    featuredVideos: JSON.stringify([
      { id: "Mo-ddYhXAZc", title: "Dave Chappelle - Killin' Them Softly" }
    ]),
    isVerified: true,
    isFeatured: true,
    isUpcoming: false,
    socialScore: 9200,
    followerCount: 8000000,
    trendingScore: 88
  },
  {
    name: "Sebastian Maniscalco",
    slug: "sebastian-maniscalco",
    bio: "Sebastian Maniscalco is an American stand-up comedian and actor. Known for his physical comedy and animated delivery, he has been named the highest-grossing comedian in North America. His comedy often focuses on everyday annoyances and Italian-American family life.",
    imageUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c9/Sebastian_Maniscalco_2018.jpg/440px-Sebastian_Maniscalco_2018.jpg",
    websiteUrl: "https://www.sebastianlive.com",
    twitterUrl: "https://twitter.com/SebastianComedy",
    instagramUrl: "https://instagram.com/sebastiancomedy",
    youtubeUrl: "https://www.youtube.com/@SebastianManiscalco",
    tiktokUrl: "https://tiktok.com/@sebastiancomedy",
    facebookUrl: "https://facebook.com/sebastiancomedy",
    podcastUrl: "https://open.spotify.com/show/5xT1RqJKmqMHqJPvPJwJgG",
    podcastName: "The Pete and Sebastian Show",
    imdbUrl: "https://www.imdb.com/name/nm2281332/",
    wikipediaUrl: "https://en.wikipedia.org/wiki/Sebastian_Maniscalco",
    netflixUrl: "https://www.netflix.com/title/81002291",
    hometown: "Arlington Heights, Illinois",
    birthYear: 1973,
    debutYear: 1998,
    genres: JSON.stringify(["observational", "physical", "Italian-American", "family"]),
    specials: JSON.stringify([
      { title: "Is It Me?", year: 2022, platform: "Netflix" },
      { title: "Stay Hungry", year: 2019, platform: "Netflix" },
      { title: "Aren't You Embarrassed?", year: 2014, platform: "Showtime" }
    ]),
    awards: JSON.stringify([
      "Billboard's Comedian of the Year (2018)",
      "Just for Laughs Stand-Up Comedian of the Year (2016)"
    ]),
    featuredVideos: JSON.stringify([
      { id: "Ry5URU-Py2Q", title: "Sebastian Maniscalco - Doorbell" }
    ]),
    isVerified: true,
    isFeatured: true,
    isUpcoming: false,
    socialScore: 8800,
    followerCount: 4500000,
    trendingScore: 82
  },
  {
    name: "Bert Kreischer",
    slug: "bert-kreischer",
    bio: "Albert Kreischer III is an American stand-up comedian, podcaster, and actor. Known as 'The Machine' for a famous story about his college trip to Russia, he is known for performing shirtless and his storytelling style. He hosts multiple popular podcasts including 'Bertcast' and '2 Bears, 1 Cave'.",
    imageUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/8/8c/Bert_Kreischer_2019.jpg/440px-Bert_Kreischer_2019.jpg",
    websiteUrl: "https://www.bertkreischer.com",
    twitterUrl: "https://twitter.com/bertkreischer",
    instagramUrl: "https://instagram.com/bertkreischer",
    youtubeUrl: "https://www.youtube.com/@BertKreischer",
    tiktokUrl: "https://tiktok.com/@bertkreischer",
    facebookUrl: "https://facebook.com/BertKreischer",
    podcastUrl: "https://open.spotify.com/show/5lY4b5PGOvMuOYOjOVEcb9",
    podcastName: "Bertcast",
    imdbUrl: "https://www.imdb.com/name/nm1256532/",
    wikipediaUrl: "https://en.wikipedia.org/wiki/Bert_Kreischer",
    netflixUrl: "https://www.netflix.com/title/81002293",
    hometown: "Tampa, Florida",
    birthYear: 1972,
    debutYear: 1997,
    genres: JSON.stringify(["storytelling", "party", "self-deprecating", "family"]),
    specials: JSON.stringify([
      { title: "Razzle Dazzle", year: 2023, platform: "Netflix" },
      { title: "Hey Big Boy", year: 2020, platform: "Netflix" },
      { title: "Secret Time", year: 2018, platform: "Netflix" }
    ]),
    awards: JSON.stringify([
      "Rolling Stone's 1997 Number One Partier in the Nation"
    ]),
    featuredVideos: JSON.stringify([
      { id: "paG1-lPtIXA", title: "Bert Kreischer - The Machine" }
    ]),
    isVerified: true,
    isFeatured: true,
    isUpcoming: false,
    socialScore: 8200,
    followerCount: 3500000,
    trendingScore: 80
  },
  {
    name: "Trevor Noah",
    slug: "trevor-noah",
    bio: "Trevor Noah is a South African comedian, writer, producer, political commentator, actor, and television host. He was the host of The Daily Show from 2015 to 2022. Known for his insightful political commentary and observations about race, culture, and identity.",
    imageUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/8/80/Trevor_Noah_in_2021.jpg/440px-Trevor_Noah_in_2021.jpg",
    websiteUrl: "https://www.trevornoah.com",
    twitterUrl: "https://twitter.com/Trevornoah",
    instagramUrl: "https://instagram.com/trevornoah",
    youtubeUrl: "https://www.youtube.com/@TrevorNoah",
    tiktokUrl: "https://tiktok.com/@trevornoah",
    facebookUrl: "https://facebook.com/TrevorNoah",
    podcastUrl: "https://open.spotify.com/show/6xkLVfaRWAS6XnlcXDLLvU",
    podcastName: "What Now? with Trevor Noah",
    imdbUrl: "https://www.imdb.com/name/nm1843771/",
    wikipediaUrl: "https://en.wikipedia.org/wiki/Trevor_Noah",
    netflixUrl: "https://www.netflix.com/title/81002289",
    hometown: "Johannesburg, South Africa",
    birthYear: 1984,
    debutYear: 2002,
    genres: JSON.stringify(["political", "observational", "racial commentary", "storytelling"]),
    specials: JSON.stringify([
      { title: "Where Was I", year: 2023, platform: "Netflix" },
      { title: "Son of Patricia", year: 2018, platform: "Netflix" },
      { title: "Afraid of the Dark", year: 2017, platform: "Netflix" }
    ]),
    awards: JSON.stringify([
      "Emmy Award for Outstanding Short Form Variety Series (2017-2022)",
      "NAACP Image Award for Outstanding Talk Series (2017-2022)"
    ]),
    featuredVideos: JSON.stringify([
      { id: "Yphxh5rMTpQ", title: "Trevor Noah - African American" }
    ]),
    isVerified: true,
    isFeatured: true,
    isUpcoming: false,
    socialScore: 9000,
    followerCount: 15000000,
    trendingScore: 85
  },
  {
    name: "Jo Koy",
    slug: "jo-koy",
    bio: "Joseph Glenn Herbert, known professionally as Jo Koy, is an American stand-up comedian. He is known for his comedy about his Filipino-American family and his son. He has released multiple Netflix specials and sold out arenas worldwide.",
    imageUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e4/Jo_Koy_2018.jpg/440px-Jo_Koy_2018.jpg",
    websiteUrl: "https://www.jokoy.com",
    twitterUrl: "https://twitter.com/jaboris",
    instagramUrl: "https://instagram.com/jokoy",
    youtubeUrl: "https://www.youtube.com/@JoKoy",
    tiktokUrl: "https://tiktok.com/@jokoy",
    facebookUrl: "https://facebook.com/jokoy",
    podcastUrl: "https://open.spotify.com/show/4r7QoXxHMRVOVXBVpjTBpt",
    podcastName: "The Koy Pond with Jo Koy",
    imdbUrl: "https://www.imdb.com/name/nm2223881/",
    wikipediaUrl: "https://en.wikipedia.org/wiki/Jo_Koy",
    netflixUrl: "https://www.netflix.com/title/80117780",
    hometown: "Tacoma, Washington",
    birthYear: 1971,
    debutYear: 1994,
    genres: JSON.stringify(["observational", "family", "Filipino-American", "parenting"]),
    specials: JSON.stringify([
      { title: "Live from the Los Angeles Forum", year: 2022, platform: "Netflix" },
      { title: "In His Elements", year: 2020, platform: "Netflix" },
      { title: "Comin' In Hot", year: 2019, platform: "Netflix" }
    ]),
    awards: JSON.stringify([
      "Just for Laughs Stand-Up Comedian of the Year (2018)"
    ]),
    featuredVideos: JSON.stringify([
      { id: "VUBhZBvYNL8", title: "Jo Koy - Filipino Accent" }
    ]),
    isVerified: true,
    isFeatured: true,
    isUpcoming: false,
    socialScore: 7800,
    followerCount: 3000000,
    trendingScore: 75
  },
  {
    name: "Gabriel Iglesias",
    slug: "gabriel-iglesias",
    bio: "Gabriel Jesus Iglesias, also known as 'Fluffy', is an American comedian and actor. He is known for his shows I'm Not Fat... I'm Fluffy and Hot & Fluffy. His comedy focuses on his weight, Hispanic heritage, and personal experiences.",
    imageUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/8/8a/Gabriel_Iglesias_2015.jpg/440px-Gabriel_Iglesias_2015.jpg",
    websiteUrl: "https://www.fluffyguy.com",
    twitterUrl: "https://twitter.com/flaboris",
    instagramUrl: "https://instagram.com/fluffyguy",
    youtubeUrl: "https://www.youtube.com/@GabrielIglesias",
    tiktokUrl: "https://tiktok.com/@fluffyguy",
    facebookUrl: "https://facebook.com/GabrielIglesias",
    podcastUrl: null,
    podcastName: null,
    imdbUrl: "https://www.imdb.com/name/nm0406659/",
    wikipediaUrl: "https://en.wikipedia.org/wiki/Gabriel_Iglesias",
    netflixUrl: "https://www.netflix.com/title/81002290",
    hometown: "San Diego, California",
    birthYear: 1976,
    debutYear: 1997,
    genres: JSON.stringify(["observational", "storytelling", "Hispanic", "self-deprecating"]),
    specials: JSON.stringify([
      { title: "Stadium Fluffy", year: 2022, platform: "Netflix" },
      { title: "One Show Fits All", year: 2019, platform: "Netflix" },
      { title: "I'm Sorry For What I Said When I Was Hungry", year: 2016, platform: "Netflix" }
    ]),
    awards: JSON.stringify([
      "Comedy Central Stand-Up Showdown Winner (2006)"
    ]),
    featuredVideos: JSON.stringify([
      { id: "vKhHwpkL17o", title: "Gabriel Iglesias - Racist Gift Basket" }
    ]),
    isVerified: true,
    isFeatured: true,
    isUpcoming: false,
    socialScore: 8000,
    followerCount: 10000000,
    trendingScore: 77
  },
  {
    name: "John Mulaney",
    slug: "john-mulaney",
    bio: "John Edmund Mulaney is an American stand-up comedian, actor, writer, and producer. He is known for his work as a writer on Saturday Night Live and his Netflix comedy specials. His comedy style features self-deprecating humor and storytelling about his childhood and personal life.",
    imageUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e0/John_Mulaney_in_2018.jpg/440px-John_Mulaney_in_2018.jpg",
    websiteUrl: "https://www.johnmulaney.com",
    twitterUrl: "https://twitter.com/muaboris",
    instagramUrl: "https://instagram.com/johnmulaney",
    youtubeUrl: null,
    tiktokUrl: null,
    facebookUrl: "https://facebook.com/johnmulaney",
    podcastUrl: null,
    podcastName: null,
    imdbUrl: "https://www.imdb.com/name/nm2751387/",
    wikipediaUrl: "https://en.wikipedia.org/wiki/John_Mulaney",
    netflixUrl: "https://www.netflix.com/title/80213658",
    hometown: "Chicago, Illinois",
    birthYear: 1982,
    debutYear: 2004,
    genres: JSON.stringify(["observational", "storytelling", "self-deprecating", "absurdist"]),
    specials: JSON.stringify([
      { title: "Baby J", year: 2023, platform: "Netflix" },
      { title: "John Mulaney & The Sack Lunch Bunch", year: 2019, platform: "Netflix" },
      { title: "Kid Gorgeous at Radio City", year: 2018, platform: "Netflix" },
      { title: "The Comeback Kid", year: 2015, platform: "Netflix" }
    ]),
    awards: JSON.stringify([
      "Emmy Award for Outstanding Writing for a Variety Special (2018)",
      "Primetime Emmy Award for Outstanding Original Music and Lyrics (2011)"
    ]),
    featuredVideos: JSON.stringify([
      { id: "aYIwPu50Fic", title: "John Mulaney - The Salt and Pepper Diner" }
    ]),
    isVerified: true,
    isFeatured: true,
    isUpcoming: false,
    socialScore: 8700,
    followerCount: 4000000,
    trendingScore: 84
  },
  {
    name: "Leanne Morgan",
    slug: "leanne-morgan",
    bio: "Leanne Morgan is an American stand-up comedian from Tennessee. Known for her Southern charm and relatable humor about motherhood, marriage, and everyday life. She gained viral fame through social media and has become one of the top-selling female comedians.",
    imageUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d5/Leanne_Morgan_2023.jpg/440px-Leanne_Morgan_2023.jpg",
    websiteUrl: "https://www.leannemorgan.com",
    twitterUrl: "https://twitter.com/leaboris",
    instagramUrl: "https://instagram.com/leannemorgancomedy",
    youtubeUrl: "https://www.youtube.com/@LeanneMorgan",
    tiktokUrl: "https://tiktok.com/@leannemorgancomedy",
    facebookUrl: "https://facebook.com/LeanneMorganComedy",
    podcastUrl: null,
    podcastName: null,
    imdbUrl: "https://www.imdb.com/name/nm3825000/",
    wikipediaUrl: "https://en.wikipedia.org/wiki/Leanne_Morgan",
    netflixUrl: "https://www.netflix.com/title/81621810",
    hometown: "Knoxville, Tennessee",
    birthYear: 1965,
    debutYear: 2000,
    genres: JSON.stringify(["observational", "Southern", "family", "motherhood"]),
    specials: JSON.stringify([
      { title: "I'm Every Woman", year: 2023, platform: "Netflix" }
    ]),
    awards: JSON.stringify([]),
    featuredVideos: JSON.stringify([
      { id: "Ry5URU-Py2Q", title: "Leanne Morgan Stand-Up" }
    ]),
    isVerified: true,
    isFeatured: true,
    isUpcoming: true,
    socialScore: 7500,
    followerCount: 2500000,
    trendingScore: 79
  },
  {
    name: "Ronny Chieng",
    slug: "ronny-chieng",
    bio: "Ronny Xin Yi Chieng is a Malaysian-born Australian-American comedian, actor, and correspondent on The Daily Show. Known for his sharp wit and commentary on Asian-American experiences, politics, and pop culture.",
    imageUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/8/8e/Ronny_Chieng_2019.jpg/440px-Ronny_Chieng_2019.jpg",
    websiteUrl: "https://www.ronnychieng.com",
    twitterUrl: "https://twitter.com/ronnychieng",
    instagramUrl: "https://instagram.com/ronnychieng",
    youtubeUrl: "https://www.youtube.com/@RonnyChiborg",
    tiktokUrl: "https://tiktok.com/@ronnychieng",
    facebookUrl: "https://facebook.com/ronnychieng",
    podcastUrl: null,
    podcastName: null,
    imdbUrl: "https://www.imdb.com/name/nm5510420/",
    wikipediaUrl: "https://en.wikipedia.org/wiki/Ronny_Chieng",
    netflixUrl: "https://www.netflix.com/title/81002288",
    hometown: "Johor Bahru, Malaysia",
    birthYear: 1985,
    debutYear: 2009,
    genres: JSON.stringify(["observational", "political", "Asian-American", "satirical"]),
    specials: JSON.stringify([
      { title: "Speakeasy", year: 2022, platform: "Netflix" },
      { title: "Asian Comedian Destroys America!", year: 2019, platform: "Netflix" }
    ]),
    awards: JSON.stringify([
      "Melbourne International Comedy Festival Best Newcomer (2012)"
    ]),
    featuredVideos: JSON.stringify([
      { id: "Ry5URU-Py2Q", title: "Ronny Chieng Stand-Up" }
    ]),
    isVerified: true,
    isFeatured: false,
    isUpcoming: true,
    socialScore: 6800,
    followerCount: 1500000,
    trendingScore: 72
  }
];

async function seedMoreComedians() {
  const connection = await mysql.createConnection(DATABASE_URL);
  
  console.log("Adding more comedians...");
  
  for (const comedian of moreComedians) {
    try {
      // Check if comedian already exists
      const [existing] = await connection.execute(
        "SELECT id FROM comedians WHERE slug = ?",
        [comedian.slug]
      );
      
      if (existing.length > 0) {
        console.log(`Skipping ${comedian.name} - already exists`);
        continue;
      }
      
      await connection.execute(
        `INSERT INTO comedians (
          name, slug, bio, imageUrl, websiteUrl, twitterUrl, instagramUrl,
          youtubeUrl, tiktokUrl, facebookUrl, podcastUrl, podcastName,
          imdbUrl, wikipediaUrl, netflixUrl, hometown, birthYear, debutYear,
          genres, specials, awards, featuredVideos, isVerified, isFeatured,
          isUpcoming, socialScore, followerCount, trendingScore
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          comedian.name, comedian.slug, comedian.bio, comedian.imageUrl,
          comedian.websiteUrl, comedian.twitterUrl, comedian.instagramUrl,
          comedian.youtubeUrl, comedian.tiktokUrl, comedian.facebookUrl,
          comedian.podcastUrl, comedian.podcastName, comedian.imdbUrl,
          comedian.wikipediaUrl, comedian.netflixUrl, comedian.hometown,
          comedian.birthYear, comedian.debutYear, comedian.genres,
          comedian.specials, comedian.awards, comedian.featuredVideos,
          comedian.isVerified, comedian.isFeatured, comedian.isUpcoming,
          comedian.socialScore, comedian.followerCount, comedian.trendingScore
        ]
      );
      console.log(`Added ${comedian.name}`);
    } catch (error) {
      console.error(`Error adding ${comedian.name}:`, error.message);
    }
  }
  
  console.log("Done adding comedians!");
  await connection.end();
}

seedMoreComedians().catch(console.error);
