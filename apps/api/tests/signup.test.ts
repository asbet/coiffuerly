import { describe, expect, test, jest } from '@jest/globals';
import { authResolvers } from "../src/resolvers/auth.resolver.js";
import { GraphQLError } from "graphql";
import { prismaMock } from "./__mocks__/prisma.js";

describe("Signup Resolver", () => {
  const resolver = authResolvers.Mutation.signup;

  test("should create a new user", async () => {
    prismaMock.user.findUnique.mockResolvedValue(null);
    prismaMock.user.create.mockResolvedValue({
      id: "1",
      email: "test@example.com",
      firstName: "Test",
      lastName: "User",
      password: "hashedpassword",
      role: "USER",
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    prismaMock.user.update.mockResolvedValue({ id: "1" });

    const result = await resolver(
      null,
      {
        input: {
          email: "test@example.com",
          password: "123456",
          firstName: "Test",
          lastName: "User",
        },
      },
      { prisma: prismaMock },
      {} as any
    );

    expect(result.user.email).toBe("test@example.com");
    expect(result.accessToken).toBeDefined();
    expect(result.refreshToken).toBeDefined();
    expect(prismaMock.user.create).toHaveBeenCalled();
  });

  test("should throw USER_EXISTS error", async () => {
    prismaMock.user.findUnique.mockResolvedValue({ id: "1" });

    await expect(
      resolver(
        null,
        {
          input: {
            email: "test@example.com",
            password: "123456",
            firstName: "Test",
            lastName: "User",
          },
        },
        { prisma: prismaMock },
        {} as any
      )
    ).rejects.toThrow();
  });
});
