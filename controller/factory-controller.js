import expressAsyncHandler from "express-async-handler";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import crypto from "crypto";

import AppError from "../utils/AppError.js";
import rolesList from "../utils/roles-list.js";
import sendEmail from "../utils/email.js";

import refreshTokenModel from "../model/refresh-token-model.js";
import userModel from "../model/user-modle.js";

// ! Register
const registerFactory = (model) => {
  return expressAsyncHandler(async (req, res, next) => {
    const { body } = req;
    const hasPass = await bcrypt.hash(body.password, 10);
    const user = { name: body.name, password: hasPass, role: body.role, email: body.email };
    const documnet = await model.create(user);
    if (!documnet) return next(new AppError("Regstiration is falied", 400));
    res.status(201).json({ user: documnet });
  });
};

// ! Get All Users
const getAllUsers = (model) => {
  return expressAsyncHandler(async (req, res, next) => {
    const users = await model.find({});
    res.status(200).json({ Users: users });
  });
};

// ! Login
const authFactory = (model) => {
  return expressAsyncHandler(async (req, res, next) => {
    // * Check credentials
    const { deviceID, name, password } = req.body;
    if (!deviceID) return next(new AppError("Device ID is required", 401));

    const document = await model.findOne({ name: name });
    if (!document) return next(new AppError("User is not exist"), 404);

    const match = await bcrypt.compare(password, document.password);
    if (!match) return next(new AppError("Password is wrong", 401));

    // * Create tokens
    const accessToken = jwt.sign({ name: name, role: rolesList[document.role] }, process.env.ACCESS_TOKEN, { expiresIn: "1d" });
    const refreshToken = jwt.sign({ name: name, role: rolesList[document.role] }, process.env.REFRESH_TOKEN, { expiresIn: "1d" });
    const hashRefersh = await bcrypt.hash(refreshToken, 10);

    const targetRefereshTokenDoc = await refreshTokenModel.findOne({ deviceID: deviceID });

    if (!targetRefereshTokenDoc) {
      // * New User "First Time"
      await refreshTokenModel.create({ userId: document._id, refreshToken: hashRefersh, deviceID: deviceID });
    } else {
      // * Old User "Maybe second, third, ..... Time"
      targetRefereshTokenDoc.refreshToken = hashRefersh;
      await targetRefereshTokenDoc.save();
    }

    // * Response
    res.cookie("rfjwt", refreshToken, { httpOnly: true, maxAge: 24 * 60 * 60 * 1000 });
    res.status(200).json({ Welcome: document, AccessToken: accessToken, RefToken: refreshToken });
  });
};

