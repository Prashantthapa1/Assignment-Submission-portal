import nodeMailer, {Transporter } from 'nodemailer';
import { env } from './env.config';

export type Provider = 'gmail' | 'outlook' | 'mailtrap' | 'custm';

const PROVIDERS: Record<Provider, { host: string, port: number, secure: boolean }> = {
    gmail: { host: 'smtp.gmail.com', port: 587, secure: false },
    outlook: { host: 'smtp-gmail.outlook.com', port: 587, secure: false },
    mailtrap: { host: 'sandbox.smtp.mailtrap.io', port: 587, secure: false },
    custm: {
        host: env.SMTP_HOST ?? '',
        port: Number(env.SMTP_PORT ?? 587),
        secure: env.SMTP_SECURE === 'true'
    }
};

class EmailConfig {
    private transporter: Transporter;
    private static instance: EmailConfig;

    constructor() {
        const provider = (env.EMAIL_PROVIDER || 'custom') as Provider;
        const cfg = PROVIDERS[provider] ?? PROVIDERS.custm;

        console.log(`📧 Initializing Email Config using provider: ${provider}`);
        console.log(`   Host: ${cfg.host}`);
        console.log(`   Port: ${cfg.port}`);
        console.log(`   Secure: ${cfg.secure}`);
        console.log(`   User: ${env.SMTP_USER ? 'Set' : 'Missing'}`);

        this.transporter = nodeMailer.createTransport({
            host: cfg.host,
            port: cfg.port,
            secure: cfg.secure,
            auth: {
                user: env.SMTP_USER,
                pass: env.SMTP_PASS
            },
            pool: true,
            maxConnections: 5,
            maxMessages: 100,
            // Debugging and Timeouts
            logger: true, // Log to console
            debug: true,  // Include debug info
            connectionTimeout: 10000, 
            greetingTimeout: 10000,
            socketTimeout: 10000,
        });
    };

    static getInstance(): EmailConfig {
        if(!EmailConfig.instance) EmailConfig.instance = new EmailConfig();
        return EmailConfig.instance;
    }

    getTransporter():Transporter {
        return this.transporter;
    }

    async verifyConnection(): Promise<boolean> {
        try {
            await this.transporter.verify();
            console.log("Email server connected successfully");
            return true;
        } catch (err) {
            console.log("Email server connection failed", err);
            return false;
        }
    }
};

export const emailConfig = EmailConfig.getInstance();
export default emailConfig;