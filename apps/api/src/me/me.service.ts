import { Injectable } from "@nestjs/common";
import { eq } from "drizzle-orm";
import { db } from "../db/client";
import { departments, teamMembers } from "../db/schema";

@Injectable()
export class MeService {
  async findMemberProfiles(userId: string) {
    return db
      .select({
        id: teamMembers.id,
        name: teamMembers.name,
        role: teamMembers.role,
        photoUrl: teamMembers.photoUrl,
        links: teamMembers.links,
        department: {
          id: departments.id,
          name: departments.name,
        },
      })
      .from(teamMembers)
      .innerJoin(departments, eq(teamMembers.departmentId, departments.id))
      .where(eq(teamMembers.userId, userId))
      .orderBy(departments.sortOrder, teamMembers.sortOrder);
  }
}
