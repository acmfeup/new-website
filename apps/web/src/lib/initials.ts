export function getInitials(name: string): string {
  const initials = name
    .split(/\s+/)
    .map((word) => word.match(/\p{L}/u)?.[0] ?? "")
    .filter(Boolean);
  const first = initials[0] ?? "";
  const last = initials.length > 1 ? initials[initials.length - 1] : "";
  return (first + last).toUpperCase();
}
