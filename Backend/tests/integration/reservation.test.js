const request = require('supertest');
const { createApp } = require('../../server'); // Adjust path
const ListingItem = require('../../models/listingitemmodel');
const Reservation = require('../../models/Reservation');

const app = createApp();

let userToken;
let userId;
let propertyId;

jest.mock('nodemailer', () => ({
    createTransport: jest.fn().mockReturnValue({
        sendMail: jest.fn((mailOptions, callback) => {
            callback(null, { response: 'ok' });
        })
    })
}));

describe('Reservation Lifecycle', () => {
    beforeAll(async () => {
        process.env.JWT_ACCESS_SECRET = 'test_access_secret';
        process.env.JWT_REFRESH_SECRET = 'test_refresh_secret';

        // 1. Register User
        await request(app).post('/api/users/register').send({
            name: 'Renter User',
            username: 'renter',
            email: 'renter@example.com',
            phone: '1234567890',
            country: 'TestLand',
            countryCode: '+1',
            password: 'password123',
            confirmPassword: 'password123'
        });

        // 2. Login User
        const loginRes = await request(app).post('/api/users/login').send({
            email: 'renter@example.com',
            password: 'password123'
        });
        userToken = loginRes.body.accessToken;
        userId = loginRes.body.user.id;
    });

    it('should manage reservation lifecycle', async () => {
        // 1. Create Property
        const property = new ListingItem({
            listingName: 'Reservation Test Prop',
            personCapacity: 2,
            propertyType: 'Apartment',
            roomType: 'Entire place',
            numBedrooms: 1,
            numBeds: 1,
            numBathrooms: 1,
            bathroomType: 'Private',
            address: {
                publicAddress: '123 PublicAddr',
                street: 'Test St',
                city: 'Test City',
                state: 'Test State',
                country: 'Test Country',
                zipCode: '12345'
            },
            pricing: {
                pricePerNight: 50,
                pricePerWeek: 300,
                pricePerMonth: 1000
            },
            status: 'available',
            mediaFiles: []
        });
        const savedProperty = await property.save();
        propertyId = savedProperty._id;

        // 2. Manually Create Reservation (since API endpoint might be disabled or handled by webhook)
        const resItem = new Reservation({
            propertyId: propertyId,
            user: { id: userId, username: 'renter' },
            dates: { startDate: new Date(), endDate: new Date() },
            status: 'booked',
            totalPrice: 100,
            paymentIntentId: 'pi_test_12345'
        });
        const savedRes = await resItem.save();

        // 3. Get Reservations
        const getRes = await request(app)
            .get('/api/reservations')
            .set('Cookie', [`accessToken=${userToken}`]);
        expect(getRes.statusCode).toBe(200);
        expect(getRes.body.some(r => r._id === savedRes._id.toString())).toBe(true);
        expect(getRes.body.some(r => r.propertyId && r.propertyId._id === propertyId.toString())).toBe(true);

        // 4. Cancel Reservation
        const cancelRes = await request(app)
            .patch(`/api/reservations/${savedRes._id}/cancel`)
            .set('Cookie', [`accessToken=${userToken}`]);
        expect(cancelRes.statusCode).toBe(200);
        expect(cancelRes.body.reservation.status).toBe('cancelled');
    });
});
