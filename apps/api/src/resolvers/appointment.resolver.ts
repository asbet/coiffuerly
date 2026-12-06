import { safeResolver } from "../utils/safeResolver.js";
import { AppointmentService } from "../services/appointment.service.js";
import type { GraphQLContext } from "../types/context.js";
import type { CreateAppointmentInput } from "@repo/types";

export const appointmentResolvers = {
  Query: {
    appointment: safeResolver(
      async (
        _: unknown,
        args: { id?: string; referenceCode?: string },
        ctx: GraphQLContext,
      ) => {
        const service = new AppointmentService(ctx.prisma);
        return service.findByIdOrReference(args.id, args.referenceCode);
      },
    ),
    appointments: safeResolver(
      async (_: unknown, args: { coiffeurId?: string }, ctx: GraphQLContext) => {
        const service = new AppointmentService(ctx.prisma);
        return service.listByCoiffeur(args.coiffeurId);
      },
    ),
  },
  Mutation: {
    createAppointment: safeResolver(
      async (
        _: unknown,
        args: { input: CreateAppointmentInput },
        ctx: GraphQLContext,
      ) => {
        const service = new AppointmentService(ctx.prisma);
        return service.create(args.input, ctx.user?.id);
      },
    ),
    cancelAppointment: safeResolver(
      async (_: unknown, args: { id: string }, ctx: GraphQLContext) => {
        const service = new AppointmentService(ctx.prisma);
        return service.cancel(args.id);
      },
    ),
  },
};
