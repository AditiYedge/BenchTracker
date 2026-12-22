
import { NextResponse } from "next/server";

import connectDB from "@/lib/mongodb";
import { getCurrentAdmin } from "@/lib/auth";
import Employee from "@/models/Employee";
import Interview from "@/models/Interview";

// GET: Fetch client interview records
export async function GET() {
  try {
    await connectDB();

    const admin = await getCurrentAdmin();

    if (!admin) {
      return NextResponse.json(
        { success: false, message: "Unauthorized." },
        { status: 401 }
      );
    }

    const interviews = await Interview.find()
      .populate(
        "employee",
        "employeeId name email designation status"
      )
      .sort({ createdAt: -1 });

    return NextResponse.json({
      success: true,
      interviews,
    });
  } catch (error) {
    console.error("Fetch interviews error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to fetch interviews." },
      { status: 500 }
    );
  }
}

// POST: Create a new client interview process
export async function POST(request) {
  try {
    await connectDB();

    const admin = await getCurrentAdmin();

    if (!admin) {
      return NextResponse.json(
        { success: false, message: "Unauthorized." },
        { status: 401 }
      );
    }

    const body = await request.json();

    const {
      employeeId,
      clientName,
      jobRole,
      processStartDate,
    } = body;

    if (
      !employeeId ||
      !clientName?.trim() ||
      !jobRole?.trim() ||
      !processStartDate
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Please provide all required interview details.",
        },
        { status: 400 }
      );
    }

    const employee = await Employee.findById(employeeId);

    if (!employee) {
      return NextResponse.json(
        { success: false, message: "Employee not found." },
        { status: 404 }
      );
    }

    if (employee.status !== "BENCH") {
      return NextResponse.json(
        {
          success: false,
          message:
            "Only employees currently on bench can start a new client interview process.",
        },
        { status: 400 }
      );
    }

    const existingInterview = await Interview.findOne({
      employee: employee._id,
      isActiveProcess: true,
    });

    if (existingInterview) {
      return NextResponse.json(
        {
          success: false,
          message:
            "This employee already has an active client interview process.",
        },
        { status: 409 }
      );
    }

    const interview = await Interview.create({
      employee: employee._id,
      clientName: clientName.trim(),
      jobRole: jobRole.trim(),
      processStartDate: new Date(processStartDate),
      processStatus: "ACTIVE",
      isActiveProcess: true,
      rounds: [],
      createdBy: admin.id,
    });

    const savedInterview = await Interview.findById(interview._id)
      .populate(
        "employee",
        "employeeId name email designation status"
      );

    return NextResponse.json(
      {
        success: true,
        message: "Client interview process created successfully.",
        interview: savedInterview,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create interview error:", error);

    if (error.code === 11000) {
      return NextResponse.json(
        {
          success: false,
          message:
            "An active interview process already exists for this employee.",
        },
        { status: 409 }
      );
    }

    return NextResponse.json(
      {
        success: false,
        message: "Unable to create client interview process.",
      },
      { status: 500 }
    );
  }
}
