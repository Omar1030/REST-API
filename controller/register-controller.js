import userModel from "../model/user-modle.js";

import { registerFactory } from "./factory-controller.js";

// ! @desc   Rgister
// ! @route  POST /register
// ! @access public
const register = registerFactory(userModel);

export { register };
