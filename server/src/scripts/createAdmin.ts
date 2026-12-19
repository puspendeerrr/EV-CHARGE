import readline from 'readline';
import { Role } from '@prisma/client';
import { z } from 'zod';
import '../config/env';
import { prisma } from '../config/prisma';
import { hashPassword } from '../utils/auth.utils';

const adminEmailSchema = z
  .string({ error: 'ADMIN_EMAIL is required' })
  .trim()
  .toLowerCase()
  .email('ADMIN_EMAIL must be a valid email address');

const adminPasswordSchema = z
  .string({ error: 'Password is required' })
  .min(8, 'Password must be at least 8 characters')
  .max(72, 'Password cannot exceed 72 characters')
  .regex(/[A-Z]/, 'Password must include at least one uppercase letter')
  .regex(/[a-z]/, 'Password must include at least one lowercase letter')
  .regex(/[0-9]/, 'Password must include at least one number');

async function promptHiddenPassword(promptText: string): Promise<string> {
  if (!process.stdin.isTTY) {
    throw new Error(
      'ADMIN_PASSWORD environment variable is required in non-interactive environments.'
    );
  }

  return new Promise((resolve) => {
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
    });
    const stdin = process.stdin;
    const onData = (char: Buffer) => {
      const str = char.toString('utf8');
      if (str === '\r' || str === '\n' || str === '\u0004') {
        stdin.removeListener('data', onData);
      } else {
        process.stdout.clearLine?.(0);
        process.stdout.cursorTo?.(0);
        process.stdout.write(promptText);
      }
    };
    stdin.on('data', onData);
    rl.question(promptText, (answer) => {
      stdin.removeListener('data', onData);
      rl.close();
      process.stdout.write('\n');
      resolve(answer);
    });
  });
}

async function run(): Promise<void> {
  const emailParsed = adminEmailSchema.safeParse(process.env.ADMIN_EMAIL);
  if (!emailParsed.success) {
    console.error(
      'Invalid or missing ADMIN_EMAIL:',
      emailParsed.error.issues[0]?.message
    );
    process.exitCode = 1;
    return;
  }

  const email = emailParsed.data;
  const adminName = process.env.ADMIN_NAME?.trim() || 'VoltShare Admin';
  const allowPromotion = process.argv.includes('--promote-existing');

  const existing = await prisma.user.findUnique({
    where: { email },
    select: { id: true, role: true, isActive: true, isSuspended: true },
  });

  if (existing) {
    if (existing.role === Role.ADMIN) {
      console.log(
        `Admin account for ${email} already exists; existing admin account left unchanged.`
      );
      return;
    }

    if (!allowPromotion) {
      console.error(
        `Refusing automatic promotion of existing USER (${email}) to prevent accidental privilege escalation. Pass --promote-existing explicitly if intentional.`
      );
      process.exitCode = 1;
      return;
    }

    await prisma.user.update({
      where: { id: existing.id },
      data: {
        role: Role.ADMIN,
        isActive: true,
        isSuspended: false,
        suspendedReason: null,
        suspendedAt: null,
      },
    });
    console.log(`Promoted existing account ${email} to ADMIN.`);
    return;
  }

  const rawPassword =
    process.env.ADMIN_PASSWORD ||
    (await promptHiddenPassword('Enter strong ADMIN password: '));

  const passwordParsed = adminPasswordSchema.safeParse(rawPassword);
  if (!passwordParsed.success) {
    console.error(
      'Weak admin password:',
      passwordParsed.error.issues[0]?.message
    );
    process.exitCode = 1;
    return;
  }

  const passwordHash = await hashPassword(passwordParsed.data);

  await prisma.user.create({
    data: {
      name: adminName,
      email,
      passwordHash,
      role: Role.ADMIN,
      isHostOnboarded: false,
      isEmailVerified: true,
      isActive: true,
      isSuspended: false,
    },
  });

  console.log(`Created initial ADMIN account for ${email}.`);
}

run()
  .catch((error) => {
    console.error(
      'Admin setup failed:',
      error instanceof Error ? error.message : 'Unexpected error'
    );
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