// ! Refresh Token
const generateToken = (model) => {
  return expressAsyncHandler(async (req, res, next) => {
    // * Check device ID
    const { deviceID } = req.body;
    if (!deviceID) return next(new AppError("Device ID is required", 401));

    // * Check Refresh Token
    const { rfjwt } = req.cookies;
    if (!rfjwt) return next(new AppError("Your don't provide your refresh token", 403));

    // * Validate rfjwt synchronously first
    let decoded;
    try {
      decoded = jwt.verify(rfjwt, process.env.REFRESH_TOKEN);
    } catch (err) {
      return next(new AppError("Refresh Token is invalid or expired", 403));
    }

    // ! Check User
    const user = await userModel.findOne({ name: decoded.name });
    if (!user) {
      return next(new AppError("User is not exist", 401));
    }

    // ! Get from DB Refresh Token and validate it
    const deviceToken = await refreshTokenModel.findOne({ deviceID });
    if (!deviceToken) {
      return res.status(403).json({ message: `Unknown device tried to refresh token for ${user.name}` });
    }

    // ! Verify the token matches what's stored
    const checkToken = await bcrypt.compare(rfjwt, deviceToken.refreshToken);
    if (!checkToken) {
      // console.warn(Possible token reuse detected for user: ${user.name});
      // ! Revoke all refresh tokens for this user
      await refreshTokenModel.deleteMany({ userId: user._id });
      return next(new AppError("Token reuse detected — all sessions revoked", 403));
    }

    // ! Delete the old token first to prevent concurrent refresh attempts
    await refreshTokenModel.deleteOne({ deviceID });

    // ! Generate new tokens
    const newAcessToken = jwt.sign({ name: decoded.name, role: decoded.role }, process.env.ACCESS_TOKEN, { expiresIn: "1d" });
    const newRefreshToken = jwt.sign({ name: decoded.name, role: decoded.role }, process.env.REFRESH_TOKEN, { expiresIn: "1d" });

    // ! Hash and store new refresh token
    const newHashRefresh = await bcrypt.hash(newRefreshToken, 10);
    await refreshTokenModel.create({
      userId: user._id,
      refreshToken: newHashRefresh,
      deviceID: deviceID,
    });

    // // Clear old refresh token cookie and set the new one
    // res.clearCookie("rfjwt", { httpOnly: true });
    // res.cookie("rfjwt", newRefreshToken, { httpOnly: true, maxAge: 24 * 60 * 60 * 1000 });

    res.status(201).json({ NewAcc: newAcessToken, NewRef: newRefreshToken });

    // // * Finde refresh token in DB
    // const refreshToken = await model.findOne({ refreshToken: rfjwt });
    // if (!refreshToken) return next(new AppError("Your refresh token is not found please login first", 401));

    // // * Verify refresh token
    // jwt.verify(refreshToken.refreshToken, process.env.REFRESH_TOKEN, (err, decoded) => {
    //   if (err) return next(new AppError("Your refresh token is invalid or expired", 401));
    //   const newToken = jwt.sign({ name: decoded.name, role: decoded.role }, process.env.ACCESS_TOKEN, { expiresIn: "1d" });
    //   res.status(201).json({ "New Token": newToken });
    // });
  });
};

// ! Logout
const logoutFactory = (model) => {
  return expressAsyncHandler(async (req, res, next) => {
    // * Check DeviceID
    const { deviceID } = req.body;
    if (!deviceID) return next(new AppError("DeviceID is required", 401));

    // * Check rfjwt
    const { rfjwt } = req.cookies;
    if (!rfjwt) return next(new AppError("Your Refersh Token is not found", 401));

    // * Verify JWT
    let decoded;
    try {
      decoded = jwt.verify(rfjwt, process.env.REFRESH_TOKEN);
    } catch (e) {
      res.clearCookie("rfjwt", {
        httpOnly: true,
      });
      return next(new AppError("Your Token is invalid or expired", 403));
    }

    // * Check User
    const user = await userModel.findOne({ name: decoded.name });
    if (!user) return next(new AppError("User is not exit", 403));

    // * Delete JWT
    const targetToken = await refreshTokenModel.findOne({ deviceID });
    if (targetToken) {
      await refreshTokenModel.deleteOne({ deviceID });
      res.clearCookie("rfjwt", { httpOnly: true, maxAge: 24 * 60 * 60 * 1000 });
      res.status(200).json("Logout Successful !");
    } else {
      res.clearCookie("rfjwt", { httpOnly: true, maxAge: 24 * 60 * 60 * 1000 });
      res.status(200).json("Session not found or already logged out");
    }

    // * Check in DB
    // const targetToken = await model.findOne({ refreshToken: rfjwt });
    // if (!targetToken) {
    //   res.clearCookie("rfjwt", { httpOnly: true, maxAge: 24 * 60 * 60 * 1000 });
    //   return res.sendStatus(204);
    // }
    // await model.deleteOne({ refreshToken: rfjwt });

    // // * Clear token from cookies
    // res.clearCookie("rfjwt", { httpOnly: true, maxAge: 24 * 60 * 60 * 1000 });
    // res.sendStatus(204);
  });
};

