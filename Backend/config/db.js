const mongoose = require("mongoose");

const connectDB = async () => {
    try {
        const conn = await mongoose.connect(process.env.MONGO_URI);
        // console.log(`MongoDB Connected: ${conn.connection.host}`);
        console.log(`MongoDB Connected: ${conn.connection.host}/${conn.connection.name}`);
        

    } catch (error) {
        console.error(`Error while connecting to db: ${error.message}`);
        process.exit(1);
    }
};

module.exports = connectDB;
