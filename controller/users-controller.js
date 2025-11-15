import userModel from "../model/user-modle.js";

import { getAllUsers } from "./factory-controller.js";

// ! @desc   Get All Users
// ! @desc   GET /users
// ! @access private
const getUsers = getAllUsers(userModel);

export { getUsers };
