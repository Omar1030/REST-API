import refreshTokenModel from "../model/refresh-token-model.js";

import { logoutFactory, logoutAllFactory } from "../controller/factory-controller.js";

// ! @desc   Logout
// ! @route  GET /logout
// ! @access private
const logout = logoutFactory(refreshTokenModel);

// ! @desc   Logout All
// ! @route  GET /logout/all
// ! @access private
const logoutAll = logoutAllFactory(refreshTokenModel);

export { logout, logoutAll };
