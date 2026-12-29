const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const path = require('path');
const opts = require('./config/options');
const initSchema = require('./config/schema');
initSchema();
const healthRoutes = require('./routes/health');
const authRoutes = require('./routes/auth');
const reviewRoutes = require('./routes/reviews');
const adminRoutes = require('./routes/admin');
const complaintRoutes = require('./routes/complaints');
const listingRoutes = require('./routes/listings');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const app = express();
// The frontend is on a different domain, so it must be allowed to load listing photos from here
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors());
app.use(express.json({ limit: '1mb' }));

app.get('/', (req, res) => {
  res.json({ message: 'Backend is running' });
});
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.get('/api/meta', (req, res) => res.json(opts));
app.use('/api/health', healthRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/complaints', complaintRoutes);
app.use('/api/listings', listingRoutes);

// Keep these last, after every route
app.use(notFound);
app.use(errorHandler);

module.exports = app;
