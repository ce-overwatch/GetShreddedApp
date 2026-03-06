-- DropIndex (replaced by unique constraint)
DROP INDEX IF EXISTS "DailyActivityLog_userId_date_idx";
DROP INDEX IF EXISTS "WeeklyCheckIn_userId_weekNumber_idx";

-- CreateIndex (unique constraints also serve as indexes)
CREATE UNIQUE INDEX "DailyActivityLog_userId_date_key" ON "DailyActivityLog"("userId", "date");
CREATE UNIQUE INDEX "WeeklyCheckIn_userId_weekNumber_key" ON "WeeklyCheckIn"("userId", "weekNumber");
