import { NextResponse } from "next/server";
import mongoose from "mongoose";

import connectDB from "@/lib/mongodb";
import { getCurrentAdmin } from "@/lib/auth";
import Employee from "@/models/Employee";
import Interview from "@/models/Interview";

export async function GET(request, { params }) {
  try {
    await connectDB();

    const admin = await getCurrentAdmin();

    if (!admin) {
      return NextResponse.json(
        { success: false, message: "Unauthorized access." },
        { status: 401 }
      );
    }

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid employee ID." },
        { status: 400 }
      );
    }

    const employee = await Employee.findById(id);

    if (!employee) {
      return NextResponse.json(
        { success: false, message: "Employee not found." },
        { status: 404 }
      );
    }

    const interviews = await Interview.find({
      employee: id,
    }).sort({
      processStartDate: -1,
      createdAt: -1,
    });

    return NextResponse.json({
      success: true,

      employee: {
        _id: employee._id,
        employeeId: employee.employeeId,
        name: employee.name,
        status: employee.status,
        benchStartDate: employee.benchStartDate,
      },

      interviews,
    });
  } catch (error) {
    console.error("Employee interview history error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch employee interview history.",
      },
      { status: 500 }
    );
  }
}