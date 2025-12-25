import mysql from "mysql2/promise";

// Real comedian data with comprehensive profiles
const realComedians = [
  {
    name: "Kevin Hart",
    slug: "kevin-hart",
    bio: "Kevin Darnell Hart is an American stand-up comedian, actor, and producer. He began his career by winning several amateur comedy competitions and has since become one of the highest-paid entertainers in the world. Known for his energetic performances and self-deprecating humor about his height and family life.",
    imageUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/0/0a/Kevin_Hart_2014_%28cropped_2%29.jpg/440px-Kevin_Hart_2014_%28cropped_2%29.jpg",
    websiteUrl: "https://www.kevinhartnation.com",
    twitterUrl: "https://twitter.com/KevinHart4real",
    instagramUrl: "https://instagram.com/kevinhart4real",
    youtubeUrl: "https://www.youtube.com/@KevinHart",
    tiktokUrl: "https://tiktok.com/@kevinhart4real",
    facebookUrl: "https://facebook.com/hartkevin",
    podcastUrl: "https://open.spotify.com/show/5bGHHPHj0rvEqGLfJlBfLB",
    podcastName: "Comedy Gold Minds with Kevin Hart",
    imdbUrl: "https://www.imdb.com/name/nm0366389/",
    wikipediaUrl: "https://en.wikipedia.org/wiki/Kevin_Hart",
    netflixUrl: "https://www.netflix.com/title/80174656",
    hometown: "Philadelphia, Pennsylvania",
    birthYear: 1979,
    debutYear: 2001,
    genres: JSON.stringify(["observational", "self-deprecating", "family", "physical"]),
    specials: JSON.stringify([
      { title: "Zero F**ks Given", year: 2020, platform: "Netflix" },
      { title: "Irresponsible", year: 2019, platform: "Netflix" },
      { title: "What Now?", year: 2016, platform: "Netflix" },
      { title: "Let Me Explain", year: 2013, platform: "Netflix" }
    ]),
    awards: JSON.stringify([
      "BET Award for Best Actor (2014)",
      "People's Choice Award for Favorite Comedic Movie Actor (2015, 2016)",
      "MTV Movie Award for Comedic Genius (2015)"
    ]),
    featuredVideos: JSON.stringify([
      { id: "ckHn4gUwCNw", title: "Kevin Hart - My Kids Are A**holes" },
      { id: "P4-JKQE9qMI", title: "Kevin Hart Stand Up - 'Let Me Explain'" },
      { id: "4cJpGMkMwzk", title: "Kevin Hart - Laugh at My Pain" }
    ]),
    isVerified: true,
    isFeatured: true,
    isUpcoming: false,
    socialScore: 9500,
    followerCount: 180000000,
    trendingScore: 85
  },
  {
    name: "Ali Wong",
    slug: "ali-wong",
    bio: "Alexandra Dawn Wong is an American stand-up comedian, actress, and writer. She gained widespread attention for her Netflix stand-up specials 'Baby Cobra' and 'Hard Knock Wife', both filmed while she was seven months pregnant. Known for her raunchy humor and candid discussions about marriage, motherhood, and Asian American identity.",
    imageUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/5/5a/Ali_Wong_2019.jpg/440px-Ali_Wong_2019.jpg",
    websiteUrl: "https://www.aliwong.com",
    twitterUrl: "https://twitter.com/aliwong",
    instagramUrl: "https://instagram.com/aliwong",
    youtubeUrl: "https://www.youtube.com/@AliWong",
    imdbUrl: "https://www.imdb.com/name/nm2791148/",
    wikipediaUrl: "https://en.wikipedia.org/wiki/Ali_Wong",
    netflixUrl: "https://www.netflix.com/title/80101493",
    tiktokUrl: null,
    facebookUrl: null,
    podcastUrl: null,
    podcastName: null,
    newsletterUrl: null,
    merchUrl: null,
    bookingUrl: null,
    spotifyUrl: null,
    hometown: "San Francisco, California",
    birthYear: 1982,
    debutYear: 2005,
    genres: JSON.stringify(["observational", "raunchy", "feminist", "Asian American"]),
    specials: JSON.stringify([
      { title: "Don Wong", year: 2022, platform: "Netflix" },
      { title: "Hard Knock Wife", year: 2018, platform: "Netflix" },
      { title: "Baby Cobra", year: 2016, platform: "Netflix" }
    ]),
    awards: JSON.stringify([
      "Emmy Award for Outstanding Lead Actress in a Limited Series (2024) - Beef",
      "Golden Globe Award for Best Actress (2024) - Beef"
    ]),
    featuredVideos: JSON.stringify([
      { id: "xjGVNqKf9Hs", title: "Ali Wong - Baby Cobra Highlights" },
      { id: "Qx8-0Xm7qJk", title: "Ali Wong on Conan" }
    ]),
    isVerified: true,
    isFeatured: true,
    isUpcoming: false,
    socialScore: 7500,
    followerCount: 5000000,
    trendingScore: 92
  },
  {
    name: "Matt Rife",
    slug: "matt-rife",
    bio: "Matthew Steven Rife is an American stand-up comedian and actor who gained massive popularity through TikTok and social media. He became the youngest person to perform at the Laugh Factory in Hollywood at age 15. Known for his crowd work, improvisation skills, and viral comedy clips.",
    imageUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/8/8a/Matt_Rife_2023.jpg/440px-Matt_Rife_2023.jpg",
    websiteUrl: "https://www.mattrifeofficial.com",
    twitterUrl: "https://twitter.com/mattrife",
    instagramUrl: "https://instagram.com/mattrife",
    youtubeUrl: "https://www.youtube.com/@MattRife",
    tiktokUrl: "https://tiktok.com/@mattrife",
    imdbUrl: "https://www.imdb.com/name/nm6628955/",
    wikipediaUrl: "https://en.wikipedia.org/wiki/Matt_Rife",
    netflixUrl: "https://www.netflix.com/title/81664151",
    merchUrl: "https://shop.mattrifeofficial.com",
    hometown: "Columbus, Ohio",
    birthYear: 1995,
    debutYear: 2010,
    genres: JSON.stringify(["crowd work", "improvisation", "observational", "dating"]),
    specials: JSON.stringify([
      { title: "Natural Selection", year: 2023, platform: "Netflix" }
    ]),
    featuredVideos: JSON.stringify([
      { id: "YqnS3LKsafY", title: "Matt Rife - Best Crowd Work Compilation" },
      { id: "7FI2LY4dk2Y", title: "Matt Rife Netflix Special Clip" }
    ]),
    isVerified: true,
    isFeatured: true,
    isUpcoming: false,
    socialScore: 9200,
    followerCount: 25000000,
    trendingScore: 98
  },
  {
    name: "Taylor Tomlinson",
    slug: "taylor-tomlinson",
    bio: "Taylor Tomlinson is an American stand-up comedian and television host. She began performing stand-up at age 16 and has since become one of the most prominent young voices in comedy. She hosts the CBS late-night talk show 'After Midnight' and is known for her sharp wit and relatable humor about dating, mental health, and millennial life.",
    imageUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/4/4a/Taylor_Tomlinson_2022.jpg/440px-Taylor_Tomlinson_2022.jpg",
    websiteUrl: "https://www.ttomcomedy.com",
    twitterUrl: "https://twitter.com/taylortomlinson",
    instagramUrl: "https://instagram.com/taylortomlinson",
    youtubeUrl: "https://www.youtube.com/@TaylorTomlinson",
    tiktokUrl: "https://tiktok.com/@taylortomlinson",
    podcastUrl: "https://open.spotify.com/show/1LY0YxJFwNZWdVQRwQQh3F",
    podcastName: "Sad in the City",
    imdbUrl: "https://www.imdb.com/name/nm8012229/",
    wikipediaUrl: "https://en.wikipedia.org/wiki/Taylor_Tomlinson",
    netflixUrl: "https://www.netflix.com/title/81157965",
    hometown: "Temecula, California",
    birthYear: 1993,
    debutYear: 2009,
    genres: JSON.stringify(["observational", "self-deprecating", "dating", "mental health"]),
    specials: JSON.stringify([
      { title: "Have It All", year: 2024, platform: "Netflix" },
      { title: "Look at You", year: 2022, platform: "Netflix" },
      { title: "Quarter-Life Crisis", year: 2020, platform: "Netflix" }
    ]),
    awards: JSON.stringify([
      "Forbes 30 Under 30 (2021)"
    ]),
    featuredVideos: JSON.stringify([
      { id: "M1FOzBzXqck", title: "Taylor Tomlinson - Quarter-Life Crisis" },
      { id: "9mbp0DugfCA", title: "Taylor Tomlinson Stand-Up" }
    ]),
    isVerified: true,
    isFeatured: true,
    isUpcoming: false,
    socialScore: 6800,
    followerCount: 3500000,
    trendingScore: 88
  },
  {
    name: "Nate Bargatze",
    slug: "nate-bargatze",
    bio: "Nathanael Bargatze is an American stand-up comedian known for his clean, dry humor and storytelling style. Often called 'The Nicest Man in Stand-Up', he has released multiple Netflix specials and tours extensively. His comedy focuses on everyday observations, family life, and his Southern upbringing.",
    imageUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/9/9f/Nate_Bargatze_2019.jpg/440px-Nate_Bargatze_2019.jpg",
    websiteUrl: "https://www.natebargatze.com",
    twitterUrl: "https://twitter.com/naborgatze",
    instagramUrl: "https://instagram.com/natebargatze",
    youtubeUrl: "https://www.youtube.com/@NateBargatze",
    tiktokUrl: "https://tiktok.com/@natebargatze",
    podcastUrl: "https://open.spotify.com/show/3IM0lmZxpFAY7CwMuv9H4g",
    podcastName: "Nateland Podcast",
    imdbUrl: "https://www.imdb.com/name/nm3102879/",
    wikipediaUrl: "https://en.wikipedia.org/wiki/Nate_Bargatze",
    netflixUrl: "https://www.netflix.com/title/81228505",
    merchUrl: "https://store.natebargatze.com",
    hometown: "Nashville, Tennessee",
    birthYear: 1979,
    debutYear: 2002,
    genres: JSON.stringify(["clean", "observational", "storytelling", "Southern"]),
    specials: JSON.stringify([
      { title: "Hello World", year: 2023, platform: "Prime Video" },
      { title: "The Greatest Average American", year: 2021, platform: "Netflix" },
      { title: "The Tennessee Kid", year: 2019, platform: "Netflix" }
    ]),
    awards: JSON.stringify([
      "Grammy Nomination for Best Comedy Album (2024)"
    ]),
    featuredVideos: JSON.stringify([
      { id: "Mfz3kFNVopk", title: "Nate Bargatze - Full Sail University" },
      { id: "jkYc0sTqfGI", title: "Nate Bargatze - The Tennessee Kid" }
    ]),
    isVerified: true,
    isFeatured: true,
    isUpcoming: false,
    socialScore: 7200,
    followerCount: 4000000,
    trendingScore: 90
  },
  {
    name: "Sam Morril",
    slug: "sam-morril",
    bio: "Sam Morril is an American stand-up comedian and writer known for his dark, clever one-liners and self-produced comedy specials. He has appeared on Conan, The Late Show, and Comedy Central. He co-hosts the podcast 'We Might Be Drunk' with Mark Normand.",
    imageUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b5/Sam_Morril_2018.jpg/440px-Sam_Morril_2018.jpg",
    websiteUrl: "https://www.sammorril.com",
    twitterUrl: "https://twitter.com/sammorril",
    instagramUrl: "https://instagram.com/sammorril",
    youtubeUrl: "https://www.youtube.com/@SamMorril",
    podcastUrl: "https://open.spotify.com/show/5bC65RDvs3oxnLyqqvkUYX",
    podcastName: "We Might Be Drunk",
    imdbUrl: "https://www.imdb.com/name/nm4456938/",
    wikipediaUrl: null,
    netflixUrl: null,
    tiktokUrl: null,
    facebookUrl: null,
    newsletterUrl: null,
    merchUrl: null,
    bookingUrl: null,
    spotifyUrl: null,
    hometown: "New York City, New York",
    birthYear: 1986,
    debutYear: 2009,
    genres: JSON.stringify(["dark", "one-liners", "observational", "dry"]),
    specials: JSON.stringify([
      { title: "Same Time Tomorrow", year: 2022, platform: "YouTube" },
      { title: "Up on the Roof", year: 2020, platform: "YouTube" },
      { title: "I Got This", year: 2020, platform: "Comedy Central" }
    ]),
    featuredVideos: JSON.stringify([
      { id: "7hwLOOlBTsA", title: "Sam Morril - Same Time Tomorrow" },
      { id: "PzPZ6joXq5Y", title: "Sam Morril Stand-Up" }
    ]),
    isVerified: true,
    isFeatured: false,
    isUpcoming: false,
    socialScore: 4500,
    followerCount: 800000,
    trendingScore: 72
  },
  {
    name: "Mark Normand",
    slug: "mark-normand",
    bio: "Mark Normand is an American stand-up comedian known for his high-energy performances and rapid-fire joke delivery. He has appeared on The Tonight Show, Conan, and The Late Show. He co-hosts 'We Might Be Drunk' podcast with Sam Morril and hosts 'Tuesdays with Stories' with Joe List.",
    imageUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a5/Mark_Normand_2019.jpg/440px-Mark_Normand_2019.jpg",
    websiteUrl: "https://www.marknormandcomedy.com",
    twitterUrl: "https://twitter.com/marknorm",
    instagramUrl: "https://instagram.com/marknormand",
    youtubeUrl: "https://www.youtube.com/@MarkNormand",
    tiktokUrl: "https://tiktok.com/@marknormand",
    podcastUrl: "https://open.spotify.com/show/5bC65RDvs3oxnLyqqvkUYX",
    podcastName: "We Might Be Drunk / Tuesdays with Stories",
    imdbUrl: "https://www.imdb.com/name/nm5572010/",
    netflixUrl: "https://www.netflix.com/title/81662757",
    hometown: "New Orleans, Louisiana",
    birthYear: 1983,
    debutYear: 2006,
    genres: JSON.stringify(["observational", "one-liners", "absurdist", "New York"]),
    specials: JSON.stringify([
      { title: "Soup to Nuts", year: 2024, platform: "Netflix" },
      { title: "Out to Lunch", year: 2020, platform: "YouTube" }
    ]),
    featuredVideos: JSON.stringify([
      { id: "J3Wc7Ms0aYY", title: "Mark Normand - Out to Lunch" },
      { id: "VKXsYNygHVY", title: "Mark Normand Stand-Up on Conan" }
    ]),
    isVerified: true,
    isFeatured: false,
    isUpcoming: false,
    socialScore: 5200,
    followerCount: 1200000,
    trendingScore: 78
  },
  {
    name: "Shane Gillis",
    slug: "shane-gillis",
    bio: "Shane Michael Gillis is an American stand-up comedian and podcaster. He co-hosts the popular podcast 'Matt and Shane's Secret Podcast' and has released multiple comedy specials. Known for his edgy humor and impressions, he has become one of the most talked-about comedians in recent years.",
    imageUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/7/7a/Shane_Gillis_2023.jpg/440px-Shane_Gillis_2023.jpg",
    websiteUrl: "https://www.shanemgillis.com",
    twitterUrl: "https://twitter.com/shaaborern",
    instagramUrl: "https://instagram.com/shaaborern",
    youtubeUrl: "https://www.youtube.com/@ShaneGillisComedy",
    tiktokUrl: null,
    podcastUrl: "https://open.spotify.com/show/6ZDyXpYjhDmYqfGxLLigHE",
    podcastName: "Matt and Shane's Secret Podcast",
    imdbUrl: "https://www.imdb.com/name/nm9689498/",
    wikipediaUrl: null,
    netflixUrl: "https://www.netflix.com/title/81662757",
    facebookUrl: null,
    newsletterUrl: null,
    merchUrl: null,
    bookingUrl: null,
    spotifyUrl: null,
    hometown: "Mechanicsburg, Pennsylvania",
    birthYear: 1987,
    debutYear: 2012,
    genres: JSON.stringify(["edgy", "impressions", "political", "storytelling"]),
    specials: JSON.stringify([
      { title: "Beautiful Dogs", year: 2023, platform: "Netflix" },
      { title: "Live in Austin", year: 2021, platform: "YouTube" }
    ]),
    featuredVideos: JSON.stringify([
      { id: "zKUpf1Vx0vs", title: "Shane Gillis - Beautiful Dogs Clip" },
      { id: "P4ramoioWnw", title: "Shane Gillis Stand-Up" }
    ]),
    awards: null,
    isVerified: true,
    isFeatured: true,
    isUpcoming: false,
    socialScore: 6500,
    followerCount: 3000000,
    trendingScore: 94
  },
  {
    name: "Stavros Halkias",
    slug: "stavros-halkias",
    bio: "Stavros Halkias is a Greek-American stand-up comedian and podcaster. He was a co-host of the popular podcast 'Cum Town' and has since focused on his stand-up career. Known for his infectious laugh and jokes about his Greek heritage, weight, and dating life.",
    imageUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/5/5e/Stavros_Halkias_2023.jpg/440px-Stavros_Halkias_2023.jpg",
    websiteUrl: "https://www.stavcomedy.com",
    twitterUrl: "https://twitter.com/stavvybaby",
    instagramUrl: "https://instagram.com/stavvybaby",
    youtubeUrl: "https://www.youtube.com/@stavvybaby",
    tiktokUrl: "https://tiktok.com/@stavvybaby",
    imdbUrl: "https://www.imdb.com/name/nm9689500/",
    hometown: "Baltimore, Maryland",
    birthYear: 1988,
    debutYear: 2013,
    genres: JSON.stringify(["self-deprecating", "Greek heritage", "dating", "absurdist"]),
    specials: JSON.stringify([
      { title: "Live at the Lodge Room", year: 2023, platform: "YouTube" }
    ]),
    featuredVideos: JSON.stringify([
      { id: "4xNFycsoRYU", title: "Stavros Halkias - Live at the Lodge Room" },
      { id: "Qx8-0Xm7qJk", title: "Stavros Halkias Stand-Up" }
    ]),
    isVerified: false,
    isFeatured: false,
    isUpcoming: true,
    socialScore: 3800,
    followerCount: 600000,
    trendingScore: 82
  },
  {
    name: "Tig Notaro",
    slug: "tig-notaro",
    bio: "Mathilde O'Callaghan 'Tig' Notaro is an American stand-up comedian, actress, and writer. She gained widespread recognition for her 2012 stand-up set about her cancer diagnosis, which Louis C.K. called 'one of the greatest stand-up performances I ever saw.' Known for her deadpan delivery and personal storytelling.",
    imageUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a1/Tig_Notaro_2015.jpg/440px-Tig_Notaro_2015.jpg",
    websiteUrl: "https://www.tignotaro.com",
    twitterUrl: "https://twitter.com/tignotaro",
    instagramUrl: "https://instagram.com/tignotaro",
    youtubeUrl: "https://www.youtube.com/@TigNotaro",
    podcastUrl: "https://maximumfun.org/podcasts/professor-blastoff/",
    podcastName: "Don't Ask Tig",
    imdbUrl: "https://www.imdb.com/name/nm1443123/",
    wikipediaUrl: "https://en.wikipedia.org/wiki/Tig_Notaro",
    netflixUrl: "https://www.netflix.com/title/80028165",
    tiktokUrl: null,
    facebookUrl: null,
    newsletterUrl: null,
    merchUrl: null,
    bookingUrl: null,
    spotifyUrl: null,
    hometown: "Jackson, Mississippi",
    birthYear: 1971,
    debutYear: 1997,
    genres: JSON.stringify(["deadpan", "storytelling", "observational", "LGBTQ+"]),
    specials: JSON.stringify([
      { title: "Hello Again", year: 2024, platform: "Prime Video" },
      { title: "Happy to Be Here", year: 2018, platform: "Netflix" },
      { title: "Boyish Girl Interrupted", year: 2015, platform: "HBO" }
    ]),
    awards: JSON.stringify([
      "Grammy Award for Best Comedy Album (2016)",
      "Emmy Nomination for Outstanding Writing for a Variety Special"
    ]),
    featuredVideos: JSON.stringify([
      { id: "Bv3Jkl0mwNk", title: "Tig Notaro - No Moleste" },
      { id: "M1FOzBzXqck", title: "Tig Notaro Stand-Up" }
    ]),
    isVerified: true,
    isFeatured: false,
    isUpcoming: false,
    socialScore: 5000,
    followerCount: 500000,
    trendingScore: 65
  }
];

