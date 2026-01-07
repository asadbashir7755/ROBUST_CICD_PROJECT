const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const BlockedDate = sequelize.define('BlockedDate', {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    _id: { type: DataTypes.VIRTUAL, get() { return this.id; } },
    propertyId: { type: DataTypes.INTEGER, allowNull: false },
    startDate: { type: DataTypes.DATE, allowNull: false },
    endDate: { type: DataTypes.DATE, allowNull: false }
}, {
    tableName: 'BlockedDates',
    freezeTableName: true,
    timestamps: true
});

module.exports = BlockedDate;
