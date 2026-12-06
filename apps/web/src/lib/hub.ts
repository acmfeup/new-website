import data from "@/data/hub.json";
import { API_URL } from "@/lib/auth";
import type { MemberLink, TeamMember } from "@/lib/team";

export type HubRole = "member" | "event_editor" | "admin";

export interface HubUser {
  id: string;
  name: string;
  email: string;
  image: string | null;
  department: string | null;
  role: HubRole;
}

export interface HubEvent {
  id: number;
  title: string;
  date: string;
  time: string;
  location: string;
}

export interface ProfileUpdate {
  name: string;
  photoUrl: string | null;
  links: MemberLink[];
}

export async function getCurrentUser(
  signal: AbortSignal,
): Promise<HubUser | null> {
  const response = await fetch(`${API_URL}/me`, {
    credentials: "include",
    signal,
  });
  if (response.status === 401) return null;
  if (!response.ok) throw new Error("Couldn't load the hub.");

  const {
    user,
    role,
    memberProfiles,
  }: {
    user: Pick<HubUser, "id" | "name" | "email" | "image">;
    role: HubRole;
    memberProfiles: { department: { name: string } }[];
  } = await response.json();

  return {
    ...user,
    role,
    department: memberProfiles[0]?.department.name ?? null,
  };
}

// When the API is ready, only this body changes.
export async function getUpcomingEvents(): Promise<HubEvent[]> {
  return data.events;
}

// When the API is ready, only this body changes.
export async function getMyProfile(): Promise<TeamMember> {
  return data.profile;
}

// When the API is ready, only this body changes.
export async function updateMyProfile(
  input: ProfileUpdate,
): Promise<TeamMember> {
  await new Promise((resolve) => setTimeout(resolve, 250));
  return { ...data.profile, ...input };
}
