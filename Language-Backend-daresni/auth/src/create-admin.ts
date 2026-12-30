// Crée le premier administrateur (ensuite, POST /user/admin suffit) :
//   ADMIN_EMAIL=... ADMIN_PASSWORD=... npm run create-admin
import * as dotenv from 'dotenv';
import * as bcrypt from 'bcrypt';
import mongoose from 'mongoose';
import { User, UserSchema } from './schemas/User.schema';

async function main() {
  dotenv.config();
  const { MONGODB_URI, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
  if (!MONGODB_URI || !ADMIN_EMAIL || !ADMIN_PASSWORD) {
    throw new Error('MONGODB_URI, ADMIN_EMAIL et ADMIN_PASSWORD sont requis');
  }

  await mongoose.connect(MONGODB_URI);
  try {
    await mongoose.model(User.name, UserSchema).create({
      email: ADMIN_EMAIL,
      password: await bcrypt.hash(ADMIN_PASSWORD, 10),
      role: 'admin',
    });
    console.log('Administrateur créé');
  } finally {
    await mongoose.disconnect();
  }
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
