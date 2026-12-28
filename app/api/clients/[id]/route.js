
import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import { getCurrentAdmin } from "@/lib/auth";
import Interview from "@/models/Interview";
export async function GET(request, { params }) {
  try {
    await connectDB();

    const admin = await getCurrentAdmin();

    if (!admin) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { id } = await params;

    const client = await Client.findById(id);

    if (!client) {
      return NextResponse.json(
        { message: "Client not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ client }, { status: 200 });
  } catch (error) {
    console.error("GET CLIENT ERROR:", error);

    return NextResponse.json(
      { message: "Failed to fetch client" },
      { status: 500 }
    );
  }
}

export async function PATCH(request, { params }) {
  try {
    await connectDB();

    const admin = await getCurrentAdmin();

    if (!admin) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { id } = await params;
    const body = await request.json();

    const client = await Client.findByIdAndUpdate(
      id,
      body,
      { new: true, runValidators: true }
    );

    if (!client) {
      return NextResponse.json(
        { message: "Client not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { message: "Client updated successfully", client },
      { status: 200 }
    );
  } catch (error) {
    console.error("UPDATE CLIENT ERROR:", error);

    return NextResponse.json(
      { message: "Failed to update client" },
      { status: 500 }
    );
  }
}

export async function DELETE(request, { params }) {
  try {
    await connectDB();

    const admin = await getCurrentAdmin();

    if (!admin) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { id } = await params;

    const client = await Client.findByIdAndDelete(id);

    if (!client) {
      return NextResponse.json(
        { message: "Client not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { message: "Client deleted successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error("DELETE CLIENT ERROR:", error);

    return NextResponse.json(
      { message: "Failed to delete client" },
      { status: 500 }
    );
  }
}
