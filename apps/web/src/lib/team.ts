import team from "@/data/team.json";

export const LINK_TYPES = [
  { value: "link", label: "Link" },
  { value: "github", label: "GitHub" },
  { value: "linkedin", label: "LinkedIn" },
  { value: "instagram", label: "Instagram" },
  { value: "website", label: "Website" },
] as const;

export type LinkType = (typeof LINK_TYPES)[number]["value"];

export const MAX_LINKS = 3;

export type MemberLink = {
  type: string;
  url: string;
};

// A missing value is null, never an omitted key.
export type TeamMember = {
  id: number;
  name: string;
  role: string;
  // Path under apps/web/public
  photoUrl: string | null;
  // Empty when the member has none. List order is display order.
  // At most MAX_LINKS per member, enforced by the backend later.
  links: MemberLink[];
};

export type Department = {
  id: number;
  name: string;
  members: TeamMember[];
};

// When the API is ready, only this body changes.
export async function getTeam(): Promise<Department[]> {
  return team;
}
