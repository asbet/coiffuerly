import type { PrismaClient, User } from "@prisma/client";
import type { ServerResponse } from "node:http";

export interface GraphQLContext {
  prisma: PrismaClient;
  user: User | null;
  res?: ServerResponse;
  request: Request;
  locale?: string;
}

