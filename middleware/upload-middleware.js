import multer from "multer";

// ! Multer
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "./upload");
  },
  filename: (req, file, cb) => {
    let uniquename = Date.now() + file.originalname;
    cb(null, uniquename);
  },
});

const upload = multer({ storage });

export default upload;
