import mongoose, { Schema, Document, Model, Types } from "mongoose";

export interface IHourlyPrices {
  hours3?: number | null;
  hours4?: number | null;
  hours5?: number | null;
  hours6?: number | null;
  hours12?: number | null;
}

export interface IDateWisePrice {
  startDate: Date;
  endDate: Date;
  price: number;
}

export interface IRoom extends Document {
  hotelId: Types.ObjectId;
  name: string;
  description: string;
  maxGuests: number;
  bedType: string;
  sizeSqft: number;
  amenities: string[];
  photos: string[];
  basePrice: number; // in Rupees
  hourlyPrices?: IHourlyPrices;
  taxesPercent: number;
  mealPlans: string[];
  totalRooms: number;
  isActive: boolean;
  dateWisePrices: IDateWisePrice[];
  createdAt: Date;
  updatedAt: Date;
}

const DateWisePriceSchema = new Schema<IDateWisePrice>(
  {
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    price: { type: Number, required: true },
  },
  { _id: false }
);

const RoomSchema = new Schema<IRoom>(
  {
    hotelId: {
      type: Schema.Types.ObjectId,
      ref: "Hotel",
      required: [true, "Hotel ID is required"],
      index: true,
    },
    name: {
      type: String,
      required: [true, "Room type/name is required"],
      trim: true,
    },
    description: {
      type: String,
      default: "",
    },
    maxGuests: {
      type: Number,
      default: 2,
      min: 1,
    },
    bedType: {
      type: String,
      default: "1 King Bed",
    },
    sizeSqft: {
      type: Number,
      default: 320,
    },
    amenities: {
      type: [String],
      default: [
        "Free High-Speed Wi-Fi",
        "Air Conditioning",
        "Smart TV with OTT",
        "En-suite Bathroom with Rain Shower",
        "Tea/Coffee Maker",
        "Complimentary Toiletries",
      ],
    },
    photos: {
      type: [String],
      default: [],
    },
    basePrice: {
      type: Number,
      required: [true, "Base price in INR is required"],
      min: 0,
      index: true,
    },
    hourlyPrices: {
      hours3: { type: Number, default: null },
      hours4: { type: Number, default: null },
      hours5: { type: Number, default: null },
      hours6: { type: Number, default: null },
      hours12: { type: Number, default: null },
    },
    taxesPercent: {
      type: Number,
      default: 12,
    },
    mealPlans: {
      type: [String],
      default: ["Room Only", "Free Breakfast Included"],
    },
    totalRooms: {
      type: Number,
      default: 5,
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
    dateWisePrices: {
      type: [DateWisePriceSchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

export const Room: Model<IRoom> =
  mongoose.models.Room || mongoose.model<IRoom>("Room", RoomSchema);

export default Room;
