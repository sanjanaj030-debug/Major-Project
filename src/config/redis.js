const {createClient} = require('redis');

const redisClient = createClient({
    username: 'default',
    password: process.env.REDIS_PASS,
    socket: {
        host: 'selection-long-turbosafe-71723.db.redis.io',
        port: 12840
    }
});
redisClient.on('error', (err) => console.log('Redis Error:', err.message));
module.exports = redisClient

// client.on('error', err => console.log('Redis Client Error', err));

// await client.connect();

// await client.set('foo', 'bar');
// const result = await client.get('foo');
// console.log(result)  // >>> bar

