import * as echarts from "echarts";
import ReactECharts from "echarts-for-react";
import { useTheme } from "../contexts/ThemeContext";

const ExpenseBarChart = () => {
  const { theme } = useTheme();

  const textColor = theme === "dark" ? "#ffffff" : "#000000";
  const axisLineColor = theme === "dark" ? "#ffffff" : "#000000";
  const gridBorderColor =
    theme === "dark" ? "rgba(255, 255, 255, 0.2)" : "rgba(0, 0, 0, 0.1)";
  const barColor = theme === "dark" ? "#67C4ED" : "#BA7C3C";

  const option = {
    backgroundColor: "transparent",
    xAxis: {
      type: "category",
      data: ["Jan", "Feb", "Mar", "Apr"],
      axisLine: {
        show: true,
        lineStyle: {
          color: axisLineColor,
        },
      },
      axisLabel: {
        color: textColor,
      },
      axisTick: {
        show: false,
      },
    },
    yAxis: {
      type: "value",
      axisLine: {
        show: false,
      },
      axisTick: {
        show: false,
      },
      axisLabel: {
        color: textColor,
      },
      splitLine: {
        show: true,
        lineStyle: {
          color: gridBorderColor,
          type: "dashed",
        },
      },
      grid: {
        top: "0%",
        left: "3%",
        right: "4%",
        bottom: "2%",
        containLabel: true,
      },
    },
    series: [
      {
        data: [10000, 5000, 15000, 20000],
        type: "bar",
        barWidth: "40%",
        itemStyle: {
          color: barColor,
        },
        label: {
          show: true,
          position: "top",
          color: textColor,
          formatter: "₹{c}",
        },
      },
    ],
  };

  return (
    <ReactECharts option={option} style={{ height: "100%", width: "100%" }} />
  );
};

const SummaryBarChart = ({ login = true, data = [] }) => {
  const { theme } = useTheme();
  const LEAVE_TIME = 9.5; // 9:30 in decimal

  const textColor = theme === "dark" ? "#ffffff" : "#000000";
  const axisLineColor =
    theme === "dark" ? "rgba(255, 255, 255, 0.2)" : "rgba(0, 0, 0, 0.1)";
  const timeLabel = login ? "Login Time" : "Logout Time";
  const maxY = login ? 15 : 22; // max Y-axis value based on login/logout
  const minY = login ? 8 : 15; // min Y-axis value based on login/logout

  // 🔥 Convert "HH:mm" → decimal (e.g. "09:45" → 9.75)
  const toDecimal = (timeStr) => {
    if (!timeStr) return null;
    const [h, m] = timeStr.split(":").map(Number);
    return h + m / 60;
  };

  // X-axis categories = empIds
  const categories = data.map((d) => d.empId);

  // Y-axis values = login/logout decimal
  const seriesData = data.map((d) => {
    const isLeave = login
      ? d.loginTime === "Leave" // only check login when login chart
      : d.logoutTime === "Leave"; // only check logout when logout chart

    return {
      value: isLeave
        ? LEAVE_TIME
        : login
        ? toDecimal(d.loginTime)
        : toDecimal(d.logoutTime),
      empId: d.empId,
      empName: d.name,
      isLeave,
    };
  });

  const option = {
    backgroundColor: "transparent",
    title: {
      text: timeLabel,
      textStyle: { color: textColor },
      left: "center",
    },
    xAxis: {
      type: "category",
      data: categories,
      axisLabel: { color: textColor, rotate: 45 },
      splitLine: { lineStyle: { color: axisLineColor } },
    },
    yAxis: {
      type: "value",
      min: minY,
      max: maxY,
      interval: 1,
      axisLabel: {
        formatter: (value) => {
          const hours = Math.floor(value);
          const minutes = Math.round((value - hours) * 60);
          return `${hours.toString().padStart(2, "0")}:${minutes
            .toString()
            .padStart(2, "0")}`;
        },
        color: textColor,
      },
      splitLine: { lineStyle: { color: axisLineColor } },
      axisLine: { lineStyle: { color: axisLineColor } },
    },
    series: [
      {
        name: timeLabel,
        type: "bar",
        data: seriesData,
        label: {
          show: true,
          position: "top",
          formatter: (params) => {
            if (params.data.isLeave) return "Leave";
            const hours = Math.floor(params.value);
            const minutes = Math.round((params.value - hours) * 60);
            return `${hours}:${minutes.toString().padStart(2, "0")}`;
          },
          color: textColor,
        },
        itemStyle: {
          color: (params) => (params.data.isLeave ? "#cccccc" : "#A0647E"), // grey if leave
        },
      },
    ],
    grid: { left: "3%", right: "4%", bottom: "8%", containLabel: true },
    tooltip: {
      trigger: "axis",
      formatter: (params) => {
        const point = params[0].data;
        if (point.isLeave) {
          return `<b>${point.empName} (${point.empId})</b><br/>${timeLabel}: Leave`;
        }
        const hours = Math.floor(point.value);
        const minutes = Math.round((point.value - hours) * 60);
        return `
      <b>${point.empName} (${point.empId})</b><br/>
      ${timeLabel}: ${hours.toString().padStart(2, "0")}:${minutes
          .toString()
          .padStart(2, "0")}
    `;
      },
    },
    legend: {
      show: false,
      // data: [timeLabel],
      // bottom: 0,
      // textStyle: { color: textColor },
    },
  };

  return (
    <ReactECharts option={option} style={{ height: "100%", width: "100%" }} />
  );
};

