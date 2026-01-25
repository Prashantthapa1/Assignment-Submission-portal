import dotenv from 'dotenv';
import path from 'path';
import Redis from 'ioredis';

// Load env from server/.env
const envPath = path.join(__dirname, '../.env');
dotenv.config({ path: envPath });

console.log('🔌 Connecting to Redis...');
console.log(`   Host: ${process.env.REDIS_HOST}`);
console.log(`   Port: ${process.env.REDIS_PORT}`);
console.log(`   TLS:  ${process.env.REDIS_TLS === 'true' ? 'Enabled' : 'Disabled'}`);

const client = new Redis({
    host: process.env.REDIS_HOST,
    port: parseInt(process.env.REDIS_PORT || '6379'),
    password: process.env.REDIS_PASSWORD,
    ...(process.env.REDIS_TLS === 'true' && { tls: { rejectUnauthorized: false } })
});

client.on('error', (err) => {
    console.error('❌ Redis Connection Error:', err.message);
    process.exit(1);
});

client.on('connect', () => {
    console.log('✅ Connected to Redis successfully!');
    
    // Test set/get
    client.set('test-key', 'Hello Upstash!')
        .then(() => client.get('test-key'))
        .then((val) => {
            console.log('   Ping Test Response:', val);
            client.quit();
        })
        .catch(err => {
            console.error('❌ Test Failed:', err);
            client.quit();
        });
});
