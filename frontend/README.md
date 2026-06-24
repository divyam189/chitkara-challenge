# Chitkara Full Stack Engineering Challenge - React Frontend

This is the React (Vite) frontend for the edge list processing, hierarchy tree building, and cycle detection application.

## User Details
- **User ID**: `divyamaggarwal_25122005`
- **Email ID**: `divyam0413.be23@chitkara.edu.in`
- **Roll Number**: `2310990413`

---

## Features
- **Input Edge List Textarea**: Enter comma-separated, newline-separated, or JSON arrays of parent-to-child edges (e.g. `A->B`).
- **Interactive Quick Presets**: Loaded preset edge cases with 1 click to test diverse graphs.
- **Glassmorphism Design**: High fidelity, responsive dark mode dashboard.
- **Summary Counters**: Instant tallies of total trees, total cycles, and the largest tree root.
- **Color-coded Warnings**: Displays invalid entries and duplicate edges with specific badges.
- **IDE-style Tree Visualizer**: Displays structural node connections clearly with guidelines and icons.
- **Customizable Backend URL**: Ability to point the UI to a local or production server endpoint dynamically.

---

## Setup & Running Locally

1. **Install Dependencies**:
   ```bash
   cd frontend
   npm install
   ```

2. **Start Dev Server**:
   ```bash
   npm run dev
   ```
   *Usually runs on port `5173` (http://localhost:5173).*

3. **Build for Production**:
   ```bash
   npm run build
   ```

---

## Vercel Deployment Guide
To deploy this frontend to **Vercel**:
1. Install Vercel CLI globally or use the Vercel Web Dashboard.
2. Link your Git repository.
3. Configure project settings:
   - **Framework Preset**: `Vite`
   - **Build Command**: `cd frontend && npm run build`
   - **Output Directory**: `dist`
   - **Install Command**: `cd frontend && npm install`
4. Deploy! Vercel will build and host your app with a public `https` URL.
5. In the settings panel of your deployed frontend, update the **Backend Server API URL** field to point to your live Render backend URL (e.g., `https://your-backend.onrender.com`).
