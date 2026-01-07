const { Sequelize } = require('sequelize');
require('dotenv').config();

const isTest = process.env.NODE_ENV === 'test';

const sequelize = isTest ? new Sequelize({
    dialect: 'sqlite',
    storage: ':memory:',
    logging: false
}) : new Sequelize(
    process.env.DB_NAME,
    process.env.DB_USER,
    process.env.DB_PASSWORD,
    {
        host: process.env.DB_HOST,
        port: process.env.DB_PORT,
        dialect: 'postgres',
        logging: false,
        dialectOptions: process.env.DB_SSL === 'true' ? {
            ssl: {
                require: true,
                rejectUnauthorized: false
            },
            connectTimeout: 10000 // 10 seconds
        } : {
            connectTimeout: 10000
        },
        pool: {
            max: 5,
            min: 0,
            acquire: 10000,
            idle: 10000
        }
    }
);

module.exports = sequelize;
