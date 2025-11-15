import express from "express";

import { logout, logoutAll } from "../controller/logout-controller.js";

const router = express.Router();

router.route("/").get(logout);
router.get("/all", logoutAll);

export default router;
