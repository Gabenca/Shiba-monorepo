import { PrismaClient } from '../src/generated/prisma/client';
import bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';

const prisma = new PrismaClient();

async function main() {
  const user_id = uuidv4();
  const password_hash = await bcrypt.hash('123456', 10);

  const user = await prisma.user.create({
    data: {
      user_id,
      email: 'test@test.com',
      password_hash,
      nickname: 'Test User',
      tgname: '',
      is_show_tgname: false,
    },
  });

  console.log('User created:', user.user_id, user.email);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
