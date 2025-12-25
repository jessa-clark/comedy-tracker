import mysql from "mysql2/promise";

const DATABASE_URL = process.env.DATABASE_URL;

// All comedian photo mappings - using local paths
const comedianPhotos = [
  { slug: "kevin-hart", imageUrl: "/comedians/kevin-hart.jpg" },
  { slug: "ali-wong", imageUrl: "/comedians/ali-wong.jpg" },
  { slug: "matt-rife", imageUrl: "/comedians/matt-rife.jpg" },
  { slug: "taylor-tomlinson", imageUrl: "/comedians/taylor-tomlinson.jpg" },
  { slug: "nate-bargatze", imageUrl: "/comedians/nate-bargatze.jpg" },
  { slug: "sam-morril", imageUrl: "/comedians/sam-morril.jpg" },
  { slug: "mark-normand", imageUrl: "/comedians/mark-normand.jpg" },
  { slug: "shane-gillis", imageUrl: "/comedians/shane-gillis.jpg" },
  { slug: "stavros-halkias", imageUrl: "/comedians/stavros-halkias.jpg" },
  { slug: "tig-notaro", imageUrl: "/comedians/tig-notaro.jpg" },
  { slug: "bert-kreischer", imageUrl: "/comedians/bert-kreischer.webp" },
  { slug: "jerry-seinfeld", imageUrl: "/comedians/jerry-seinfeld.jpg" },
  { slug: "gabriel-iglesias", imageUrl: "/comedians/gabriel-iglesias.jpg" },
  { slug: "trevor-noah", imageUrl: "/comedians/trevor-noah.jpg" },
  { slug: "jo-koy", imageUrl: "/comedians/jo-koy.jpg" },
  { slug: "john-mulaney", imageUrl: "/comedians/john-mulaney.jpg" },
  { slug: "sebastian-maniscalco", imageUrl: "/comedians/sebastian-maniscalco.jpg" },
  { slug: "leanne-morgan", imageUrl: "/comedians/leanne-morgan.jpg" },
  { slug: "dave-chappelle", imageUrl: "/comedians/dave-chappelle.jpg" },
  { slug: "dulce-sloan", imageUrl: "/comedians/dulce-sloan.jpg" },
  { slug: "hasan-minhaj", imageUrl: "/comedians/hasan-minhaj.jpg" },
  { slug: "michelle-wolf", imageUrl: "/comedians/michelle-wolf.jpg" },
  { slug: "ronny-chieng", imageUrl: "/comedians/ronny-chieng.jpg" },
];

async function updatePhotos() {
  const connection = await mysql.createConnection(DATABASE_URL);
  
  console.log("Updating all comedian photos...");
  
  for (const comedian of comedianPhotos) {
    try {
      const [result] = await connection.execute(
        "UPDATE comedians SET imageUrl = ? WHERE slug = ?",
        [comedian.imageUrl, comedian.slug]
      );
      if (result.affectedRows > 0) {
        console.log(`Updated ${comedian.slug}`);
      } else {
        console.log(`No match for ${comedian.slug}`);
      }
    } catch (error) {
      console.error(`Error updating ${comedian.slug}:`, error.message);
    }
  }
  
  console.log("Done updating photos!");
  await connection.end();
}

updatePhotos().catch(console.error);
