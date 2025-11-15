import express from "express";
import upload from "../middleware/upload-middleware.js";
import AppError from "../utils/AppError.js";
import { v2 as cloudinary } from "cloudinary";

// ! Cloudinary
cloudinary.config({
  cloud_name: "djcl8oxfl",
  api_key: "448735293257998",
  api_secret: "r6zAwqcRq_fg9xac-_7XCmg3xAw",
});

const router = express.Router();

router.post("/single", upload.single("image"), async (req, res, next) => {
  if (!req.file) return next(new AppError("Imgae is not exist", 400));
  const uploadResult = await cloudinary.uploader.upload(`upload/${req.file.filename}`).catch((error) => {
    console.log(error);
  });
  res.json({
    message: "File uploaded successfully",
    file: req.file,
    url: `${req.protocol}://${req.get("host")}/${req.file.path}`, // useful for frontend
  });
});

export default router;
