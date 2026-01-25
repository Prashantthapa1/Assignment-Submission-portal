import redisClient from "@/config/redis.config";

class RedisService {

    async get<T>(key: string): Promise<T | null> {
        const data = await redisClient.get(key);
        if(!data) return null;
        return JSON.parse(data) as T;
    }

    // time to live second
    async set(key: string, data: any, ttlSecond: number = 3600): Promise<void> {
        await redisClient.set(key, JSON.stringify(data), "EX", ttlSecond);
    }

    async del(key: string): Promise<void> {
        await redisClient.del(key);
    }

    async clearPattern(pattern: string): Promise<void> {
        return new Promise((resolve, reject) => {
            const stream = redisClient.scanStream({
                match: pattern,
                count: 100 // Tune: larget = faster but more memory per batch 
            });

            stream.on('data', async (keys: string[]) => {
                if(!keys.length) return;

                try {
                    const pipeline = redisClient.pipeline();
                    keys.forEach(key => pipeline.del(key));
                    await pipeline.exec();
                } catch (err) {
                    stream.destroy() // destroy on fatal errors
                    reject(err);
                }
            });
            stream.on('end', () => resolve());
            stream.on('error', reject);
        });
    }
}

export const redisService = new RedisService();