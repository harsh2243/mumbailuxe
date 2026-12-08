import { z } from "zod";

export const HotelSchema = z.object({
  name: z.string().min(2, "Hotel name must be at least 2 characters").trim(),
  slug: z.string().min(2, "Slug must be at least 2 characters").toLowerCase().trim(),
  city: z.string().default("Mumbai"),
  subcity: z.string().optional().default("Western Suburbs"),
  nearestMetro: z.string().optional().default(""),
  nearestStation: z.string().optional().default(""),
  areaId: z.string().min(1, "Area is required"),
  address: z.string().min(5, "Address must be at least 5 characters"),
  geo: z
    .object({
      lat: z.coerce.number().default(19.076),
      lng: z.coerce.number().default(72.8777),
    })
    .optional(),
  starRating: z.coerce.number().min(1).max(5).default(4),
  shortDescription: z.string().min(10).max(300),
  fullDescription: z.string().min(20),
  amenities: z.array(z.string()).default([]),
  photos: z
    .array(
      z.object({
        url: z.string().url("Valid photo URL is required"),
        publicId: z.string().optional().default(""),
        alt: z.string().default("Hotel Photo"),
        order: z.coerce.number().default(0),
        isCover: z.boolean().default(false),
      })
    )
    .default([]),
  policies: z
    .object({
      checkIn: z.string().default("14:00"),
      checkOut: z.string().default("11:00"),
      cancellation: z.string().default("Free cancellation up to 24 hours prior to check-in."),
      coupleFriendly: z.boolean().default(true),
      idRequired: z.string().default("Valid Government ID required at check-in."),
      pets: z.boolean().default(false),
    })
    .default({
      checkIn: "14:00",
      checkOut: "11:00",
      cancellation: "Free cancellation up to 24 hours prior to check-in.",
      coupleFriendly: true,
      idRequired: "Valid Government ID required at check-in.",
      pets: false,
    }),
  landmarksNearby: z
    .array(
      z.object({
        name: z.string(),
        distanceKm: z.coerce.number(),
      })
    )
    .default([]),
  contactPhone: z.string().min(7, "Contact phone for admin confirmations is required"),
  commissionPercent: z.coerce.number().min(0).max(100).default(20),
  status: z.enum(["draft", "published", "hidden"]).default("published"),
  verificationStatus: z.enum(["pending_verification", "verified", "rejected"]).default("verified"),
  verificationNotes: z.string().optional(),
  ownerId: z.string().optional(),
  isFeatured: z.boolean().default(false),
  startingPrice: z.coerce.number().min(0).default(2999),
  seo: z.object({
    metaTitle: z.string().min(5, "Meta title is required"),
    metaDescription: z.string().min(10, "Meta description is required"),
    canonical: z.string().optional(),
    keywords: z.array(z.string()).default([]),
  }),
});

export type HotelInput = z.infer<typeof HotelSchema>;
