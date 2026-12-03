import { describe, expect, it } from "vitest";
import { groupMembersByDepartment } from "./team.service";

const departments = [
  { id: 1, name: "Board" },
  { id: 3, name: "Events" },
  { id: 4, name: "Development" },
  { id: 5, name: "Marketing" },
];

// Someone in two departments has a row in each, with its own id.
const members = [
  {
    id: 1,
    departmentId: 1,
    name: "Rafael Pinho",
    role: "President",
    photoUrl: "/team/example.jpg",
    links: [{ type: "github", url: "https://github.com/acmfeup" }],
  },
  {
    id: 4,
    departmentId: 4,
    name: "Rafael Pinho",
    role: "Developer",
    photoUrl: "/team/example.jpg",
    links: [{ type: "github", url: "https://github.com/acmfeup" }],
  },
  {
    id: 3,
    departmentId: 3,
    name: "Casey Test",
    role: "Head of Events",
    photoUrl: null,
    links: [],
  },
  {
    id: 2,
    departmentId: 4,
    name: "Bebaz Teemo main",
    role: "Head of Development",
    photoUrl: null,
    links: [{ type: "github", url: "https://github.com/acmfeup" }],
  },
];

const result = groupMembersByDepartment(departments, members);
const memberIds = (i: number) => result[i].members.map((member) => member.id);

describe("groupMembersByDepartment", () => {
  it("places each member in their department, and a member of two departments in both", () => {
    expect(memberIds(0)).toEqual([1]);
    expect(memberIds(1)).toEqual([3]);
    expect(memberIds(2)).toEqual([4, 2]);
  });

  it("keeps the order of departments and of members", () => {
    expect(result.map((department) => department.name)).toEqual([
      "Board",
      "Events",
      "Development",
      "Marketing",
    ]);
    expect(result[2].members.map((member) => member.name)).toEqual([
      "Rafael Pinho",
      "Bebaz Teemo main",
    ]);
  });

  it("returns an empty member list for a department with no members", () => {
    expect(result[3]).toEqual({ id: 5, name: "Marketing", members: [] });
  });

  it("returns members in the shape of team.json, without departmentId", () => {
    expect(result[1].members[0]).toEqual({
      id: 3,
      name: "Casey Test",
      role: "Head of Events",
      photoUrl: null,
      links: [],
    });
  });
});
