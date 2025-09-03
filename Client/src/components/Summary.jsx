import { useState, useEffect } from "react";
import { useLoader } from "../contexts/LoaderContext";
import { SummaryBarChart } from "./AllCharts";
import axios from "axios";

export default function Summary() {
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [isToggle, setIsToggleOn] = useState(true);
  const [chartData, setChartData] = useState([]);
  const { showLoader, hideLoader } = useLoader();

  const formatDate = (dateStr) => {
    if (!dateStr) return "";
    const [year, month, day] = dateStr.split("-");
    return `${day}-${month}-${year}`;
  };

  // fetch whenever date or toggle changes
  useEffect(() => {
    if (!selectedDate) return;

    const fetchData = async () => {
      try {
        showLoader("Loading..."); // Show loader

        // fire both requests at once
        const [empRes, logRes] = await Promise.all([
          axios.get("http://localhost:5000/api/summary/working"),
          axios.get(`http://localhost:5000/api/summary/${selectedDate}`),
        ]);

        const employees = empRes.data; // list of working employees
        const logs = logRes.data; // summary of logs

        const normalizedEmployees = employees.map((e) => ({
          ...e,
          empId: e.empId.replace("NNDS", ""), // "NNDS001" -> "001"
        }));
        // merge here in frontend
        const merged = normalizedEmployees.map((emp) => {
          const log = logs.find((l) => l.empId === emp.empId);
          return {
            empId: emp.empId,
            name: emp.name,
            date: selectedDate,
            loginTime: log?.loginTime || "Leave",
            logoutTime: log?.logoutTime || "Leave",
          };
        });

        setChartData(merged); // final data for chart
      } catch (err) {
        console.error("Error fetching data:", err);
      } finally {
        hideLoader(); // Hide loader
      }
    };

    fetchData();
  }, [selectedDate, isToggle]);

  const handleDateChange = (e) => {
    const newDate = e.target.value;
    setSelectedDate(newDate);
  };

  const handleToggleChange = () => {
    setIsToggleOn(!isToggle);
  };

  return (
    <div className="flex flex-col items-center justify-between h-[95%] w-full relative bg">
      <div className="m-2 w-full h-[10%] flex justify-center items-center gap-4">
        <div className="relative bg-white dark:bg-[#375176] rounded-md">
          <input
            type="date"
            name="doj"
            id="doj"
            required
            value={selectedDate}
            onChange={handleDateChange}
            className="peer w-[80%] text-[24px] invisible [&::-webkit-calendar-picker-indicator]:opacity-0"
          />
          <label
            htmlFor="doj"
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-900 dark:text-white pointer-events-none transition-all peer-placeholder-shown:top-1/2 peer-placeholder-shown:text-[24px] peer-placeholder-shown:text-gray-400"
          >
            {formatDate(selectedDate)}
          </label>
          <button
            type="button"
            onClick={() => document.getElementById("doj").showPicker()}
            className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-auto"
            aria-label="Open date picker"
          >
            <svg
              className="w-5 h-5 text-[#ba7c3c] dark:text-[#67c4ed]"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
              ></path>
            </svg>
          </button>
        </div>
        <div className="absolute right-2">
          <div className="flipswitch">
            <input
              checked={isToggle}
              onChange={handleToggleChange}
              id="fs"
              className="flipswitch-cb"
              name="flipswitch"
              type="checkbox"
            />
            <label htmlFor="fs" className="flipswitch-label">
              <div className="flipswitch-inner"></div>
              <div className="flipswitch-switch"></div>
            </label>
          </div>
        </div>
      </div>
      <div className="w-full h-[90%]">
        <SummaryBarChart data={chartData} login={isToggle} />
      </div>
    </div>
  );
}
