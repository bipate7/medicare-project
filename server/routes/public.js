import express from "express";
import { getDb } from "../config/database.js";

export const publicRouter = express.Router();

publicRouter.get("/stats", async (req, res) => {
  try {
    const db = await getDb();
    const userCount = await db.get("SELECT COUNT(*) as count FROM users");
    const patientCount = await db.get("SELECT COUNT(*) as count FROM patients");

    res.json({
      providers: userCount.count || 0,
      patientsManaged: patientCount.count || 0,
      // Static/Mock data for demo purposes if real data is low
      satisfactionRate: 98,
      supportHours: 24,
    });
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch stats" });
  }
});

