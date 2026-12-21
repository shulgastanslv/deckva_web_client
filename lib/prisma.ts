import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "./generated/prisma/client";

const connectionString = `${process.env.DATABASE_URL}`;

const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
};

function createPrismaClient() {
  const adapter = new PrismaPg({ connectionString });
  return new PrismaClient({ adapter });
}

function hasPublicWork(client: PrismaClient | undefined) {
  return Boolean(
    client &&
      typeof (client as PrismaClient & { publicWork?: unknown }).publicWork !==
        "undefined" &&
      typeof (client as PrismaClient & { adminAuditLog?: unknown }).adminAuditLog !==
        "undefined" &&
      typeof (client as PrismaClient & { notification?: unknown }).notification !==
        "undefined" &&
      typeof (client as PrismaClient & { mcpAccessToken?: unknown })
        .mcpAccessToken !== "undefined",
  );
}

function getPrismaClient() {
  if (hasPublicWork(globalForPrisma.prisma)) {
    return globalForPrisma.prisma!;
  }
  const client = createPrismaClient();
  if (process.env.NODE_ENV !== "production") {
    globalForPrisma.prisma = client;
  }
  return client;
}

const prisma = getPrismaClient();

export { prisma };
