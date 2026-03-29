import { describe, expect, test, jest } from '@jest/globals';
import { mutationResolvers } from "../src/resolvers/mutation.js";
import { GraphQLError } from "graphql";
import { prismaMock } from "./__mocks__/prisma.js";

describe("Signup Resolver", () => {
  const resolver = mutationResolvers(prismaMock as any).signup;

  test("should create a new user", async () => {
    prismaMock.user.findUnique.mockResolvedValue(null);
    prismaMock.user.create.mockResolvedValue({
      id: 1,
      email: "test@example.com",
      firstName: "Test",
      lastName: "User",
      password: "hashedpassword",
    });

    const result = await resolver(
      null, // parent
      {
        input: {
          email: "test@example.com",
          password: "123456",
          firstName: "Test",
          lastName: "User",
        },
      }, // args
      {},   // ctx (mocked)
      {}    // info (mocked)
    );


    expect(result.email).toBe("test@example.com");
    expect(prismaMock.user.create).toHaveBeenCalled();
  });

  test("should throw USER_EXISTS error", async () => {
    prismaMock.user.findUnique.mockResolvedValue({ id: 1 });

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
        {},
        {}
      )
    ).rejects.toBeInstanceOf(GraphQLError);
    ;
  });
});
