import mongoose, { Schema, Document, Model, Types } from "mongoose";

export interface IHotelPhoto {
  url: string;
  publicId?: string;
  alt: string;
  order: number;
  isCover?: boolean;
}

export interface IHotelPolicies {
  checkIn: string;
  checkOut: string;
  cancellation: string;
  coupleFriendly: boolean;
  idRequired: string;
  pets: boolean;
}

export interface ILandmarkNearby {
  name: string;
  distanceKm: number;
}

export interface IHotelDocument {
  type: "gst" | "trade_license" | "property_lease" | "owner_id" | "bank_cheque" | "fire_safety";
  name: string;
  fileUrl: string;
  uploadedAt: Date;
  status: "pending" | "verified" | "rejected";
  notes?: string;
}

export interface IHotelSEO {
  metaTitle: string;
  metaDescription: string;
  canonical?: string;
  keywords?: string[];
}

export interface IHotel extends Document {
  name: string;
  slug: string;
  city: string;
  subcity?: string;
  areaId: Types.ObjectId;
  ownerId?: Types.ObjectId;
  address: string;
  nearestMetro?: string;
  nearestStation?: string;
  geo?: {
    type: "Point";
    coordinates: [number, number]; // [longitude, latitude]
  };
  starRating: number;
  shortDescription: string;
  fullDescription: string;
  amenities: string[];
  photos: IHotelPhoto[];
  policies: IHotelPolicies;
  landmarksNearby: ILandmarkNearby[];
  contactPhone: string;
  commissionPercent: number;
  status: "draft" | "published" | "hidden";
  verificationStatus: "pending_verification" | "verified" | "rejected";
  verificationNotes?: string;
  documents: IHotelDocument[];
  isFeatured: boolean;
  startingPrice: number;
  avgRating: number;
  reviewCount: number;
  seo: IHotelSEO;
  createdAt: Date;
  updatedAt: Date;
}

const DocumentSchema = new Schema<IHotelDocument>(
  {
    type: {
      type: String,
      enum: [
        "gst",
        "trade_license",
        "property_lease",
        "owner_id",
        "bank_cheque",
        "fire_safety",
      ],
      required: true,
    },
    name: { type: String, required: true },
    fileUrl: { type: String, required: true },
    uploadedAt: { type: Date, default: Date.now },
    status: {
      type: String,
      enum: ["pending", "verified", "rejected"],
      default: "pending",
    },
    notes: { type: String, default: "" },
  },
  { _id: false }
);

const PhotoSchema = new Schema<IHotelPhoto>(
  {
    url: { type: String, required: true },
    publicId: { type: String, default: "" },
    alt: { type: String, default: "Hotel interior" },
    order: { type: Number, default: 0 },
    isCover: { type: Boolean, default: false },
  },
  { _id: false }
);

const LandmarkNearbySchema = new Schema<ILandmarkNearby>(
  {
    name: { type: String, required: true },
    distanceKm: { type: Number, required: true },
  },
  { _id: false }
);

const PoliciesSchema = new Schema<IHotelPolicies>(
  {
    checkIn: { type: String, default: "14:00" },
    checkOut: { type: String, default: "11:00" },
    cancellation: {
      type: String,
      default: "Free cancellation up to 24 hours prior to check-in.",
    },
    coupleFriendly: { type: Boolean, default: true },
    idRequired: {
      type: String,
      default: "Valid Gov ID (Aadhaar, Passport, Driving License) required at check-in. PAN card not accepted.",
    },
    pets: { type: Boolean, default: false },
  },
  { _id: false }
);

const SEOSchema = new Schema<IHotelSEO>(
  {
    metaTitle: { type: String, required: true },
    metaDescription: { type: String, required: true },
    canonical: { type: String },
    keywords: { type: [String], default: [] },
  },
  { _id: false }
);

const HotelSchema = new Schema<IHotel>(
  {
    name: {
      type: String,
      required: [true, "Hotel name is required"],
      trim: true,
    },
    slug: {
      type: String,
      required: [true, "Slug is required"],
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    city: {
      type: String,
      default: "Mumbai",
      required: true,
      index: true,
    },
    subcity: {
      type: String,
      default: "Western Suburbs",
      index: true,
    },
    areaId: {
      type: Schema.Types.ObjectId,
      ref: "Area",
      required: [true, "Area reference is required"],
      index: true,
    },
    ownerId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      sparse: true,
      index: true,
    },
    address: {
      type: String,
      required: [true, "Address is required"],
    },
    nearestMetro: {
      type: String,
      default: "",
    },
    nearestStation: {
      type: String,
      default: "",
    },
    geo: {
      type: {
        type: String,
        enum: ["Point"],
        default: "Point",
      },
      coordinates: {
        type: [Number], // [lng, lat]
        default: [72.8777, 19.076],
      },
    },
    starRating: {
      type: Number,
      min: 1,
      max: 5,
      default: 4,
    },
    shortDescription: {
      type: String,
      required: [true, "Short description is required"],
      maxlength: [300, "Short description cannot exceed 300 characters"],
    },
    fullDescription: {
      type: String,
      required: [true, "Full description is required"],
    },
    amenities: {
      type: [String],
      default: [],
    },
    photos: {
      type: [PhotoSchema],
      default: [],
    },
    policies: {
      type: PoliciesSchema,
      default: () => ({}),
    },
    landmarksNearby: {
      type: [LandmarkNearbySchema],
      default: [],
    },
    contactPhone: {
      type: String,
      required: [true, "Internal hotel contact phone is required for admin confirmations"],
    },
    commissionPercent: {
      type: Number,
      default: 20,
      min: 0,
      max: 100,
    },
    status: {
      type: String,
      enum: ["draft", "published", "hidden"],
      default: "published",
      index: true,
    },
    verificationStatus: {
      type: String,
      enum: ["pending_verification", "verified", "rejected"],
      default: "verified",
      index: true,
    },
    verificationNotes: {
      type: String,
      default: "",
    },
    documents: {
      type: [DocumentSchema],
      default: [],
    },
    isFeatured: {
      type: Boolean,
      default: false,
      index: true,
    },
    startingPrice: {
      type: Number,
      default: 2999,
      index: true,
    },
    avgRating: {
      type: Number,
      default: 4.8,
      min: 0,
      max: 5,
      index: true,
    },
    reviewCount: {
      type: Number,
      default: 0,
    },
    seo: {
      type: SEOSchema,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
HotelSchema.index({ geo: "2dsphere" });
HotelSchema.index({ city: 1, areaId: 1, status: 1, verificationStatus: 1 });
HotelSchema.index({ startingPrice: 1, avgRating: -1 });

export const Hotel: Model<IHotel> =
  mongoose.models.Hotel || mongoose.model<IHotel>("Hotel", HotelSchema);

export default Hotel;
