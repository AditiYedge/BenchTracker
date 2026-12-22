
import { NextResponse } from "next/server";
import mongoose from "mongoose";

import connectDB from "@/lib/mongodb";
import { getCurrentAdmin } from "@/lib/auth";
import Interview from "@/models/Interview";

export async function GET(request, { params }) {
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

    const interview = await Interview.findById(id).populate(
      "employee",
      "employeeId name email contactNumber designation experience skills status joiningDate benchStartDate"
    );

    if (!interview) {
      return NextResponse.json(
        { success: false, message: "Interview record not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      interview,
    });
  } catch (error) {
    console.error("Fetch individual interview error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to fetch interview details.",
      },
      { status: 500 }
    );
  }
}

// PATCH: Update client interview information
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

    const interview = await Interview.findById(id);

    if (!interview) {
      return NextResponse.json(
        { success: false, message: "Interview process not found." },
        { status: 404 }
      );
    }

    if (interview.processStatus !== "ACTIVE" &&
        interview.processStatus !== "ON_HOLD") {
      return NextResponse.json(
        {
          success: false,
          message: "Only active or on-hold interview details can be edited.",
        },
        { status: 400 }
      );
    }

    if (body.clientName !== undefined) {
      if (!body.clientName.trim()) {
        return NextResponse.json(
          { success: false, message: "Client name cannot be empty." },
          { status: 400 }
        );
      }

      interview.clientName = body.clientName.trim();
    }

    if (body.jobRole !== undefined) {
      if (!body.jobRole.trim()) {
        return NextResponse.json(
          { success: false, message: "Job role cannot be empty." },
          { status: 400 }
        );
      }

      interview.jobRole = body.jobRole.trim();
    }

    if (body.processStartDate !== undefined) {
      const date = new Date(body.processStartDate);

      if (
        !body.processStartDate ||
        Number.isNaN(date.getTime())
      ) {
        return NextResponse.json(
          { success: false, message: "Invalid process start date." },
          { status: 400 }
        );
      }

      interview.processStartDate = date;
    }

    await interview.save();

    const updatedInterview = await Interview.findById(id).populate(
      "employee",
      "employeeId name email contactNumber designation experience skills status"
    );

    return NextResponse.json({
      success: true,
      message: "Client interview details updated successfully.",
      interview: updatedInterview,
    });
  } catch (error) {
    console.error("Update client interview error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to update client interview details.",
      },
      { status: 500 }
    );
  }
}
