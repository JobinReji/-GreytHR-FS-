import { useState, useEffect } from "react";
import Select from "react-select";
import DatePicker from "react-datepicker"; // ✅ add this
import "react-datepicker/dist/react-datepicker.css";
import axios from "axios";
import {
  WorkingHoursChart,
  LoginTrendChart,
  LogoutTrendChart,
  DeepDiveChart,
} from "./AllCharts";

function toISODateLocal(dateInput) {
  const d = new Date(dateInput);
  if (isNaN(d)) return null;
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${dd}`;
}
const WeekPicker = ({ selectedWeek, onWeekChange }) => {
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);
  const [holidays, setHolidays] = useState([]);
  useEffect(() => {
    axios
      .get("http://localhost:5000/api/holidays") // returns [{ Date: "2025-09-06", ... }, ...]
      .then((res) => {
        // adapt field name: try res.data[*].Date or .date
        const isoList = res.data
          .map((h) => toISODateLocal(h.Date ?? h.date))
          .filter(Boolean); // drop invalids

        setHolidays(new Set(isoList)); // store as Set for O(1) lookup
        // if you still need the full objects:
        // setHolidays(res.data);
      })
      .catch((err) => console.error("Error fetching holidays:", err));
  }, []);

  useEffect(() => {
    if (selectedWeek) {
      const [start, end] = selectedWeek.split(" to ");
      setStartDate(start);
      setEndDate(end);
    }
  }, [selectedWeek]);

  const handleStartDateChange = (date) => {
    if (!date) return;
    setStartDate(date);

    let workingDays = 0;
    let tempDate = new Date(date);

    while (workingDays < 5) {
      const iso = toISODateLocal(tempDate);
      const isWeekend = tempDate.getDay() === 0 || tempDate.getDay() === 6;
      const isHoliday = holidays.has(iso);

      if (!isWeekend && !isHoliday) {
        workingDays++;
      }

      if (workingDays < 5) {
        tempDate.setDate(tempDate.getDate() + 1);
      }
    }

    setEndDate(tempDate);

    const formattedStart = toISODateLocal(date);
    const formattedEnd = toISODateLocal(tempDate);
    onWeekChange(`${formattedStart} to ${formattedEnd}`);
  };

  const formatDate = (date) => {
    return date.toISOString().split("T")[0];
  };

  return (
    <div className="flex items-center gap-4">
      {/* <DatePicker
        selected={startDate}
        onChange={handleStartDateChange}
        dateFormat="yyyy-MM-dd"
        placeholderText="Select week start"
        filterDate={(d) => {
          const isWeekend = d.getDay() === 0 || d.getDay() === 6;
          const isHoliday = holidays.includes(d.toDateString());
          return !isWeekend && !isHoliday;
        }}
        dayClassName={(d) => {
          if (holidays.includes(d.toDateString())) {
            return "bg-red-400 text-white"; // highlight holidays
          }
          if (d.getDay() === 0 || d.getDay() === 6) {
            return "bg-gray-300 text-gray-700"; // dim weekends
          }
          return ""; // normal day
        }}
        className="px-3 py-2 border rounded-md dark:bg-[#375176] text-[#867767] dark:text-white"
      /> */}
      <DatePicker
        selected={startDate}
        onChange={handleStartDateChange}
        dateFormat="yyyy-MM-dd"
        placeholderText="Select week start"
        dayClassName={(date) => {
          const iso = toISODateLocal(date);

          if (holidays.has(iso)) return "holiday-day";
          if (date.getDay() === 0 || date.getDay() === 6) return "weekend-day";
          return undefined;
        }}
        filterDate={(date) => {
          const iso = toISODateLocal(date);

          // Disable weekends and holidays
          const isWeekend = date.getDay() === 0 || date.getDay() === 6;
          const isHoliday = holidays.has(iso);

          return !isWeekend && !isHoliday; // ✅ only allow working days
        }}
        className="px-3 py-2 border rounded-md dark:bg-[#375176] text-[#867767] dark:text-white"
      />

      <span className="text-gray-900 dark:text-white">to</span>

      <DatePicker
        selected={endDate}
        readOnly
        dateFormat="yyyy-MM-dd"
        placeholderText="Week end"
        className="px-3 py-2 border rounded-md dark:bg-[#375176] text-[#867767] dark:text-white opacity-70"
      />
    </div>
  );
};

// Helper function to format date for display (e.g., "Mon, Jan 1")
const formatDisplayDate = (dateString) => {
  if (!dateString) return "";
  const date = new Date(dateString);
  const options = { weekday: "short", month: "short", day: "numeric" };
  return date.toLocaleDateString("en-US", options);
};

export default function DeepDive() {
  const [activeButton, setActiveButton] = useState("workingHours");
  const [options, setOptions] = useState([]);
  const [selectedOption, setSelectedOption] = useState(null);

  useEffect(() => {
    axios
      .get("http://localhost:5000/api/summary/working")
      .then((res) => {
        const formatted = res.data.map((emp) => ({
          value: emp.empId,
          label: emp.name,
        }));
        setOptions(formatted);

        if (formatted.length > 0) {
          setSelectedOption(formatted[0]);
        }
      })
      .catch((err) => console.error("Error fetching employees:", err));
  }, []);

  console.log("selectedOption", selectedOption);
  const [selectedMonthYear, setSelectedMonthYear] = useState(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(
      2,
      "0"
    )}`;
  });

  const [selectedWeek, setSelectedWeek] = useState("");
  const [avgHours, setAvgHours] = useState(null);
  const [avgLogin, setAvgLogin] = useState(null);
  const [avgLogout, setAvgLogout] = useState(null);
  const [avgMonthHr, setavgmonthhr] = useState(null);
  const [workPatternData, setWorkPatternData] = useState([]);

  // Fetch avg working hours when employee + week selected
  // 🔹 1. Month-based APIs (3 charts)
  useEffect(() => {
    if (!selectedOption || !selectedMonthYear) return;

    console.log("Month-based effect triggered", {
      selectedOption,
      selectedMonthYear,
    });

    axios
      .get("http://localhost:5000/api/deepdive/avg-working-hours", {
        params: {
          empId: selectedOption.value,
          monthYear: selectedMonthYear,
        },
      })
      .then((res) => {
        console.log("Avg Working Hours (Month):", res.data);
        setAvgHours(res.data.avgHours);
        setavgmonthhr(res.data.dailyHours);
        setAvgLogin(res.data.avgLogin);
        setAvgLogout(res.data.avgLogout);
        console.log("avgMonthHr", res.data.dailyHours);
      })
      .catch((err) => console.error("Avg Hours API error:", err));
  }, [selectedOption, selectedMonthYear]);

  // 🔹 2. Week-based API (Deep Dive Work Pattern)
  useEffect(() => {
    if (!selectedOption || !selectedWeek) return;

    const [start, end] = selectedWeek.split(" to ");
    console.log("Week-based effect triggered", { selectedOption, start, end });

    axios
      .get("http://localhost:5000/api/deepdive/work-pattern", {
        params: {
          empId: selectedOption.value,
          startDate: start,
          endDate: end,
        },
      })
      .then((res) => {
        console.log("Work Pattern (Week):", res.data);
        setWorkPatternData(res.data);
      })
      .catch((err) => console.error("Work Pattern API error:", err));
  }, [selectedOption, selectedWeek]);

  const isDeepDive = activeButton === "deepDive";

  const renderChart = () => {
    switch (activeButton) {
      case "workingHours":
        return <WorkingHoursChart data={avgMonthHr || []} />;
      case "loginTrend":
        return <LoginTrendChart data={avgMonthHr || []} />;
      case "logoutTrend":
        return <LogoutTrendChart data={avgMonthHr || []} />;
      case "deepDive":
        return <DeepDiveChart data={workPatternData || []} />;
      default:
        return <WorkingHoursChart data={avgMonthHr || []} />;
    }
  };

  const getButtonClass = (buttonName) => {
    const baseClasses =
      "border-2 font-semibold w-[18%] py-2 rounded-lg transition-all duration-300 cursor-pointer";
    const activeLight =
      "bg-[#A88A7B] border-[#ba7c3c] shadow-xl shadow-[#ba7c3c9b] text-white";
    const inactiveLight =
      "bg-[#D0C4C0] border-[#ba7c3c] hover:bg-[#ba7c3c] hover:text-white text-[#867767]";
    const activeDark =
      "dark:bg-[#264D89] dark:border-[#5b7eb2] dark:shadow-[#67c5ed9b] dark:text-white";
    const inactiveDark =
      "dark:bg-[#23324F] dark:border-[#5b7eb2] dark:hover:bg-[#264D89] dark:text-[#c3c3c3]";

    if (activeButton === buttonName) {
      return `${baseClasses} ${activeLight} ${activeDark}`;
    }
    return `${baseClasses} ${inactiveLight} ${inactiveDark}`;
  };

  const getSpanClasses = (buttonName) => {
    if (activeButton === buttonName) {
      return "py-2 border-b-4 border-white";
    }
    return "py-2";
  };

  const customStyles = {
    control: (base, state) => ({
      ...base,
      backgroundColor: "var(--select-bg)",
      borderColor: "transparent",
      fontSize: "16px",
      padding: "2px",
      borderRadius: "6px",
      minHeight: "40px",
      minWidth: "160px",
      boxShadow: state.isFocused ? "0 0 0 1px var(--select-focus)" : null,
      "&:hover": {
        borderColor: "var(--select-border-hover)",
      },
    }),
    option: (base, state) => ({
      ...base,
      backgroundColor: state.isSelected
        ? "var(--option-selected-bg)"
        : "var(--option-bg)",
      color: state.isSelected
        ? "var(--option-selected-text)"
        : "var(--option-text)",
      "&:hover": {
        backgroundColor: "var(--option-hover-bg)",
        color: "var(--option-hover-text)",
      },
    }),
    singleValue: (base) => ({
      ...base,
      color: "var(--select-text)",
    }),
    menu: (base) => ({
      ...base,
      backgroundColor: "var(--menu-bg)",
    }),
    placeholder: (base) => ({
      ...base,
      color: "var(--placeholder-text)",
    }),
    clearIndicator: (base) => ({
      ...base,
      color: "var(--indicator-color)",
    }),
    dropdownIndicator: (base) => ({
      ...base,
      color: "var(--indicator-color)",
    }),
  };

  const handleMonthYearChange = (e) => {
    setSelectedMonthYear(e.target.value);
  };

  const handleWeekChange = (week) => {
    setSelectedWeek(week);
  };

  const handlePickerClick = () => {
    const input = document.getElementById(
      isDeepDive ? "weekStart" : "monthYear"
    );
    if (input) {
      input.showPicker();
    }
  };

  return (
    <div className="flex flex-col items-center justify-between h-[95%] w-full relative bg">
      <div className="m-2 w-full h-[10%] flex justify-center items-center gap-4">
        <div className="m-2 h-[10%] flex justify-center items-center gap-4">
          <label className="text-[#ba7c3c] dark:text-[#315e71]">
            <span className="text-[#ba7c3c] dark:text-[#67c4ed] pl-2">
              Employee
            </span>
          </label>
          <Select
            value={selectedOption}
            onChange={setSelectedOption}
            options={options}
            isClearable
            styles={customStyles}
            classNamePrefix="select"
            placeholder="Select an employee"
          />
        </div>

        {isDeepDive ? (
          <WeekPicker
            selectedWeek={selectedWeek}
            onWeekChange={handleWeekChange}
          />
        ) : (
          <div className="relative bg-white dark:bg-[#375176] rounded-md">
            <input
              type="month"
              name="monthYear"
              id="monthYear"
              required
              value={selectedMonthYear}
              onChange={handleMonthYearChange}
              className="peer w-[80%] text-[24px] invisible [&::-webkit-calendar-picker-indicator]:opacity-0"
            />
            <label
              htmlFor="monthYear"
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-900 dark:text-white pointer-events-none transition-all peer-placeholder-shown:top-1/2 peer-placeholder-shown:text-[24px] peer-placeholder-shown:text-gray-400"
            >
              {selectedMonthYear}
            </label>
            <button
              type="button"
              onClick={handlePickerClick}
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
        )}
      </div>
      <div className="w-full h-[90%]">
        <div className="flex justify-around items-center h-[10%]">
          <div className="text-[#ba7c3c] dark:text-[#67c5ed]">
            <span className="font-semibold">Average Working Hours : </span>
            {avgHours ? avgHours.toFixed(1) + " hrs" : "--"}
          </div>
          <div className="text-[#ba7c3c] dark:text-[#67c5ed]">
            <span className="font-semibold">Average Login : </span>
            {avgLogin ? avgLogin : "--"}
          </div>
          <div className="text-[#ba7c3c] dark:text-[#67c5ed]">
            <span className="font-semibold">Average Logout : </span>
            {avgLogout ? avgLogout : "--"}
          </div>
        </div>
        <div className="flex justify-around items-center my-4 h-[8%]">
          <button
            className={getButtonClass("workingHours")}
            onClick={() => setActiveButton("workingHours")}
          >
            <span className={getSpanClasses("workingHours")}>
              Average Working Hours
            </span>
          </button>
          <button
            className={getButtonClass("loginTrend")}
            onClick={() => setActiveButton("loginTrend")}
          >
            <span className={getSpanClasses("loginTrend")}>Login Trend</span>
          </button>
          <button
            className={getButtonClass("logoutTrend")}
            onClick={() => setActiveButton("logoutTrend")}
          >
            <span className={getSpanClasses("logoutTrend")}>Logout Trend</span>
          </button>
          <button
            className={getButtonClass("deepDive")}
            onClick={() => setActiveButton("deepDive")}
          >
            <span className={getSpanClasses("deepDive")}>Work Pattern</span>
          </button>
        </div>
        <div className="h-[80%] w-[75%] m-auto">{renderChart()}</div>
      </div>
    </div>
  );
}
