// Database initialization script
// Run this to generate the hashed password for the initial user

const bcrypt = require('bcryptjs');

const password = 'password123';
const saltRounds = 10;

bcrypt.hash(password, saltRounds, (err, hash) => {
  if (err) {
    console.error('Error hashing password:', err);
    return;
  }
  console.log('\n========================================');
  console.log('Hashed Password for MySQL INSERT:');
  console.log('========================================\n');
  console.log(hash);
  console.log('\n========================================');
  console.log('Use this in your SQL INSERT statement:');
  console.log('========================================\n');
  console.log(`INSERT INTO users (nama, email, password) VALUES ('Misael Tarigan', 'misael@gmail.com', '${hash}');`);
  console.log('\n');
});
