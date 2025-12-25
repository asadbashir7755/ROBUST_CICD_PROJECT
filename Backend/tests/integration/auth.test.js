const request = require('supertest');
const { createApp } = require('../../server'); // Adjust path if necessary
const User = require('../../models/user');
const mongoose = require('mongoose');

// Mock nodemailer
jest.mock('nodemailer', () => ({
    createTransport: jest.fn().mockReturnValue({
        sendMail: jest.fn((mailOptions, callback) => {
            callback(null, { response: 'ok' });
        })
    })
}));

const app = createApp();

describe('Auth Endpoints', () => {
    beforeAll(() => {
        process.env.JWT_ACCESS_SECRET = 'test_access_secret';
        process.env.JWT_REFRESH_SECRET = 'test_refresh_secret';
        process.env.EMAIL_USER = 'test@example.com';
        process.env.EMAIL_PASS = 'password';
    });

    describe('POST /api/users/register', () => {
        it('should register a new user', async () => {
            const res = await request(app)
                .post('/api/users/register')
                .send({
                    name: 'Test User',
                    username: 'testuser',
                    email: 'test@example.com',
                    phone: '1234567890',
                    country: 'TestLand',
                    countryCode: '+1',
                    password: 'password123',
                    confirmPassword: 'password123'
                });

            expect(res.statusCode).toBe(201);
            expect(res.body).toHaveProperty('message', "User registered successfully. Please check your email for verification code.");

            const user = await User.findOne({ email: 'test@example.com' });
            expect(user).toBeTruthy();
            expect(user.isVerified).toBe(false);
        });

        it('should not register user with existing email', async () => {
            // Create user first
            await request(app)
                .post('/api/users/register')
                .send({
                    name: 'Test User',
                    username: 'testuser1',
                    email: 'duplicate@example.com',
                    phone: '1234567890',
                    country: 'TestLand',
                    countryCode: '+1',
                    password: 'password123',
                    confirmPassword: 'password123'
                });

            const res = await request(app)
                .post('/api/users/register')
                .send({
                    name: 'Test User 2',
                    username: 'testuser2',
                    email: 'duplicate@example.com',
                    phone: '1234567890',
                    country: 'TestLand',
                    countryCode: '+1',
                    password: 'password123',
                    confirmPassword: 'password123'
                });

            expect(res.statusCode).toBe(400);
            expect(res.body).toHaveProperty('message', 'User already exists');
        });
    });

    describe('POST /api/users/login', () => {
        beforeEach(async () => {
            // Register a user first
            // We can directly use User model to bypass email sending mock if we wanted, 
            // but using the endpoint is fine since we mocked nodemailer.
            await request(app)
                .post('/api/users/register')
                .send({
                    name: 'Login User',
                    username: 'loginuser',
                    email: 'login@example.com',
                    phone: '1234567890',
                    country: 'TestLand',
                    countryCode: '+1',
                    password: 'password123',
                    confirmPassword: 'password123'
                });

            // Manually verify user because login requires clean state usually or verified?
            // Controller says: "Save user to database (they won't be able to login until verified)"?? 
            // Wait, logging controller code:
            // "if (user) ... if (!isMatch) ..."
            // It does NOT check `isVerified` in login controller shown previously!
            // It just checks password.
        });

        it('should login with correct credentials', async () => {
            const res = await request(app)
                .post('/api/users/login')
                .send({
                    email: 'login@example.com',
                    password: 'password123'
                });

            expect(res.statusCode).toBe(200);
            expect(res.body).toHaveProperty('accessToken');
        });

        it('should not login with incorrect password', async () => {
            const res = await request(app)
                .post('/api/users/login')
                .send({
                    email: 'login@example.com',
                    password: 'wrongpassword'
                });

            expect(res.statusCode).toBe(400);
            expect(res.body).toHaveProperty('message', 'Invalid credentials');
        });
    });
});
