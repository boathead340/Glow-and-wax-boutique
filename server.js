
const express = require("express");
const cors = require("cors");
const { Pool } = require("pg");

const app = express();

app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3000;

const pool = process.env.DATABASE_URL
  ? new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: { rejectUnauthorized: false }
    })
  : null;

app.get("/", (req, res) => {
  res.json({ message: "Glow & Wax Boutique API is running!" });
});

app.post("/api/consultations", async (req, res) => {
  try {
    if (!pool) {
      return res.status(503).json({
        error: "Database is not configured yet."
      });
    }

    const { customer_name, email, purpose, message } = req.body;

    if (!customer_name || !email || !message) {
      return res.status(400).json({
        error: "Please provide your name, email and message."
      });
    }

    await pool.query(`
      CREATE TABLE IF NOT EXISTS consultations (
        id SERIAL PRIMARY KEY,
        customer_name TEXT NOT NULL,
        email TEXT NOT NULL,
        purpose TEXT,
        message TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    const result = await pool.query(
      `INSERT INTO consultations
       (customer_name, email, purpose, message)
       VALUES ($1, $2, $3, $4)
       RETURNING id`,
      [customer_name, email, purpose || "", message]
    );

    res.status(201).json({
      success: true,
      message: "Consultation submitted successfully!",
      id: result.rows[0].id
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error." });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
