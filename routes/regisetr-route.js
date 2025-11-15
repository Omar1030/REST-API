import express from "express";

import { register } from "../controller/register-controller.js";
import { registerValidation } from "../utils/validation/user-validation.js";

const router = express.Router();

router.route("/").post(registerValidation, register);

export default router;
