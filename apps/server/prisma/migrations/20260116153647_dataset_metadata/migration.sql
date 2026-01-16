-- AlterTable
ALTER TABLE "Dataset" ADD COLUMN     "baselineJson" JSONB,
ADD COLUMN     "baselineSummary" TEXT,
ADD COLUMN     "generationMetadata" JSONB,
ADD COLUMN     "summary" TEXT;
