import { PrismaClient, Role } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const coiffeursSeedData = [
  {
    userEmail: "owner1@example.test",
    firstName: "Sarah",
    lastName: "Johnson",
    displayName: "Sarah Johnson",
    salonName: "Elegant Cuts",
    avatarUrl:
      "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=400&auto=format&fit=crop&q=80",
    address: "123 Beauty St, Downtown",
    phone: "+1 555-0101",
    contactEmail: "contact@elegantcuts.test",
    priceLevel: 2,
    ratingAvg: 4.9,
    reviewCount: 127,
    services: [
      { name: "Haircuts", durationMin: 45, priceCents: 4500 },
      { name: "Coloring", durationMin: 90, priceCents: 11000 },
      { name: "Styling", durationMin: 45, priceCents: 5500 },
    ],
  },
  {
    userEmail: "owner2@example.test",
    firstName: "Michael",
    lastName: "Chen",
    displayName: "Michael Chen",
    salonName: "Style Studio",
    avatarUrl:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&auto=format&fit=crop&q=80",
    address: "456 Fashion Ave, Midtown",
    phone: "+1 555-0102",
    contactEmail: "contact@stylestudio.test",
    priceLevel: 3,
    ratingAvg: 4.8,
    reviewCount: 89,
    services: [
      { name: "Men's Cuts", durationMin: 30, priceCents: 4000 },
      { name: "Beard Trim", durationMin: 20, priceCents: 2500 },
      { name: "Hot Towel Shave", durationMin: 30, priceCents: 3500 },
    ],
  },
  {
    userEmail: "owner3@example.test",
    firstName: "Emma",
    lastName: "Williams",
    displayName: "Emma Williams",
    salonName: "Luxe Hair Lounge",
    avatarUrl:
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80",
    address: "789 Glamour Blvd, Uptown",
    phone: "+1 555-0103",
    contactEmail: "contact@luxehairlounge.test",
    priceLevel: 4,
    ratingAvg: 5.0,
    reviewCount: 203,
    services: [
      { name: "Wedding", durationMin: 120, priceCents: 25000 },
      { name: "Highlights", durationMin: 90, priceCents: 18000 },
      { name: "Balayage", durationMin: 120, priceCents: 22000 },
    ],
  },
  {
    userEmail: "owner4@example.test",
    firstName: "Lisa",
    lastName: "Davis",
    displayName: "Lisa Davis",
    salonName: "Chic Salon",
    avatarUrl:
      "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400&auto=format&fit=crop&q=80",
    address: "321 Style St, Westside",
    phone: "+1 555-0104",
    contactEmail: "contact@chicsalon.test",
    priceLevel: 2,
    ratingAvg: 4.7,
    reviewCount: 156,
    services: [
      { name: "Perms", durationMin: 90, priceCents: 9500 },
      { name: "Treatments", durationMin: 45, priceCents: 6000 },
      { name: "Blowout", durationMin: 40, priceCents: 4500 },
    ],
  },
  {
    userEmail: "owner5@example.test",
    firstName: "David",
    lastName: "Rodriguez",
    displayName: "David Rodriguez",
    salonName: "Modern Cuts",
    avatarUrl:
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&auto=format&fit=crop&q=80",
    address: "654 Trend Ave, Eastside",
    phone: "+1 555-0105",
    contactEmail: "contact@moderncuts.test",
    priceLevel: 1,
    ratingAvg: 4.6,
    reviewCount: 94,
    services: [
      { name: "Fades", durationMin: 30, priceCents: 2500 },
      { name: "Beard Styling", durationMin: 20, priceCents: 2000 },
      { name: "Kids Cut", durationMin: 25, priceCents: 2000 },
    ],
  },
  {
    userEmail: "owner6@example.test",
    firstName: "Jennifer",
    lastName: "Wilson",
    displayName: "Jennifer Wilson",
    salonName: "Beauty Boutique",
    avatarUrl:
      "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&auto=format&fit=crop&q=80",
    address: "987 Glamour St, Northside",
    phone: "+1 555-0106",
    contactEmail: "contact@beautyboutique.test",
    priceLevel: 3,
    ratingAvg: 4.9,
    reviewCount: 178,
    services: [
      { name: "Bridal", durationMin: 120, priceCents: 20000 },
      { name: "Updos", durationMin: 60, priceCents: 8500 },
      { name: "Hair Treatment", durationMin: 45, priceCents: 7000 },
    ],
  },
];

async function main() {
  console.log("Seeding coiffeurs and services...");
  const hashedPassword = await bcrypt.hash("OwnerPass123!", 10);

  for (const item of coiffeursSeedData) {
    const user = await prisma.user.upsert({
      where: { email: item.userEmail },
      update: {
        role: Role.OWNER,
        firstName: item.firstName,
        lastName: item.lastName,
      },
      create: {
        email: item.userEmail,
        password: hashedPassword,
        firstName: item.firstName,
        lastName: item.lastName,
        role: Role.OWNER,
      },
    });

    const coiffeur = await prisma.coiffeur.upsert({
      where: { userId: user.id },
      update: {
        displayName: item.displayName,
        salonName: item.salonName,
        avatarUrl: item.avatarUrl,
        address: item.address,
        phone: item.phone,
        contactEmail: item.contactEmail,
        priceLevel: item.priceLevel,
        ratingAvg: item.ratingAvg,
        reviewCount: item.reviewCount,
      },
      create: {
        userId: user.id,
        displayName: item.displayName,
        salonName: item.salonName,
        avatarUrl: item.avatarUrl,
        address: item.address,
        phone: item.phone,
        contactEmail: item.contactEmail,
        priceLevel: item.priceLevel,
        ratingAvg: item.ratingAvg,
        reviewCount: item.reviewCount,
      },
    });

    // Idempotent service sync for this coiffeur
    await prisma.service.deleteMany({
      where: { coiffeurId: coiffeur.id },
    });

    await prisma.service.createMany({
      data: item.services.map((svc) => ({
        coiffeurId: coiffeur.id,
        name: svc.name,
        durationMin: svc.durationMin,
        priceCents: svc.priceCents,
      })),
    });
  }

  console.log("Seeding completed successfully.");
}

main()
  .catch((e) => {
    console.error("Error during seeding:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

