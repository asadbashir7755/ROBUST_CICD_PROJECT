const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Review = sequelize.define('Review', {
  propertyId: { type: DataTypes.INTEGER, allowNull: false },
  userId: { type: DataTypes.INTEGER, allowNull: false },
  userName: { type: DataTypes.STRING, allowNull: false },
  rating: { type: DataTypes.FLOAT, allowNull: false, validate: { min: 0, max: 5 } },
  comment: { type: DataTypes.TEXT, allowNull: false }
}, {
  tableName: 'Reviews',
  freezeTableName: true,
  timestamps: true
});

module.exports = Review;
