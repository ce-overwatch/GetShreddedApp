import { prisma } from "@/lib/db/prisma";

/**
 * Update a Program with optimistic locking.
 * Ensures concurrent updates don't silently overwrite each other.
 *
 * @param programId - The program to update
 * @param currentVersion - The version the caller read before making changes
 * @param data - Fields to update
 * @returns The updated program, or null if version conflict
 */
export async function updateProgramWithLock(
  programId: string,
  currentVersion: number,
  data: Record<string, unknown>
) {
  // updateMany returns a count — if version doesn't match, count is 0
  const result = await prisma.program.updateMany({
    where: {
      id: programId,
      version: currentVersion,
    },
    data: {
      ...data,
      version: currentVersion + 1,
    },
  });

  if (result.count === 0) {
    return null; // Version conflict — another request got there first
  }

  // Fetch and return the updated record
  return prisma.program.findUnique({ where: { id: programId } });
}
