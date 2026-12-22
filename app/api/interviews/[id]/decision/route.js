
import { NextResponse } from "next/server";
import mongoose from "mongoose";

import connectDB from "@/lib/mongodb";
import { getCurrentAdmin } from "@/lib/auth";
import Employee from "@/models/Employee";
import Interview from "@/models/Interview";

export async function PATCH(request, { params }) {
  try {
    await connectDB();

    const admin = await getCurrentAdmin();

    if (!admin) {
      return NextResponse.json(
        { success: false, message: "Unauthorized." },
        { status: 401 }
      );
    }

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid interview ID." },
        { status: 400 }
      );
    }

    const body = await request.json();

    const { decision, finalFeedback, remarks } = body;

    const allowedDecisions = [
      "SELECTED",
      "REJECTED",
      "ON_HOLD",
      "CANCELLED",
    ];

    if (!allowedDecisions.includes(decision)) {
      return NextResponse.json(
        {
          success: false,
          message: "Please select a valid final decision.",
        },
        { status: 400 }
      );
    }

    const interview = await Interview.findById(id);

    if (!interview) {
      return NextResponse.json(
        { success: false, message: "Interview process not found." },
        { status: 404 }
      );
    }

    if (!interview.isActiveProcess) {
      return NextResponse.json(
        {
          success: false,
          message: "This interview process is already closed.",
        },
        { status: 400 }
      );
    }

    const employee = await Employee.findById(interview.employee);

    if (!employee) {
      return NextResponse.json(
        { success: false, message: "Employee not found." },
        { status: 404 }
      );
    }

    if (
      decision === "SELECTED" &&
      employee.status !== "BENCH"
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Only a bench employee can be selected.",
        },
        { status: 400 }
      );
    }

    if (decision === "SELECTED") {
      interview.processStatus = "SELECTED";
      interview.isActiveProcess = true;
      employee.status = "RESERVED";
    }

    if (decision === "REJECTED" || decision === "CANCELLED") {
      interview.processStatus = decision;
      interview.isActiveProcess = false;

      const anotherActiveProcess = await Interview.exists({
        _id: { $ne: interview._id },
        employee: employee._id,
        isActiveProcess: true,
      });

      if (!anotherActiveProcess && employee.status !== "ALLOCATED") {
        employee.status = "BENCH";
      }
    }

    if (decision === "ON_HOLD") {
      interview.processStatus = "ON_HOLD";
      interview.isActiveProcess = true;
    }

    interview.finalFeedback = finalFeedback?.trim() || "";
    interview.finalRemarks = remarks?.trim() || "";
    interview.finalDecisionDate = new Date();

    await interview.save();
    await employee.save();

    const updatedInterview = await Interview.findById(id).populate(
      "employee",
      "employeeId name email designation status"
    );

    return NextResponse.json({
      success: true,
      message: "Final interview decision saved successfully.",
      interview: updatedInterview,
    });
  } catch (error) {
    console.error("Final interview decision error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to save the final interview decision.",
      },
      { status: 500 }
    );
  }
}