const WorkingHoursChart = ({ data = [] }) => {
  console.log("WorkingHoursChart data:", data);
  const { theme } = useTheme();

  const textColor = theme === "dark" ? "#ffffff" : "#000000";
  const axisLineColor = theme === "dark" ? "#ffffff" : "#000000";
  const gridBorderColor =
    theme === "dark" ? "rgba(255, 255, 255, 0.2)" : "rgba(0, 0, 0, 0.1)";

  // Sort data by date first
  const sortedData = [...data].sort((a, b) => {
    const da = new Date(a.day ?? a.date);
    const db = new Date(b.day ?? b.date);
    return da - db;
  });

  // Labels on X-axis
  const categories = sortedData.map((d) => {
    const raw = d?.day ?? d?.date ?? null;
    if (!raw) return "";

    const parsed = new Date(raw);
    if (!isNaN(parsed)) {
      return parsed.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      });
    }
    return raw; // fallback
  });

  // Values
  const hoursData = sortedData.map((d) => {
    const h = d?.hours ?? d?.value ?? 0;
    const num = typeof h === "number" ? h : Number(h);
    return Number.isFinite(num) ? Number(num.toFixed(2)) : 0;
  });

  const option = {
    title: {
      text: "Average Working Hours Trend",
      left: "center",
      top: "3%",
      textStyle: { color: textColor },
    },
    xAxis: {
      type: "category",
      data: categories,
      axisLabel: { color: textColor, rotate: 45, interval: 0 },
      axisLine: { lineStyle: { color: axisLineColor } },
    },
    yAxis: {
      type: "value",
      min: 0,
      max: 16,
      interval: 2,
      axisLabel: { color: textColor },
      splitLine: { lineStyle: { color: gridBorderColor } },
      axisLine: { lineStyle: { color: axisLineColor } },
    },
    series: [
      {
        name: "Average Working Hours",
        type: "line",
        smooth: false,
        data: hoursData,
        itemStyle: { color: "#A0647E" },
        lineStyle: { width: 2 },
        label: {
          show: false,
          position: "top",
          // params is an object (not array) for series label formatter
          formatter: (params) => {
            const val = params?.value;
            return val != null && !isNaN(val)
              ? `${Number(val).toFixed(2)} hrs`
              : "--";
          },
          color: textColor,
        },
      },
    ],
    grid: { left: "3%", right: "4%", bottom: "6%", containLabel: true },
    tooltip: {
      trigger: "axis",
      formatter: (paramsArray) => {
        const p = Array.isArray(paramsArray) ? paramsArray[0] : paramsArray;
        const name = p?.axisValue ?? p?.name ?? "";
        const val = p?.value;
        return `${name}<br/>Working Hours: ${
          val != null && !isNaN(val) ? Number(val).toFixed(2) + " hrs" : "--"
        }`;
      },
    },
  };

  return (
    <ReactECharts option={option} style={{ height: "100%", width: "100%" }} />
  );
};

