import { getServerSession } from "next-auth";

import { authOptions } from "@/app/api/auth/[...nextauth]/auth-options";
import { AdminHttpError } from "@/lib/admin/errors";
import {
  hasPermission,
  isStaffRole,
  type AdminPermission,
  type StaffRole,
} from "@/lib/admin/roles";
import { prisma } from "@/lib/prisma";

export type StaffActor = {
  id: string;
  email: string;
  name: string | null;
  role: StaffRole;
};

export async function requireStaff(
  permission?: AdminPermission,
): Promise<StaffActor> {
  const session = await getServerSession(authOptions);
  const id = session?.user?.id;
  if (!id) {
    throw new AdminHttpError(401, "UNAUTHENTICATED", "Sign in required");
  }

  const row = await prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      bannedAt: true,
    },
  });
  if (!row || row.bannedAt) {
    throw new AdminHttpError(403, "FORBIDDEN", "Staff access required");
  }
  if (!isStaffRole(row.role)) {
    throw new AdminHttpError(403, "FORBIDDEN", "Staff access required");
  }
  if (permission && !hasPermission(row.role, permission)) {
    throw new AdminHttpError(403, "FORBIDDEN", "Insufficient permission");
  }
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    role: row.role,
  };
}

export async function getStaffActor(): Promise<StaffActor | null> {
  try {
    return await requireStaff();
  } catch {
    return null;
  }
}
