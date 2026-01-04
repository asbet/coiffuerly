import bcrypt from "bcryptjs";
import { safeResolver } from "../utils/safeResolver.js";
import { throwError } from "../utils/errors.js";
import type { SignupArgs } from "../types/resolvers.js";
import type { PrismaClient } from "@prisma/client";

export const mutationResolvers = (prisma: PrismaClient) => ({
    signup: safeResolver(async (_: unknown, args: SignupArgs) => {
        const { email, password, firstName, lastName } = args.input;

        const existing = await prisma.user.findUnique({ where: { email } });
        if (existing) throwError("Email already in use", "USER_EXISTS");

        const hashed = await bcrypt.hash(password, 10);

        return prisma.user.create({
            data: {
                email,
                password: hashed,
                firstName,
                lastName,
            },
        });
    }),
});
