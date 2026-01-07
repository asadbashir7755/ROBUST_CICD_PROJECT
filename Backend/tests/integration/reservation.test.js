const request = require('supertest');
const { createApp } = require('../../server');
const { ListingItem, Reservation, User, sequelize } = require('../../models');

const app = createApp();

let userToken;
let userId;
let propertyId;

// Mock nodemailer
jest.mock('nodemailer', () => ({
    createTransport: jest.fn().mockReturnValue({
        sendMail: jest.fn().mockResolvedValue({ response: 'ok' }),
        verify: jest.fn((callback) => callback(null, true))
    })
}));

describe('Reservation Lifecycle', () => {
    beforeAll(async () => {
        process.env.JWT_ACCESS_SECRET = 'test_access_secret';
        process.env.JWT_REFRESH_SECRET = 'test_refresh_secret';
        process.env.SESSION_SECRET = 'test_session_secret';

        await sequelize.sync({ force: true });

        // 1. Create a verified user
        const user = await User.create({
            name: 'Renter User',
            username: 'renter',
            email: 'renter@example.com',
            password: 'password123',
            isVerified: true
        });
        userId = user.id;

        // 2. Login User
        const loginRes = await request(app).post('/api/users/login').send({
            email: 'renter@example.com',
            password: 'password123'
        });

        const cookies = loginRes.headers['set-cookie'];
        userToken = cookies.find(c => c.startsWith('accessToken=')).split(';')[0].split('=')[1];
    });

    it('should manage reservation lifecycle', async () => {
        // 1. Create Property
        const property = await ListingItem.create({
            listingName: 'Reservation Test Prop',
            personCapacity: 2,
            propertyType: 'Apartment',
            roomType: 'Entire place',
            numBedrooms: 1,
            numBeds: 1,
            numBathrooms: 1,
            bathroomType: 'Private',
            address: { city: 'Test City', country: 'Test Country' },
            pricing: { pricePerNight: 50 },
            status: 'available'
        });
        propertyId = property.id;

        // 2. Manually Create Reservation
        const savedRes = await Reservation.create({
            propertyId: propertyId,
            userId: userId,
            user: { id: userId, name: 'renter', email: 'renter@example.com' },
            dates: { startDate: '2025-01-01', endDate: '2025-01-05' },
            status: 'booked',
            paymentIntentId: 'pi_test_12345'
        });

        // 3. Get Reservations
        const getRes = await request(app)
            .get('/api/reservations')
            .set('Cookie', [`accessToken=${userToken}`]);

        expect(getRes.statusCode).toBe(200);
        // Use loose equality or string conversion for IDs to be safe
        expect(getRes.body.some(r => String(r.id) === String(savedRes.id))).toBe(true);
        expect(getRes.body.some(r => String(r.propertyId) === String(propertyId))).toBe(true);

        // 4. Cancel Reservation
        const cancelRes = await request(app)
            .patch(`/api/reservations/${savedRes.id}/cancel`)
            .set('Cookie', [`accessToken=${userToken}`]);

        expect(cancelRes.statusCode).toBe(200);
        expect(cancelRes.body.reservation.status).toBe('cancelled');
    });
});
