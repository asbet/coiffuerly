import { mergeResolvers } from "@graphql-tools/merge";
import type { IResolvers } from "@graphql-tools/utils";
import { authResolvers } from "./auth.resolver.js";
import { userResolvers } from "./user.resolver.js";
import { coiffeurResolvers } from "./coiffeur.resolver.js";
import { appointmentResolvers } from "./appointment.resolver.js";

export const resolvers: IResolvers = mergeResolvers([
  authResolvers,
  userResolvers,
  coiffeurResolvers,
  appointmentResolvers,
]);
