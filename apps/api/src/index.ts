import { createServer } from "http";
import { createYoga } from "graphql-yoga";
import path from "path";
import { makeExecutableSchema } from "@graphql-tools/schema";
import { fileURLToPath } from "url";
import { PrismaClient } from "@prisma/client";
import { loadFilesSync } from '@graphql-tools/load-files';
import { mergeTypeDefs } from '@graphql-tools/merge';
import { resolvers } from './resolvers/index.js';
import { parse } from "cookie";
import { verifyAccessToken } from "./types/auth/tokens.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const prisma = new PrismaClient();

const typesArray = loadFilesSync(path.join(__dirname, "./schemas/**/*.graphql"));
const typeDefs = mergeTypeDefs(typesArray);

const schema = makeExecutableSchema({
  typeDefs,
  resolvers,
});

const yoga = createYoga({
  schema,
  context: async ({ request, res }: any) => {
    const acceptLanguage = request.headers.get("accept-language") || "en";
    const locale = acceptLanguage.split(",")[0]?.split("-")[0] || "en";

    const cookies = parse(request.headers.get("cookie") || "");
    const token = request.headers.get("authorization")?.replace("Bearer ", "") || cookies.accessToken;

    let user = null;
    if (token) {
      try {
        const payload = verifyAccessToken(token);
        user = await prisma.user.findUnique({ where: { id: payload.userId } });
      } catch (e) {
        // Token invalid or expired
      }
    }

    return {
      prisma,
      locale,
      request,
      res,
      user,
    };
  },
});

const server = createServer(yoga);

const port = process.env.PORT || 4000;
const apiUrl = process.env.NEXT_PUBLIC_API_URL;

if (!apiUrl) {
  throw new Error("NEXT_PUBLIC_API_URL is not defined from backend");
}

server.listen(port, () => {
  console.log(`🚀 Server running on ${apiUrl}`);
});
