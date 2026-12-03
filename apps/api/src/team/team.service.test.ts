import { describe, expect, it } from "vitest";
import { groupMembersByDepartment } from "./team.service";

const departments = [
  { id: 1, name: "Board" },
  { id: 3, name: "Events" },
  { id: 4, name: "Development" },
];

const members = [
  {
    id: 4,
    departmentId: 1,
    name: "Rafael Pinho",
    role: "President",
    photoUrl: "/team/example.jpg",
    links: [
      { type: "github", url: "https://github.com/acmfeup" },
      { type: "linkedin", url: "https://www.linkedin.com/" },
      { type: "instagram", url: "https://www.instagram.com/" },
    ],
  },
  {
    id: 4,
    departmentId: 4,
    name: "Rafael Pinho",
    role: "President",
    photoUrl: "/team/example.jpg",
    links: [
      { type: "github", url: "https://github.com/acmfeup" },
      { type: "linkedin", url: "https://www.linkedin.com/" },
      { type: "instagram", url: "https://www.instagram.com/" },
    ],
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

describe("groupMembersByDepartment", () => {
  it("should place each member in their matching department", () => {
    expect(result[0].members.length).toBe(1);
    expect(result[1].members.length).toBe(1);
    expect(result[2].members.length).toBe(2);
    expect(result[0].members[0].name).toBe("Rafael Pinho");
    expect(result[1].members[0].name).toBe("Casey Test");
    expect(result[2].members[0].name).toBe("Rafael Pinho");
    expect(result[2].members[1].name).toBe("Bebaz Teemo main");
  });
  it("order should be kept", () => {
    expect(result.map((department) => department.name)).toEqual([
      "Board",
      "Events",
      "Development",
    ]);
    expect(result[0].members.map((member) => member.name)).toEqual([
      "Rafael Pinho",
    ]);
    expect(result[1].members.map((member) => member.name)).toEqual([
      "Casey Test",
    ]);
    expect(result[2].members.map((member) => member.name)).toEqual([
      "Rafael Pinho",
      "Bebaz Teemo main",
    ]);
  });
  it("a member in 2 departments should appear in both", () => {
    expect(result[0].members.map((member) => member.name)).toContain(
      "Rafael Pinho",
    );
    expect(result[2].members.map((member) => member.name)).toContain(
      "Rafael Pinho",
    );
  });
});
