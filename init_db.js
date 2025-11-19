const db = require('./db/db');
const fs = require('fs');

async function initDB() {
  try {
    const sql = fs.readFileSync('./db/init.sql', 'utf8');
    await db.query(sql);
    console.log('Database initialized successfully.');
  } catch (err) {
    console.error('Error initializing database:', err);
  }
}

initDB();
