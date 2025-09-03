// routes/holidayRoutes.js
import express from "express";
import Holiday from "../models/Holiday.js"; // your Mongoose model

const router = express.Router();

// GET all holidays
router.get("/", async (req, res) => {
  try {
    const holidays = await Holiday.find(
      {},
      { _id: 0, Date: 1, Holiday: 1, Day: 1 }
    ).sort({ Date: 1 });
    res.json(holidays);
  } catch (err) {
    console.error("Error fetching holidays:", err);
    res.status(500).json({ message: "Server error" });
  }
});

export default router;
