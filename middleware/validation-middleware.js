import { validationResult } from "express-validator";

const validateionMidlleware = (req, res, next) => {
  const result = validationResult(req);
  if (!result.isEmpty()) return res.status(400).json({ Errors: result });
  next();
};

export default validateionMidlleware;
