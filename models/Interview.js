
import mongoose from "mongoose";

const interviewRoundSchema = new mongoose.Schema(
    {
        roundName: {
            type: String,
            required: true,
            trim: true,
        },

        interviewDate: {
            type: Date,
            required: true,
        },

        interviewerName: {
            type: String,
            default: "",
            trim: true,
        },

        interviewMode: {
            type: String,
            enum: ["ONLINE", "OFFLINE", "PHONE"],
            default: "ONLINE",
        },

        result: {
            type: String,
            enum: [
                "SCHEDULED",
                "SELECTED",
                "REJECTED",
                "ON_HOLD",
                "FEEDBACK_PENDING",
                "CANCELLED",
            ],
            default: "SCHEDULED",
        },

        feedback: {
            type: String,
            default: "",
            trim: true,
        },

        remarks: {
            type: String,
            default: "",
            trim: true,
        },
    },
    { timestamps: true }
);
const decisionHistorySchema = new mongoose.Schema(
    {
        decision: {
            type: String,
            enum: [
                "SELECTED",
                "REJECTED",
                "ON_HOLD",
                "CANCELLED",
            ],
            required: true,
        },

        feedback: {
            type: String,
            default: "",
            trim: true,
        },

        remarks: {
            type: String,
            default: "",
            trim: true,
        },

        decisionDate: {
            type: Date,
            default: Date.now,
        },

        recordedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Admin",
            required: true,
        },
    },
    { timestamps: true }
);
const interviewSchema = new mongoose.Schema(
    {
        employee: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Employee",
            required: true,
        },

        clientName: {
            type: String,
            required: true,
            trim: true,
        },

        jobRole: {
            type: String,
            required: true,
            trim: true,
        },

        processStartDate: {
            type: Date,
            required: true,
        },

        processStatus: {
            type: String,
            enum: [
                "ACTIVE",
                "SELECTED",
                "REJECTED",
                "ON_HOLD",
                "CANCELLED",
            ],
            default: "ACTIVE",
        },

        isActiveProcess: {
            type: Boolean,
            default: true,
        },

        rounds: {
            type: [interviewRoundSchema],
            default: [],
        },

        finalFeedback: {
            type: String,
            default: "",
            trim: true,
        },
        finalRemarks: {
            type: String,
            default: "",
            trim: true,
        },

        finalDecisionDate: {
            type: Date,
            default: null,
        },
        decisionHistory: {
            type: [decisionHistorySchema],
            default: [],
        },

        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Admin",
            required: true,
        },
    },
    { timestamps: true }
);


// Prevent multiple active client interview processes
// for the same employee.
interviewSchema.index(
    { employee: 1 },
    {
        unique: true,
        partialFilterExpression: {
            isActiveProcess: true,
        },
    }
);



const Interview =
    mongoose.models.Interview ||
    mongoose.model("Interview", interviewSchema);

export default Interview;
