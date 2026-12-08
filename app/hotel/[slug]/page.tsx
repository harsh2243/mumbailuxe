import { notFound } from "next/navigation";
import type { Metadata } from "next";
import connectDB from "@/lib/mongodb";
import "@/models/Area";
import Hotel from "@/models/Hotel";
import Room from "@/models/Room";
import HotelDetailClient from "@/components/hotel/HotelDetailClient";

interface HotelPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: HotelPageProps): Promise<Metadata> {
  try {
    const { slug } = await params;
    await connectDB();

    const hotel = await Hotel.findOne({ slug }).populate("areaId", "name slug").lean();
    if (!hotel) {
      return {
        title: "Hotel Not Found | Mumbai Luxe Stays",
      };
    }

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    const coverPhoto =
      hotel.photos?.[0]?.url ||
      "https://images.unsplash.com/photo-1566073771259-6a8506099945";

    return {
      title: hotel.seo?.metaTitle || `${hotel.name} | Luxury Hotel Mumbai`,
      description: hotel.seo?.metaDescription || hotel.shortDescription,
      alternates: {
        canonical: `${appUrl}/hotel/${hotel.slug}`,
      },
      openGraph: {
        title: hotel.seo?.metaTitle || hotel.name,
        description: hotel.seo?.metaDescription || hotel.shortDescription,
        url: `${appUrl}/hotel/${hotel.slug}`,
        images: [
          {
            url: coverPhoto,
            width: 1200,
            height: 630,
            alt: hotel.name,
          },
        ],
      },
    };
  } catch {
    return {
      title: "Luxury Hotels in Mumbai | Mumbai Luxe Stays",
    };
  }
}

export default async function HotelDetailPage({ params }: HotelPageProps) {
  const { slug } = await params;
  await connectDB();

  const hotel = await Hotel.findOne({ slug })
    .populate("areaId", "name slug")
    .lean();

  if (!hotel) {
    notFound();
  }

  const [rooms, similarHotels] = await Promise.all([
    Room.find({ hotelId: hotel._id, isActive: true }).sort({ basePrice: 1 }).lean(),
    Hotel.find({ areaId: hotel.areaId, _id: { $ne: hotel._id }, status: "published" })
      .limit(3)
      .lean(),
  ]);

  const serializedHotel = JSON.parse(JSON.stringify(hotel));
  const serializedRooms = JSON.parse(JSON.stringify(rooms));
  const serializedSimilar = JSON.parse(JSON.stringify(similarHotels));

  return (
    <HotelDetailClient
      hotel={serializedHotel}
      rooms={serializedRooms}
      similarHotels={serializedSimilar}
    />
  );
}
