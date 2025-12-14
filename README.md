# NGO Impact Tracker

A scalable and maintainable web application designed for NGOs to report their monthly impact metrics and for admins to visualize aggregated data.

## 🛠 Tech Stack

*   **Frontend:** React 18, React Router v6
*   **Build Tool:** Vite
*   **Styling:** Tailwind CSS
*   **Visualization:** Recharts
*   **Language:** TypeScript
*   **Backend Simulation:** Mock Service Layer with LocalStorage

## 🚀 Setup Instructions

This project is set up as a standard Node.js application.

1.  **Prerequisites:**
    *   Install [Node.js](https://nodejs.org/) (version 18+ recommended).

2.  **Installation:**
    Open your terminal in the project folder and run:
    ```bash
    npm install
    ```

3.  **Run Development Server:**
    Start the local server:
    ```bash
    npm run dev
    ```
    Open the link shown in the terminal (usually `http://localhost:5173`).

## 📡 API Sample Usage (Simulated)

The application uses a mock backend service (`services/mockBackend.ts`) to simulate REST endpoints.

**1. Bulk Upload (POST /reports/upload)**
*   **Input:** CSV File (Headers: `ngoId, month, region, peopleHelped, eventsConducted, fundsUtilized`)
*   **Response:** `Job ID` (e.g., `a1b2-c3d4`)

**2. Check Job Status (GET /job-status/{jobId})**
*   **Response:** Job status, processed row count, and error logs.

## 📝 Approach & Architectural Decisions

*   **Scalable Uploads:** Implemented an asynchronous "Job ID" pattern for CSV uploads. This prevents the UI from freezing when processing large files.
*   **Idempotency:** Reports are identified by a composite key (`NGO_ID` + `Month`). Re-uploading data updates existing records rather than creating duplicates.
*   **Validation:** Strict client-side and simulated server-side validation ensures no bad data (e.g., future dates) enters the system.
*   **Mock Architecture:** A dedicated service layer simulates network latency, ensuring the UI handles loading states gracefully.
