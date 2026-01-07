const sequelize = require('../config/database');
const User = require('./user');
const ListingItem = require('./listingitemmodel');
const Reservation = require('./Reservation');
const BlockedDate = require('./BlockedDates');
const Review = require('./reviewmodel');
const ContactUs = require('./ContactUs');
const ChatbotData = require('../CHATBOT/chatbotmodel');

// Associations
User.hasMany(Reservation, { foreignKey: 'userId' });
Reservation.belongsTo(User, { foreignKey: 'userId' });

ListingItem.hasMany(Reservation, { foreignKey: 'propertyId', as: 'reservations' });
Reservation.belongsTo(ListingItem, { foreignKey: 'propertyId', as: 'property' });

ListingItem.hasMany(BlockedDate, { foreignKey: 'propertyId' });
BlockedDate.belongsTo(ListingItem, { foreignKey: 'propertyId' });

ListingItem.hasMany(Review, { foreignKey: 'propertyId' });
Review.belongsTo(ListingItem, { foreignKey: 'propertyId' });

User.hasMany(Review, { foreignKey: 'userId' });
Review.belongsTo(User, { foreignKey: 'userId' });

module.exports = {
    sequelize,
    User,
    ListingItem,
    Reservation,
    BlockedDate,
    Review,
    ContactUs,
    ChatbotData
};
