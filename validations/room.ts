import { z } from "zod";

export const RoomSchema = z.object({
  hotelId: z.string().min(1, "Hotel is required"),
  name: z.string().min(2, "Room type/name is required").trim(),
  description: z.string().default(""),
  maxGuests: z.coerce.number().min(1).default(2),
  bedType: z.string().default("1 King Bed"),
  sizeSqft: z.coerce.number().min(50).default(320),
  amenities: z.array(z.string()).default([]),
  photos: z.array(z.string()).default([]),
  basePrice: z.coerce.number().min(100, "Base price must be at least ₹100"),
  hourlyPrices: z
    .object({
      hours3: z.coerce.number().optional().nullable(),
      hours4: z.coerce.number().optional().nullable(),
      hours5: z.coerce.number().optional().nullable(),
      hours6: z.coerce.number().optional().nullable(),
      hours12: z.coerce.number().optional().nullable(),
    })
    .optional(),
  taxesPercent: z.coerce.number().min(0).max(50).default(12),
  mealPlans: z.array(z.string()).default(["Room Only", "Free Breakfast Included"]),
  totalRooms: z.coerce.number().min(1).default(5),
  isActive: z.boolean().default(true),
});

export type RoomInput = z.infer<typeof RoomSchema>;
