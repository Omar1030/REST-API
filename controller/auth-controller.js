import userModel from "../model/user-modle.js";

import { authFactory, forgetPassFactory, resetPassFactory } from "./factory-controller.js";

// ! @desc   Login
// ! @route  POST /auth
// ! @access private
const authenticate = authFactory(userModel);

// ! @desc   Forget password
// ! @route  POST /forgetpass
// ! @access private
const forgetPassword = forgetPassFactory(userModel);

// ! @desc   Reset password
// ! @route  PATCH /resetpassword/:token
// ! @access private
const resetPassword = resetPassFactory(userModel);

export { authenticate, forgetPassword, resetPassword };
