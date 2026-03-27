import express from "express";
import { createAnalysis, getAnalysisHistory } from "../controllers/analysisController.js";
import { protect } from "../middleware/authMiddleware.js";
import { upload } from "../middleware/uploadMiddleware.js";

const router = express.Router();

router.post("/", protect, upload.single("image"), createAnalysis);
router.get("/history", protect, getAnalysisHistory);

export default router;
