
import { NextResponse } from "next/server";
import crypto from "crypto";
import { cookies } from "next/headers";

import connectDB from "@/lib/mongodb";
import Session from "@/models/Session";

export async function POST() {
  try {
    await connectDB();

    const cookieStore = await cookies();

    const sessionToken = cookieStore.get("cbt_session")?.value;

    if (sessionToken) {
      const tokenHash = crypto
        .createHash("sha256")
        .update(sessionToken)
        .digest("hex");

      await Session.deleteOne({ tokenHash });
    }

    const response = NextResponse.json({
      success: true,
      message: "Logout successful.",
    });

    response.cookies.set("cbt_session", "", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      expires: new Date(0),
    });

    return response;
  } catch (error) {
    console.error("Logout API error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Logout failed.",
      },
      { status: 500 }
    );
  }
}
