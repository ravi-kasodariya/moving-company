require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');

const app = express();

// Connect to MongoDB
connectDB();

// Middleware
app.use(cors());
app.use(express.json());

// Import routes
const authRoutes = require('./routes/auth');
const quoteRoutes = require('./routes/quotes');

// Use routes
app.use('/api/auth', authRoutes);
app.use('/api/quotes', quoteRoutes);


// Test route to check server is running
app.get('/', (req, res) => {
  res.send('API running');
});

const PORT = process.env.PORT || 3001;

app.listen(PORT, () => console.log(`Server started on port ${PORT}`));
