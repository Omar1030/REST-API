import express from "express";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import cors from "cors";

import connectDB from "./utils/dbConnection.js";

import regisetr from "./routes/regisetr-route.js";
import users from "./routes/users-route.js";
import authenticate from "./routes/auth-route.js";
import refresh from "./routes/refresh-route.js";
import logout from "./routes/logout-route.js";
import products from "./routes/products-route.js";
import uploadImg from "./routes/upload-route.js";

import errorMiddleware from "./middleware/err-middleware.js";
import verifyJwt from "./middleware/jwt-middleware.js";

// ! App
const app = express();
dotenv.config({ path: "./config/.env" });

// ! Middleware
app.use(express.json());
app.use(cookieParser());
app.use(cors());

// ! Routes
app.get("/", (req, res) => res.status(200).json("Welcome to our server"));
app.use("/register", regisetr);
app.use("/auth", authenticate);
app.use("/refresh", refresh);
app.use("/logout", logout);
app.use("/products", products);
app.use("/upload", uploadImg);
app.use(verifyJwt);
app.use("/users", users);

// ! Error Middleware
app.use(errorMiddleware);

// ! DataBase
connectDB();

// ! Server Port
app.listen(process.env.SERVER_PORT, () => console.log(`Server is running on port ${process.env.SERVER_PORT}`));
