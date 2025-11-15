import mongoose, { Schema } from "mongoose";

const producstSchema = new Schema(
  {
    name: String,
    price: Number,
  },
  { timestamps: true }
);

const productsModel = mongoose.model("products", producstSchema, "products");

export default productsModel