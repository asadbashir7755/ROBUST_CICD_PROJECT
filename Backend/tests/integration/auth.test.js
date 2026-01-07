const request = require('supertest');
const { createApp } = require('../../server');
const { User, sequelize } = require('../../models');

// Mock nodemailer
jest.mock('nodemailer', () => ({
    createTransport: jest.fn().mockReturnValue({
        sendMail: jest.fn().mockResolvedValue({ response: 'ok' }),
        verify: jest.fn((callback) => callback(null, true))
    })
}));

const app = createApp();

describe('Auth Endpoints', () => {
    beforeAll(async () => {
        process.env.JWT_ACCESS_SECRET = 'test_access_secret';
        process.env.JWT_REFRESH_SECRET = 'test_refresh_secret';
        process.env.SESSION_SECRET = 'test_session_secret';
        process.env.EMAIL_USER = 'test@example.com';
        process.env.EMAIL_PASS = 'password';

        await sequelize.sync({ force: true });
    });

    describe('Registration & Verification', () => {
        it('should register a new user and verify email', async () => {
            // 1. Register
            const regRes = await request(app)
                .post('/api/users/register')
                .send({
                    name: 'Verify Test',
                    username: 'verifytest',
                    email: 'verify@example.com',
                    phone: '1234567890',
                    country: 'TestLand',
                    countryCode: '+1',
                    password: 'password123',
                    confirmPassword: 'password123'
                });

            expect(regRes.statusCode).toBe(201);

            const user = await User.findOne({ where: { email: 'verify@example.com' } });
            const code = user.verificationCode;
            expect(code).toBeTruthy();

            // 2. Verify
            const verifyRes = await request(app)
                .post('/api/users/verify-email')
                .send({
                    email: 'verify@example.com',
                    verificationCode: code
                });

            expect(verifyRes.statusCode).toBe(200);
            expect(verifyRes.body.message).toBe('Email verified successfully');

            const updatedUser = await User.findOne({ where: { email: 'verify@example.com' } });
            expect(updatedUser.isVerified).toBe(true);
        });

        it('should fail with incorrect verification code', async () => {
            const verifyRes = await request(app)
                .post('/api/users/verify-email')
                .send({
                    email: 'verify@example.com',
                    verificationCode: 'wrongcode'
                });

            expect(verifyRes.statusCode).toBe(400);
            expect(verifyRes.body.message).toBe('Invalid verification code');
        });
    });

    describe('Login & Logout', () => {
        let accessToken;

        beforeAll(async () => {
            await User.create({
                name: 'Auth User',
                username: 'authuser',
                email: 'auth@example.com',
                password: 'password123',
                isVerified: true
            });
        });

        it('should login and get profile', async () => {
            const loginRes = await request(app)
                .post('/api/users/login')
                .send({
                    email: 'auth@example.com',
                    password: 'password123'
                });

            expect(loginRes.statusCode).toBe(200);
            expect(loginRes.body).toHaveProperty('accessToken');

            const cookies = loginRes.headers['set-cookie'];
            accessToken = cookies.find(c => c.startsWith('accessToken=')).split(';')[0].split('=')[1];

            const profileRes = await request(app)
                .get('/api/users/profile')
                .set('Cookie', [`accessToken=${accessToken}`]);

            expect(profileRes.statusCode).toBe(200);
            expect(profileRes.body.user.email).toBe('auth@example.com');
        });

        it('should logout', async () => {
            const logoutRes = await request(app)
                .post('/api/users/logout')
                .set('Cookie', [`accessToken=${accessToken}`]);

            expect(logoutRes.statusCode).toBe(200);
            // Check if cookie is cleared (Max-Age=0 or Expires in past)
            const cookies = logoutRes.headers['set-cookie'];
            expect(cookies.some(c => c.includes('accessToken=;'))).toBe(true);
        });
    });
});
