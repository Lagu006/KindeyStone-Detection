import mongoose from "mongoose";

const analysisSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    imageName: {
      type: String,
      required: true,
      trim: true,
    },
    imageUrl: {
      type: String,
      required: true,
      trim: true,
    },
    imageMimeType: {
      type: String,
      required: true,
      trim: true,
    },
    imageSize: {
      type: Number,
      required: true,
    },
    detected: {
      type: Boolean,
      required: true,
    },
    confidence: {
      type: Number,
      required: true,
    },
    stoneSize: {
      type: String,
      required: true,
    },
    stoneLocation: {
      type: String,
      required: true,
    },
    stoneType: {
      type: String,
      required: true,
    },
    recommendation: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true,
  },
);

const Analysis = mongoose.model("Analysis", analysisSchema);

export default Analysis;
