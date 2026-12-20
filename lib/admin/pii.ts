import { canSeeFullPii, type StaffRole } from "@/lib/admin/roles";

export function maskEmail(email: string): string {
  const [local, domain] = email.split("@");
  if (!local || !domain) return "***";
  const keep = local.slice(0, 1);
  return `${keep}***@${domain}`;
}

export function maskName(name: string | null | undefined): string | null {
  if (!name?.trim()) return name ?? null;
  const trimmed = name.trim();
  return `${trimmed[0]}***`;
}

export function presentPii(
  role: StaffRole,
  input: { email?: string | null; name?: string | null },
): { email: string | null; name: string | null } {
  if (canSeeFullPii(role)) {
    return { email: input.email ?? null, name: input.name ?? null };
  }
  return {
    email: input.email ? maskEmail(input.email) : null,
    name: maskName(input.name),
  };
}
