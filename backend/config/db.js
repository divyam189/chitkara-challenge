const { Pool } = require('pg');

const databaseUrl = process.env.DATABASE_URL;
let pool = null;
let dbEnabled = false;

if (!databaseUrl) {
  console.warn("⚠️ PostgreSQL DATABASE_URL environment variable is missing. Graceful fallback activated: Database logging is disabled.");
} else {
  try {
    pool = new Pool({
      connectionString: databaseUrl,
      // For Render/Neon deployments, SSL is often required. We enable it with a fallback.
      ssl: databaseUrl.includes('localhost') ? false : { rejectUnauthorized: false }
    });
    
    dbEnabled = true;
    
    // Test connection and initialize table
    pool.connect((err, client, release) => {
      if (err) {
        console.error("❌ Failed to connect to PostgreSQL:", err.message);
        dbEnabled = false;
        return;
      }
      
      console.log("🔌 Connected to PostgreSQL successfully!");
      
      // Auto-create log table if it doesn't exist
      const createTableQuery = `
        CREATE TABLE IF NOT EXISTS graph_runs (
          id SERIAL PRIMARY KEY,
          user_id VARCHAR(100) NOT NULL,
          email_id VARCHAR(255) NOT NULL,
          college_roll_number VARCHAR(50) NOT NULL,
          input_data JSONB NOT NULL,
          hierarchies JSONB NOT NULL,
          invalid_entries JSONB NOT NULL,
          duplicate_edges JSONB NOT NULL,
          summary JSONB NOT NULL,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
      `;
      
      client.query(createTableQuery, (tableErr) => {
        release();
        if (tableErr) {
          console.error("❌ Error creating graph_runs table:", tableErr.message);
        } else {
          console.log("📁 Database table 'graph_runs' initialized.");
        }
      });
    });
  } catch (error) {
    console.error("❌ Unexpected error initializing PostgreSQL Pool:", error.message);
    dbEnabled = false;
  }
}

/**
 * Logs a graph calculation run to the database (async, fails gracefully)
 */
async function logGraphRun(data) {
  if (!dbEnabled || !pool) {
    // Gracefully skip logging if db is not connected
    return;
  }

  try {
    const query = `
      INSERT INTO graph_runs (
        user_id, 
        email_id, 
        college_roll_number, 
        input_data, 
        hierarchies, 
        invalid_entries, 
        duplicate_edges, 
        summary
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING id;
    `;

    const values = [
      data.user_id,
      data.email_id,
      data.college_roll_number,
      JSON.stringify(data.input_data),
      JSON.stringify(data.hierarchies),
      JSON.stringify(data.invalid_entries),
      JSON.stringify(data.duplicate_edges),
      JSON.stringify(data.summary)
    ];

    const res = await pool.query(query, values);
    console.log(`💾 Logged graph run to database (ID: ${res.rows[0].id})`);
  } catch (err) {
    console.error("⚠️ Failed to write graph run to PostgreSQL:", err.message);
    // Do not rethrow; we want the main endpoint to succeed even if db logging fails
  }
}

module.exports = { pool, logGraphRun };
