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

    const employee = await Employee.findById(interview.employee);

    if (!employee) {
      return NextResponse.json(
        { success: false, message: "Employee not found." },
        { status: 404 }
      );
    }

    // Check whether another active interview process exists.
    const anotherActiveProcess = await Interview.exists({
      _id: { $ne: interview._id },
      employee: employee._id,
      isActiveProcess: true,
    });

    // SELECTED and ON_HOLD both keep a process active.
    if (
      (decision === "SELECTED" || decision === "ON_HOLD") &&
      anotherActiveProcess
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "This employee already has another active client interview process.",
        },
        { status: 400 }
      );
    }

    // Validate employee status before selection.
    if (decision === "SELECTED") {
      if (employee.status === "ALLOCATED") {
        return NextResponse.json(
          {
            success: false,
            message: "This employee is already allocated to a project.",
          },
          { status: 400 }
        );
      }

      if (
        employee.status !== "BENCH" &&
        employee.status !== "RESERVED"
      ) {
        return NextResponse.json(
          {
            success: false,
            message: "This employee cannot be selected in their current status.",
          },
          { status: 400 }
        );
      }
    }

    // Update the current decision and process status.
    if (decision === "SELECTED") {
      interview.processStatus = "SELECTED";
      interview.isActiveProcess = true;
      employee.status = "RESERVED";
    }

    if (decision === "REJECTED" || decision === "CANCELLED") {
      interview.processStatus = decision;
      interview.isActiveProcess = false;

      if (
        !anotherActiveProcess &&
        employee.status !== "ALLOCATED"
      ) {
        employee.status = "BENCH";
      }
    }

    if (decision === "ON_HOLD") {
      interview.processStatus = "ON_HOLD";
      interview.isActiveProcess = true;
    }

    // Update the latest decision details.
    interview.finalFeedback = finalFeedback?.trim() || "";
    interview.finalRemarks = remarks?.trim() || "";
    interview.finalDecisionDate = new Date();

    // Preserve this submission in decision history.
    // Initialize decision history if it does not exist.
    if (!Array.isArray(interview.decisionHistory)) {
      interview.decisionHistory = [];
    }

    // Preserve this submission in decision history.
    interview.decisionHistory.push({
      decision,
      feedback: interview.finalFeedback,
      remarks: interview.finalRemarks,
      decisionDate: interview.finalDecisionDate,
      recordedBy: admin._id,
    });

    await interview.save();
    await employee.save();

    const updatedInterview = await Interview.findById(id).populate(
      "employee",
      "employeeId name email designation status"
    );
    console.log(
      "Saved Decision History:",
      updatedInterview.decisionHistory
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