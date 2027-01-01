import 'dotenv/config';
import bcrypt from 'bcryptjs';
import pool from '../config/database.js';

async function createAdmin() {
  const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD, DB_USER, DB_PASSWORD, JWT_SECRET } = process.env;
  if (!DB_USER || !DB_PASSWORD || !JWT_SECRET) throw new Error('Configure DB_USER, DB_PASSWORD, and JWT_SECRET in backend/.env first.');
  if (!ADMIN_NAME || !ADMIN_EMAIL || !ADMIN_PASSWORD || ADMIN_PASSWORD.length < 12) {
    throw new Error('Set ADMIN_NAME, ADMIN_EMAIL, and an ADMIN_PASSWORD of at least 12 characters in backend/.env.');
  }
  const email = ADMIN_EMAIL.trim().toLowerCase();
  const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 12);
  await pool.execute(
    `INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, 'admin')
     ON DUPLICATE KEY UPDATE name = VALUES(name), password_hash = VALUES(password_hash), role = 'admin'`,
    [ADMIN_NAME.trim(), email, passwordHash]
  );
  console.log(`Administrator account ready for ${email}.`);
}

createAdmin()
  .catch((error) => {
    console.error(`Could not create administrator: ${error.message}`);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
