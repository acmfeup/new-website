import { Injectable } from "@nestjs/common";
import { asc } from "drizzle-orm";
import { db } from "../db/client";
import { departments, teamMembers } from "../db/schema";

export function groupMembersByDepartment(
  allDepartments: {
    id: number;
    name: string;
  }[],
  allTeamMembers: {
    id: number;
    departmentId: number;
    name: string;
    role: string;
    photoUrl: string | null;
    links: { type: string; url: string }[];
  }[],
) {
  return allDepartments.map((department) => ({
    id: department.id,
    name: department.name,
    members: allTeamMembers
      .filter((member) => member.departmentId === department.id)
      .map((member) => ({
        id: member.id,
        name: member.name,
        role: member.role,
        photoUrl: member.photoUrl,
        links: member.links,
      })),
  }));
}

@Injectable()
export class TeamService {
  async findAll() {
    const allDepartments = await db
      .select({
        id: departments.id,
        name: departments.name,
      })
      .from(departments)
      .orderBy(asc(departments.sortOrder));

    const allTeamMembers = await db
      .select({
        id: teamMembers.id,
        departmentId: teamMembers.departmentId,
        name: teamMembers.name,
        role: teamMembers.role,
        photoUrl: teamMembers.photoUrl,
        links: teamMembers.links,
      })
      .from(teamMembers)
      .orderBy(asc(teamMembers.sortOrder));

    return groupMembersByDepartment(allDepartments, allTeamMembers);
  }
}
