# Chitkara Full Stack Engineering Challenge - Backend API

This is the Node.js + Express backend for the edge list processing, hierarchy tree building, and cycle detection application.

## Specifications
- **User ID**: `divyamaggarwal_25122005`
- **Email ID**: `divyam0413.be23@chitkara.edu.in`
- **Roll Number**: `2310990413`
- **Base Route**: `/bfhl`

---

## Technical Features
- Express.js HTTP Server
- Direct in-memory graph component processing
- Tree depth calculation & recursive tree parsing
- Custom validation (e.g. self-loops, malformed strings)
- CORS enabled, Express JSON Parser, error boundaries
- Ready to deploy to Render

---

## Local Setup

1. **Install Dependencies**:
   ```bash
   cd backend
   npm install
   ```

2. **Run Tests**:
   Verify code logic and graph computations:
   ```bash
   npm test
   ```

3. **Start Development Server**:
   ```bash
   npm run dev
   ```
   *Runs by default on port `5000` (http://localhost:5000).*

4. **Production Start**:
   ```bash
   npm start
   ```

---

## API Documentation

### 1. Health Status / Home
- **URL**: `/`
- **Method**: `GET`
- **Response**:
  ```json
  {
    "status": "active",
    "message": "Chitkara Full Stack Engineering Challenge Backend is running."
  }
  ```

### 2. Operation Code Check
- **URL**: `/bfhl`
- **Method**: `GET`
- **Response**:
  ```json
  {
    "operation_code": 1
  }
  ```

### 3. Process Edge List
- **URL**: `/bfhl`
- **Method**: `POST`
- **Headers**: `Content-Type: application/json`
- **Body**:
  ```json
  {
    "data": ["A->B", "A->C", "B->D"]
  }
  ```
- **Response (200 OK)**:
  ```json
  {
    "user_id": "divyamaggarwal_25122005",
    "email_id": "divyam0413.be23@chitkara.edu.in",
    "college_roll_number": "2310990413",
    "hierarchies": [
      {
        "root": "A",
        "tree": {
          "A": {
            "B": {
              "D": {}
            },
            "C": {}
          }
        },
        "depth": 3,
        "has_cycle": false
      }
    ],
    "invalid_entries": [],
    "duplicate_edges": [],
    "summary": {
      "total_trees": 1,
      "total_cycles": 0,
      "largest_tree_root": "A"
    }
  }
  ```

---

## Render Deployment Guide
To deploy this backend on **Render.com**:
1. Create a new **Web Service**.
2. Connect your Git repository.
3. Configure settings:
   - **Environment**: `Node`
   - **Build Command**: `cd backend && npm install`
   - **Start Command**: `cd backend && npm start`
4. Add environment variables if needed (`PORT=10000`).
5. Render will automatically expose the backend on a public `https` URL.
