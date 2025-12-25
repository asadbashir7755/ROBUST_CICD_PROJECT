const request = require('supertest');
const { createApp } = require('../../server'); // Adjust path
const app = createApp();

let accessToken;

// Mock nodemailer
jest.mock('nodemailer', () => ({
    createTransport: jest.fn().mockReturnValue({
        sendMail: jest.fn((mailOptions, callback) => {
            callback(null, { response: 'ok' });
        })
    })
}));

describe('Listing CRUD Lifecycle', () => {
    beforeAll(async () => {
        process.env.JWT_ACCESS_SECRET = 'test_access_secret';
        process.env.JWT_REFRESH_SECRET = 'test_refresh_secret';

        await request(app).post('/api/users/register').send({
            name: 'Lister User',
            username: 'lister',
            email: 'lister@example.com',
            phone: '1234567890',
            country: 'TestLand',
            countryCode: '+1',
            password: 'password123',
            confirmPassword: 'password123'
        });

        const res = await request(app).post('/api/users/login').send({
            email: 'lister@example.com',
            password: 'password123'
        });
        accessToken = res.body.accessToken;
    });

    it('should perform full CRUD operations', async () => {
        // 1. Create
        const createRes = await request(app)
            .post('/api/items/add')
            .set('Cookie', [`accessToken=${accessToken}`])
            .field('listingName', 'Test Listing')
            .field('personCapacity', 2)
            .field('propertyType', 'Apartment')
            .field('roomType', 'Entire place')
            .field('numBedrooms', 1)
            .field('numBeds', 1)
            .field('numBathrooms', 1)
            .field('bathroomType', 'Private')
            .field('address', JSON.stringify({
                publicAddress: "123 PublicAddr",
                street: "123 Test St",
                city: "Test City",
                state: "Test State",
                country: "Test Country",
                zipCode: "12345"
            }))
            .field('pricing', JSON.stringify({
                pricePerNight: 100,
                pricePerWeek: 600,
                pricePerMonth: 2000
            }))
            .field('status', 'available');

        expect(createRes.statusCode).toBe(201);
        const listingId = createRes.body.item._id;

        // 2. Get All
        const listRes = await request(app)
            .get('/api/items/list')
            .set('Cookie', [`accessToken=${accessToken}`]); // Access token not strictly required for read but used here
        expect(listRes.statusCode).toBe(200);
        expect(listRes.body.some(i => i._id === listingId)).toBe(true);

        // 3. Get Single
        const getRes = await request(app).get(`/api/items/list/${listingId}`);
        expect(getRes.statusCode).toBe(200);
        expect(getRes.body.listingName).toBe('Test Listing');

        // 4. Update
        const updateRes = await request(app)
            .put(`/api/items/update/${listingId}`)
            .set('Cookie', [`accessToken=${accessToken}`])
            .field('listingName', 'Updated Test Listing')
            .field('personCapacity', 2)
            .field('propertyType', 'Apartment')
            .field('roomType', 'Entire place')
            .field('numBedrooms', 1)
            .field('numBeds', 1)
            .field('numBathrooms', 1)
            .field('bathroomType', 'Private')
            .field('address', JSON.stringify({
                publicAddress: "123 PublicAddr",
                street: "123 Test St",
                city: "Test City",
                state: "Test State",
                country: "Test Country",
                zipCode: "12345"
            }))
            .field('pricing', JSON.stringify({
                pricePerNight: 150,
                pricePerWeek: 600,
                pricePerMonth: 2000
            }))
            .field('status', 'available');

        expect(updateRes.statusCode).toBe(200);
        expect(updateRes.body.item.listingName).toBe('Updated Test Listing');

        // 5. Delete
        const deleteRes = await request(app)
            .delete(`/api/items/delete/${listingId}`)
            .set('Cookie', [`accessToken=${accessToken}`]);
        expect(deleteRes.statusCode).toBe(200);

        // 6. Verify Deletion
        const checkRes = await request(app).get(`/api/items/list/${listingId}`);
        expect(checkRes.statusCode).toBe(404);
    });
});
