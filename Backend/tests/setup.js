const { sequelize } = require('../models');

beforeAll(async () => {
    // Ensure we are using the test database (SQLite in-memory as configured in config/database.js)
    try {
        await sequelize.authenticate();
        // Force sync to create tables
        await sequelize.sync({ force: true });
    } catch (error) {
        console.error('Test setup failed:', error);
        process.exit(1);
    }
});

afterAll(async () => {
    await sequelize.close();
});

afterEach(async () => {
    // Optionally clear tables between tests, but sync({force: true}) in beforeAll is usually enough for simple suites.
    // However, for isolation, we should clear specifically if needed.
    // For now, let's keep it simple.
});
