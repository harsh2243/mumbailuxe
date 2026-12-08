import mongoose, { Schema, Document, Model, Types } from "mongoose";

export interface IEnquiry extends Document {
  name: string;
  phone: string;
  email?: string;
  message?: string;
  hotelId?: Types.ObjectId;
  areaId?: Types.ObjectId;
  status: "new" | "contacted" | "closed";
  createdAt: Date;
  updatedAt: Date;
}

const EnquirySchema = new Schema<IEnquiry>(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
    },
    phone: {
      type: String,
      required: [true, "Phone number is required"],
      trim: true,
      index: true,
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
    },
    message: {
      type: String,
      default: "",
    },
    hotelId: {
      type: Schema.Types.ObjectId,
      ref: "Hotel",
      sparse: true,
    },
    areaId: {
      type: Schema.Types.ObjectId,
      ref: "Area",
      sparse: true,
    },
    status: {
      type: String,
      enum: ["new", "contacted", "closed"],
      default: "new",
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

export const Enquiry: Model<IEnquiry> =
  mongoose.models.Enquiry || mongoose.model<IEnquiry>("Enquiry", EnquirySchema);

export default Enquiry;
