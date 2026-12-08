import mongoose, { Schema, Document, Model } from "mongoose";

export interface IAreaFAQ {
  question: string;
  answer: string;
}

export interface IAreaLandmarkCategory {
  category: string;
  items: { name: string; distance: string }[];
}

export interface IAreaPriceTier {
  category: string;
  priceRange: string;
  popularFor: string;
}

export interface IArea extends Document {
  city: string;
  subcity?: string; // e.g. "Western Suburbs", "South Mumbai"
  isSubcityHub?: boolean;
  name: string;
  slug: string;
  description: string;
  richSeoContent?: string;
  heroImage: string;
  metaTitle: string;
  metaDescription: string;
  geo?: {
    lat: number;
    lng: number;
  };
  isActive: boolean;
  popularRank: number;
  landmarks: string[];
  metroStations?: string[];
  nearestStation?: string;
  popularLandmark?: string;
  landmarkCategories?: IAreaLandmarkCategory[];
  priceTiers?: IAreaPriceTier[];
  faqs: IAreaFAQ[];
  hotelCount?: number;
  createdAt: Date;
  updatedAt: Date;
}

const AreaFAQSchema = new Schema<IAreaFAQ>(
  {
    question: { type: String, required: true },
    answer: { type: String, required: true },
  },
  { _id: false }
);

const AreaSchema = new Schema<IArea>(
  {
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
    isSubcityHub: {
      type: Boolean,
      default: false,
      index: true,
    },
    name: {
      type: String,
      required: [true, "Area name is required"],
      trim: true,
    },
    slug: {
      type: String,
      required: [true, "Area slug is required"],
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    description: {
      type: String,
      required: [true, "SEO description text is required"],
    },
    richSeoContent: {
      type: String,
      default: "",
    },
    heroImage: {
      type: String,
      default: "https://images.unsplash.com/photo-1570168007204-dfb528c6958f?auto=format&fit=crop&w=1200&q=80",
    },
    metaTitle: {
      type: String,
      required: true,
    },
    metaDescription: {
      type: String,
      required: true,
    },
    geo: {
      lat: { type: Number },
      lng: { type: Number },
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
    popularRank: {
      type: Number,
      default: 0,
      index: true,
    },
    landmarks: {
      type: [String],
      default: [],
    },
    metroStations: {
      type: [String],
      default: [],
    },
    nearestStation: {
      type: String,
      default: "",
    },
    popularLandmark: {
      type: String,
      default: "",
    },
    landmarkCategories: {
      type: [Schema.Types.Mixed],
      default: [],
    },
    priceTiers: {
      type: [Schema.Types.Mixed],
      default: [],
    },
    faqs: {
      type: [AreaFAQSchema],
      default: [],
    },
    hotelCount: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

export const Area: Model<IArea> =
  mongoose.models.Area || mongoose.model<IArea>("Area", AreaSchema);

export default Area;
