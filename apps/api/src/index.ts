import { createServer } from "http";
import { createYoga } from "graphql-yoga";
import { readFileSync } from "fs";
import path from "path";
import { mutationResolvers } from "./resolvers/auth.resolver.js";

import { makeExecutableSchema } from "@graphql-tools/schema";

import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

import { PrismaClient } from "@prisma/client";


const prisma = new PrismaClient();
const typeDefs = readFileSync(path.join(__dirname, "./schema.graphql"), "utf-8");
// Build executable schema
const schema = makeExecutableSchema({
  typeDefs,
  resolvers: {
    Query: {
      hello: () => "Hello World",
    },
    Mutation: mutationResolvers(prisma),
  },
});

// Create Yoga server
const yoga = createYoga({ schema });

const server = createServer(yoga)
// const yoga = createYoga({
//   schema: createSchema({
//     typeDefs: /* GraphQL */ `
//       type Query {
//         hello(name: String): String!
//       }
//     `,
//     resolvers: {
//       Query: {
//         hello: (_: unknown, args: { name?: string }) =>
//           `Hello, ${args.name || "World"}!`,
//       },
//     },
//   }),
// });

server.listen(4000, () => {
  console.log("🚀 Server running on http://localhost:4000/graphql");
});
