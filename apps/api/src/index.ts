import { createServer } from "http";
import { createYoga } from "graphql-yoga";
import { readFileSync } from "fs";
import path from "path";
import { mutationResolvers } from "./resolvers/auth.resolver.js";
import { makeExecutableSchema } from "@graphql-tools/schema";
import { fileURLToPath } from "url";
import { PrismaClient } from "@prisma/client";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const prisma = new PrismaClient();

const typeDefs = readFileSync(
  path.join(__dirname, "./schema.graphql"),
  "utf-8",
);

const schema = makeExecutableSchema({
  typeDefs,
  resolvers: {
    Query: {},
    Mutation: mutationResolvers(prisma),
  },
});

const yoga = createYoga({
  schema,
  context: async ({ request }) => {
    const acceptLanguage = request.headers.get("accept-language") || "en";
    const locale = acceptLanguage.split(",")[0]?.split("-")[0] || "en";

    return {
      prisma,
      locale,
      request,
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
