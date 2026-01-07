const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Reservation = sequelize.define('Reservation', {
  id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  _id: { type: DataTypes.VIRTUAL, get() { return this.id; } },
  propertyId: { type: DataTypes.INTEGER, allowNull: false },
  // Storing dates as JSON to match 'dates.startDate' structure from Mongo
  dates: { type: DataTypes.JSON, allowNull: false },
  paymentIntentId: { type: DataTypes.STRING, allowNull: false },
  status: {
    type: DataTypes.ENUM('booked', 'cancelled', 'completed'),
    defaultValue: 'booked'
  },
  guests: DataTypes.INTEGER,
  // Stores snapshot of user details { id, name, email }
  user: { type: DataTypes.JSON },
  userId: { type: DataTypes.INTEGER }
}, {
  tableName: 'Reservations',
  freezeTableName: true,
  timestamps: true,
  updatedAt: false,
  createdAt: 'createdAt'
});


Reservation.prototype.toJSON = function () {
  const values = { ...this.get() };
  values._id = values.id;
  return values;
};

module.exports = Reservation;
