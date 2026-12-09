//Command:1  npm init -y
//Command:2  npm i express
//Command:3  npm i dotenv
//Command:4  node src/index.js
//Command:5  npm i mongoose
//Command:6  npm i cookie-parser
//Command:7  npm i validator
//Command:8  npm i bcrypt
//Command:9  npm i jsonwebtoken
//Command:10  node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"/// for generation of JWTkey
//Command:11  npm i redis
//Command:12  npm i axios


require('dotenv').config();   // moved to the top so env vars exist before other files load

const express = require('express');
const cookieParser = require('cookie-parser');

const main = require('./config/db');
const redisClient = require('./config/redis');

const authRouter = require('./routes/userAuth');
const problemRouter = require('./routes/problemCreator');
const submitRouter = require('./routes/submit');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(cookieParser());

app.use('/user', authRouter);
app.use('/problem', problemRouter);
app.use('/submission', submitRouter);

// Unknown routes
app.use((req, res) => {
    res.status(404).json({ message: 'Route not found' });
});

// Central error handler (catches errors passed via next(err) or thrown in routes)
app.use((err, req, res, next) => {
    console.error('Unhandled error:', err);
    res.status(err.status || 500).json({ message: err.message || 'Internal Server Error' });
});

const InitializeConnection = async () => {
    try {
        await Promise.all([main(), redisClient.connect()]);
        console.log('DB and Redis connected');

        app.listen(PORT, () => {
            console.log('Server Listening at port number: ' + PORT);
        });
    } catch (err) {
        console.error('Error Occurred: ' + err.message);
        process.exit(1);   // don't leave a half-started app running
    }
};

InitializeConnection();
