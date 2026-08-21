import mongoose from "mongoose";

const inspectionSchema = new mongoose.Schema(
  {
    building: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Building",
      required: true,
    },

    landlord: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Landlord",
      required: true,
    },

    auditor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Auditor",
      required: true,
    },

    inspectionDate: {
      type: Date,
      required: true,
    },

    status: {
      type: String,
      enum: ["scheduled", "completed", "cancelled"],
      default: "scheduled",
    },

    notice: {
      type: String,
      default: "Building inspection has been scheduled.",
    },
  },
  {
    timestamps: true,
  }
);

const Inspection = mongoose.model("Inspection", inspectionSchema);

export default Inspection;