/*
  Warnings:

  - A unique constraint covering the columns `[tenantId,externalId]` on the table `messages` will be added. If there are existing duplicate values, this will fail.

*/
-- DropIndex
DROP INDEX "messages_externalId_key";

-- CreateIndex
CREATE UNIQUE INDEX "messages_tenantId_externalId_key" ON "messages"("tenantId", "externalId");
