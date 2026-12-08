import mongoose, { Schema, Document, Model, Types } from "mongoose";

export type UserRole = "user" | "admin" | "hotelier";

export interface IUser extends Document {
  name: string;
  email: string;
  phone?: string;
  passwordHash?: string;
  role: UserRole;
  hotelId?: Types.ObjectId;
  businessName?: string;
  emailVerified?: Date;
  googleId?: string;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      maxlength: [100, "Name cannot exceed 100 characters"],
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    phone: {
      type: String,
      trim: true,
    },
    passwordHash: {
      type: String,
      select: false, // Don't return password hash by default
    },
    role: {
      type: String,
      enum: ["user", "admin", "hotelier"],
      default: "user",
      index: true,
    },
    hotelId: {
      type: Schema.Types.ObjectId,
      ref: "Hotel",
      sparse: true,
      index: true,
    },
    businessName: {
      type: String,
      trim: true,
    },
    emailVerified: {
      type: Date,
      default: null,
    },
    googleId: {
      type: String,
      sparse: true,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

export const User: Model<IUser> =
  mongoose.models.User || mongoose.model<IUser>("User", UserSchema);

export default User;