const LoginTrendChart = ({ data = [] }) => {
  const { theme } = useTheme();

  const textColor = theme === "dark" ? "#ffffff" : "#000000";
  const axisLineColor = theme === "dark" ? "#ffffff" : "#000000";
  const gridBorderColor =
    theme === "dark" ? "rgba(255, 255, 255, 0.2)" : "rgba(0, 0, 0, 0.1)";

  // Sort data by date first
  const sortedData = [...data].sort((a, b) => {
    const da = new Date(a.day ?? a.date);
    const db = new Date(b.day ?? b.date);
    return da - db;
  });

  // Labels on X-axis
  const categories = sortedData.map((d) => {
    const raw = d?.day ?? d?.date ?? null;
    if (!raw) return "";

    const parsed = new Date(raw);
    if (!isNaN(parsed)) {
      return parsed.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      });
    }
    return raw; // fallback
  });

  // Backend returns: [{ day: "2025-07-01", loginTime: "09:15" }, ...]
  // const categories = data.map((d) => d.day);
  const seriesData = sortedData.map((d) => {
    if (!d.login) return null;
    const [h, m] = d.login.split(":").map(Number);
    return h + m / 60;
  });

  const option = {
    title: {
      text: "Login Trend",
      left: "center",
      top: "3%",
      textStyle: {
        color: textColor, // Set title color to white
      },
    },
    xAxis: {
      type: "category",
      data: categories,
      axisLabel: { color: textColor, rotate: 45, interval: 0 },
      axisLine: {
        lineStyle: {
          color: axisLineColor, // Set x-axis line color to white
        },
      },
    },
    yAxis: {
      type: "value",
      min: 8,
      max: 15, // Max is 12:00
      interval: 1, // Approximately 1 hour 12 minutes interval for major ticks (1:12, 2:24, 3:36, etc.)
      axisLabel: {
        formatter: (v) =>
          `${String(Math.floor(v)).padStart(2, "0")}:${String(
            Math.round((v % 1) * 60)
          ).padStart(2, "0")}`,
        color: textColor, // Set y-axis label color to white
      },
      splitLine: {
        lineStyle: {
          color: gridBorderColor, // Set split line color to dark gray
        },
      },
      axisLine: {
        lineStyle: {
          color: axisLineColor, // Set y-axis line color to white
        },
      },
    },
    series: [
      {
        name: "Login Time",
        type: "line",
        smooth: false, // Make the line smooth as in the image
        data: seriesData,
        itemStyle: {
          color: "#A0647E", // Line color (a shade of pink/purple from the image)
        },
        lineStyle: {
          width: 2, // Adjust line width if needed
        },
        label: {
          show: false,
          position: "top",
          formatter: (p) => {
            const val = p.value;
            const h = Math.floor(val);
            const m = Math.round((val % 1) * 60);
            return `${h}:${String(m).padStart(2, "0")}`;
          },
          color: textColor, // Label color above points
        },
      },
    ],
    grid: {
      left: "3%",
      right: "4%",
      bottom: "3%",
      containLabel: true,
    },
    tooltip: {
      trigger: "axis",
      formatter: (p) => {
        const val = p[0].value;
        const h = Math.floor(val);
        const m = Math.round((val % 1) * 60);
        return `${p[0].axisValue}<br/>Login: ${h}:${String(m).padStart(
          2,
          "0"
        )}`;
      },
    },
  };
  return (
    <ReactECharts option={option} style={{ height: "100%", width: "100%" }} />
  );
};

