import { PrismaClient, CoupleMemberRole } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash('12345678', 10);

  const user1 = await prisma.user.upsert({
    where: { email: 'tu-correo@correo.com' },
    update: {},
    create: {
      name: 'Tu Nombre',
      email: 'tu-correo@correo.com',
      passwordHash,
      prefersDarkMode: true,
      hideSensitiveByDefault: true,
    },
  });

  const user2 = await prisma.user.upsert({
    where: { email: 'correo-de-ella@correo.com' },
    update: {},
    create: {
      name: 'Nombre de Ella',
      email: 'correo-de-ella@correo.com',
      passwordHash,
      prefersDarkMode: true,
      hideSensitiveByDefault: true,
    },
  });

  const couple = await prisma.couple.upsert({
    where: { slug: 'nosotros' },
    update: {},
    create: {
      name: 'Nosotros',
      slug: 'nosotros',
    },
  });

  await prisma.coupleMember.upsert({
    where: {
      coupleId_userId: {
        coupleId: couple.id,
        userId: user1.id,
      },
    },
    update: {},
    create: {
      coupleId: couple.id,
      userId: user1.id,
      role: CoupleMemberRole.OWNER,
    },
  });

  await prisma.coupleMember.upsert({
    where: {
      coupleId_userId: {
        coupleId: couple.id,
        userId: user2.id,
      },
    },
    update: {},
    create: {
      coupleId: couple.id,
      userId: user2.id,
      role: CoupleMemberRole.OWNER,
    },
  });

  console.log('Seed completado');
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });