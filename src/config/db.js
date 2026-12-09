const mongoose = require('mongoose');

async function main() {
    const uri = process.env.DB_CONNECT_StRING;

    if (!uri) {
        throw new Error('DB_CONNECT_StRING is missing in .env');
    }

    mongoose.connection.on('error', (err) => {
        console.error('MongoDB error:', err.message);
    });

    mongoose.connection.on('disconnected', () => {
        console.warn('MongoDB disconnected');
    });

    await mongoose.connect(uri);
    console.log('MongoDB connected');
}

module.exports = main;