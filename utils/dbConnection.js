import mongoose from "mongoose";

const connectDB = () => {
  mongoose
    .connect(process.env.DB_CONNETION)
    .then(() => console.log("Connected to MongoDB"))
    .catch(() => console.log("Connection to MongoDB is failed"));
};

export default connectDB;
