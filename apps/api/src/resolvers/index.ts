import { mergeResolvers } from "@graphql-tools/merge";
import { authResolvers } from "./auth.resolver.js";

export const resolvers: any = mergeResolvers([
  authResolvers,
  // Add other resolvers here in the future
]);
