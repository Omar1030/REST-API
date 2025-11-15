import productsModel from "../model/products-model.js";

import { getProducts, getProductByID, addProduct, editProductByID, deleteProductByID } from "./factory-controller.js";

// ! @desc   Get All products
// ! @route  GET /products
// ! @access public
const getAllProducts = getProducts(productsModel)

// ! @desc   Get product by ID
// ! @route  GET /products/:id
// ! @access public
const getTheProductByID = getProductByID(productsModel)

// ! @desc   Add product
// ! @route  POST /products/add
// ! @access Private { Admin }
const addTheProduct = addProduct(productsModel)

// ! @desc   Edit product
// ! @route  PACTH /products/edit
// ! @access Private { seller }
const editTheProductByID = editProductByID(productsModel)

// ! @desc   Delete product
// ! @route  PACTH /products/delete
// ! @access Private { Admin, seller }
const deleteTheProductByID = deleteProductByID(productsModel)

export { getAllProducts, getTheProductByID, addTheProduct, editTheProductByID, deleteTheProductByID }
