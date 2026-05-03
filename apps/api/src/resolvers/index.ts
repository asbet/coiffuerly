import { mergeResolvers } from "@graphql-tools/merge";
import { authResolvers } from "./auth.resolver.js";
import { userResolvers } from "./user.resolver.js";

export const resolvers: any = mergeResolvers([
  authResolvers,
  userResolvers,
]);
