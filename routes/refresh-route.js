import express from "express";

import { refreshToken } from "../controller/refresh-controller.js";

const router = express.Router();

router.route("/").get(refreshToken);

export default router;
