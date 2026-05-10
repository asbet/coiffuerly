import { describe, expect, test, jest } from '@jest/globals';
import { authResolvers } from "../src/resolvers/auth.resolver.js";
import { prismaMock } from "./__mocks__/prisma.js";
import bcrypt from "bcryptjs";
import { generateAccessToken, generateRefreshToken } from "../src/types/auth/tokens.js";

describe("Auth Resolvers", () => {
  const loginResolver = authResolvers.Mutation.login;
  const logoutResolver = authResolvers.Mutation.logout;
  const refreshResolver = authResolvers.Mutation.refreshToken;

  const mockUser = {
    id: "user-123",
    email: "test@example.com",
    password: "hashedpassword",
    firstName: "Test",
    lastName: "User",
    role: "USER" as const,
    refreshToken: "hashed-refresh-token",
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  test("login should set cookies and return payload", async () => {
    prismaMock.user.findUnique.mockResolvedValue(mockUser);
    jest.spyOn(bcrypt, "compare").mockImplementation(() => Promise.resolve(true));
    prismaMock.user.update.mockResolvedValue(mockUser);

    const mockRes = {
      setHeader: jest.fn(),
    };

    const result = await loginResolver(
      null,
      { input: { email: "test@example.com", password: "password123" } },
      { prisma: prismaMock, res: mockRes },
      {} as any
    );

    expect(result.user.email).toBe("test@example.com");
    expect(result.accessToken).toBeDefined();
    expect(result.refreshToken).toBeDefined();
    expect(mockRes.setHeader).toHaveBeenCalledWith("Set-Cookie", expect.any(Array));
  });

  test("logout should clear cookies and DB", async () => {
    prismaMock.user.update.mockResolvedValue({ ...mockUser, refreshToken: null });

    const mockRes = {
      setHeader: jest.fn(),
    };

    const result = await logoutResolver(
      null,
      {},
      { prisma: prismaMock, res: mockRes, user: mockUser },
      {} as any
    );

    expect(result).toBe(true);
    expect(prismaMock.user.update).toHaveBeenCalledWith({
      where: { id: mockUser.id },
      data: { refreshToken: null },
    });
    expect(mockRes.setHeader).toHaveBeenCalledWith("Set-Cookie", expect.any(Array));
    // Verify cookies are cleared (maxAge: 0)
    const calls = (mockRes.setHeader as jest.Mock).mock.calls;
    const cookies = (calls[0]?.[1] || []) as string[];
    expect(cookies[0]).toContain("Max-Age=0");
    expect(cookies[1]).toContain("Max-Age=0");
  });

  test("refreshToken should rotate tokens", async () => {
    const refreshToken = generateRefreshToken({ userId: mockUser.id, email: mockUser.email });
    
    prismaMock.user.findUnique.mockResolvedValue(mockUser);
    prismaMock.user.update.mockResolvedValue(mockUser);
    
    // Mock compareRefreshToken (bcrypt)
    jest.spyOn(bcrypt, "compare").mockImplementation(() => Promise.resolve(true));

    const mockRes = {
      setHeader: jest.fn(),
    };
    const mockReq = {
      headers: {
        get: jest.fn().mockReturnValue(`refreshToken=${refreshToken}`),
      },
    };

    const result = await refreshResolver(
      null,
      {},
      { prisma: prismaMock, res: mockRes, request: mockReq },
      {} as any
    );

    expect(result.accessToken).toBeDefined();
    expect(result.refreshToken).toBeDefined();
    expect(mockRes.setHeader).toHaveBeenCalledWith("Set-Cookie", expect.any(Array));
  });
});
