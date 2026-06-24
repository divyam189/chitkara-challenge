require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bfhlRoutes = require('./routes/bfhlRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS for frontend requests
app.use(cors({
  origin: '*', // Allow all origins for the challenge deployment readiness
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Body parser
app.use(express.json());

// Main route registration
app.use('/bfhl', bfhlRoutes);

// Health check endpoint at root
app.get('/', (req, res) => {
  res.json({
    status: "active",
    message: "Chitkara Full Stack Engineering Challenge Backend is running."
  });
});

// Handling 404 errors for undefined endpoints
app.use((req, res, next) => {
  res.status(404).json({
    is_success: false,
    message: "Endpoint not found."
  });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error("Unhandled Exception:", err.stack);
  res.status(500).json({
    is_success: false,
    message: "A critical server error occurred."
  });
});

// Start listening
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
