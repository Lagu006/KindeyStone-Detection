import Analysis from "../models/Analysis.js";
import { buildAnalysisResult } from "../utils/buildAnalysisResult.js";

export async function createAnalysis(req, res) {
  const file = req.file;

  if (!file) {
    return res.status(400).json({ message: "Image upload is required." });
  }

  const analysisData = buildAnalysisResult(file.originalname);

  const analysis = await Analysis.create({
    user: req.user._id,
    imageName: file.originalname,
    imageUrl: `/uploads/${file.filename}`,
    imageMimeType: file.mimetype,
    imageSize: file.size,
    ...analysisData,
  });

  return res.status(201).json({ analysis });
}

export async function getAnalysisHistory(req, res) {
  const analyses = await Analysis.find({ user: req.user._id }).sort({ createdAt: -1 });

  return res.status(200).json({ analyses });
}
