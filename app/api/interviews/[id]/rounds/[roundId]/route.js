
import { NextResponse } from "next/server";
import mongoose from "mongoose";

import connectDB from "@/lib/mongodb";
import { getCurrentAdmin } from "@/lib/auth";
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

    const { id, roundId } = await params;

    if (
      !mongoose.Types.ObjectId.isValid(id) ||
      !mongoose.Types.ObjectId.isValid(roundId)
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid interview or round ID." },
        { status: 400 }
      );
    }

    const body = await request.json();

    const interview = await Interview.findById(id);

    if (!interview) {
      return NextResponse.json(
        { success: false, message: "Interview process not found." },
        { status: 404 }
      );
    }

    const round = interview.rounds.id(roundId);

    if (!round) {
      return NextResponse.json(
        { success: false, message: "Interview round not found." },
        { status: 404 }
      );
    }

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
      body.roundName !== undefined &&
      !body.roundName.trim()
    ) {
      return NextResponse.json(
        { success: false, message: "Round name cannot be empty." },
        { status: 400 }
      );
    }

    if (
      body.interviewDate !== undefined &&
      (
        !body.interviewDate ||
        Number.isNaN(new Date(body.interviewDate).getTime())
      )
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid interview date." },
        { status: 400 }
      );
    }

    if (
      body.result !== undefined &&
      !allowedResults.includes(body.result)
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid round result." },
        { status: 400 }
      );
    }

    if (
      body.interviewMode !== undefined &&
      !allowedModes.includes(body.interviewMode)
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid interview mode." },
        { status: 400 }
      );
    }

    if (body.roundName !== undefined) {
      round.roundName = body.roundName.trim();
    }

    if (body.interviewDate !== undefined) {
      round.interviewDate = new Date(body.interviewDate);
    }

    if (body.interviewerName !== undefined) {
      round.interviewerName = body.interviewerName.trim();
    }

    if (body.interviewMode !== undefined) {
      round.interviewMode = body.interviewMode;
    }

    if (body.result !== undefined) {
      round.result = body.result;
    }

    if (body.feedback !== undefined) {
      round.feedback = body.feedback.trim();
    }

    if (body.remarks !== undefined) {
      round.remarks = body.remarks.trim();
    }

    await interview.save();

    return NextResponse.json({
      success: true,
      message: "Interview round updated successfully.",
      interview,
    });
  } catch (error) {
    console.error("Update interview round error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to update interview round.",
      },
      { status: 500 }
    );
  }
}
