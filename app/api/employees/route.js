
import { NextResponse } from "next/server";

import connectDB from "@/lib/mongodb";
import Employee from "@/models/Employee";
import { getCurrentAdmin } from "@/lib/auth";

// GET: Fetch all employees
export async function GET() {
  try {
    await connectDB();

    const admin = await getCurrentAdmin();

    if (!admin) {
      return NextResponse.json(
        { success: false, message: "Unauthorized access." },
        { status: 401 }
      );
    }

    const employees = await Employee.find()
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({
      success: true,
      count: employees.length,
      employees,
    });
  } catch (error) {
    console.error("Get employees error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to fetch employees." },
      { status: 500 }
    );
  }
}

// POST: Add a new employee
export async function POST(request) {
  try {
    await connectDB();

    const admin = await getCurrentAdmin();

    if (!admin) {
      return NextResponse.json(
        { success: false, message: "Unauthorized access." },
        { status: 401 }
      );
    }

    const body = await request.json();

    const {
      employeeId,
      name,
      email,
      contactNumber,
      bloodGroup,
      currentAddress,
      permanentAddress,
      experience,
      skills,
      designation,
      joiningDate,
      benchStartDate,
    } = body;

    if (
      !employeeId ||
      !name ||
      !email ||
      !contactNumber ||
      !joiningDate
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Please provide all required employee details.",
        },
        { status: 400 }
      );
    }

    const existingEmployee = await Employee.findOne({
      employeeId: employeeId.trim().toUpperCase(),
    });

    if (existingEmployee) {
      return NextResponse.json(
        {
          success: false,
          message: "Employee ID already exists.",
        },
        { status: 409 }
      );
    }

    const employee = await Employee.create({
      employeeId,
      name,
      email,
      contactNumber,
      bloodGroup,
      currentAddress,
      permanentAddress,
      experience,
      skills,
      designation,
      joiningDate,
      benchStartDate,
      status: "BENCH",
      createdBy: admin.id,
    });

    return NextResponse.json(
      {
        success: true,
        message: "Employee added successfully.",
        employee,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Add employee error:", error);

    if (error.code === 11000) {
      return NextResponse.json(
        { success: false, message: "Employee ID already exists." },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { success: false, message: "Unable to add employee." },
      { status: 500 }
    );
  }
}
