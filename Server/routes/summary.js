// routes/summary.js
import express from "express";
import Log from "../models/Attendance.mjs"; // 👈 your mongoose model
import Employee from "../models/Employee.mjs"; // 👈 your mongoose model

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

router.get("/:date", async (req, res) => {
  try {
    const { date } = req.params; // e.g. "2025-07-01"

    const pipeline = [
      {
        $addFields: {
          parsedDate: {
            $dateFromString: {
              dateString: "$LogDate",
              format: "%Y-%m-%d %H:%M",
            },
          },
        },
      },
      {
        $addFields: {
          onlyDate: {
            $dateToString: { format: "%Y-%m-%d", date: "$parsedDate" },
          },
        },
      },
      { $match: { onlyDate: date } }, // filter logs by requested date
      {
        $lookup: {
          from: "employeelist", // 👈 your EmployeeList collection name
          localField: "empId",
          foreignField: "empId",
          as: "emp",
        },
      },
      { $unwind: "$emp" }, // flatten employee info
      { $match: { "emp.Status": "Working" } }, // only active/working employees
      {
        $group: {
          _id: { empId: "$empId", date: "$onlyDate", name: "$emp.name" },
          loginTime: {
            $min: {
              $cond: [
                { $eq: [{ $toLower: "$C1" }, "in"] },
                "$parsedDate",
                null,
              ],
            },
          },
          logoutTime: {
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
          empId: { $substr: ["$_id.empId", 4, -1] }, // take only the number part
          name: "$_id.name",
          date: "$_id.date",
          loginTime: {
            $dateToString: { format: "%H:%M", date: "$loginTime" },
          },
          logoutTime: {
            $dateToString: { format: "%H:%M", date: "$logoutTime" },
          },
          _id: 0,
        },
      },
      {
        $sort: { empId: 1 }, // now sorts cleanly like 001, 002, 003...
      },
    ];

    const data = await Log.aggregate(pipeline);
    res.json(data);
  } catch (err) {
    console.error("❌ Error fetching summary:", err);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

export default router;
