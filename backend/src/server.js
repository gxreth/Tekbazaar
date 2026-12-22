require('dotenv').config();

const db = require('./config/database');
const app = require('./app');

const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
    console.log(`TekBazaar API running at http://localhost:${PORT}`);
});

function shutdown() {
    console.log('Shutting down TekBazaar...');

    server.close(() => {
        db.close();
        process.exit(0);
    });
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);