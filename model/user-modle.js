import mongoose, { Schema } from "mongoose";

const userSchema = new Schema(
  {
    name: {
      type: String,
      reguired: [true, "Username is required"],
    },
    email: {
      type: String,
      reguired: [true, "Email is required"],
    },
    password: {
      type: String,
      required: [true, "Password is required"],
    },
    role: {
      type: String,
      required: [true, "Your role is required"],
      enum: {
        values: ["admin", "seller", "client"],
        message: "Role {VALUE} is not supported",
      },
    },
    passwordResetToken: String,
    passwordResetTokenExpires: Date,
  },
  { timestamps: true }
);

const userModel = mongoose.model("users", userSchema, "users");

export default userModel;
