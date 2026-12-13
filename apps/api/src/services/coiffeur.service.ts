import type { PrismaClient } from "@prisma/client";

export class CoiffeurService {
  constructor(private prisma: PrismaClient) {}

  async findById(id: string) {
    return this.prisma.coiffeur.findUnique({
      where: { id },
      select: {
        id: true,
        displayName: true,
        salonName: true,
        avatarUrl: true,
        address: true,
        phone: true,
        contactEmail: true,
        priceLevel: true,
        ratingAvg: true,
        reviewCount: true,
        services: {
          select: {
            id: true,
            name: true,
            durationMin: true,
            priceCents: true,
          },
        },
      },
    });
  }

  async list(take: number = 20, skip: number = 0) {
    const clampedTake = typeof take === "number" ? Math.min(Math.max(take, 0), 50) : 20;
    const clampedSkip = typeof skip === "number" ? Math.max(skip, 0) : 0;

    return this.prisma.coiffeur.findMany({
      take: clampedTake,
      skip: clampedSkip,
      orderBy: [{ ratingAvg: "desc" }, { id: "asc" }],
      select: {
        id: true,
        displayName: true,
        salonName: true,
        avatarUrl: true,
        address: true,
        phone: true,
        contactEmail: true,
        priceLevel: true,
        ratingAvg: true,
        reviewCount: true,
        services: {
          select: {
            id: true,
            name: true,
            durationMin: true,
            priceCents: true,
          },
        },
      },
    });
  }
}

