
const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false
  }
});

// Create consultations table
async function initializeDatabase() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS consultations (
      id SERIAL PRIMARY KEY,
      customer_name VARCHAR(150) NOT NULL,
      email VARCHAR(255) NOT NULL,
      purpose VARCHAR(150) NOT NULL,
      message TEXT NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);

  console.log('Consultations table is ready.');
}

// Backend health check
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Glow & Wax Backend is running!'
  });
});

// Save consultation in PostgreSQL
app.post('/api/consultations', async (req, res) => {
  try {
    const { customer_name, email, purpose, message } = req.body;

    if (!customer_name || !email || !purpose || !message) {
      return res.status(400).json({
        success: false,
        error: 'Please complete all fields.'
      });
    }

    const result = await pool.query(
      `INSERT INTO consultations
       (customer_name, email, purpose, message)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [customer_name, email, purpose, message]
    );

    console.log('Consultation saved successfully.');

    res.status(201).json({
      success: true,
      message: 'Consultation received successfully.',
      data: result.rows[0]
    });

  } catch (error) {
    console.error('Database error:', error.message);

    res.status(500).json({
      success: false,
      error: 'Unable to save consultation.'
    });
  }
});

// Start server after database initialization
initializeDatabase()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Glow & Wax backend running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error('Database initialization failed:', error.message);
    process.exit(1);
  });



    
    
