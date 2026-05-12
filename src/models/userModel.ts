import mongoose, { Document, Schema } from "mongoose";
import { ref } from "process";

export interface IUser extends Document {
  fullName: string;
  email: string;
  password: string;
  confirmPassword:string
  organizationId: mongoose.Types.ObjectId;
  role: "Organization Admin" | "Member";
}

const userSchema = new Schema({
  fullName: { type: String },
  confirmPassword: { type: String },

  email: { type: String },
  password: { type: String },
  role: {
    type: String,
    enum: ["Organization Admin", "Member"],
    default: "Member",
  },
  organizationId: { type: mongoose.Schema.Types.ObjectId, ref: "Organization" },
});

userSchema.index({email:1,organizationId:1},{unique:true})

const User = mongoose.model<IUser>("User", userSchema);

export default User;
