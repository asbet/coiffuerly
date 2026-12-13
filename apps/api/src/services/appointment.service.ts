import type { PrismaClient } from "@prisma/client";
import { throwError } from "../utils/errors.js";
import type { CreateAppointmentInput } from "@repo/types";

export class AppointmentService {
  constructor(private prisma: PrismaClient) {}

  async create(input: CreateAppointmentInput, userId?: string) {
    if (!input.coiffeurId) {
      throwError("COIFFEUR_NOT_FOUND");
    }

    if (!input.serviceIds || input.serviceIds.length === 0) {
      throwError("SERVICES_REQUIRED");
    }

    // 1. Verify coiffeur exists
    const coiffeur = await this.prisma.coiffeur.findUnique({
      where: { id: input.coiffeurId },
    });

    if (!coiffeur) {
      throwError("COIFFEUR_NOT_FOUND");
    }

    // 2. Fetch and verify selected services
    const services = await this.prisma.service.findMany({
      where: {
        id: { in: input.serviceIds },
        coiffeurId: input.coiffeurId,
      },
    });

    if (services.length !== input.serviceIds.length) {
      throwError("SERVICES_REQUIRED");
    }

    // 3. Validate startTime
    const startDate = new Date(input.startTime);
    if (isNaN(startDate.getTime())) {
      throwError("INVALID_START_TIME");
    }

    // Allow 10 minutes tolerance for clock skew
    if (startDate.getTime() < Date.now() - 10 * 60 * 1000) {
      throwError("PAST_DATE_NOT_ALLOWED");
    }

    // 4. Calculate total duration and price from authoritative DB records
    const totalDurationMin = services.reduce(
      (sum, s) => sum + s.durationMin,
      0,
    );
    const totalPriceCents = services.reduce(
      (sum, s) => sum + s.priceCents,
      0,
    );

    const endDate = new Date(startDate.getTime() + totalDurationMin * 60000);

    // 5. Prevent double booking / overlapping slot conflicts
    const conflict = await this.prisma.appointment.findFirst({
      where: {
        coiffeurId: input.coiffeurId,
        status: { not: "CANCELLED" },
        startTime: { lt: endDate },
        endTime: { gt: startDate },
      },
    });

    if (conflict) {
      throwError("SLOT_ALREADY_BOOKED");
    }

    // 6. Generate unique readable reference code
    const referenceCode = `COIF-${Math.floor(10000 + Math.random() * 90000)}`;

    // 7. Persist appointment & services snapshot
    const appointment = await this.prisma.appointment.create({
      data: {
        referenceCode,
        coiffeurId: input.coiffeurId,
        userId: userId || null,
        status: "CONFIRMED",
        startTime: startDate,
        endTime: endDate,
        totalDurationMin,
        totalPriceCents,
        customerName: input.customerName || null,
        customerEmail: input.customerEmail || null,
        customerPhone: input.customerPhone || null,
        notes: input.notes || null,
        services: {
          create: services.map((s) => ({
            serviceId: s.id,
            priceCents: s.priceCents,
            durationMin: s.durationMin,
          })),
        },
      },
      include: {
        coiffeur: {
          include: { services: true },
        },
        services: {
          include: { service: true },
        },
      },
    });

    return this.formatAppointment(appointment);
  }

  async findByIdOrReference(id?: string, referenceCode?: string) {
    if (!id && !referenceCode) {
      throwError("BAD_REQUEST");
    }

    const appointment = await this.prisma.appointment.findFirst({
      where: {
        ...(id ? { id } : {}),
        ...(referenceCode ? { referenceCode } : {}),
      },
      include: {
        coiffeur: {
          include: { services: true },
        },
        services: {
          include: { service: true },
        },
      },
    });

    if (!appointment) {
      return null;
    }

    return this.formatAppointment(appointment);
  }

  async listByCoiffeur(coiffeurId?: string) {
    const appointments = await this.prisma.appointment.findMany({
      where: {
        ...(coiffeurId ? { coiffeurId } : {}),
      },
      orderBy: { startTime: "asc" },
      include: {
        coiffeur: {
          include: { services: true },
        },
        services: {
          include: { service: true },
        },
      },
    });

    return appointments.map((a: any) => this.formatAppointment(a));
  }

  async cancel(id: string) {
    const existing = await this.prisma.appointment.findUnique({
      where: { id },
    });

    if (!existing) {
      throwError("APPOINTMENT_NOT_FOUND");
    }

    const updated = await this.prisma.appointment.update({
      where: { id },
      data: { status: "CANCELLED" },
      include: {
        coiffeur: {
          include: { services: true },
        },
        services: {
          include: { service: true },
        },
      },
    });

    return this.formatAppointment(updated);
  }

  private formatAppointment(raw: any) {
    return {
      id: raw.id,
      referenceCode: raw.referenceCode,
      status: raw.status,
      startTime: raw.startTime.toISOString(),
      endTime: raw.endTime.toISOString(),
      totalDurationMin: raw.totalDurationMin,
      totalPriceCents: raw.totalPriceCents,
      customerName: raw.customerName,
      customerEmail: raw.customerEmail,
      customerPhone: raw.customerPhone,
      notes: raw.notes,
      createdAt: raw.createdAt.toISOString(),
      coiffeur: raw.coiffeur,
      services: (raw.services || []).map((as: any) => ({
        id: as.id,
        serviceId: as.serviceId,
        name: as.service?.name || "Service",
        durationMin: as.durationMin,
        priceCents: as.priceCents,
      })),
    };
  }
}
