import connectDB from "@/lib/mongodb";
import Review from "@/models/Review";
import Hotel from "@/models/Hotel";
import AdminHeader from "@/components/admin/AdminHeader";
import { Star, MessageSquare, CheckCircle, XCircle } from "lucide-react";
import { formatDate } from "@/lib/utils";

export default async function AdminReviewsPage() {
  await connectDB();
  const reviews = await Review.find({})
    .populate("hotelId", "name")
    .populate("userId", "name email")
    .sort({ createdAt: -1 })
    .lean();

  return (
    <div className="flex-1 flex flex-col">
      <AdminHeader
        title="Guest Reviews Moderation"
        subtitle="Review and approve verified guest feedback before public display"
      />

      <div className="p-3 sm:p-6 lg:p-8 space-y-6 max-w-7xl">
        {reviews.length === 0 ? (
          <div className="luxury-glass bg-[#111726] border border-[#232d44] p-8 rounded-2xl text-center">
            <MessageSquare className="w-8 h-8 text-neutral-500 mx-auto mb-2" />
            <h3 className="text-sm font-semibold text-white">No Reviews Awaiting Moderation</h3>
            <p className="text-xs text-neutral-400 mt-1">
              Guest reviews from completed bookings will show up here for admin approval.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {reviews.map((rev: any) => (
              <div
                key={rev._id.toString()}
                className="luxury-glass bg-[#111726] border border-[#232d44] p-5 rounded-2xl space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-white text-sm">
                      {rev.hotelId?.name || "Hotel"}
                    </span>
                    <span className="text-xs text-neutral-400">
                      by {rev.userName || rev.userId?.name || "Verified Guest"}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 text-amber-400 font-bold text-xs">
                    <Star className="w-3.5 h-3.5 fill-amber-400" />
                    <span>{rev.rating} / 5</span>
                  </div>
                </div>

                <div>
                  <h4 className="text-xs font-semibold text-neutral-200">{rev.title}</h4>
                  <p className="text-xs text-neutral-400 mt-1 leading-relaxed">{rev.comment}</p>
                </div>

                <div className="pt-2 border-t border-[#1b2336] flex items-center justify-between text-[11px] text-neutral-500">
                  <span>Submitted on {formatDate(rev.createdAt)}</span>
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-amber-500/10 text-amber-300">
                      {rev.status}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
