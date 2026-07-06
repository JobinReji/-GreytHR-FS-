# GreytHR-FS

A full-stack HR portal that brings employee management, attendance, leave, expenses, policies, and org insights into a single dashboard. The React front end pairs with a Node/Express + MongoDB API to handle data, file uploads, and Excel-based imports.

## Overview

GreytHR-FS is a modular HR management application. Users can browse employee information, track attendance and leave, manage expenses and the exit process, explore an interactive org chart, and view ISO policy documents inline. Summary and deep-dive views turn HR data into interactive charts, and data can be brought in or exported through Excel files.

The project is split into two parts: a Vite-powered React client and an Express API server that follows a standard controllers / models / routes structure and persists data in MongoDB.

## Tech Stack

**Frontend:** React 19, Vite, Tailwind CSS, Axios

**UI & Charts:** Headless UI, Heroicons, Lucide, Framer Motion, ECharts, React Select, React Datepicker, React PDF

**Backend:** Node.js, Express, MongoDB (Mongoose), Multer, XLSX

## Features

| Area | Description |
| --- | --- |
| Employee info | Browse and manage detailed employee records |
| Attendance & leave | Track attendance and manage leave requests |
| Expenses & exit | Handle expense entries and the employee exit process |
| Org chart | Interactive organization chart view |
| ISO policies | Upload and view policy documents inline with a PDF viewer |
| Analytics | Summary and deep-dive views with ECharts visualizations |
| Data import/export | Excel (XLSX) import and export, with file uploads via Multer |
| Theming | Light/dark theme toggle |

## Project Structure

```text
GreytHR-FS/
  Client/    React + Vite front end
  Server/    Express API (controllers, models, routes, middleware)
```

## Getting Started

```bash
# 1. Clone the repository
git clone https://github.com/JobinReji/GreytHR-FS.git
cd GreytHR-FS

# 2. Start the client
cd Client
npm install
npm run dev

# 3. In a second terminal, start the server
cd Server
npm install
npm start
```

The server reads configuration (such as the MongoDB connection string) from a `.env` file in the `Server/` directory.

## License

Released under the MIT License.
