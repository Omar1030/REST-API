import express from "express";
import verifyJwt from "../middleware/jwt-middleware.js";
import verifyRole from "../middleware/verifyRole-middleware.js";

import { getAllProducts, getTheProductByID, addTheProduct, editTheProductByID, deleteTheProductByID } from "../controller/products-controller.js";

const router = express.Router();

router.route("/").get(getAllProducts);
router.route("/:id").get(getTheProductByID);
router.route("/add").post(verifyJwt, verifyRole("admin"), addTheProduct);
router.route("/edit/:id").patch(verifyJwt, verifyRole("seller"),editTheProductByID);
router.route("/delete/:id").delete(verifyJwt, verifyRole("admin","seller"),deleteTheProductByID);

export default router;
