import { NextResponse } from "next/server";
import { getCurrentAdmin } from "@/lib/auth";
import connectDB from "@/lib/mongodb";
import Admin from "@/models/Admin";

export async function PATCH(request) {
  try {
    await connectDB();

    const currentAdmin = await getCurrentAdmin();

    if (!currentAdmin) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 },
      );
    }

    const body = await request.json();

    const name = body.name?.trim();
    const email = body.email?.trim().toLowerCase();

    if (!name || !email) {
      return NextResponse.json(
        {
          success: false,
          message: "Name and email are required.",
        },
        { status: 400 },
      );
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        {
          success: false,
          message: "Please enter a valid email address.",
        },
        { status: 400 },
      );
    }

    const existingAdmin = await Admin.findOne({
      email,
      _id: { $ne: currentAdmin._id },
    });

    if (existingAdmin) {
      return NextResponse.json(
        {
          success: false,
          message: "This email address is already in use.",
        },
        { status: 409 },
      );
    }

    const admin = await Admin.findByIdAndUpdate(
      currentAdmin.id,
      { name, email },
      { new: true, runValidators: true },
    ).select("-passwordHash");
    if (!admin) {
      return NextResponse.json(
        { success: false, message: "Admin account not found." },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      message: "Admin profile updated successfully.",
      admin: {
        name: admin.name,
        email: admin.email,
        role: admin.role,
        isActive: admin.isActive,
      },
    });
  } catch (error) {
    console.error("Admin profile update error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to update admin profile.",
      },
      { status: 500 },
    );
  }
}