const LogoutTrendChart = ({ data = [] }) => {
  const { theme } = useTheme();

  const textColor = theme === "dark" ? "#ffffff" : "#000000";
  const axisLineColor = theme === "dark" ? "#ffffff" : "#000000";
  const gridBorderColor =
    theme === "dark" ? "rgba(255, 255, 255, 0.2)" : "rgba(0, 0, 0, 0.1)";

  // Sort data by date first
  const sortedData = [...data].sort((a, b) => {
    const da = new Date(a.day ?? a.date);
    const db = new Date(b.day ?? b.date);
    return da - db;
  });

  // Labels on X-axis
  const categories = sortedData.map((d) => {
    const raw = d?.day ?? d?.date ?? null;
    if (!raw) return "";

    const parsed = new Date(raw);
    if (!isNaN(parsed)) {
      return parsed.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      });
    }
    return raw; // fallback
  });

  // Backend returns: [{ day: "2025-07-01", logoutTime: "18:30" }, ...]
  // const categories = data.map((d) => d.day);
  const seriesData = sortedData.map((d) => {
    if (!d.logout) return null;
    const [h, m] = d.logout.split(":").map(Number);
    return h + m / 60;
  });

  const option = {
    title: {
      text: "Login Trend", // Assuming this is the title based on previous similar charts
      left: "center",
      top: "3%",
      textStyle: {
        color: textColor, // Set title color to white
      },
    },
    xAxis: {
      type: "category",
      data: categories,
      axisLabel: { color: textColor, rotate: 45, interval: 0 },
      axisLine: {
        lineStyle: {
          color: axisLineColor, // Set x-axis line color to white
        },
      },
    },
    yAxis: {
      type: "value",
      min: 15,
      max: 23, // Max is 24 hours (implied by the 0:00 tick and scale)
      interval: 1, // Approximately 4 hours 48 minutes for major ticks (4:48, 9:36, 14:24, 19:12, 0:00)
      axisLabel: {
        formatter: (v) =>
          `${String(Math.floor(v)).padStart(2, "0")}:${String(
            Math.round((v % 1) * 60)
          ).padStart(2, "0")}`,
        color: textColor, // Set y-axis label color to white
      },
      splitLine: {
        lineStyle: {
          color: gridBorderColor, // Set split line color to dark gray
        },
      },
      axisLine: {
        lineStyle: {
          color: axisLineColor, // Set y-axis line color to white
        },
      },
    },
    series: [
      {
        name: "Logout Time",
        type: "line",
        smooth: false, // Make the line smooth as in the image
        data: seriesData,
        itemStyle: {
          color: "#A0647E", // Line color (a shade of pink/purple from the image)
        },
        lineStyle: {
          width: 2, // Adjust line width if needed
        },
        label: {
          show: false,
          position: "top",
          formatter: (p) => {
            const val = p.value;
            const h = Math.floor(val);
            const m = Math.round((val % 1) * 60);
            return `${h}:${String(m).padStart(2, "0")}`;
          },
          color: textColor, // Label color above points
        },
      },
    ],
    grid: {
      left: "3%",
      right: "4%",
      bottom: "3%",
      containLabel: true,
    },
    tooltip: {
      trigger: "axis",
      formatter: (p) => {
        const val = p[0].value;
        const h = Math.floor(val);
        const m = Math.round((val % 1) * 60);
        return `${p[0].axisValue}<br/>Logout: ${h}:${String(m).padStart(
          2,
          "0"
        )}`;
      },
    },
  };
  return (
    <ReactECharts option={option} style={{ height: "100%", width: "100%" }} />
  );
};

