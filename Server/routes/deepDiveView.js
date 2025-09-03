import express from "express";
import Log from "../models/Attendance.mjs"; // 👈 your mongoose model
import Employee from "../models/Employee.mjs";

const router = express.Router();

// GET all employees who are working
router.get("/working", async (req, res) => {
  try {
    const employees = await Employee.find({ Status: "Working" }).select(
      "empId name Status"
    ); // select only needed fields
    res.json(employees);
  } catch (err) {
    console.error("Error fetching employees:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// Example GET route for DeepDive.jsx
router.get("/avg-working-hours", async (req, res) => {
  try {
    const { empId, monthYear } = req.query;
    if (!empId || !monthYear) {
      return res.status(400).json({ error: "Missing params" });
    }

    // month boundaries
    const [year, month] = monthYear.split("-").map(Number);
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 1);

    const pipeline = [
      {
        $addFields: {
          parsedDate: {
            $dateFromString: {
              dateString: "$LogDate",
              format: "%Y-%m-%d %H:%M",
              onError: null,
              onNull: null,
            },
          },
        },
      },
      { $match: { empId, parsedDate: { $gte: startDate, $lt: endDate } } },
      {
        $group: {
          _id: {
            day: { $dateToString: { format: "%Y-%m-%d", date: "$parsedDate" } },
          },
          login: {
            $min: {
              $cond: [
                { $eq: [{ $toLower: "$C1" }, "in"] },
                "$parsedDate",
                null,
              ],
            },
          },
          logout: {
            $max: {
              $cond: [
                { $eq: [{ $toLower: "$C1" }, "out"] },
                "$parsedDate",
                null,
              ],
            },
          },
        },
      },
      {
        $project: {
          day: "$_id.day",
          login: { $dateToString: { format: "%H:%M", date: "$login" } },
          logout: { $dateToString: { format: "%H:%M", date: "$logout" } },
          hours: {
            $cond: [
              { $and: ["$login", "$logout", { $gt: ["$logout", "$login"] }] },
              {
                $divide: [{ $subtract: ["$logout", "$login"] }, 1000 * 60 * 60],
              },
              0,
            ],
          },
        },
      },
      {
        $group: {
          _id: null,
          avgHours: { $avg: "$hours" },
          dailyHours: {
            $push: {
              day: "$day",
              hours: "$hours",
              login: "$login",
              logout: "$logout",
            },
          },
        },
      },
    ];

    let result = await Log.aggregate(pipeline);
    result = result[0] || { empId, avgHours: 0, dailyHours: [] };
    result.empId = empId;

    // === Post processing in Node ===
    function timeToMinutes(t) {
      if (!t) return null;
      const [h, m] = t.split(":").map(Number);
      return h * 60 + m;
    }
    function minutesToTime(mins) {
      if (!mins) return null;
      const h = Math.floor(mins / 60);
      const m = Math.round(mins % 60);
      return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
    }

    if (result.dailyHours.length > 0) {
      let totalLogin = 0,
        totalLogout = 0,
        count = 0;
      for (const d of result.dailyHours) {
        const loginMins = timeToMinutes(d.login);
        const logoutMins = timeToMinutes(d.logout);
        if (loginMins !== null && logoutMins !== null) {
          totalLogin += loginMins;
          totalLogout += logoutMins;
          count++;
        }
      }
      if (count > 0) {
        result.avgLogin = minutesToTime(totalLogin / count);
        result.avgLogout = minutesToTime(totalLogout / count);
      }
    }

    res.json(result);
  } catch (err) {
    console.error("❌ Error in avg-working-hours:", err);
    res.status(500).json({ error: "Internal Server Error" });
  }
});
/**
 * Work Pattern (all IN/OUT intervals grouped per day)
 * Params: empId, startDate, endDate
 */
router.get("/work-pattern", async (req, res) => {
  try {
    const { empId, startDate, endDate } = req.query;
    if (!empId || !startDate || !endDate) {
      return res.status(400).json({ error: "Missing params" });
    }

    // Convert start & end to Date safely
    const start = new Date(startDate);
    const end = new Date(endDate);
    end.setHours(23, 59, 59, 999);

    const pipeline = [
      {
        $addFields: {
          parsedDate: {
            $dateFromString: {
              dateString: "$LogDate",
              format: "%Y-%m-%d %H:%M",
              onError: null,
              onNull: null,
            },
          },
        },
      },
      {
        $match: {
          empId,
          parsedDate: { $gte: start, $lte: end },
        },
      },
      { $sort: { parsedDate: 1 } },
      {
        $group: {
          _id: {
            day: { $dateToString: { format: "%Y-%m-%d", date: "$parsedDate" } },
          },
          logs: { $push: { type: "$C1", time: "$parsedDate" } },
        },
      },
      { $sort: { "_id.day": 1 } },
    ];

    const result = await Log.aggregate(pipeline);
    console.log("Pipeline result:", JSON.stringify(result, null, 2));

    // Pair IN/OUTs into intervals
    const formatted = result.map((r) => {
      const intervals = [];
      let inTime = null;
      r.logs.forEach((log) => {
        if (log.type?.toLowerCase() === "in") {
          inTime = log.time;
        }
        if (log.type?.toLowerCase() === "out" && inTime) {
          intervals.push({ start: inTime, end: log.time });
          inTime = null;
        }
      });
      return { day: r._id.day, intervals };
    });

    res.json(formatted);
  } catch (err) {
    console.error("❌ Error in work-pattern:", err);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

export default router;
