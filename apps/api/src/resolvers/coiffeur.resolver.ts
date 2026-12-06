import { CoiffeurService } from "../services/coiffeur.service.js";
import { safeResolver } from "../utils/safeResolver.js";
import type { GraphQLContext } from "../types/context.js";

export interface CoiffeursArgs {
  take?: number;
  skip?: number;
}

export interface CoiffeurArgs {
  id: string;
}

export const coiffeurResolvers = {
  Query: {
    coiffeurs: safeResolver(
      async (_: unknown, args: CoiffeursArgs, ctx: GraphQLContext) => {
        const coiffeurService = new CoiffeurService(ctx.prisma);
        return coiffeurService.list(args.take, args.skip);
      },
    ),
    coiffeur: safeResolver(
      async (_: unknown, args: CoiffeurArgs, ctx: GraphQLContext) => {
        const coiffeurService = new CoiffeurService(ctx.prisma);
        return coiffeurService.findById(args.id);
      },
    ),
  },
};

