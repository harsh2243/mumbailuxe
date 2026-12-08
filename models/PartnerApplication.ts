import mongoose, { Schema, Document, Model, Types } from "mongoose";

export type ApplicationStatus = "pending" | "contacted" | "account_created" | "rejected";

export interface IPartnerApplication extends Document {
  hotelName: string;
  ownerName: string;
  phone: string;
  email: string;
  area: string;
  address?: string;
  roomCount: number;
  notes?: string;
  status: ApplicationStatus;
  adminNotes?: string;
  createdUserId?: Types.ObjectId;
  createdHotelId?: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const PartnerApplicationSchema = new Schema<IPartnerApplication>(
  {
    hotelName: {
      type: String,
      required: [true, "Hotel name is required"],
      trim: true,
      maxlength: [150, "Hotel name cannot exceed 150 characters"],
    },
    ownerName: {
      type: String,
      required: [true, "Owner or manager name is required"],
      trim: true,
      maxlength: [100, "Owner name cannot exceed 100 characters"],
    },
    phone: {
      type: String,
      required: [true, "Phone number is required"],
      trim: true,
    },
    email: {
      type: String,
      required: [true, "Email address is required"],
      lowercase: true,
      trim: true,
    },
    area: {
      type: String,
      required: [true, "Mumbai locality is required"],
      trim: true,
    },
    address: {
      type: String,
      trim: true,
    },
    roomCount: {
      type: Number,
      required: true,
      default: 10,
      min: [1, "Must have at least 1 room"],
    },
    notes: {
      type: String,
      trim: true,
    },
    status: {
      type: String,
      enum: ["pending", "contacted", "account_created", "rejected"],
      default: "pending",
      index: true,
    },
    adminNotes: {
      type: String,
      trim: true,
    },
    createdUserId: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },
    createdHotelId: {
      type: Schema.Types.ObjectId,
      ref: "Hotel",
    },
  },
  {
    timestamps: true,
  }
);

export const PartnerApplication: Model<IPartnerApplication> =
  mongoose.models.PartnerApplication ||
  mongoose.model<IPartnerApplication>("PartnerApplication", PartnerApplicationSchema);

export default PartnerApplication;

