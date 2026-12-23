import mongoose from "mongoose";

const addressSchema = new mongoose.Schema(
  {
    roadNumber: {
      type: String,
      default: "",
      trim: true,
    },
    street: {
      type: String,
      default: "",
      trim: true,
    },
    village: {
      type: String,
      default: "",
      trim: true,
    },
    district: {
      type: String,
      default: "",
      trim: true,
    },
    pincode: {
      type: Number,
      default: "",
      trim: true,
      required: true,
    },
  },
  { _id: false },
);

const employeeSchema = new mongoose.Schema(
  {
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
      trim: true,
      lowercase: true,
    },

    contactNumber: {
      type: Number,
      required: true,
      match: [/^[0-9]{10}$/, "Contact number must be exactly 10 digits."],
    },

    bloodGroup: {
      type: String,
      default: "",
      required: true,
    },

    currentAddress: {
      type: addressSchema,
      default: () => ({}),
    },

    permanentAddress: {
      type: addressSchema,
      default: () => ({}),
    },

    experience: {
      type: Number,
      default: 0,
      min: 0,
    },

    skills: {
      type: [String],
      default: [],
      required: true,
    },

    designation: {
      type: String,
      default: "",
      required: true,
    },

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
      required: true,
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Admin",
      required: true,
    },
  },
  {
    timestamps: true,
  },
);

const Employee =
  mongoose.models.Employee || mongoose.model("Employee", employeeSchema);

export default Employee;
