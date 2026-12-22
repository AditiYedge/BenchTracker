import { NextResponse } from "next/server";
import mongoose from "mongoose";

import connectDB from "@/lib/mongodb";
import { getCurrentAdmin } from "@/lib/auth";
import Interview from "@/models/Interview";

export async function POST(request, { params }) {
  try {
    await connectDB();

    const admin = await getCurrentAdmin();

    if (!admin) {
      return NextResponse.json(
        { success: false, message: "Unauthorized." },
        { status: 401 },
      );
    }

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid interview ID." },
        { status: 400 },
      );
    }

    const body = await request.json();

    const {
      roundName,
      interviewDate,
      interviewerName,
      interviewMode,
      result,
      feedback,
      remarks,
    } = body;

    const allowedResults = [
      "SCHEDULED",
      "SELECTED",
      "REJECTED",
      "ON_HOLD",
      "FEEDBACK_PENDING",
      "CANCELLED",
    ];

    const allowedModes = ["ONLINE", "OFFLINE", "PHONE"];

    if (
      !roundName?.trim() ||
      !interviewDate ||
      Number.isNaN(new Date(interviewDate).getTime()) ||
      (result && !allowedResults.includes(result)) ||
      (interviewMode && !allowedModes.includes(interviewMode))
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Please provide valid interview round details.",
        },
        { status: 400 },
      );
    }

    const interview = await Interview.findById(id);

    if (!interview) {
      return NextResponse.json(
        { success: false, message: "Interview process not found." },
        { status: 404 },
      );
    }

    const closedStatuses = ["REJECTED", "CANCELLED"];

    if (
      interview.isActiveProcess === false ||
      closedStatuses.includes(interview.processStatus)
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "This interview process is already closed.",
        },
        { status: 400 },
      );
    }

    // Every round is stored independently.
    // Round names can be repeated or completely different.
    // Adding a round does not decide the final client outcome.
    interview.rounds.push({
      roundName: roundName.trim(),
      interviewDate: new Date(interviewDate),
      interviewerName: interviewerName?.trim() || "",
      interviewMode: interviewMode || "ONLINE",
      result: result || "SCHEDULED",
      feedback: feedback?.trim() || "",
      remarks: remarks?.trim() || "",
    });

    await interview.save();

    const updatedInterview = await Interview.findById(id).populate(
      "employee",
      "employeeId name email designation status",
    );

    return NextResponse.json({
      success: true,
      message: "Interview round added successfully.",
      interview: updatedInterview,
    });
  } catch (error) {
    console.error("Add interview round error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to add interview round.",
      },
      { status: 500 },
    );
  }
}
