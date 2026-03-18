import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import User from './models/User.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

dotenv.config({ path: join(__dirname, '../.env') });

const MONGODB_URI = process.env.MONGODB_URI;
const email = process.argv[2];

if (!email) {
  console.error('Please provide an email: node make-admin.js <email>');
  process.exit(1);
}

async function makeAdmin() {
  try {
    await mongoose.connect(MONGODB_URI);
    const user = await User.findOneAndUpdate(
      { email: email.toLowerCase() },
      { is_admin: true },
      { new: true }
    );

    if (user) {
      console.log(`SUCCESS: ${email} is now an admin!`);
    } else {
      console.log(`FAILURE: User with email ${email} not found.`);
    }
  } catch (err) {
    console.error('Error:', err.message);
  } finally {
    await mongoose.connection.close();
  }
}

makeAdmin();
