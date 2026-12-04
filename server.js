// Simple Express server for Railway
const express = require('express');
const path = require('path');
const app = express();

const PORT = process.env.PORT || 3000;

// Serve static files
app.use(express.static(__dirname));

// Main route
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'cashier.html'));
});

// Catch all routes
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'cashier.html'));
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
