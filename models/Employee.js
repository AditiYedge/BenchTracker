
import mongoose from "mongoose";

const employeeSchema = new mongoose.Schema(
  {
    // Basic Information
    employeeId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true,
    },

    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },

    contactNumber: {
      type: String,
      required: true,
      trim: true,
    },

    bloodGroup: {
      type: String,
      default: "",
      trim: true,
    },

    // Address Information
    currentAddress: {
      type: String,
      default: "",
      trim: true,
    },

    permanentAddress: {
      type: String,
      default: "",
      trim: true,
    },

    // Professional Information
    experience: {
      type: Number,
      default: 0,
      min: 0,
    },

    skills: {
      type: [String],
      default: [],
    },

    designation: {
      type: String,
      default: "",
      trim: true,
    },

    // Employment and Bench Information
    joiningDate: {
      type: Date,
      required: true,
    },

    benchStartDate: {
      type: Date,
      default: null,
    },

    status: {
      type: String,
      enum: ["BENCH", "RESERVED", "ALLOCATED", "INACTIVE"],
      default: "BENCH",
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Admin",
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

const Employee =
  mongoose.models.Employee ||
  mongoose.model("Employee", employeeSchema);

export default Employee;
