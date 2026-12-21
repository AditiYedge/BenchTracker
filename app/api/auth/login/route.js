
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import crypto from "crypto";

import connectDB from "@/lib/mongodb";
import Admin from "@/models/Admin";
import Session from "@/models/Session";

export async function POST(request) {
  try {
    await connectDB();

    const body = await request.json();

    const email = body.email?.trim().toLowerCase();
    const password = body.password;

    if (!email || !password) {
      return NextResponse.json(
        {
          success: false,
          message: "Email and password are required.",
        },
        { status: 400 }
      );
    }

    const admin = await Admin.findOne({
      email,
      isActive: true,
    });

    if (!admin) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid email or password.",
        },
        { status: 401 }
      );
    }

    const isPasswordValid = await bcrypt.compare(
      password,
      admin.passwordHash
    );

    if (!isPasswordValid) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid email or password.",
        },
        { status: 401 }
      );
    }

    // Generate secure session token.
    const sessionToken = crypto.randomBytes(32).toString("hex");

    // Hash token before saving it in MongoDB.
    const tokenHash = crypto
      .createHash("sha256")
      .update(sessionToken)
      .digest("hex");

    // Session expires after 24 hours.
    const expiresAt = new Date(
      Date.now() + 24 * 60 * 60 * 1000
    );

    await Session.create({
      adminId: admin._id,
      tokenHash,
      expiresAt,
    });

    const response = NextResponse.json({
      success: true,
      message: "Login successful.",
      admin: {
        id: admin._id.toString(),
        name: admin.name,
        email: admin.email,
      },
    });

    response.cookies.set("cbt_session", sessionToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      expires: expiresAt,
    });

    return response;
  } catch (error) {
    console.error("Login API error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Something went wrong. Please try again.",
      },
      { status: 500 }
    );
  }
}
