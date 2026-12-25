-- MAIRO AI router measurements. New table only; nothing existing changes.
CREATE TABLE "AiCallLog" (
    "id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "organizationId" TEXT,
    "task" TEXT NOT NULL,
    "provider" TEXT NOT NULL,
    "model" TEXT NOT NULL,
    "ok" BOOLEAN NOT NULL,
    "errorKind" TEXT,
    "latencyMs" INTEGER NOT NULL,
    "inputTokens" INTEGER NOT NULL DEFAULT 0,
    "outputTokens" INTEGER NOT NULL DEFAULT 0,
    "costMicros" INTEGER NOT NULL DEFAULT 0,
    "attempt" INTEGER NOT NULL DEFAULT 1,
    CONSTRAINT "AiCallLog_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "AiCallLog_task_model_createdAt_idx" ON "AiCallLog"("task", "model", "createdAt");
CREATE INDEX "AiCallLog_organizationId_createdAt_idx" ON "AiCallLog"("organizationId", "createdAt");
