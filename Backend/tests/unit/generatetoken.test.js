const { generateTokens } = require('../../utils/generatetoken');
const jwt = require('jsonwebtoken');

describe('generateTokens Utility', () => {
    beforeAll(() => {
        process.env.JWT_ACCESS_SECRET = 'test_access_secret';
        process.env.JWT_REFRESH_SECRET = 'test_refresh_secret';
    });

    it('should generate valid access and refresh tokens', () => {
        const userId = '123456';
        const tokens = generateTokens(userId);

        expect(tokens).toHaveProperty('accessToken');
        expect(tokens).toHaveProperty('refreshToken');

        const decodedAccess = jwt.verify(tokens.accessToken, process.env.JWT_ACCESS_SECRET);
        expect(decodedAccess).toHaveProperty('userId', userId);

        const decodedRefresh = jwt.verify(tokens.refreshToken, process.env.JWT_REFRESH_SECRET);
        expect(decodedRefresh).toHaveProperty('userId', userId);
    });
});
