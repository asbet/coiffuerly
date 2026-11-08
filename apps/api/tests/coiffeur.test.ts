import { describe, expect, test, jest } from "@jest/globals";
import { CoiffeurService } from "../src/services/coiffeur.service.js";
import { coiffeurResolvers } from "../src/resolvers/coiffeur.resolver.js";
import type { PrismaClient } from "@prisma/client";

describe("CoiffeurService & Resolver", () => {
  test("clamps take to 50 when take > 50 and skip to >= 0", async () => {
    const findManyMock = jest.fn<any>().mockResolvedValue([]);
    const prisma = {
      coiffeur: {
        findMany: findManyMock,
      },
    } as unknown as PrismaClient;

    const service = new CoiffeurService(prisma);

    await service.list(1000, -10);

    expect(findManyMock).toHaveBeenCalledWith(
      expect.objectContaining({
        take: 50,
        skip: 0,
        orderBy: [{ ratingAvg: "desc" }, { id: "asc" }],
      }),
    );
  });

  test("uses provided take when <= 50 and skip when >= 0", async () => {
    const mockData = [
      {
        id: "c1",
        displayName: "Sarah Johnson",
        salonName: "Elegant Cuts",
        avatarUrl: null,
        address: "123 Beauty St",
        phone: null,
        contactEmail: "contact@test.com",
        priceLevel: 2,
        ratingAvg: 4.9,
        reviewCount: 127,
        services: [{ id: "s1", name: "Haircut", durationMin: 30, priceCents: 3000 }],
      },
      {
        id: "c2",
        displayName: "Michael Chen",
        salonName: "Style Studio",
        avatarUrl: null,
        address: "456 Fashion Ave",
        phone: null,
        contactEmail: "contact@test2.com",
        priceLevel: 3,
        ratingAvg: 4.8,
        reviewCount: 89,
        services: [],
      },
    ];

    const findManyMock = jest.fn<any>().mockResolvedValue(mockData);
    const prisma = {
      coiffeur: {
        findMany: findManyMock,
      },
    } as unknown as PrismaClient;

    const service = new CoiffeurService(prisma);
    const result = await service.list(2, 0);

    expect(findManyMock).toHaveBeenCalledWith(
      expect.objectContaining({
        take: 2,
        skip: 0,
      }),
    );
    expect(result).toHaveLength(2);
    expect(result[0]?.displayName).toBe("Sarah Johnson");
  });

  test("resolver executes safeResolver and calls service", async () => {
    const mockList = [
      {
        id: "c1",
        displayName: "Sarah Johnson",
        salonName: "Elegant Cuts",
        avatarUrl: null,
        address: "123 Beauty St",
        phone: null,
        contactEmail: null,
        priceLevel: 2,
        ratingAvg: 4.9,
        reviewCount: 127,
        services: [],
      },
    ];

    const findManyMock = jest.fn<any>().mockResolvedValue(mockList);
    const prisma = {
      coiffeur: {
        findMany: findManyMock,
      },
    } as unknown as PrismaClient;

    const resolver = coiffeurResolvers.Query.coiffeurs;
    const result = await resolver(
      null,
      { take: 5, skip: 0 },
      { prisma } as any,
      {} as any,
    );

    expect(result).toEqual(mockList);
    expect(findManyMock).toHaveBeenCalledWith(
      expect.objectContaining({
        take: 5,
        skip: 0,
      }),
    );
  });
});

