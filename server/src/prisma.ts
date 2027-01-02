import { PrismaClient } from "@prisma/client";

// One connection pool per API process, shared by controllers and readiness checks.
export const prisma = new PrismaClient();
