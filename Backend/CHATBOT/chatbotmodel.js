const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const ChatbotData = sequelize.define('ChatbotData', {
  projectInfo: {
    type: DataTypes.JSON,
    allowNull: true
  },
  faqs: {
    type: DataTypes.JSON, // Stores array of FAQ objects
    allowNull: true
  }
}, {
  timestamps: true,
  tableName: 'faq',
  freezeTableName: true
});

module.exports = ChatbotData;
