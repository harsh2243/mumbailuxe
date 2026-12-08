import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth-helpers";
import connectDB from "@/lib/mongodb";
import Booking from "@/models/Booking";
import Hotel from "@/models/Hotel";
import Room from "@/models/Room";
import { generateBookingCode, validateIndianMobileNumber } from "@/lib/utils";
import { z } from "zod";

const PublicBookingSchema = z.object({
  hotelId: z.string().min(1, "Hotel ID is required"),
  roomId: z.string().min(1, "Room ID is required"),
  stayType: z.enum(["night", "hourly"]).default("night"),
  hours: z.coerce.number().optional().nullable(),
  timeSlot: z.string().optional().default(""),
  guest: z.object({
    name: z.string().min(2, "Name must be at least 2 characters").trim(),
    phone: z
      .string()
      .min(10, "Phone number is required")
      .trim()
      .refine(
        (val: string) => validateIndianMobileNumber(val).isValid,
        { message: "Please enter a valid 10-digit Indian mobile number (e.g. +91 98200 12345)" }
      ),
    email: z.string().email("Valid email is required").toLowerCase().trim(),
  }),
  checkIn: z.coerce.date(),
  checkOut: z.coerce.date(),
  nights: z.coerce.number().min(0).default(1),
  rooms: z.coerce.number().min(1).default(1),
  adults: z.coerce.number().min(1).default(1),
  children: z.coerce.number().min(0).default(0),
  specialRequests: z.string().optional().default(""),
  totalAmount: z.coerce.number().min(0),
  source: z.enum(["website", "phone", "whatsapp"]).default("website"),
});

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    const body = await req.json();
    const validatedData = PublicBookingSchema.safeParse(body);

    if (!validatedData.success) {
      return NextResponse.json(
        { error: "Validation error", issues: validatedData.error.issues },
        { status: 400 }
      );
    }

    await connectDB();
    const data = validatedData.data;

    const hotel = await Hotel.findById(data.hotelId);
    if (!hotel) {
      return NextResponse.json({ error: "Selected hotel property not found" }, { status: 404 });
    }

    const commissionPercent = hotel.commissionPercent || 20;
    const commissionAmount = (data.totalAmount * commissionPercent) / 100;
    const hotelPayable = data.totalAmount - commissionAmount;

    let bookingCode = generateBookingCode();
    // Ensure code uniqueness
    let attempts = 0;
    while (attempts < 5) {
      const existing = await Booking.findOne({ bookingCode });
      if (!existing) break;
      bookingCode = generateBookingCode();
      attempts++;
    }

    const newBooking: any = await Booking.create({
      bookingCode,
      userId: user?.id,
      hotelId: data.hotelId,
      roomId: data.roomId,
      stayType: data.stayType,
      hours: data.hours || undefined,
      timeSlot: data.timeSlot,
      guest: data.guest,
      checkIn: data.checkIn,
      checkOut: data.checkOut,
      nights: data.nights,
      rooms: data.rooms,
      adults: data.adults,
      children: data.children,
      specialRequests: data.specialRequests,
      totalAmount: data.totalAmount,
      commissionPercent,
      commissionAmount,
      hotelPayable,
      status: "requested",
      statusHistory: [
        {
          status: "requested",
          changedBy: "Guest (Website)",
          note: "Reservation request submitted online",
          timestamp: new Date(),
        },
      ],
      commissionStatus: "pending",
      source: data.source,
    });

    return NextResponse.json(
      {
        message: "Booking request placed successfully",
        bookingCode: newBooking.bookingCode,
        id: newBooking._id.toString(),
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Booking submission error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