const DeepDiveChart = ({ data = [] }) => {
  const { theme } = useTheme();

  const textColor = theme === "dark" ? "#ffffff" : "#000000";
  const axisLineColor = theme === "dark" ? "#ffffff" : "#000000";
  const gridBorderColor =
    theme === "dark" ? "rgba(255, 255, 255, 0.2)" : "rgba(0, 0, 0, 0.1)";
  const workingColor = "#A0647E";

  // Convert an ISO datetime (or an "HH:mm" string) to ms on a common reference date
  // Convert an ISO datetime to ms on reference date, using LOCAL time
  const toRefMs = (isoStringOrTime) => {
    const ref = new Date(1970, 0, 1); // reference base day
    if (!isoStringOrTime) return ref.getTime();

    const d = new Date(isoStringOrTime);
    if (!isNaN(d.getTime())) {
      // 👇 use *local* getHours / getMinutes
      const h = d.getHours();
      const m = d.getMinutes();
      ref.setHours(h, m, 0, 0);
      return ref.getTime();
    }

    // fallback: if "HH:mm"
    const [h, m] = String(isoStringOrTime).split(":").map(Number);
    ref.setHours(h || 0, m || 0, 0, 0);
    return ref.getTime();
  };

  const msToTime = (ms) => {
    const d = new Date(ms);
    const hh = String(d.getHours()).padStart(2, "0");
    const mm = String(d.getMinutes()).padStart(2, "0");
    return `${hh}:${mm}`;
  };

  // Ensure we have the days sorted ascending by date
  const sorted = [...data].sort((a, b) => new Date(a.day) - new Date(b.day));

  // If no data, show 5 generic weekdays so chart layout remains stable
  const fallbackCategories = ["Mon", "Tue", "Wed", "Thu", "Fri"];
  const categories =
    sorted.length > 0
      ? sorted.map((d) =>
          new Date(d.day).toLocaleDateString("en-US", { weekday: "short" })
        )
      : fallbackCategories;

  // Build data for ECharts (only IN->OUT intervals are returned by backend)
  const chartData = [];
  sorted.forEach((dayItem, dayIndex) => {
    const intervals = Array.isArray(dayItem.intervals) ? dayItem.intervals : [];
    // safety: sort intervals by start time
    intervals
      .slice()
      .sort((a, b) => new Date(a.start) - new Date(b.start))
      .forEach((seg) => {
        const s = toRefMs(seg.start);
        const e = toRefMs(seg.end);
        if (e > s) {
          chartData.push({
            name: "Working Time",
            // [categoryIndex, startMs, endMs, duration]
            value: [dayIndex, s, e, e - s],
            itemStyle: { color: workingColor },
          });
        }
      });
  });

  // X-axis fixed from 08:00 to 23:00 on the reference date
  const xAxisMinMs = toRefMs("08:00");
  const xAxisMaxMs = toRefMs("23:00");

  function renderItem(params, api) {
    const categoryIndex = api.value(0);
    const start = api.coord([api.value(1), categoryIndex]);
    const end = api.coord([api.value(2), categoryIndex]);
    const height = api.size([0, 1])[1] * 0.6;
    const rectShape = echarts.graphic.clipRectByRect(
      {
        x: start[0],
        y: start[1] - height / 2,
        width: end[0] - start[0],
        height,
      },
      {
        x: params.coordSys.x,
        y: params.coordSys.y,
        width: params.coordSys.width,
        height: params.coordSys.height,
      }
    );

    // Use color from data.itemStyle if present
    const color =
      params.data && params.data.itemStyle && params.data.itemStyle.color
        ? params.data.itemStyle.color
        : workingColor;

    return (
      rectShape && {
        type: "rect",
        transition: ["shape"],
        shape: rectShape,
        style: {
          fill: color,
        },
      }
    );
  }

  const option = {
    backgroundColor: "transparent",
    title: {
      text: "Weekly Work Patterns",
      left: "center",
      textStyle: { color: textColor, fontSize: 16 },
    },
    tooltip: {
      formatter: function (params) {
        if (!params.value) return "";
        const start = msToTime(params.value[1]);
        const end = msToTime(params.value[2]);
        const mins = Math.round(params.value[3] / 60000);
        return `${params.marker} ${params.name}<br/>From: ${start}<br/>To: ${end}<br/>Duration: ${mins} minutes`;
      },
    },
    grid: { height: 190, top: "10%", left: "6%", right: "5%", bottom: 70 },
    dataZoom: [
      {
        type: "slider",
        bottom: 20,
        height: 30,
        handleStyle: { color: workingColor },
        borderColor: axisLineColor,
        textStyle: { color: textColor },
        backgroundColor:
          theme === "dark" ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)",
        fillerColor:
          theme === "dark" ? "rgba(255,255,255,0.12)" : "rgba(0,0,0,0.12)",
        labelFormatter: msToTime,
      },
      { type: "inside" },
    ],
    xAxis: {
      min: xAxisMinMs,
      max: xAxisMaxMs,
      scale: true,
      axisLabel: { formatter: msToTime, color: textColor },
      axisLine: { lineStyle: { color: axisLineColor } },
      splitLine: {
        show: true,
        lineStyle: { color: gridBorderColor, type: "dashed" },
      },
    },
    yAxis: {
      data: categories,
      inverse: true,
      axisLabel: { color: textColor },
      axisLine: { lineStyle: { color: axisLineColor } },
      splitLine: { show: false },
    },
    series: [
      {
        type: "custom",
        renderItem,
        itemStyle: { opacity: 0.95 },
        encode: { x: [1, 2], y: 0 },
        data: chartData,
      },
    ],
  };

  return (
    <ReactECharts option={option} style={{ height: "100%", width: "100%" }} />
  );
};

