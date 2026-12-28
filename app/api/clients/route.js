
import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import { getCurrentAdmin } from "@/lib/auth";
import Client from "@/models/Client";

export async function GET() {
  try {
    await connectDB();

    const admin = await getCurrentAdmin();

    if (!admin) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const clients = await Client.find().sort({ createdAt: -1 });

    return NextResponse.json({ clients }, { status: 200 });
  } catch (error) {
    console.error("GET CLIENTS ERROR:", error);

    return NextResponse.json(
      { message: "Failed to fetch clients" },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    await connectDB();

    const admin = await getCurrentAdmin();

    if (!admin) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await request.json();

    const {
      companyName,
      contactPerson,
      email,
      phone,
      website,
      location,
      address,
      description,
    } = body;

    if (!companyName || !contactPerson || !email || !phone) {
      return NextResponse.json(
        { message: "Please fill all required fields" },
        { status: 400 }
      );
    }

    const client = await Client.create({
      companyName,
      contactPerson,
      email,
      phone,
      website,
      location,
      address,
      description,
    });

    return NextResponse.json(
      { message: "Client added successfully", client },
      { status: 201 }
    );
  } catch (error) {
    console.error("CREATE CLIENT ERROR:", error);

    return NextResponse.json(
      { message: "Failed to add client" },
      { status: 500 }
    );
  }
}
