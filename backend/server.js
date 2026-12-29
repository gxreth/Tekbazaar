require('dotenv').config();
const express = require('express');
const cors = require('cors');
const initSchema = require('./config/schema');
initSchema();
const authRoutes = require('./routes/auth');
const reviewRoutes = require('./routes/reviews');
const adminRoutes = require('./routes/admin');
const complaintRoutes = require('./routes/complaints');
const path = require('path');
const opts = require('./config/options');
const listingRoutes = require('./routes/listings');
const app = express();
app.use(cors());
app.use(express.json());
app.use('/api/auth', authRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/complaints', complaintRoutes);
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.get('/api/meta', (req, res) => res.json(opts));
app.use('/api/listings', listingRoutes);
app.get('/', (req, res) => {
  res.json({ message: 'Backend is running' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));