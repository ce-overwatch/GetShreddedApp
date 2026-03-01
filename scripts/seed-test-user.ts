/**
 * Seed a test user with completed onboarding and an active program.
 * Usage: npx tsx scripts/seed-test-user.ts
 */
import "dotenv/config";
import { PrismaClient } from "../app/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";

const connectionString = process.env.DATABASE_URL!;
if (!connectionString) {
  throw new Error("DATABASE_URL not set");
}
const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

const TEST_EMAIL = "e2e-dashboard@test.com";
const TEST_PASSWORD = "TestPassword123!";

async function main() {
  // Clean up any existing test user
  const existing = await prisma.user.findUnique({ where: { email: TEST_EMAIL } });
  if (existing) {
    // Delete all related data
    await prisma.$transaction([
      prisma.dailyActivityLog.deleteMany({ where: { userId: existing.id } }),
      prisma.weeklyCheckIn.deleteMany({ where: { userId: existing.id } }),
      prisma.workoutLog.deleteMany({ where: { userId: existing.id } }),
      prisma.mealLog.deleteMany({ where: { userId: existing.id } }),
      prisma.healthEntry.deleteMany({ where: { userId: existing.id } }),
      prisma.program.deleteMany({ where: { userId: existing.id } }),
      prisma.userProfile.deleteMany({ where: { userId: existing.id } }),
      prisma.session.deleteMany({ where: { userId: existing.id } }),
      prisma.account.deleteMany({ where: { userId: existing.id } }),
      prisma.user.delete({ where: { id: existing.id } }),
    ]);
    console.log("Cleaned up existing test user");
  }

  const passwordHash = await bcrypt.hash(TEST_PASSWORD, 12);

  // Create user with profile
  const user = await prisma.user.create({
    data: {
      name: "E2E Test User",
      email: TEST_EMAIL,
      passwordHash,
      profile: {
        create: {
          onboardingStep: 10,
          onboardingComplete: true,
          age: 30,
          sex: "MALE",
          weight: 82,
          height: 178,
          bodyFat: 20,
          targetBodyFat: 12,
          targetWeight: 75,
          activityLevel: "MODERATELY_ACTIVE",
          experienceLevel: "INTERMEDIATE",
          exerciseFrequency: 4,
          exerciseTypes: ["STRENGTH"],
          allergies: [],
          dietaryRestrictions: [],
          favoriteFoods: ["chicken", "rice", "eggs"],
          preferredMealCount: 3,
          mealTiming: ["BREAKFAST", "LUNCH", "DINNER"],
          preferredWorkoutTypes: ["STRENGTH"],
          availableEquipment: ["BARBELL", "DUMBBELL"],
          trainingDays: ["MONDAY", "WEDNESDAY", "FRIDAY"],
          dietaryApproach: "FLEXIBLE_MACRO",
          coachingTone: "SCIENCE_COACH",
        },
      },
    },
  });

  console.log(`Created user: ${user.id}`);

  // Create initial health entry
  await prisma.healthEntry.create({
    data: {
      userId: user.id,
      weight: 82,
      bodyFat: 20,
    },
  });

  // Create an active program with realistic nutrition/training plans
  const now = new Date();
  const startDate = new Date(now);
  startDate.setDate(startDate.getDate() - 7); // Started 1 week ago

  const program = await prisma.program.create({
    data: {
      userId: user.id,
      name: "12-Week Lean Cut",
      status: "ACTIVE",
      durationWeeks: 12,
      startDate,
      dailyCalories: 2200,
      proteinGrams: 180,
      carbsGrams: 220,
      fatGrams: 65,
      nutritionPlan: {
        trainingDay: {
          calories: 2200,
          protein: 180,
          carbs: 220,
          fat: 65,
          meals: [
            { name: "Breakfast", calories: 550, protein: 40, carbs: 55, fat: 18, time: "7:00 AM", suggestions: ["Oatmeal with protein powder and berries", "3 eggs with toast"] },
            { name: "Lunch", calories: 700, protein: 55, carbs: 70, fat: 22, time: "12:30 PM", suggestions: ["Grilled chicken with rice and vegetables", "Turkey wrap with avocado"] },
            { name: "Dinner", calories: 650, protein: 55, carbs: 60, fat: 18, time: "7:00 PM", suggestions: ["Salmon with sweet potato and broccoli", "Lean beef stir-fry with rice"] },
            { name: "Snack", calories: 300, protein: 30, carbs: 35, fat: 7, time: "3:30 PM", suggestions: ["Greek yogurt with granola", "Protein shake with banana"] },
          ],
        },
        restDay: {
          calories: 1900,
          protein: 180,
          carbs: 150,
          fat: 70,
          meals: [
            { name: "Breakfast", calories: 480, protein: 40, carbs: 35, fat: 20, time: "8:00 AM", suggestions: ["Eggs with avocado toast", "Protein smoothie bowl"] },
            { name: "Lunch", calories: 600, protein: 55, carbs: 45, fat: 22, time: "1:00 PM", suggestions: ["Chicken salad with olive oil dressing", "Tuna wrap"] },
            { name: "Dinner", calories: 600, protein: 55, carbs: 45, fat: 20, time: "7:00 PM", suggestions: ["Grilled fish with vegetables", "Turkey meatballs with salad"] },
            { name: "Snack", calories: 220, protein: 30, carbs: 25, fat: 8, time: "4:00 PM", suggestions: ["Cottage cheese with fruit", "Protein bar"] },
          ],
        },
      },
      trainingPlan: {
        schedule: [
          {
            day: "Monday",
            name: "Upper Body Push",
            exercises: [
              { name: "Bench Press", sets: 4, reps: "8-10", restSeconds: 120 },
              { name: "Overhead Press", sets: 3, reps: "8-10", restSeconds: 90 },
              { name: "Incline Dumbbell Press", sets: 3, reps: "10-12", restSeconds: 90 },
              { name: "Lateral Raises", sets: 3, reps: "12-15", restSeconds: 60 },
              { name: "Tricep Pushdowns", sets: 3, reps: "12-15", restSeconds: 60 },
            ],
          },
          {
            day: "Wednesday",
            name: "Lower Body",
            exercises: [
              { name: "Barbell Squat", sets: 4, reps: "6-8", restSeconds: 180 },
              { name: "Romanian Deadlift", sets: 3, reps: "8-10", restSeconds: 120 },
              { name: "Leg Press", sets: 3, reps: "10-12", restSeconds: 90 },
              { name: "Leg Curl", sets: 3, reps: "12-15", restSeconds: 60 },
              { name: "Calf Raises", sets: 4, reps: "15-20", restSeconds: 60 },
            ],
          },
          {
            day: "Friday",
            name: "Upper Body Pull",
            exercises: [
              { name: "Barbell Row", sets: 4, reps: "8-10", restSeconds: 120 },
              { name: "Pull-ups", sets: 3, reps: "6-10", restSeconds: 90 },
              { name: "Cable Rows", sets: 3, reps: "10-12", restSeconds: 90 },
              { name: "Face Pulls", sets: 3, reps: "15-20", restSeconds: 60 },
              { name: "Barbell Curls", sets: 3, reps: "10-12", restSeconds: 60 },
            ],
          },
        ],
      },
      weeklyMilestones: [
        "Establish tracking habits and baseline strength numbers",
        "First weigh-in check: expect 0.5-1kg loss",
        "Progressive overload: add weight or reps to compound lifts",
        "Mid-program assessment: adjust calories if needed",
      ],
    },
  });

  console.log(`Created program: ${program.id} (${program.name})`);

  // Create a daily activity log for today
  await prisma.dailyActivityLog.create({
    data: {
      userId: user.id,
      date: now,
      activityLevel: "MODERATELY_ACTIVE",
      steps: 8500,
      waterMl: 1500,
    },
  });

  console.log("Created daily activity log");
  console.log(`\nTest credentials: ${TEST_EMAIL} / ${TEST_PASSWORD}`);
  console.log("Done!");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
