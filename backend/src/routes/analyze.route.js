import express from "express";
import { upload } from "../middleware/upload.js";
import { analyzeAudio } from "../services/analyzeServices.js";


const router = express.Router();

router.post("/", upload.single("audio"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No audio uploaded" });
    }

    const result = await analyzeAudio(req.file.buffer);

    res.json(result);

  } catch (error) {
    console.error(error.message);

    res.status(400).json({
      error: error.message
    });
  }
});
export default router;




