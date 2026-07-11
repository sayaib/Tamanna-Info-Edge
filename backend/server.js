
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json({ limit: '8mb' }));
app.use(express.urlencoded({ extended: true, limit: '8mb' }));

mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('MongoDB connected successfully'))
  .catch(err => console.log('MongoDB connection error:', err));

const authRoutes = require('./routes/authRoutes');
const customerRoutes = require('./routes/customerRoutes');
const employeeRoutes = require('./routes/employeeRoutes');
const bankingRoutes = require('./routes/bankingRoutes');
const cscRoutes = require('./routes/cscRoutes');
const licRoutes = require('./routes/licRoutes');
const attendanceRoutes = require('./routes/attendanceRoutes');

app.use('/api/auth', authRoutes);
app.use('/api/customers', customerRoutes);
app.use('/api/employees', employeeRoutes);
app.use('/api/banking', bankingRoutes);
app.use('/api/csc', cscRoutes);
app.use('/api/lic', licRoutes);
app.use('/api/attendance', attendanceRoutes);

// Serve static files from the frontend dist folder
app.use(express.static(path.join(__dirname, '../frontend/dist')));

// Catch-all middleware: send back index.html for any route not handled by API or static files
app.use((req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/dist/index.html'));
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
