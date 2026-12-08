import mongoose, { Schema, Document, Model, Types } from "mongoose";

export type BookingStatus =
  | "requested"
  | "confirmed"
  | "rejected"
  | "cancelled"
  | "completed"
  | "no_show";

export type CommissionStatus = "pending" | "invoiced" | "received";
export type BookingSource = "website" | "phone" | "whatsapp";

export interface IBookingGuest {
  name: string;
  phone: string;
  email: string;
}

export interface IStatusHistoryItem {
  status: BookingStatus;
  changedBy: string;
  note?: string;
  timestamp: Date;
}

export interface IBooking extends Document {
  bookingCode: string;
  userId?: Types.ObjectId;
  hotelId: Types.ObjectId;
  roomId: Types.ObjectId;
  guest: IBookingGuest;
  stayType: "night" | "hourly";
  hours?: number;
  timeSlot?: string;
  checkIn: Date;
  checkOut: Date;
  nights: number;
  rooms: number;
  adults: number;
  children: number;
  specialRequests?: string;
  totalAmount: number;
  commissionPercent: number;
  commissionAmount: number;
  hotelPayable: number;
  status: BookingStatus;
  statusHistory: IStatusHistoryItem[];
  adminNotes?: string;
  commissionStatus: CommissionStatus;
  source: BookingSource;
  createdAt: Date;
  updatedAt: Date;
}

const GuestSchema = new Schema<IBookingGuest>(
  {
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
  },
  { _id: false }
);

const StatusHistorySchema = new Schema<IStatusHistoryItem>(
  {
    status: {
      type: String,
      enum: [
        "requested",
        "confirmed",
        "rejected",
        "cancelled",
        "completed",
        "no_show",
      ],
      required: true,
    },
    changedBy: { type: String, required: true },
    note: { type: String, default: "" },
    timestamp: { type: Date, default: Date.now },
  },
  { _id: false }
);

const BookingSchema = new Schema<IBooking>(
  {
    bookingCode: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true,
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      sparse: true,
      index: true,
    },
    hotelId: {
      type: Schema.Types.ObjectId,
      ref: "Hotel",
      required: true,
      index: true,
    },
    roomId: {
      type: Schema.Types.ObjectId,
      ref: "Room",
      required: true,
    },
    guest: {
      type: GuestSchema,
      required: true,
    },
    stayType: {
      type: String,
      enum: ["night", "hourly"],
      default: "night",
      index: true,
    },
    hours: {
      type: Number,
      default: null,
    },
    timeSlot: {
      type: String,
      default: "",
    },
    checkIn: {
      type: Date,
      required: true,
      index: true,
    },
    checkOut: {
      type: Date,
      required: true,
      index: true,
    },
    nights: {
      type: Number,
      required: true,
      min: 0,
      default: 1,
    },
    rooms: {
      type: Number,
      required: true,
      min: 1,
      default: 1,
    },
    adults: {
      type: Number,
      required: true,
      min: 1,
      default: 1,
    },
    children: {
      type: Number,
      default: 0,
      min: 0,
    },
    specialRequests: {
      type: String,
      default: "",
    },
    totalAmount: {
      type: Number,
      required: true,
      min: 0,
    },
    commissionPercent: {
      type: Number,
      required: true,
      default: 20,
    },
    commissionAmount: {
      type: Number,
      required: true,
      default: 0,
    },
    hotelPayable: {
      type: Number,
      required: true,
      default: 0,
    },
    status: {
      type: String,
      enum: [
        "requested",
        "confirmed",
        "rejected",
        "cancelled",
        "completed",
        "no_show",
      ],
      default: "requested",
      index: true,
    },
    statusHistory: {
      type: [StatusHistorySchema],
      default: [],
    },
    adminNotes: {
      type: String,
      default: "",
    },
    commissionStatus: {
      type: String,
      enum: ["pending", "invoiced", "received"],
      default: "pending",
      index: true,
    },
    source: {
      type: String,
      enum: ["website", "phone", "whatsapp"],
      default: "website",
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for admin dashboard and reporting
BookingSchema.index({ status: 1, checkIn: 1 });
BookingSchema.index({ hotelId: 1, status: 1, createdAt: -1 });
BookingSchema.index({ "guest.phone": 1 });

export const Booking: Model<IBooking> =
  mongoose.models.Booking || mongoose.model<IBooking>("Booking", BookingSchema);

export default Booking;
