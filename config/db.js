const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI || "mongodb+srv://ashishKc:y0uy4KZiY9gtOwHA@ticketsys.b27zde6.mongodb.net/deploy_app?retryWrites=true&w=majority&appName=TicketSys");
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (err) {
    console.error("MongoDB connection failed", err);
    process.exit(1);
  }
};

module.exports = connectDB;
