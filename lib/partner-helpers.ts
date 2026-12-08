import { getCurrentUser } from "@/lib/auth-helpers";
import connectDB from "@/lib/mongodb";
import Hotel from "@/models/Hotel";
import User from "@/models/User";

export async function getPartnerHotel() {
  const user = await getCurrentUser();
  if (!user) {
    return { error: "Authentication required", status: 401, hotel: null, user: null };
  }

  if (user.role !== "hotelier" && user.role !== "admin") {
    return { error: "Only hotel partners can access this portal", status: 403, hotel: null, user: null };
  }

  await connectDB();

  let hotel = null;

  // If user has direct hotelId
  if (user.hotelId) {
    hotel = await Hotel.findById(user.hotelId);
  }

  // If not found, look up by ownerId
  if (!hotel) {
    hotel = await Hotel.findOne({ ownerId: user.id });
  }

  // If admin accessing without specific hotelId, pick the first hotel for management
  if (!hotel && user.role === "admin") {
    hotel = await Hotel.findOne({});
  }

  if (!hotel) {
    return { error: "No hotel property found associated with your account.", status: 404, hotel: null, user };
  }

  return { error: null, status: 200, hotel, user };
}