// ! Logout All
const logoutAllFactory = (model) => {
  return expressAsyncHandler(async (req, res, next) => {
    // * Check rfjwt
    const { rfjwt } = req.cookies;
    if (!rfjwt) return res.sendStatus(204);

    // * Check in DB
    const targetToken = await model.findOne({ refreshToken: rfjwt });
    if (!targetToken) {
      res.clearCookie("rfjwt", { httpOnly: true, maxAge: 24 * 60 * 60 * 1000 });
      return res.sendStatus(204);
    }
    await model.deleteOne({ refreshToken: rfjwt });

    // * Clear token from cookies
    res.clearCookie("rfjwt", { httpOnly: true, maxAge: 24 * 60 * 60 * 1000 });
    res.sendStatus(204);
  });
};

// ! Forget Password
const forgetPassFactory = (model) => {
  return expressAsyncHandler(async (req, res, next) => {
    // ! 1. Get user based on posted email
    const { email } = req.body;
    console.log("Email from request:", email);

    if (!email) {
      return next(new AppError("Email is required", 400));
    }

    const user = await model.findOne({ email });
    if (!user) {
      return next(new AppError("User is not exist!", 404));
    }

    // ! 2. Generate random reset token
    const resetToken = crypto.randomBytes(32).toString("hex");
    const hashResetToken = crypto.createHash("sha256").update(resetToken).digest("hex");
    await model.findOneAndUpdate({ email }, { $set: { passwordResetToken: hashResetToken, passwordResetTokenExpires: Date.now() + 10 * 60 * 1000 } }, { returnDocument: "after" });

    // ! 3. Send reset token to user by email
    const link = `${req.protocol}://${req.get("host")}/auth/resetpassword/${resetToken}`;

    const emailOptions = {
      from: process.env.GMAIL_USER,
      to: email,
      subject: "Reset Password",
      html: `Use this link to reset your password\n\n${link}\n\nThis link valid for 10 minutes!`,
    };

    try {
      await sendEmail(emailOptions);
      res.status(200).json({ Success: "Check your email to reset password" });
    } catch (err) {
      console.log(err);
      await model.findOneAndUpdate({ email }, { $set: { passwordResetToken: null, passwordResetTokenExpires: null } });
      return next(new AppError("Failed to send email. Please try again later or contact support.", 500));
    }
  });
};

// ! Reset Password
const resetPassFactory = (model) => {
  return expressAsyncHandler(async (req, res, next) => {});
};
// * --------------------------- * //

// ! Get Products
const getProducts = (model) => {
  return expressAsyncHandler(async (req, res, next) => {
    const products = await model.find();
    res.status(200).json({ Products: products });
  });
};

// ! Get Product By ID
const getProductByID = (model) => {
  return expressAsyncHandler(async (req, res, next) => {
    const { id } = req.params;
    const product = await model.findOne({ _id: id });
    if (!product) return next(new AppError("Product is not exist!"));
    res.status(200).json({ Product: product });
  });
};

// ! Add Product
const addProduct = (model) => {
  return expressAsyncHandler(async (req, res, next) => {
    const { body } = req;
    const product = await model.create({ name: body.name, price: body.price });
    if (!product) return next(new AppError("Product is not addedd!"), 401);
    res.status(201).json({ New: product });
  });
};

// ! Edit product
const editProductByID = (model) => {
  return expressAsyncHandler(async (req, res, next) => {
    const { id } = req.params;
    const { body } = req;
    const product = await model.findByIdAndUpdate(id, body, { returnDocument: "after", runValidators: true });
    if (!product) return next(new AppError("Product is not found", 401));
    res.status(201).json({ Product: product });
  });
};

// ! Delete product
const deleteProductByID = (model) => {
  return expressAsyncHandler(async (req, res, next) => {
    const { id } = req.params;
    const product = await model.findByIdAndDelete(id);
    if (!product) return next(new AppError("Product is not found", 401));
    res.status(204).json();
  });
};

export { registerFactory, authFactory, getAllUsers, generateToken, logoutFactory, logoutAllFactory, forgetPassFactory, resetPassFactory, getProducts, getProductByID, addProduct, editProductByID, deleteProductByID };
