import { createServer } from "http";
import { createYoga, createSchema } from "graphql-yoga";

const yoga = createYoga({
  schema: createSchema({
    typeDefs: /* GraphQL */ `
      type Query {
        hello(name: String): String!
      }
    `,
    resolvers: {
      Query: {
        hello: (_: unknown, args: { name?: string }) =>
          `Hello, ${args.name || "World"}!`,
      },
    },
  }),
});

const server = createServer(yoga);

server.listen(4000, () => {
  console.log("API running at http://localhost:4000/graphql");
});
