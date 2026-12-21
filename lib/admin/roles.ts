export const STAFF_ROLES = ["ADMIN", "MODERATOR", "SUPPORT", "ANALYST"] as const;
export type StaffRole = (typeof STAFF_ROLES)[number];

export const ALL_ROLES = ["USER", ...STAFF_ROLES] as const;
export type AppRole = (typeof ALL_ROLES)[number];

export function isStaffRole(role: string | null | undefined): role is StaffRole {
  return STAFF_ROLES.includes(role as StaffRole);
}

export function isAppRole(role: string | null | undefined): role is AppRole {
  return ALL_ROLES.includes(role as AppRole);
}

export type AdminPermission =
  | "dashboard.read"
  | "users.read"
  | "users.write"
  | "users.role"
  | "users.impersonate"
  | "canvases.read"
  | "canvases.write"
  | "gallery.read"
  | "gallery.moderate"
  | "seed.write"
  | "assets.read"
  | "assets.write"
  | "connectors.read"
  | "connectors.write"
  | "brand.read"
  | "brand.write"
  | "styles.read"
  | "styles.write"
  | "jobs.read"
  | "jobs.write"
  | "reports.read"
  | "reports.write"
  | "analytics.read"
  | "settings.read"
  | "settings.write"
  | "audit.read"
  | "audit.export"
  | "pii.full";

const ALL_PERMS: AdminPermission[] = [
  "dashboard.read",
  "users.read",
  "users.write",
  "users.role",
  "users.impersonate",
  "canvases.read",
  "canvases.write",
  "gallery.read",
  "gallery.moderate",
  "seed.write",
  "assets.read",
  "assets.write",
  "connectors.read",
  "connectors.write",
  "brand.read",
  "brand.write",
  "styles.read",
  "styles.write",
  "jobs.read",
  "jobs.write",
  "reports.read",
  "reports.write",
  "analytics.read",
  "settings.read",
  "settings.write",
  "audit.read",
  "audit.export",
  "pii.full",
];

const ROLE_PERMS: Record<StaffRole, readonly AdminPermission[]> = {
  ADMIN: ALL_PERMS,
  MODERATOR: [
    "dashboard.read",
    "users.read",
    "canvases.read",
    "canvases.write",
    "gallery.read",
    "gallery.moderate",
    "assets.read",
    "reports.read",
    "reports.write",
    "jobs.read",
    "audit.read",
  ],
  SUPPORT: [
    "dashboard.read",
    "users.read",
    "users.write",
    "users.impersonate",
    "canvases.read",
    "assets.read",
    "connectors.read",
    "jobs.read",
    "reports.read",
    "pii.full",
  ],
  ANALYST: [
    "dashboard.read",
    "users.read",
    "canvases.read",
    "gallery.read",
    "assets.read",
    "connectors.read",
    "jobs.read",
    "analytics.read",
    "audit.read",
    "audit.export",
  ],
};

export function permissionsFor(role: StaffRole): readonly AdminPermission[] {
  return ROLE_PERMS[role];
}

export function hasPermission(
  role: StaffRole,
  permission: AdminPermission,
): boolean {
  return ROLE_PERMS[role].includes(permission);
}

export function canSeeFullPii(role: StaffRole): boolean {
  return hasPermission(role, "pii.full");
}
