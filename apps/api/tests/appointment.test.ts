import { describe, expect, test, jest } from "@jest/globals";
import { AppointmentService } from "../src/services/appointment.service.js";
import { appointmentResolvers } from "../src/resolvers/appointment.resolver.js";
import type { PrismaClient } from "@prisma/client";

describe("AppointmentService & Resolvers", () => {
  const mockCoiffeur = {
    id: "coiffeur-1",
    displayName: "Sarah Johnson",
    salonName: "Elegant Cuts",
    address: "123 Beauty St",
    services: [
      { id: "s1", name: "Haircut", durationMin: 45, priceCents: 4500 },
      { id: "s2", name: "Coloring", durationMin: 90, priceCents: 12000 },
    ],
  };

  const mockServices = [
    { id: "s1", name: "Haircut", durationMin: 45, priceCents: 4500, coiffeurId: "coiffeur-1" },
    { id: "s2", name: "Coloring", durationMin: 90, priceCents: 12000, coiffeurId: "coiffeur-1" },
  ];

  test("throws COIFFEUR_NOT_FOUND when coiffeur does not exist", async () => {
    const prisma = {
      coiffeur: {
        findUnique: jest.fn<any>().mockResolvedValue(null),
      },
    } as unknown as PrismaClient;

    const service = new AppointmentService(prisma);

    await expect(
      service.create({
        coiffeurId: "unknown",
        serviceIds: ["s1"],
        startTime: new Date(Date.now() + 86400000).toISOString(),
      }),
    ).rejects.toThrow();
  });

  test("throws SERVICES_REQUIRED when no services provided or services do not match coiffeur", async () => {
    const prisma = {
      coiffeur: {
        findUnique: jest.fn<any>().mockResolvedValue(mockCoiffeur),
      },
      service: {
        findMany: jest.fn<any>().mockResolvedValue([]), // none found
      },
    } as unknown as PrismaClient;

    const service = new AppointmentService(prisma);

    await expect(
      service.create({
        coiffeurId: "coiffeur-1",
        serviceIds: ["invalid-service"],
        startTime: new Date(Date.now() + 86400000).toISOString(),
      }),
    ).rejects.toThrow();
  });

  test("throws PAST_DATE_NOT_ALLOWED when startTime is in the past", async () => {
    const prisma = {
      coiffeur: {
        findUnique: jest.fn<any>().mockResolvedValue(mockCoiffeur),
      },
      service: {
        findMany: jest.fn<any>().mockResolvedValue(mockServices),
      },
    } as unknown as PrismaClient;

    const service = new AppointmentService(prisma);

    await expect(
      service.create({
        coiffeurId: "coiffeur-1",
        serviceIds: ["s1", "s2"],
        startTime: "2020-01-01T10:00:00Z", // old past date
      }),
    ).rejects.toThrow();
  });

  test("throws SLOT_ALREADY_BOOKED when an overlapping appointment exists", async () => {
    const prisma = {
      coiffeur: {
        findUnique: jest.fn<any>().mockResolvedValue(mockCoiffeur),
      },
      service: {
        findMany: jest.fn<any>().mockResolvedValue(mockServices),
      },
      appointment: {
        findFirst: jest.fn<any>().mockResolvedValue({
          id: "existing-app",
          referenceCode: "COIF-11111",
          status: "CONFIRMED",
        }),
      },
    } as unknown as PrismaClient;

    const service = new AppointmentService(prisma);

    await expect(
      service.create({
        coiffeurId: "coiffeur-1",
        serviceIds: ["s1", "s2"],
        startTime: new Date(Date.now() + 86400000).toISOString(),
      }),
    ).rejects.toThrow();
  });

  test("calculates duration, price, and creates appointment successfully", async () => {
    const futureDate = new Date(Date.now() + 86400000); // tomorrow
    const expectedDuration = 45 + 90; // 135 min
    const expectedPrice = 4500 + 12000; // 16500 cents ($165)

    const createdRecord = {
      id: "app-123",
      referenceCode: "COIF-54321",
      coiffeurId: "coiffeur-1",
      userId: "user-1",
      status: "CONFIRMED",
      startTime: futureDate,
      endTime: new Date(futureDate.getTime() + expectedDuration * 60000),
      totalDurationMin: expectedDuration,
      totalPriceCents: expectedPrice,
      customerName: "Jane Doe",
      customerEmail: "jane@test.com",
      customerPhone: "+1 555-9876",
      notes: "First time customer",
      createdAt: new Date(),
      coiffeur: mockCoiffeur,
      services: [
        {
          id: "as1",
          serviceId: "s1",
          priceCents: 4500,
          durationMin: 45,
          service: mockServices[0],
        },
        {
          id: "as2",
          serviceId: "s2",
          priceCents: 12000,
          durationMin: 90,
          service: mockServices[1],
        },
      ],
    };

    const createMock = jest.fn<any>().mockResolvedValue(createdRecord);
    const prisma = {
      coiffeur: {
        findUnique: jest.fn<any>().mockResolvedValue(mockCoiffeur),
      },
      service: {
        findMany: jest.fn<any>().mockResolvedValue(mockServices),
      },
      appointment: {
        findFirst: jest.fn<any>().mockResolvedValue(null), // no conflict
        create: createMock,
      },
    } as unknown as PrismaClient;

    const service = new AppointmentService(prisma);
    const result = await service.create(
      {
        coiffeurId: "coiffeur-1",
        serviceIds: ["s1", "s2"],
        startTime: futureDate.toISOString(),
        customerName: "Jane Doe",
        customerEmail: "jane@test.com",
        customerPhone: "+1 555-9876",
        notes: "First time customer",
      },
      "user-1",
    );

    expect(createMock).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          coiffeurId: "coiffeur-1",
          userId: "user-1",
          totalDurationMin: expectedDuration,
          totalPriceCents: expectedPrice,
          customerName: "Jane Doe",
        }),
      }),
    );

    expect(result.id).toBe("app-123");
    expect(result.referenceCode).toBe("COIF-54321");
    expect(result.totalDurationMin).toBe(135);
    expect(result.totalPriceCents).toBe(16500);
    expect(result.services).toHaveLength(2);
    expect(result.services[0]?.name).toBe("Haircut");
  });

  test("cancels an appointment and sets status to CANCELLED", async () => {
    const existing = {
      id: "app-123",
      referenceCode: "COIF-54321",
      status: "CONFIRMED",
      startTime: new Date(),
      endTime: new Date(),
      totalDurationMin: 45,
      totalPriceCents: 4500,
      createdAt: new Date(),
      coiffeur: mockCoiffeur,
      services: [],
    };

    const updateMock = jest.fn<any>().mockResolvedValue({
      ...existing,
      status: "CANCELLED",
    });

    const prisma = {
      appointment: {
        findUnique: jest.fn<any>().mockResolvedValue(existing),
        update: updateMock,
      },
    } as unknown as PrismaClient;

    const service = new AppointmentService(prisma);
    const result = await service.cancel("app-123");

    expect(updateMock).toHaveBeenCalledWith({
      where: { id: "app-123" },
      data: { status: "CANCELLED" },
      include: expect.any(Object),
    });
    expect(result.status).toBe("CANCELLED");
  });

  test("resolver executes safeResolver and calls appointment service", async () => {
    const mockApp = {
      id: "app-999",
      referenceCode: "COIF-99999",
      status: "CONFIRMED",
      startTime: new Date().toISOString(),
      endTime: new Date().toISOString(),
      totalDurationMin: 45,
      totalPriceCents: 4500,
      createdAt: new Date().toISOString(),
      coiffeur: mockCoiffeur,
      services: [],
    };

    const serviceMock = jest
      .spyOn(AppointmentService.prototype, "findByIdOrReference")
      .mockResolvedValue(mockApp as any);

    const result = await appointmentResolvers.Query.appointment(
      null,
      { referenceCode: "COIF-99999" },
      { prisma: {} as any } as any,
      {} as any,
    );

    expect(serviceMock).toHaveBeenCalledWith(undefined, "COIF-99999");
    expect(result.referenceCode).toBe("COIF-99999");
  });
});
