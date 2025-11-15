import express from "express";

import { getUsers } from "../controller/users-controller.js"

const router = express.Router();

router.route("/").get(getUsers);

export default router;
