import { and, eq } from "drizzle-orm";
import { db, pool } from "./client";
import { departments, teamMembers } from "./schema";
import teamData from "./seed-data/team.json";

async function seed() {
  for (const department of teamData) {
    const [insertedDept] = await db
      .insert(departments)
      .values({
        name: department.name,
        sortOrder: teamData.indexOf(department),
      })
      .onConflictDoUpdate({
        target: departments.name,
        set: {
          sortOrder: teamData.indexOf(department),
        },
      })
      .returning({ id: departments.id });

    for (const member of department.members) {
      const existingMember = await db
        .select({ id: teamMembers.id })
        .from(teamMembers)
        .where(
          and(
            eq(teamMembers.name, member.name),
            eq(teamMembers.departmentId, insertedDept.id),
          ),
        );

      if (existingMember.length > 0) {
        await db
          .update(teamMembers)
          .set({
            role: member.role,
            photoUrl: member.photoUrl,
            sortOrder: department.members.indexOf(member),
            links: member.links,
          })
          .where(eq(teamMembers.id, existingMember[0].id));
      } else {
        await db.insert(teamMembers).values({
          departmentId: insertedDept.id,
          name: member.name,
          role: member.role,
          photoUrl: member.photoUrl,
          sortOrder: department.members.indexOf(member),
          links: member.links,
        });
      }
    }
  }
  console.log("Seeded team data");
}

seed()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
