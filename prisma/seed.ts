import { PrismaClient, RoleScope } from '@prisma/client';

const prisma = new PrismaClient();

const systemRoles = [
  'OWNER',
  'ADMIN',
  'MANAGER',
  'EMPLOYEE',
  'VIEWER',
  'ACCOUNTANT',
  'HR_MANAGER',
] as const;

async function main() {
  for (const name of systemRoles) {
    const existingRole = await prisma.role.findFirst({
      where: {
        name,
        scope: RoleScope.SYSTEM,
        organizationId: null,
      },
    });

    if (existingRole) {
      console.log(`Role ${name} already exists. Skipping.`);
      continue;
    }

    await prisma.role.create({
      data: {
        name,
        scope: RoleScope.SYSTEM,
        organizationId: null,
      },
    });

    console.log(`Role ${name} created.`);
  }

  console.log('System roles check completed.');
}

main()
  .catch((error: unknown) => {
    console.error('Failed to seed system roles:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
