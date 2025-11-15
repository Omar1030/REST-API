import refreshTokenModel from "../model/refresh-token-model.js";

import { generateToken } from "../controller/factory-controller.js";

// ! @desc   Regenrate token
// ! @route  GET /refresh
// ! @access private
const refreshToken = generateToken(refreshTokenModel);

export { refreshToken };
