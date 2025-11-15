import { check } from "express-validator";

import validateionMidlleware from "../../middleware/validation-middleware.js";
import userModel from "../../model/user-modle.js";
import AppError from "../AppError.js";

const registerValidation = [
  check("name")
    .notEmpty()
    .withMessage("V: Username is required")
    .isString()
    .withMessage("V: Must be String")
    .custom(async (value) => {
      const user = await userModel.findOne({ name: value });
      if (user) throw new AppError(`V: Username ${value} is already exist!`, 409);
      return true;
    }),
  check("role")
    .notEmpty()
    .withMessage("V: Role is required")
    .isString()
    .withMessage("V: Must be string")
    .custom((value) => {
      const roles = ["admin", "seller", "client"];
      const isValid = roles.includes(value);
      if (!isValid) throw new AppError(`V: Role ${value} is not supported !`, 401);
      return true;
    }),

  validateionMidlleware,
];

const authValidation = [
  check("name")
    .notEmpty()
    .withMessage("V: Username is required")
    .isString()
    .withMessage("V: Must be String")
    .custom(async (value) => {
      const user = await userModel.findOne({ name: value });
      if (!user) throw new AppError(`V: Username ${value} is not exist!`, 400);
      return true;
    }),
  check("password").notEmpty().withMessage("V: Password is required").isString().withMessage("V: Password must be String"),
  validateionMidlleware,
];

export { registerValidation, authValidation };
