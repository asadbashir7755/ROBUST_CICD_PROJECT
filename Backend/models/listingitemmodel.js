const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const ListingItem = sequelize.define('ListingItem', {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true
    },
    // Virtual field for frontend compatibility
    _id: {
        type: DataTypes.VIRTUAL,
        get() {
            return this.id;
        }
    },
    listingName: { type: DataTypes.STRING, allowNull: false },
    externalListingName: DataTypes.STRING,
    tags: DataTypes.JSON, // Stores array of strings
    description: DataTypes.TEXT,
    personCapacity: { type: DataTypes.INTEGER, allowNull: false },
    propertyType: { type: DataTypes.STRING, allowNull: false },
    roomType: { type: DataTypes.STRING, allowNull: false },
    numBedrooms: { type: DataTypes.INTEGER, allowNull: false },
    numBeds: { type: DataTypes.INTEGER, allowNull: false },
    numBathrooms: { type: DataTypes.INTEGER, allowNull: false },
    bathroomType: { type: DataTypes.STRING, allowNull: false },
    numGuestBathrooms: DataTypes.INTEGER,
    address: DataTypes.JSON, // Stores { publicAddress, country, state, city, street, zipCode }
    amenities: DataTypes.JSON, // Stores array of strings
    mediaFiles: DataTypes.JSON, // Stores array of { url, type }
    pricing: DataTypes.JSON, // Stores { pricePerNight, weeklyDiscount, etc }
    status: {
        type: DataTypes.ENUM('new', 'featured', 'booked', 'available', 'onmaintenance'),
        defaultValue: 'available'
    }
}, {
    tableName: 'ListingItems',
    freezeTableName: true,
    timestamps: true
});


ListingItem.prototype.toJSON = function () {
    const values = { ...this.get() };
    values._id = values.id;
    return values;
};

module.exports = ListingItem;
