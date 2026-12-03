const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Glow & Wax Backend is running!'
  });
});

app.post('/api/consultations', (req, res) => {
  const { customer_name, email, purpose, message } = req.body;

  if (!customer_name || !email || !purpose || !message) {
    return res.status(400).json({
      success: false,
      error: 'Please complete all fields.'
    });
  }

  console.log('New consultation received:', {
    customer_name,
    email,
    purpose,
    message
  });

  res.status(201).json({
    success: true,
    message: 'Consultation received successfully.'
  });
});

app.listen(PORT, () => {
  console.log(`Glow & Wax backend running on port ${PORT}`);
});
