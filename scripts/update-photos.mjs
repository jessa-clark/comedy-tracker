import mysql from "mysql2/promise";

const DATABASE_URL = process.env.DATABASE_URL;

// Comedian photo mappings - using local paths that will be served from public folder
const comedianPhotos = [
  { slug: "kevin-hart", imageUrl: "/comedians/kevin-hart.jpg", hometown: "Philadelphia, Pennsylvania" },
  { slug: "ali-wong", imageUrl: "/comedians/ali-wong.jpg", hometown: "San Francisco, California" },
  { slug: "matt-rife", imageUrl: "/comedians/matt-rife.jpg", hometown: "Columbus, Ohio" },
  { slug: "taylor-tomlinson", imageUrl: "/comedians/taylor-tomlinson.jpg", hometown: "Temecula, California" },
  { slug: "nate-bargatze", imageUrl: "/comedians/nate-bargatze.jpg", hometown: "Nashville, Tennessee" },
  { slug: "sam-morril", imageUrl: "/comedians/sam-morril.jpg", hometown: "New York City, New York" },
  { slug: "mark-normand", imageUrl: "/comedians/mark-normand.jpg", hometown: "New Orleans, Louisiana" },
  { slug: "shane-gillis", imageUrl: "/comedians/shane-gillis.jpg", hometown: "Mechanicsburg, Pennsylvania" },
  { slug: "stavros-halkias", imageUrl: "/comedians/stavros-halkias.jpg", hometown: "Baltimore, Maryland" },
  { slug: "tig-notaro", imageUrl: "/comedians/tig-notaro.jpg", hometown: "Jackson, Mississippi" },
];

async function updatePhotos() {
  const connection = await mysql.createConnection(DATABASE_URL);
  
  console.log("Updating comedian photos...");
  
  for (const comedian of comedianPhotos) {
    try {
      await connection.execute(
        "UPDATE comedians SET imageUrl = ?, hometown = ? WHERE slug = ?",
        [comedian.imageUrl, comedian.hometown, comedian.slug]
      );
      console.log(`Updated ${comedian.slug}`);
    } catch (error) {
      console.error(`Error updating ${comedian.slug}:`, error.message);
    }
  }
  
  console.log("Done updating photos!");
  await connection.end();
}

updatePhotos().catch(console.error);
