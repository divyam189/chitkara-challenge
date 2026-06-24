const { processEdges } = require('../utils/treeBuilder');

// Hardcoded User Details as requested
const USER_ID = 'divyamaggarwal_25122005';
const EMAIL_ID = 'divyam0413.be23@chitkara.edu.in';
const COLLEGE_ROLL_NUMBER = '2310990413';

/**
 * Handle POST /bfhl request
 */
exports.handlePostBfhl = (req, res) => {
  try {
    const { data } = req.body;

    // Validate that input 'data' is provided and is an array
    if (!data || !Array.isArray(data)) {
      return res.status(400).json({
        is_success: false,
        message: "Invalid input format. 'data' field must be an array of strings."
      });
    }

    // Process graph representation
    const result = processEdges(data, USER_ID, EMAIL_ID, COLLEGE_ROLL_NUMBER);

    // Save calculation log to PostgreSQL asynchronously (fails gracefully)
    const { logGraphRun } = require('../config/db');
    logGraphRun({
      user_id: USER_ID,
      email_id: EMAIL_ID,
      college_roll_number: COLLEGE_ROLL_NUMBER,
      input_data: data,
      hierarchies: result.hierarchies,
      invalid_entries: result.invalid_entries,
      duplicate_edges: result.duplicate_edges,
      summary: result.summary
    });

    // Return response
    return res.status(200).json(result);
  } catch (error) {
    console.error("Error in POST /bfhl:", error);
    return res.status(500).json({
      is_success: false,
      message: "An internal server error occurred while processing the request."
    });
  }
};

/**
 * Handle GET /bfhl request
 */
exports.handleGetBfhl = (req, res) => {
  try {
    return res.status(200).json({
      operation_code: 1
    });
  } catch (error) {
    console.error("Error in GET /bfhl:", error);
    return res.status(500).json({
      is_success: false,
      message: "An internal server error occurred."
    });
  }
};
