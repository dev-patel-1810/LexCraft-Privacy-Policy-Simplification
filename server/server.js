const express = require('express');
const analysisRoutes = require('./routes/analysis');

const app = express();

// Middleware
app.use(express.json());
app.use(cors());

// Routes
app.use('/api', analysisRoutes);

// ... rest of your server code ...