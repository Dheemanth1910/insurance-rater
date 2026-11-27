-- CreateEnum
CREATE TYPE "RunState" AS ENUM ('queued', 'processing', 'completed', 'failed');

-- CreateTable
CREATE TABLE "Run" (
    "id" TEXT NOT NULL,
    "state" "RunState" NOT NULL DEFAULT 'queued',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "fileName" TEXT NOT NULL,
    "fileKey" TEXT NOT NULL,
    "fileHash" TEXT NOT NULL,
    "facts" JSONB,
    "result" JSONB,
    "rulesVersion" TEXT,
    "error" TEXT,

    CONSTRAINT "Run_pkey" PRIMARY KEY ("id")
);
