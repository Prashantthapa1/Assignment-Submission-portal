import Redis from 'ioredis';
import { env } from './env.config';

const redisConfig = {
    host: env.REDIS_HOST,
    port: parseInt(env.REDIS_PORT),
    password: env.REDIS_PASSWORD,
    maxRetriesPerRequest: null,
    ...(env.REDIS_TLS === 'true' && { tls: { rejectUnauthorized: false } })
};

export const redisClient = new Redis(redisConfig);

redisClient.on('connect', () => console.log("connected to redis"));
redisClient.on('error', (err) => console.error("Failed to connect to redis", err));

export default redisClient;