const TodayWorkingStatusChart = () => {
  const { theme } = useTheme();

  const textColor = theme === "dark" ? "#ffffff" : "#000000";
  const workingColor = "#6F9262"; // A shade of green
  const leaveColor = "#8C5E5D"; // A shade of brown/red
  const wfhColor = "#D78737"; // A shade of orange

  const option = {
    backgroundColor: "transparent", // Set background to transparent
    tooltip: {
      trigger: "item",
      formatter: "{b}: {c}", // Shows name and value on hover
    },
    legend: {
      // Position the legend at the bottom center
      bottom: "0%",
      left: "center",
      textStyle: {
        color: textColor, // Dynamic text color
      },
      // Align legend items horizontally
      orient: "horizontal",
      data: ["Working", "Leave", "WFH"], // Explicitly define legend items
    },
    series: [
      {
        name: "Today's Working Status",
        type: "pie",
        radius: ["60%", "90%"], // Inner and outer radius for the donut chart
        avoidLabelOverlap: false,
        label: {
          show: true, // Show labels
          position: "inside", // Position labels inside the segments
          formatter: "{c}", // Display the value inside the segments
          color: theme === "dark" ? "#000000" : "#ffffff", // Label text color, contrasting with segment color
          fontSize: 12,
          fontWeight: "bold",
        },
        emphasis: {
          // Style when hovered over
          label: {
            show: true,
            fontSize: 15,
            fontWeight: "bold",
          },
        },
        labelLine: {
          show: false, // Hide label connecting lines
        },
        data: [
          { value: 35, name: "Working", itemStyle: { color: workingColor } }, // Main green segment
          { value: 3, name: "Leave", itemStyle: { color: leaveColor } }, // Brown segment
          { value: 2, name: "WFH", itemStyle: { color: wfhColor } }, // Orange segment
        ],
      },
    ],
    title: {
      text: "Today's Working Status",
      left: "center",
      top: "5%",
      textStyle: {
        color: textColor, // Dynamic title color
      },
    },
  };

  return (
    <ReactECharts option={option} style={{ height: "100%", width: "100%" }} />
  );
};

