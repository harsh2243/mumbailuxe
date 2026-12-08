"use client";

import { useState, useEffect } from "react";
import AdminHeader from "@/components/admin/AdminHeader";
import {
  FileCheck,
  ShieldCheck,
  Clock,
  AlertTriangle,
  Building2,
  ExternalLink,
  CheckCircle,
  XCircle,
  FileText,
  User,
  Phone,
  Mail,
  MapPin,
} from "lucide-react";

interface VerificationHotel {
  _id: string;
  name: string;
  slug: string;
  address: string;
  contactPhone: string;
  verificationStatus: "pending_verification" | "verified" | "rejected";
  verificationNotes?: string;
  status: string;
  documents: Array<{
    type: string;
    name: string;
    fileUrl: string;
    uploadedAt: string;
    status: string;
    notes?: string;
  }>;
  ownerId?: {
    name: string;
    email: string;
    phone: string;
  };
  areaId?: {
    name: string;
    slug: string;
  };
  createdAt: string;
}

export default function AdminVerificationsPage() {
  const [hotels, setHotels] = useState<VerificationHotel[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>("all");
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string>("");

  const fetchVerifications = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/admin/verifications");
      const data = await res.json();
      if (res.ok) {
        setHotels(data.hotels || []);
      }
    } catch (err) {
      console.error("Failed to load verifications", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVerifications();
  }, []);

  const handleAction = async (hotelId: string, action: "approve" | "reject") => {
    try {
      setActionLoading(hotelId);
      setFeedback("");

      const res = await fetch("/api/admin/verifications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          hotelId,
          action,
          notes:
            action === "approve"
              ? "All documents approved. Hotel verified & published live to Mumbai Luxe website."
              : "Documents rejected. Valid government certificate re-upload required.",
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setFeedback(data.message);
        await fetchVerifications();
      }
    } catch (err) {
      console.error("Verification action failed", err);
    } finally {
      setActionLoading(null);
    }
  };

  const filteredHotels = hotels.filter((h) => {
    if (filter === "all") return true;
    return h.verificationStatus === filter;
  });

  const pendingCount = hotels.filter(
    (h) => h.verificationStatus === "pending_verification"
  ).length;

  return (
    <div className="flex-1 flex flex-col">
      <AdminHeader
        title="Hotel Verifications & Document Review"
        subtitle="Verify hotel partner compliance documents (GST, Trade License, ID Proof) before publishing properties live"
      />

      <div className="p-3 sm:p-6 lg:p-8 space-y-4 sm:space-y-6 max-w-7xl">
        {feedback && (
          <div className="p-4 rounded-xl bg-emerald-950/80 border border-emerald-600 text-xs text-emerald-200 flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{feedback}</span>
          </div>
        )}

        {/* Filter Tabs */}
        <div className="flex flex-wrap items-center gap-2">
          {[
            { label: "All Properties", value: "all", count: hotels.length },
            {
              label: "Pending Verification",
              value: "pending_verification",
              count: pendingCount,
            },
            {
              label: "Verified & Live",
              value: "verified",
              count: hotels.filter((h) => h.verificationStatus === "verified").length,
            },
            {
              label: "Rejected",
              value: "rejected",
              count: hotels.filter((h) => h.verificationStatus === "rejected").length,
            },
          ].map((tab) => (
            <button
              key={tab.value}
              onClick={() => setFilter(tab.value)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                filter === tab.value
                  ? "bg-amber-500 text-slate-950 shadow-md"
                  : "bg-[#121828] text-neutral-400 hover:text-white border border-[#20293d]"
              }`}
            >
              <span>{tab.label}</span>
              <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-black/20">
                {tab.count}
              </span>
            </button>
          ))}
        </div>

        {/* List of Partner Hotels */}
        <div className="space-y-5">
          {filteredHotels.length === 0 ? (
            <div className="p-12 text-center bg-[#121828] border border-[#20293d] rounded-2xl text-neutral-500 text-xs">
              No hotels found matching the current filter.
            </div>
          ) : (
            filteredHotels.map((h) => (
              <div
                key={h._id}
                className="p-4 sm:p-6 rounded-2xl bg-[#121828] border border-[#20293d] hover:border-neutral-700 transition-colors space-y-4 sm:space-y-5"
              >
                {/* Header Row */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#1e273e]">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2.5">
                      <h3 className="text-lg font-bold text-white">
                        {h.name}
                      </h3>
                      {h.verificationStatus === "verified" ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-950 text-emerald-400 border border-emerald-800">
                          <ShieldCheck className="w-3 h-3" />
                          Verified & Live
                        </span>
                      ) : h.verificationStatus === "rejected" ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-rose-950 text-rose-400 border border-rose-800">
                          <AlertTriangle className="w-3 h-3" />
                          Rejected
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-950 text-amber-300 border border-amber-800 animate-pulse">
                          <Clock className="w-3 h-3" />
                          Pending Review
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-neutral-400 flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5 text-amber-400" />
                      <span>{h.address}</span>
                      <span>&bull;</span>
                      <span className="text-amber-400">{h.areaId?.name}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {h.verificationStatus === "verified" && (
                      <a
                        href={`/hotel/${h.slug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-1.5 rounded-lg bg-[#1a2336] text-blue-300 hover:text-white border border-[#2d3a54] text-xs font-semibold flex items-center gap-1"
                      >
                        <span>Customer Page</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                </div>

                {/* Partner Contact & Documents Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5 text-xs">
                  {/* Owner Contact */}
                  <div className="p-4 rounded-xl bg-[#090d16] border border-[#1b2336] space-y-2">
                    <span className="text-[10px] uppercase font-bold tracking-wider text-neutral-500 block">
                      Partner / Owner Details
                    </span>
                    <div className="text-white font-bold flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-amber-400" />
                      <span>{h.ownerId?.name || "Hotel Manager"}</span>
                    </div>
                    <div className="text-neutral-400 flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5 text-neutral-500" />
                      <span>{h.ownerId?.email || "No email on file"}</span>
                    </div>
                    <div className="text-neutral-400 flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-neutral-500" />
                      <span>Desk: {h.contactPhone || h.ownerId?.phone}</span>
                    </div>
                  </div>

                  {/* Uploaded Documents List */}
                  <div className="md:col-span-2 p-4 rounded-xl bg-[#090d16] border border-[#1b2336] space-y-2.5">
                    <span className="text-[10px] uppercase font-bold tracking-wider text-neutral-500 block">
                      Submitted Compliance Documents ({h.documents?.length || 0})
                    </span>

                    {h.documents?.length === 0 ? (
                      <p className="text-neutral-500 italic py-2">
                        Partner has not uploaded documents yet.
                      </p>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {h.documents?.map((doc, idx) => (
                          <div
                            key={idx}
                            className="p-2.5 rounded-lg bg-[#121828] border border-[#20293d] flex items-center justify-between gap-2"
                          >
                            <div className="flex items-center gap-2 truncate">
                              <FileText className="w-4 h-4 text-amber-400 shrink-0" />
                              <span className="truncate font-semibold text-white">
                                {doc.name}
                              </span>
                            </div>

                            <a
                              href={doc.fileUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-2 py-0.5 rounded bg-blue-950 text-blue-300 hover:text-white border border-blue-800 text-[10px] font-bold flex items-center gap-0.5 shrink-0"
                            >
                              <span>Inspect</span>
                              <ExternalLink className="w-2.5 h-2.5" />
                            </a>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Verification Actions */}
                <div className="pt-3 border-t border-[#1e273e] flex flex-wrap items-center justify-between gap-3">
                  <div className="text-xs text-neutral-400">
                    {h.verificationNotes && (
                      <span>Notes: &quot;{h.verificationNotes}&quot;</span>
                    )}
                  </div>

                  <div className="flex items-center gap-2.5">
                    {h.verificationStatus !== "verified" && (
                      <button
                        disabled={actionLoading === h._id}
                        onClick={() => handleAction(h._id, "approve")}
                        className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 shadow-md cursor-pointer disabled:opacity-50"
                      >
                        <ShieldCheck className="w-4 h-4" />
                        <span>Approve & Verify Property</span>
                      </button>
                    )}

                    {h.verificationStatus !== "rejected" && (
                      <button
                        disabled={actionLoading === h._id}
                        onClick={() => handleAction(h._id, "reject")}
                        className="px-3.5 py-2 rounded-xl bg-rose-950 hover:bg-rose-900 text-rose-300 border border-rose-800 font-bold text-xs cursor-pointer disabled:opacity-50"
                      >
                        <XCircle className="w-4 h-4" />
                        <span>Reject Documents</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

