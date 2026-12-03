import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { db, pool } from "./client";
import { departments, events, teamMembers } from "./schema";

async function seed() {
  const departmentsPath = resolve(__dirname, "../../../web/src/data/team.json");
  const departmentsText = await readFile(departmentsPath, "utf8");

  const departmentsList = JSON.parse(departmentsText);

  const eventsPath = resolve(__dirname, "../../../web/src/data/events.json");
  const eventsText = await readFile(eventsPath, "utf8");
  const eventsList = JSON.parse(eventsText);

  await db.transaction(async (tx) => {
    await tx.delete(teamMembers);
    await tx.delete(departments);
    await tx.delete(events);

    for (const [index, department] of departmentsList.entries()) {
      const [savedDepartment] = await tx
        .insert(departments)
        .values({
          name: department.name,
          sortOrder: index,
        })
        .returning({ id: departments.id });

      if (!savedDepartment) {
        throw new Error(`Department not found: ${department.name}`);
      }

      for (const [memberIndex, member] of department.members.entries()) {
        await tx.insert(teamMembers).values({
          departmentId: savedDepartment.id,
          name: member.name,
          role: member.role,
          photoUrl: member.photoUrl,
          sortOrder: memberIndex,
          links: member.links,
        });
      }
    }

    for (const event of eventsList) {
      await tx.insert(events).values({
        slug: event.slug,
        title: event.title,
        startsAt: new Date(event.startsAt),
        endsAt: event.endsAt ? new Date(event.endsAt) : null,
        location: event.location,
        description: event.description,
        coverImage: event.coverImage ?? null,
        speakers: event.speakers ?? [],
        organisers: event.organisers ?? [],
        photos: event.photos ?? [],
        links: event.links ?? [],
      });
    }
  });
}

seed()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