const WeekSummaryChart = () => {
  const { theme } = useTheme();

  const textColor = theme === "dark" ? "#ffffff" : "#000000";
  const axisLineColor = theme === "dark" ? "#ffffff" : "#000000";
  const gridBorderColor =
    theme === "dark" ? "rgba(255, 255, 255, 0.2)" : "rgba(0, 0, 0, 0.1)";

  // Define colors based on the image and theme
  const workingColor = "#6F9262"; // A shade of green
  const leaveColor = "#8C5E5D"; // A shade of brown/red
  const wfhColor = "#D78737"; // A shade of orange

  const option = {
    backgroundColor: "transparent", // Set background to transparent
    tooltip: {
      trigger: "axis",
      axisPointer: {
        // Use axis to trigger tooltip
        type: "shadow", // 'shadow' as default; can also be 'line' or 'none'
      },
      formatter: function (params) {
        let tooltipContent = params[0].name + "<br/>";
        params.forEach((item) => {
          tooltipContent += `${item.marker} ${item.seriesName}: ${item.value}<br/>`;
        });
        return tooltipContent;
      },
    },
    legend: {
      data: ["WFH", "Leave", "Working"], // Legend items based on your data
      bottom: "0%", // Position at the bottom
      left: "center", // Center horizontally
      textStyle: {
        color: textColor, // Dynamic text color
      },
    },
    grid: {
      left: "3%",
      right: "4%",
      bottom: "10%", // Adjust bottom to make space for the legend
      top: "15%", // Adjust top for title
      containLabel: true,
    },
    xAxis: {
      type: "value",
      axisLabel: {
        show: true,
        formatter: "{value}", // Show raw numbers as labels
        color: textColor, // Dynamic text color
      },
      axisLine: {
        lineStyle: {
          color: axisLineColor, // Dynamic axis line color
        },
      },
      splitLine: {
        show: true,
        lineStyle: {
          color: gridBorderColor, // Dynamic grid line color
          type: "dashed",
        },
      },
    },
    yAxis: {
      type: "category",
      data: ["Monday", "Tuesday", "Wednesday", "Thursday"], // Days of the week
      axisLabel: {
        color: textColor, // Dynamic text color
      },
      axisLine: {
        lineStyle: {
          color: axisLineColor, // Dynamic axis line color
        },
      },
      axisTick: {
        show: false, // Hide Y-axis ticks for cleaner look
      },
    },
    series: [
      {
        name: "WFH",
        type: "bar",
        stack: "total", // Stack all bars together
        label: {
          show: true,
          // Conditionally show label only if value is not zero
          formatter: function (params) {
            return params.value === 0 ? "" : params.value;
          },
          color: theme === "dark" ? "#000000" : "#ffffff", // Label text color, contrasting with segment color
          fontWeight: "bold",
        },
        itemStyle: {
          color: wfhColor, // WFH color
        },
        data: [3, 0, 1, 0], // Sample WFH data for Mon, Tue, Wed, Thu
      },
      {
        name: "Leave",
        type: "bar",
        stack: "total",
        label: {
          show: true,
          // Conditionally show label only if value is not zero
          formatter: function (params) {
            return params.value === 0 ? "" : params.value;
          },
          color: theme === "dark" ? "#000000" : "#ffffff", // Label text color
          fontWeight: "bold",
        },
        itemStyle: {
          color: leaveColor, // Leave color
        },
        data: [2, 1, 3, 0], // Sample Leave data for Mon, Tue, Wed, Thu
      },
      {
        name: "Working",
        type: "bar",
        stack: "total",
        label: {
          show: true,
          // Conditionally show label only if value is not zero
          formatter: function (params) {
            return params.value === 0 ? "" : params.value;
          },
          color: theme === "dark" ? "#000000" : "#ffffff", // Label text color
          fontWeight: "bold",
        },
        itemStyle: {
          color: workingColor, // Working color
        },
        data: [35, 39, 36, 40], // Sample Working data for Mon, Tue, Wed, Thu
      },
    ],
    title: {
      text: "Week Summary", // Chart title
      left: "center", // Center the title
      top: "3%", // Position title at the top
      textStyle: {
        color: textColor, // Dynamic title color
      },
    },
  };

  return (
    <ReactECharts option={option} style={{ height: "100%", width: "100%" }} />
  );
};

