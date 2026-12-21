
import { cookies } from "next/headers";
import crypto from "crypto";

import connectDB from "@/lib/mongodb";
import Admin from "@/models/Admin";
import Session from "@/models/Session";

export async function getCurrentAdmin() {
  await connectDB();

  const cookieStore = await cookies();
  const sessionToken = cookieStore.get("cbt_session")?.value;

  if (!sessionToken) {
    return null;
  }

  const tokenHash = crypto
    .createHash("sha256")
    .update(sessionToken)
    .digest("hex");

  const session = await Session.findOne({
    tokenHash,
    expiresAt: { $gt: new Date() },
  });

  if (!session) {
    return null;
  }

  const admin = await Admin.findOne({
    _id: session.adminId,
    isActive: true,
  }).select("_id name email role");

  if (!admin) {
    return null;
  }

  return {
    id: admin._id.toString(),
    name: admin.name,
    email: admin.email,
    role: admin.role,
  };
}
