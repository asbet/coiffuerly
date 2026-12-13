-- CreateTable
CREATE TABLE "Coiffeur" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "displayName" TEXT NOT NULL,
    "salonName" TEXT NOT NULL,
    "avatarUrl" TEXT,
    "address" TEXT NOT NULL,
    "phone" TEXT,
    "contactEmail" TEXT,
    "priceLevel" INTEGER NOT NULL DEFAULT 2,
    "ratingAvg" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "reviewCount" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Coiffeur_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Service" (
    "id" TEXT NOT NULL,
    "coiffeurId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "durationMin" INTEGER NOT NULL,
    "priceCents" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Service_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Coiffeur_userId_key" ON "Coiffeur"("userId");

-- CreateIndex
CREATE INDEX "Service_coiffeurId_idx" ON "Service"("coiffeurId");

-- AddForeignKey
ALTER TABLE "Coiffeur" ADD CONSTRAINT "Coiffeur_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Service" ADD CONSTRAINT "Service_coiffeurId_fkey" FOREIGN KEY ("coiffeurId") REFERENCES "Coiffeur"("id") ON DELETE CASCADE ON UPDATE CASCADE;
