import expressAsyncHandler from "express-async-handler";
import AppError from "../utils/AppError.js";
import jwt from "jsonwebtoken";

const verifyJwt = expressAsyncHandler(async (req, res, next) => {
  const { authorization } = req.headers;
  if (!authorization?.startsWith("Bearer ")) return next(new AppError("T: Your token is not found", 403));
  const token = authorization.split(" ")[1];
  jwt.verify(token, process.env.ACCESS_TOKEN, (err, decoded) => {
    if (err) return next(new AppError("T: Your token is invalid or expired", 401));
    req.user = {
      name: decoded.name,
      role: decoded.role,
    };
    console.log(req)
    // if (decoded.role !== 1) return next(new AppError("T: You are not allowed based on your role", 401));
    next();
  });
});

export default verifyJwt;
