import { describe, expect, test, jest } from '@jest/globals';
import { verifyAccessToken, generateAccessToken } from "../src/types/auth/tokens.js";
import { parse } from "cookie";

// Mock prisma and other dependencies if needed
const prismaMock = {
  user: {
    findUnique: jest.fn<() => Promise<any>>(),
  },
};

// This is the logic from index.ts context
async function getContextUser(request: any, prisma: any) {
  const cookies = parse(request.headers.get("cookie") || "");
  const token = request.headers.get("authorization")?.replace("Bearer ", "") || cookies.accessToken;

  let user = null;
  if (token) {
    try {
      const payload = verifyAccessToken(token);
      user = await prisma.user.findUnique({ where: { id: payload.userId } });
    } catch (e) {
      // Token invalid or expired
    }
  }
  return user;
}

describe("Auth Middleware (Context Logic)", () => {
  test("should return user from valid Authorization header", async () => {
    const mockUser = { id: "user-1", email: "test@test.com" };
    const token = generateAccessToken({ userId: "user-1", email: "test@test.com" });
    
    prismaMock.user.findUnique.mockResolvedValue(mockUser);

    const mockRequest = {
      headers: {
        get: jest.fn((name: string) => {
          if (name === "authorization") return `Bearer ${token}`;
          return null;
        }),
      },
    };

    const user = await getContextUser(mockRequest, prismaMock);
    expect(user).toEqual(mockUser);
    expect(prismaMock.user.findUnique).toHaveBeenCalledWith({ where: { id: "user-1" } });
  });

  test("should return user from valid cookie", async () => {
    const mockUser = { id: "user-2", email: "cookie@test.com" };
    const token = generateAccessToken({ userId: "user-2", email: "cookie@test.com" });
    
    prismaMock.user.findUnique.mockResolvedValue(mockUser);

    const mockRequest = {
      headers: {
        get: jest.fn((name: string) => {
          if (name === "cookie") return `accessToken=${token}`;
          return null;
        }),
      },
    };

    const user = await getContextUser(mockRequest, prismaMock);
    expect(user).toEqual(mockUser);
  });

  test("should return null for invalid token", async () => {
    const mockRequest = {
      headers: {
        get: jest.fn((name: string) => {
          if (name === "authorization") return `Bearer invalid-token`;
          return null;
        }),
      },
    };

    const user = await getContextUser(mockRequest, prismaMock);
    expect(user).toBeNull();
  });
});
