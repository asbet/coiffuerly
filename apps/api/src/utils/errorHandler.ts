import { GraphQLError } from "graphql";
import { Prisma } from "@prisma/client";


export function handleError(error: unknown) {
    // Prisma known client errors
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
        return new GraphQLError("Database error", {
            extensions: {
                code: "PRISMA_ERROR",
                meta: error.meta,
            },
        });
    }

    // Custom thrown errors (e.g., throwError("USER_EXISTS"))
    if (error instanceof GraphQLError) {
        return error;
    }

    // General fallback
    return new GraphQLError("Internal server error", {
        extensions: {
            code: "INTERNAL_ERROR",
            original: String(error),
        },
    });
}