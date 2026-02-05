import express from "express";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const app = express();          // ✅ app created FIRST

app.use(cors());
app.use(express.json());        // ✅ now safe to use

import analyzeRoute from "./routes/analyze.route.js";

app.use("/api/analyze", analyzeRoute);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT}`);
});

