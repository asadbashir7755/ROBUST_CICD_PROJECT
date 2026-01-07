const request = require('supertest');
const { createApp } = require('../../server');
const { User, ListingItem, sequelize } = require('../../models');

const app = createApp();

let accessToken;

// Mock nodemailer
jest.mock('nodemailer', () => ({
    createTransport: jest.fn().mockReturnValue({
        sendMail: jest.fn().mockResolvedValue({ response: 'ok' }),
        verify: jest.fn((callback) => callback(null, true))
    })
}));

describe('Listing API', () => {
    beforeAll(async () => {
        process.env.JWT_ACCESS_SECRET = 'test_access_secret';
        process.env.JWT_REFRESH_SECRET = 'test_refresh_secret';
        process.env.SESSION_SECRET = 'test_session_secret';

        await sequelize.sync({ force: true });

        // Create a verified user
        await User.create({
            name: 'Lister User',
            username: 'lister',
            email: 'lister@example.com',
            password: 'password123',
            isVerified: true
        });

        const res = await request(app).post('/api/users/login').send({
            email: 'lister@example.com',
            password: 'password123'
        });

        const cookies = res.headers['set-cookie'];
        accessToken = cookies.find(c => c.startsWith('accessToken=')).split(';')[0].split('=')[1];
    });

    describe('CRUD Operations', () => {
        let listingId;

        it('should create a listing', async () => {
            const res = await request(app)
                .post('/api/items/add')
                .set('Cookie', [`accessToken=${accessToken}`])
                .field('listingName', 'Searchable Apartment')
                .field('personCapacity', 2)
                .field('propertyType', 'Apartment')
                .field('roomType', 'Entire place')
                .field('numBedrooms', 1)
                .field('numBeds', 1)
                .field('numBathrooms', 1)
                .field('bathroomType', 'Private')
                .field('address', JSON.stringify({ city: 'New York', country: 'USA' }))
                .field('pricing', JSON.stringify({ pricePerNight: 100 }));

            expect(res.statusCode).toBe(201);
            listingId = res.body.item.id;
        });

        it('should find listing via search', async () => {
            const res = await request(app)
                .get('/api/items/search')
                .query({ location: 'New York', adults: 1 });

            expect(res.statusCode).toBe(200);
            expect(res.body.some(i => i.id === listingId)).toBe(true);
        });

        it('should not find listing for different location', async () => {
            const res = await request(app)
                .get('/api/items/search')
                .query({ location: 'London' });

            expect(res.statusCode).toBe(200);
            expect(res.body.length).toBe(0);
        });

        it('should update and delete listing', async () => {
            const updateRes = await request(app)
                .put(`/api/items/update/${listingId}`)
                .set('Cookie', [`accessToken=${accessToken}`])
                .field('listingName', 'Updated Name')
                .field('personCapacity', 2)
                .field('propertyType', 'Apartment')
                .field('roomType', 'Entire place')
                .field('numBedrooms', 1)
                .field('numBeds', 1)
                .field('numBathrooms', 1)
                .field('bathroomType', 'Private');

            expect(updateRes.statusCode).toBe(200);

            const delRes = await request(app)
                .delete(`/api/items/delete/${listingId}`)
                .set('Cookie', [`accessToken=${accessToken}`]);
            expect(delRes.statusCode).toBe(200);
        });
    });
});
