import { NextResponse } from "next/server";
import mongoose from "mongoose";
import connectDB from "@/lib/mongodb";
import { getCurrentAdmin } from "@/lib/auth";
import Employee from "@/models/Employee";

// GET - View single employee
export async function GET(request, { params }) {
  try {
    await connectDB();

    const admin = await getCurrentAdmin();

    if (!admin) {
      return NextResponse.json(
        { message: "Unauthorized access." },
        { status: 401 },
      );
    }

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { message: "Invalid employee ID." },
        { status: 400 },
      );
    }

    const employee = await Employee.findById(id);

    if (!employee) {
      return NextResponse.json(
        { message: "Employee not found." },
        { status: 404 },
      );
    }

    return NextResponse.json(employee, { status: 200 });
  } catch (error) {
    console.error("Get employee error:", error);

    return NextResponse.json(
      { message: "Something went wrong while fetching employee." },
      { status: 500 },
    );
  }
}

// PUT - Update employee
export async function PUT(request, { params }) {
  try {
    await connectDB();

    const admin = await getCurrentAdmin();

    if (!admin) {
      return NextResponse.json(
        { message: "Unauthorized access." },
        { status: 401 },
      );
    }

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { message: "Invalid employee ID." },
        { status: 400 },
      );
    }

    const body = await request.json();

    const allowedFields = [
      "employeeId",
      "name",
      "email",
      "contactNumber",
      "bloodGroup",
      "currentAddress",
      "permanentAddress",
      "experience",
      "skills",
      "designation",
      "joiningDate",
      "benchStartDate",
      "status",
    ];

    const updateData = {};

    allowedFields.forEach((field) => {
      if (body[field] !== undefined) {
        updateData[field] = body[field];
      }
    });

    const employee = await Employee.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    });

    if (!employee) {
      return NextResponse.json(
        { message: "Employee not found." },
        { status: 404 },
      );
    }

    return NextResponse.json(
      {
        message: "Employee updated successfully.",
        employee,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Update employee error:", error);

    return NextResponse.json(
      {
        message:
          error.message || "Something went wrong while updating employee.",
      },
      { status: 500 },
    );
  }
}

// DELETE - Delete employee
export async function DELETE(request, { params }) {
  try {
    await connectDB();

    const admin = await getCurrentAdmin();

    if (!admin) {
      return NextResponse.json(
        { message: "Unauthorized access." },
        { status: 401 },
      );
    }

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { message: "Invalid employee ID." },
        { status: 400 },
      );
    }

    const employee = await Employee.findByIdAndDelete(id);

    if (!employee) {
      return NextResponse.json(
        { message: "Employee not found." },
        { status: 404 },
      );
    }

    return NextResponse.json(
      { message: "Employee deleted successfully." },
      { status: 200 },
    );
  } catch (error) {
    console.error("Delete employee error:", error);

    return NextResponse.json(
      { message: "Something went wrong while deleting employee." },
      { status: 500 },
    );
  }
}
