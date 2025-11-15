import AppError from "../utils/AppError.js";

import rolesList from "../utils/roles-list.js";

const verifyRole = (...roles) => {
  return (req, res, next) => {
    const allowedRoles = [...roles].map((role) => rolesList[role]);
    if (!req.user) return next(new AppError("Bad Request", 401));
    const check = allowedRoles.includes(req.user.role);
    if (!check) return next(new AppError("Role Middleware: Your are not allowed based on your role"));
    next();
  };
};

export default verifyRole;
