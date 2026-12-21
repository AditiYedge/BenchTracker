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
        { status: 401 },
      );
    }

    const employees = await Employee.find().sort({ createdAt: -1 }).lean();

    return NextResponse.json({
      success: true,
      count: employees.length,
      employees,
    });
  } catch (error) {
    console.error("Get employees error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to fetch employees." },
      { status: 500 },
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
        { status: 401 },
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

    // Required field validation
    if (
      !employeeId?.trim() ||
      !name?.trim() ||
      !email?.trim() ||
      !contactNumber?.trim() ||
      !joiningDate
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Please provide all required employee details.",
        },
        { status: 400 },
      );
    }

    // Format Employee ID
    const formattedEmployeeId = employeeId.trim().toUpperCase();

    if (!/^CI\d+$/i.test(formattedEmployeeId)) {
      return NextResponse.json(
        {
          success: false,
          message: "Employee ID must start with CI (e.g. CI001).",
        },
        { status: 400 },
      );
    }

    // Check duplicate Employee ID
    const existingEmployee = await Employee.findOne({
      employeeId: formattedEmployeeId,
    });

    if (existingEmployee) {
      return NextResponse.json(
        { success: false, message: "Employee ID already exists." },
        { status: 409 },
      );
    }

    // Validate dates
    const joining = new Date(joiningDate);

    if (Number.isNaN(joining.getTime())) {
      return NextResponse.json(
        { success: false, message: "Invalid joining date." },
        { status: 400 },
      );
    }

    const benchDate = benchStartDate ? new Date(benchStartDate) : null;

    if (benchDate && Number.isNaN(benchDate.getTime())) {
      return NextResponse.json(
        { success: false, message: "Invalid bench start date." },
        { status: 400 },
      );
    }

    // Create employee
    const employee = await Employee.create({
      employeeId: formattedEmployeeId,
      name: name.trim(),
      email: email.trim().toLowerCase(),
      contactNumber: contactNumber.trim(),
      bloodGroup: bloodGroup || "",

      // Structured addresses
      currentAddress: currentAddress || {},
      permanentAddress: permanentAddress || {},

      experience: Number(experience) || 0,
      skills: Array.isArray(skills)
        ? skills.map((skill) => String(skill).trim()).filter(Boolean)
        : [],
      designation: designation || "",
      joiningDate: joining,
      benchStartDate: benchDate,
      status: "BENCH",
      createdBy: admin.id,
    });

    return NextResponse.json(
      {
        success: true,
        message: "Employee added successfully.",
        employee,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Add employee error:", error);

    if (error.code === 11000) {
      return NextResponse.json(
        { success: false, message: "Employee ID already exists." },
        { status: 409 },
      );
    }

    return NextResponse.json(
      { success: false, message: "Unable to add employee." },
      { status: 500 },
    );
  }
}
