const bcrypt = require('bcryptjs');

async function testPassword() {
  const password = '123456';
  const hash = '$2b$12$dP3mYiUW3qos2Ej8Ej8Ej8Ej8Ej8Ej8Ej8Ej8Ej8Ej8Ej8Ej8Ej8Ej8';
  
  console.log('Testing password:', password);
  console.log('Against hash:', hash.substring(0, 20) + '...');
  
  const isMatch = await bcrypt.compare(password, hash);
  console.log('Match result:', isMatch);
  
  // Create new hash for testing
  const newHash = await bcrypt.hash(password, 12);
  console.log('New hash:', newHash.substring(0, 20) + '...');
  
  const newMatch = await bcrypt.compare(password, newHash);
  console.log('New hash match:', newMatch);
}

testPassword();