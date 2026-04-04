import { GraphQLError } from "graphql";
import { Prisma } from "@prisma/client";
import { translateError } from "./translateError.js";

export function handleError(error: unknown, locale: string = "en") {
  // Prisma known client errors
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    let code = "PRISMA_ERROR";

    switch (error.code) {
      case "P2002":
        code = "UNIQUE_CONSTRAINT";
        break;
      case "P2025":
        code = "RECORD_NOT_FOUND";
        break;
      default:
        code = "PRISMA_ERROR";
        break;
    }

    return new GraphQLError(translateError(code, locale), {
      extensions: {
        code,
        prismaCode: error.code,
        meta: error.meta,
      },
    });
  }

  // Custom GraphQLError thrown via throwError(...)
  if (error instanceof GraphQLError) {
    const code =
      typeof error.extensions?.code === "string"
        ? error.extensions.code
        : "BAD_REQUEST";

    return new GraphQLError(translateError(code, locale), {
      extensions: {
        ...error.extensions,
        code,
      },
    });
  }

  // Unknown fallback
  console.error("Unknown API Error:", error);
  return new GraphQLError(translateError("INTERNAL_ERROR", locale), {
    extensions: {
      code: "INTERNAL_ERROR",
    },
  });
}
