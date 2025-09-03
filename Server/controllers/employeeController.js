import Employee from "../models/Employee.mjs";
import XLSX from "xlsx";

// Get all employees
export const getEmployees = async (req, res) => {
  try {
    const employees = await Employee.find();
    res.json(employees);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Add employee
export const addEmployee = async (req, res) => {
  try {
    const employee = new Employee(req.body);
    const saved = await employee.save();
    res.status(201).json(saved);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Update employee
export const updateEmployee = async (req, res) => {
  try {
    const updated = await Employee.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    });
    res.json(updated);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Delete employee
export const deleteEmployee = async (req, res) => {
  try {
    await Employee.findByIdAndDelete(req.params.id);
    res.json({ message: "Employee deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const excelDateToJSDate = (serial) => {
  if (!serial) return null;
  const utc_days = Math.floor(serial - 25569); // 25569 = Excel epoch (1970-01-01)
  const utc_value = utc_days * 86400; // seconds in a day
  return new Date(utc_value * 1000); // JS timestamp
};

// Upload Excel and insert into DB
export const uploadEmployees = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: "No file uploaded" });

    console.log("File uploaded:", req.file.path);

    const workbook = XLSX.readFile(req.file.path);
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    const data = XLSX.utils.sheet_to_json(sheet);

    // Convert Excel serials → JS dates
    const transformed = data.map((emp) => ({
      ...emp,
      DOB: excelDateToJSDate(emp.DOB),
      DOJ: excelDateToJSDate(emp.DOJ),
      DOR: excelDateToJSDate(emp.DOR),
    }));

    if (data.length === 0) {
      return res.status(400).json({ error: "Excel file is empty" });
    }

    await Employee.insertMany(transformed);

    res.json({ success: true, inserted: data.length });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Upload failed" });
  }
};

// Download DB as Excel
export const downloadEmployees = async (req, res) => {
  try {
    let employees = await Employee.find({}, { _id: 0, __v: 0 }).lean();

    // 2. Add Serial Number (S.No)
    employees = employees.map((emp, index) => ({
      SNo: index + 1, // 👈 serial number
      ...emp,
    }));
    const worksheet = XLSX.utils.json_to_sheet(employees);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Employees");

    const buffer = XLSX.write(workbook, { type: "buffer", bookType: "xlsx" });
    res.setHeader("Content-Disposition", "attachment; filename=employees.xlsx");
    res.send(buffer);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
