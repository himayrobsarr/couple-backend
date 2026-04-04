import { PrismaClient, CoupleMemberRole } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash('12345678', 10);

  const user1 = await prisimport 'dotenv/config';
  import { PrismaClient, CoupleMemberRole } from '@prisma/client';
  import * as bcrypt from 'bcrypt';

  const prisma = new PrismaClient();

  async function main() {
    const passwordHash = await bcrypt.hash('12345678', 10);

    const user1 = await prisma.user.upsert({
      where: { email: 'sergioahrojas@gmail.com' },
      update: {
        name: 'Sergio',
        passwordHash,
        prefersDarkMode: true,
        hideSensitiveByDefault: true,
        isActive: true,
      },
      create: {
        name: 'Sergio',
        email: 'sergioahrojas@gmail.com',
        passwordHash,
        prefersDarkMode: true,
        hideSensitiveByDefault: true,
        isActive: true,
      },
    });

    const user2 = await prisma.user.upsert({
      where: { email: 'andreaamado94@gmail.com' },
      update: {
        name: 'Andrea',
        passwordHash,
        prefersDarkMode: true,
        hideSensitiveByDefault: true,
        isActive: true,
      },
      create: {
        name: 'Andrea',
        email: 'andreaamado94@gmail.com',
        passwordHash,
        prefersDarkMode: true,
        hideSensitiveByDefault: true,
        isActive: true,
      },
    });

    const couple = await prisma.couple.upsert({
      where: { slug: 'nosotros' },
      update: {
        name: 'Nosotros',
      },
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
      update: {
        role: CoupleMemberRole.OWNER,
      },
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
      update: {
        role: CoupleMemberRole.OWNER,
      },
      create: {
        coupleId: couple.id,
        userId: user2.id,
        role: CoupleMemberRole.OWNER,
      },
    });

    console.log('Seed completado correctamente');
  }

  main()
    .then(async () => {
      await prisma.$disconnect();
    })
    .catch(async (error) => {
      console.error(error);
      await prisma.$disconnect();
      process.exit(1);
    }); ma.user.upsert({
      where: { email: 'sergioahrojas@gmail.com' },
      update: {
        name: 'Sergio',
        passwordHash,
        prefersDarkMode: true,
        hideSensitiveByDefault: true,
        isActive: true,
      },
      create: {
        name: 'Sergio',
        email: 'sergioahrojas@gmail.com',
        passwordHash,
        prefersDarkMode: true,
        hideSensitiveByDefault: true,
        isActive: true,
      },
    });

  const user2 = await prisma.user.upsert({
    where: { email: 'andreaamado94@gmail.com' },
    update: {
      name: 'Andrea',
      passwordHash,
      prefersDarkMode: true,
      hideSensitiveByDefault: true,
      isActive: true,
    },
    create: {
      name: 'Andrea',
      email: 'andreaamado94@gmail.com',
      passwordHash,
      prefersDarkMode: true,
      hideSensitiveByDefault: true,
      isActive: true,
    },
  });

  const couple = await prisma.couple.upsert({
    where: { slug: 'nosotros' },
    update: {
      name: 'Nosotros',
    },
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
    update: {
      role: CoupleMemberRole.OWNER,
    },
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
    update: {
      role: CoupleMemberRole.OWNER,
    },
    create: {
      coupleId: couple.id,
      userId: user2.id,
      role: CoupleMemberRole.OWNER,
    },
  });

  console.log('Seed completado correctamente');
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