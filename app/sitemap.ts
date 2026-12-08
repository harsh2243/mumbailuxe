import type { MetadataRoute } from "next";
import connectDB from "@/lib/mongodb";
import Area from "@/models/Area";
import Hotel from "@/models/Hotel";
import { SUBCITIES, MUMBAI_LOCALITIES } from "@/lib/mumbaiLocations";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

  let dbAreas: any[] = [];
  let hotels: any[] = [];

  try {
    await connectDB();
    dbAreas = await Area.find({ isActive: true }).select("slug updatedAt").lean();
    hotels = await Hotel.find({ status: "published" }).select("slug updatedAt").lean();
  } catch (error) {
    console.error("Sitemap generation database query error:", error);
  }

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: `${appUrl}/`,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 1.0,
    },
    {
      url: `${appUrl}/hotels-in-mumbai`,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 1.0,
    },
    {
      url: `${appUrl}/about`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${appUrl}/contact`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${appUrl}/terms`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.3,
    },
    {
      url: `${appUrl}/privacy`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.3,
    },
    {
      url: `${appUrl}/cancellation-policy`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.5,
    },
  ];

  // 6 Subcities (Western Suburbs, South Mumbai, Central Mumbai, Eastern Suburbs, Navi Mumbai, Thane)
  const subcityRoutes: MetadataRoute.Sitemap = SUBCITIES.map((sub) => ({
    url: `${appUrl}/hotels-in-mumbai/${sub.slug}`,
    lastModified: new Date(),
    changeFrequency: "daily",
    priority: 0.95,
  }));

  // All P1 Target Localities (~120 Localities from Excel)
  const localityRoutes: MetadataRoute.Sitemap = MUMBAI_LOCALITIES.map((loc) => ({
    url: `${appUrl}/hotels-in-mumbai/${loc.slug}`,
    lastModified: new Date(),
    changeFrequency: "daily",
    priority: 0.9,
  }));

  // DB custom area legacy paths
  const dbAreaRoutes: MetadataRoute.Sitemap = dbAreas.map((a) => ({
    url: `${appUrl}/hotels-in-${a.slug}`,
    lastModified: a.updatedAt || new Date(),
    changeFrequency: "daily",
    priority: 0.85,
  }));

  const hotelRoutes: MetadataRoute.Sitemap = hotels.map((h) => ({
    url: `${appUrl}/hotel/${h.slug}`,
    lastModified: h.updatedAt || new Date(),
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  // Deduplicate URLs
  const seenUrls = new Set<string>();
  const combined = [
    ...staticRoutes,
    ...subcityRoutes,
    ...localityRoutes,
    ...dbAreaRoutes,
    ...hotelRoutes,
  ];

  const uniqueRoutes: MetadataRoute.Sitemap = [];
  for (const route of combined) {
    if (!seenUrls.has(route.url)) {
      seenUrls.add(route.url);
      uniqueRoutes.push(route);
    }
  }

  return uniqueRoutes;
}
