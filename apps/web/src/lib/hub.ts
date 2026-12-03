import data from "@/data/hub.json";

export type HubRole = "member" | "event_editor" | "admin";

export interface HubUser {
  id: number;
  name: string;
  department: string;
  role: HubRole;
}

export interface HubEvent {
  id: number;
  title: string;
  date: string;
  time: string;
  location: string;
}

function parseHubRole(role: string): HubRole {
  switch (role) {
    case "editor":
    case "event_editor":
      return "event_editor";
    case "member":
    case "admin":
      return role;
    default:
      throw new Error(`Unknown hub role: ${role}`);
  }
}

export async function getCurrentUser(): Promise<HubUser> {
  return { ...data.user, role: parseHubRole(data.user.role) };
}

// When the API is ready, only this body changes.
export async function getUpcomingEvents(): Promise<HubEvent[]> {
  return data.events;
}
