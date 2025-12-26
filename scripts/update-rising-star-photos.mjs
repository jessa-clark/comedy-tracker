import mysql from 'mysql2/promise';

const photoMappings = [
  { name: 'Druski', imageUrl: '/comedians/druski.jpg' },
  { name: 'Nate Jackson', imageUrl: '/comedians/nate-jackson.jpg' },
  { name: 'Kountry Wayne', imageUrl: '/comedians/kountry-wayne.jpg' },
  { name: 'Andrew Schulz', imageUrl: '/comedians/andrew-schulz.jpg' },
  { name: 'Theo Von', imageUrl: '/comedians/theo-von.png' },
  { name: 'DC Young Fly', imageUrl: '/comedians/dc-young-fly.jpg' },
  { name: 'Desi Banks', imageUrl: '/comedians/desi-banks.jpg' },
  { name: 'Akaash Singh', imageUrl: '/comedians/akaash-singh.jpg' },
  { name: 'Zarna Garg', imageUrl: '/comedians/zarna-garg.jpg' },
  { name: 'Jessica Kirson', imageUrl: '/comedians/jessica-kirson.jpg' },
  { name: 'Donnell Rawlings', imageUrl: '/comedians/donnell-rawlings.jpg' },
  { name: 'Chico Bean', imageUrl: '/comedians/chico-bean.png' },
  { name: 'Karlous Miller', imageUrl: '/comedians/karlous-miller.jpg' },
  { name: 'Clayton English', imageUrl: '/comedians/clayton-english.jpg' },
  { name: 'Punkie Johnson', imageUrl: '/comedians/punkie-johnson.jpg' },
  { name: 'Lil Rel Howery', imageUrl: '/comedians/lil-rel-howery.jpg' },
  { name: 'Michael Blackson', imageUrl: '/comedians/michael-blackson.png' },
  { name: 'Flame Monroe', imageUrl: '/comedians/flame-monroe.jpg' },
  { name: 'Jess Hilarious', imageUrl: '/comedians/jess-hilarious.png' },
  { name: 'Lavell Crawford', imageUrl: '/comedians/lavell-crawford.jpg' },
  { name: 'Gary Owen', imageUrl: '/comedians/gary-owen.jpg' },
  { name: 'Godfrey', imageUrl: '/comedians/godfrey.jpg' },
  { name: 'Tony Roberts', imageUrl: '/comedians/tony-roberts.jpg' },
  { name: 'Earthquake', imageUrl: '/comedians/earthquake.jpg' },
  { name: 'Corey Holcomb', imageUrl: '/comedians/corey-holcomb.jpg' },
  { name: 'Rickey Smiley', imageUrl: '/comedians/rickey-smiley.jpg' },
  { name: 'Tommy Davidson', imageUrl: '/comedians/tommy-davidson.jpg' },
  { name: 'Affion Crockett', imageUrl: '/comedians/affion-crockett.jpg' },
  { name: 'Loni Love', imageUrl: '/comedians/loni-love.jpg' },
  { name: 'Sommore', imageUrl: '/comedians/sommore.jpg' },
];

async function updatePhotos() {
  const connection = await mysql.createConnection(process.env.DATABASE_URL);
  
  console.log('Updating rising star comedian photos...');
  
  for (const mapping of photoMappings) {
    try {
      const [result] = await connection.execute(
        'UPDATE comedians SET imageUrl = ? WHERE name = ?',
        [mapping.imageUrl, mapping.name]
      );
      if (result.affectedRows > 0) {
        console.log(`✓ Updated ${mapping.name}`);
      } else {
        console.log(`- ${mapping.name} not found in database`);
      }
    } catch (error) {
      console.error(`✗ Error updating ${mapping.name}:`, error.message);
    }
  }
  
  await connection.end();
  console.log('Done!');
}

updatePhotos().catch(console.error);
