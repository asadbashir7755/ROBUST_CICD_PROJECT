const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const bcrypt = require('bcryptjs');

const User = sequelize.define('User', {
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
    name: DataTypes.STRING,
    username: DataTypes.STRING,
    email: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true
    },
    phone: DataTypes.STRING,
    country: DataTypes.STRING,
    countryCode: DataTypes.STRING,
    password: DataTypes.STRING,
    confirmPassword: DataTypes.STRING,
    role: {
        type: DataTypes.STRING,
        defaultValue: 'user'
    },
    isVerified: {
        type: DataTypes.BOOLEAN,
        defaultValue: false
    },
    verificationCode: DataTypes.STRING,
    googleId: DataTypes.STRING,
    authProvider: {
        type: DataTypes.STRING,
        defaultValue: 'local'
    }
}, {
    tableName: 'Users',
    freezeTableName: true,
    timestamps: true,
    hooks: {
        beforeSave: async (user) => {
            // Note: Sequelize uses beforeCreate/beforeUpdate. 
            // We'll separate them or check 'changed()'. 
        },
        beforeCreate: async (user) => {
            if (user.password) {
                user.password = await bcrypt.hash(user.password, 10);
            }
            if (user.confirmPassword) {
                user.confirmPassword = await bcrypt.hash(user.confirmPassword, 10);
            }
        },
        beforeUpdate: async (user) => {
            if (user.changed('password')) {
                user.password = await bcrypt.hash(user.password, 10);
            }
            if (user.changed('confirmPassword')) {
                user.confirmPassword = await bcrypt.hash(user.confirmPassword, 10);
            }
        }
    }
});

User.prototype.matchPassword = async function (enteredPassword) {
    if (!this.password) return false;
    return await bcrypt.compare(enteredPassword, this.password);
};


// Custom toJSON to alias id as _id for frontend compatibility
User.prototype.toJSON = function () {
    const values = { ...this.get() };
    values._id = values.id;
    values.verificationstatus = values.isVerified; // Aliasing for frontend compatibility
    delete values.password;
    delete values.confirmPassword;
    delete values.verificationCode;
    return values;
};

module.exports = User;
