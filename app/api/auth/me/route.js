
import { NextResponse } from "next/server";
import crypto from "crypto";
import { cookies } from "next/headers";

import connectDB from "@/lib/mongodb";
import Admin from "@/models/Admin";
import Session from "@/models/Session";

export async function GET() {
  try {
    await connectDB();

    const cookieStore = await cookies();

    const sessionToken = cookieStore.get("cbt_session")?.value;

    if (!sessionToken) {
      return NextResponse.json(
        {
          success: false,
          message: "Not authenticated.",
        },
        { status: 401 }
      );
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
      return NextResponse.json(
        {
          success: false,
          message: "Session expired. Please log in again.",
        },
        { status: 401 }
      );
    }

    const admin = await Admin.findOne({
      _id: session.adminId,
      isActive: true,
    }).select("_id name email role");

    if (!admin) {
      return NextResponse.json(
        {
          success: false,
          message: "Administrator not found.",
        },
        { status: 401 }
      );
    }

    return NextResponse.json({
      success: true,
      admin: {
        id: admin._id.toString(),
        name: admin.name,
        email: admin.email,
        role: admin.role,
      },
    });
  } catch (error) {
    console.error("Current admin API error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Something went wrong.",
      },
      { status: 500 }
    );
  }
}