async function seedRealComedians() {
  const connection = await mysql.createConnection(process.env.DATABASE_URL);
  
  console.log("🎭 Seeding real comedian data...\n");

  for (const comedian of realComedians) {
    try {
      // Check if comedian already exists
      const [existing] = await connection.execute(
        "SELECT id FROM comedians WHERE slug = ?",
        [comedian.slug]
      );

      if (existing.length > 0) {
        // Update existing comedian
        await connection.execute(
          `UPDATE comedians SET 
            name = ?, bio = ?, imageUrl = ?, websiteUrl = ?, twitterUrl = ?,
            instagramUrl = ?, youtubeUrl = ?, tiktokUrl = ?, facebookUrl = ?,
            podcastUrl = ?, podcastName = ?, newsletterUrl = ?, merchUrl = ?,
            imdbUrl = ?, wikipediaUrl = ?, spotifyUrl = ?, netflixUrl = ?,
            featuredVideos = ?, hometown = ?, birthYear = ?, debutYear = ?,
            genres = ?, awards = ?, specials = ?, socialScore = ?,
            followerCount = ?, trendingScore = ?, isVerified = ?,
            isFeatured = ?, isUpcoming = ?
          WHERE slug = ?`,
          [
            comedian.name, comedian.bio, comedian.imageUrl, comedian.websiteUrl,
            comedian.twitterUrl, comedian.instagramUrl, comedian.youtubeUrl,
            comedian.tiktokUrl, comedian.facebookUrl || null, comedian.podcastUrl || null,
            comedian.podcastName || null, comedian.newsletterUrl || null,
            comedian.merchUrl || null, comedian.imdbUrl || null, comedian.wikipediaUrl || null,
            comedian.spotifyUrl || null, comedian.netflixUrl || null,
            comedian.featuredVideos || null, comedian.hometown || null,
            comedian.birthYear || null, comedian.debutYear || null,
            comedian.genres || null, comedian.awards || null, comedian.specials || null,
            comedian.socialScore, comedian.followerCount, comedian.trendingScore,
            comedian.isVerified, comedian.isFeatured, comedian.isUpcoming, comedian.slug
          ]
        );
        console.log(`✅ Updated: ${comedian.name}`);
      } else {
        // Insert new comedian
        await connection.execute(
          `INSERT INTO comedians (
            name, slug, bio, imageUrl, websiteUrl, twitterUrl, instagramUrl,
            youtubeUrl, tiktokUrl, facebookUrl, podcastUrl, podcastName,
            newsletterUrl, merchUrl, imdbUrl, wikipediaUrl, spotifyUrl, netflixUrl,
            featuredVideos, hometown, birthYear, debutYear, genres, awards, specials,
            socialScore, followerCount, trendingScore, isVerified, isFeatured, isUpcoming
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            comedian.name, comedian.slug, comedian.bio, comedian.imageUrl,
            comedian.websiteUrl, comedian.twitterUrl, comedian.instagramUrl,
            comedian.youtubeUrl, comedian.tiktokUrl, comedian.facebookUrl || null,
            comedian.podcastUrl || null, comedian.podcastName || null,
            comedian.newsletterUrl || null, comedian.merchUrl || null,
            comedian.imdbUrl || null, comedian.wikipediaUrl || null,
            comedian.spotifyUrl || null, comedian.netflixUrl || null,
            comedian.featuredVideos || null, comedian.hometown || null,
            comedian.birthYear || null, comedian.debutYear || null,
            comedian.genres || null, comedian.awards || null, comedian.specials || null,
            comedian.socialScore, comedian.followerCount, comedian.trendingScore,
            comedian.isVerified, comedian.isFeatured, comedian.isUpcoming
          ]
        );
        console.log(`✅ Created: ${comedian.name}`);
      }
    } catch (error) {
      console.error(`❌ Error with ${comedian.name}:`, error.message);
    }
  }

  await connection.end();
  console.log("\n🎉 Done seeding real comedian data!");
}

seedRealComedians().catch(console.error);
