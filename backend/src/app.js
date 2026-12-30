const express = require('express');
const cors = require('cors');
const helmet = require('helmet');

const healthRoutes = require('./routes/health.routes');
const authRoutes = require('./routes/auth.routes');
const categoriesRoutes = require('./routes/categories.routes');
const hallsRoutes = require('./routes/halls.routes');
const meetupPointsRoutes = require('./routes/meetup-points.routes');
const favouritesRoutes = require('./routes/favourites.routes');
const ordersRoutes = require('./routes/orders.routes');
const listingsRoutes = require('./routes/listings.routes');
const cartRoutes = require('./routes/cart.routes');
const reviewsRoutes = require('./routes/reviews.routes');
const complaintsRoutes = require('./routes/complaints.routes');
const adminRoutes = require('./routes/admin.routes');

const errorHandler = require('./middleware/errorHandler');

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '1mb' }));

app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Welcome to TekBazaar API',
    version: '1.0.0'
  });
});

app.use('/api/health', healthRoutes);
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/categories', categoriesRoutes);
app.use('/api/v1/halls', hallsRoutes);
app.use('/api/v1/meetup-points', meetupPointsRoutes);
app.use('/api/v1/favourites', favouritesRoutes);
app.use('/api/v1/orders', ordersRoutes);
app.use('/api/v1/listings', listingsRoutes);
app.use('/api/v1/cart', cartRoutes);
app.use('/api/v1/reviews', reviewsRoutes);
app.use('/api/v1/complaints', complaintsRoutes);
app.use('/api/v1/admin', adminRoutes);

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'API endpoint not found.'
  });
});

app.use(errorHandler);

module.exports = app;
