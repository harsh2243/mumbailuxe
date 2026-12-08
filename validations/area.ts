import { z } from "zod";

export const AreaSchema = z.object({
  city: z.string().default("Mumbai"),
  subcity: z.string().optional().default("Western Suburbs"),
  isSubcityHub: z.boolean().optional().default(false),
  nearestStation: z.string().optional().default(""),
  popularLandmark: z.string().optional().default(""),
  metroStations: z.array(z.string()).default([]),
  name: z.string().min(2, "Area name is required").trim(),
  slug: z.string().min(2, "Slug is required").toLowerCase().trim(),
  description: z.string().min(20, "SEO text should be at least 20 characters for good indexing"),
  richSeoContent: z.string().optional().default(""),
  heroImage: z.string().url("Valid hero image URL is required"),
  metaTitle: z.string().min(5, "Meta title is required"),
  metaDescription: z.string().min(10, "Meta description is required"),
  geo: z
    .object({
      lat: z.coerce.number().default(19.076),
      lng: z.coerce.number().default(72.8777),
    })
    .optional(),
  popularRank: z.coerce.number().default(0),
  isActive: z.boolean().default(true),
  landmarks: z.array(z.string()).default([]),
  faqs: z
    .array(
      z.object({
        question: z.string().min(5, "Question is required"),
        answer: z.string().min(5, "Answer is required"),
      })
    )
    .default([]),
});

export type AreaInput = z.infer<typeof AreaSchema>;
