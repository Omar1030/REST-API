import express from "express";

import { authenticate, forgetPassword, resetPassword } from "../controller/auth-controller.js";
import { authValidation } from "../utils/validation/user-validation.js";

const router = express.Router();

router.route("/").post(authValidation, authenticate);
router.route("/forgetpass").post((req, res, next) => {
  console.log("🚀 /forgetpass route hit!");
  console.log("Method:", req.method);
  console.log("URL:", req.url);
  console.log("Body:", req.body);
  next();
}, forgetPassword);
router.route("/resetpassword/:token").patch(resetPassword);

export default router;
