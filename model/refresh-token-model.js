import mongoose, { Schema } from "mongoose";

const refrehTokenSchema = new Schema(
  {
    userId: mongoose.Types.ObjectId,
    deviceID: String,
    refreshToken: String,
  },
  { timestamps: true }
);

const refreshTokenModel = mongoose.model("RefreshToken", refrehTokenSchema);

export default refreshTokenModel;