const MonthSummaryChart = () => {
  const { theme } = useTheme();

  const textColor = theme === "dark" ? "#ffffff" : "#000000";
  const axisLineColor = theme === "dark" ? "#ffffff" : "#000000";
  const gridBorderColor =
    theme === "dark" ? "rgba(255, 255, 255, 0.2)" : "rgba(0, 0, 0, 0.1)";

  // Define colors based on the image for Leave and WFH
  const leaveColor = "#8C5E5D"; // A shade of brown/red
  const wfhColor = "#D78737"; // A shade of orange

  const option = {
    backgroundColor: "transparent", // Set background to transparent
    tooltip: {
      trigger: "axis",
      axisPointer: {
        type: "shadow", // 'shadow' as default; can also be 'line' or 'none'
      },
      formatter: function (params) {
        let tooltipContent = params[0].name + "<br/>";
        params.forEach((item) => {
          tooltipContent += `${item.marker} ${item.seriesName}: ${item.value}<br/>`;
        });
        return tooltipContent;
      },
    },
    legend: {
      data: ["Leave", "WFH"], // Legend items based on your data
      bottom: "0%", // Position at the bottom
      left: "center", // Center horizontally
      textStyle: {
        color: textColor, // Dynamic text color
      },
    },
    grid: {
      left: "3%",
      right: "4%",
      bottom: "10%", // Adjust bottom to make space for the legend
      top: "15%", // Adjust top for title
      containLabel: true,
    },
    xAxis: {
      type: "category",
      data: ["Jan", "Feb", "Mar", "Apr", "May"], // Months from the image
      axisLabel: {
        color: textColor, // Dynamic text color
      },
      axisLine: {
        lineStyle: {
          color: axisLineColor, // Dynamic axis line color
        },
      },
      splitLine: {
        show: false, // Hide x-axis split lines
      },
    },
    yAxis: {
      type: "value",
      axisLabel: {
        color: textColor, // Dynamic text color
      },
      axisLine: {
        lineStyle: {
          color: axisLineColor, // Dynamic axis line color
        },
      },
      splitLine: {
        show: true,
        lineStyle: {
          color: gridBorderColor, // Dynamic grid line color
          type: "solid", // Solid line as in the image
        },
      },
    },
    series: [
      {
        name: "Leave",
        type: "bar",
        barGap: "20%", // Gap between groups of bars
        barCategoryGap: "40%", // Gap between categories
        label: {
          show: true,
          position: "top", // Show label on top of the bar
          color: textColor, // Label text color
          fontWeight: "bold",
        },
        itemStyle: {
          color: leaveColor, // Leave color
        },
        data: [10, 5, 0, 7, 9], // Sample Leave data from image
      },
      {
        name: "WFH",
        type: "bar",
        label: {
          show: true,
          position: "top", // Show label on top of the bar
          color: textColor, // Label text color
          fontWeight: "bold",
        },
        itemStyle: {
          color: wfhColor, // WFH color
        },
        data: [3, 0, 0, 1, 2], // Sample WFH data from image
      },
    ],
    title: {
      text: "Month Summary", // Chart title
      left: "center", // Center the title
      top: "3%", // Position title at the top
      textStyle: {
        color: textColor, // Dynamic title color
      },
    },
  };

  return (
    <ReactECharts option={option} style={{ height: "100%", width: "100%" }} />
  );
};

export {
  ExpenseBarChart,
  SummaryBarChart,
  WorkingHoursChart,
  LoginTrendChart,
  LogoutTrendChart,
  DeepDiveChart,
  TodayWorkingStatusChart,
  WeekSummaryChart,
  MonthSummaryChart,
};
