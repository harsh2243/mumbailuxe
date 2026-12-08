"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import PartnerHeader from "@/components/partner/PartnerHeader";
import { DeviceFileUploader } from "@/components/ui/DeviceFileUploader";
import { formatINR } from "@/lib/utils";
import {
  BedDouble,
  Plus,
  Edit2,
  Trash2,
  Clock,
  Sparkles,
  Check,
  X,
  Users,
  Save,
  AlertCircle,
  CheckCircle,
  Lock,
  FileCheck,
  Camera,
  Image as ImageIcon,
} from "lucide-react";

interface RoomItem {
  _id: string;
  name: string;
  description: string;
  bedType: string;
  maxGuests: number;
  sizeSqft: number;
  basePrice: number;
  taxesPercent: number;
  totalRooms: number;
  isActive: boolean;
  photos?: string[];
  hourlyPrices?: {
    hours3?: number | null;
    hours4?: number | null;
    hours5?: number | null;
    hours6?: number | null;
    hours12?: number | null;
  };
}

export default function PartnerRoomsPage() {
  const [rooms, setRooms] = useState<RoomItem[]>([]);
  const [hotelName, setHotelName] = useState<string>("My Hotel");
  const [verificationStatus, setVerificationStatus] = useState<string>("pending_verification");
  const [hotelSlug, setHotelSlug] = useState<string>("");
  const [loading, setLoading] = useState(true);

  // Edit / Add Room state
  const [editingRoom, setEditingRoom] = useState<RoomItem | null>(null);
  const [isNewRoom, setIsNewRoom] = useState(false);
  const [formName, setFormName] = useState("");
  const [formBasePrice, setFormBasePrice] = useState<number>(2499);
  const [formTotalRooms, setFormTotalRooms] = useState<number>(5);
  const [formBedType, setFormBedType] = useState("1 King Bed");
  const [formMaxGuests, setFormMaxGuests] = useState(2);
  const [formSizeSqft, setFormSizeSqft] = useState(280);
  const [formPhotos, setFormPhotos] = useState<string[]>([""]);

  // Hourly Prices state
  const [hours3Price, setHours3Price] = useState<string>("");
  const [hours4Price, setHours4Price] = useState<string>("");
  const [hours5Price, setHours5Price] = useState<string>("");
  const [hours6Price, setHours6Price] = useState<string>("");
  const [hours12Price, setHours12Price] = useState<string>("");

  const [isSaving, setIsSaving] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState("");
  const [feedbackError, setFeedbackError] = useState("");

  const fetchData = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/hotel-partner/rooms");
      const data = await res.json();
      if (res.ok) {
        setRooms(data.rooms || []);
      }

      const hotelRes = await fetch("/api/hotel-partner/hotel");
      const hotelData = await hotelRes.json();
      if (hotelRes.ok && hotelData.hotel) {
        setHotelName(hotelData.hotel.name);
        setVerificationStatus(hotelData.hotel.verificationStatus || "pending_verification");
        setHotelSlug(hotelData.hotel.slug);
      }
    } catch (err) {
      console.error("Failed to load rooms", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      if (params.get("add") === "true") {
        openAddModal();
      }
    }
  }, []);

  const openAddModal = () => {
    setIsNewRoom(true);
    setEditingRoom({} as any);
    setFormName("Executive King Suite");
    setFormBasePrice(2499);
    setFormTotalRooms(5);
    setFormBedType("1 King Bed");
    setFormMaxGuests(2);
    setFormSizeSqft(320);
    setFormPhotos(["", ""]);

    // Auto default hourly rates based on 2499
    setHours3Price(String(Math.round(2499 * 0.45)));
    setHours4Price(String(Math.round(2499 * 0.55)));
    setHours5Price(String(Math.round(2499 * 0.65)));
    setHours6Price(String(Math.round(2499 * 0.75)));
    setHours12Price(String(Math.round(2499 * 0.88)));

    setFeedbackMsg("");
    setFeedbackError("");
  };

  const openEditModal = (room: RoomItem) => {
    setIsNewRoom(false);
    setEditingRoom(room);
    setFormName(room.name);
    setFormBasePrice(room.basePrice);
    setFormTotalRooms(room.totalRooms || 5);
    setFormBedType(room.bedType || "1 King Bed");
    setFormMaxGuests(room.maxGuests || 2);
    setFormSizeSqft(room.sizeSqft || 280);

    const existingPhotos = room.photos && room.photos.length > 0 ? [...room.photos] : [""];
    setFormPhotos(existingPhotos);

    setHours3Price(
      room.hourlyPrices?.hours3 ? String(room.hourlyPrices.hours3) : String(Math.round(room.basePrice * 0.45))
    );
    setHours4Price(
      room.hourlyPrices?.hours4 ? String(room.hourlyPrices.hours4) : String(Math.round(room.basePrice * 0.55))
    );
    setHours5Price(
      room.hourlyPrices?.hours5 ? String(room.hourlyPrices.hours5) : String(Math.round(room.basePrice * 0.65))
    );
    setHours6Price(
      room.hourlyPrices?.hours6 ? String(room.hourlyPrices.hours6) : String(Math.round(room.basePrice * 0.75))
    );
    setHours12Price(
      room.hourlyPrices?.hours12 ? String(room.hourlyPrices.hours12) : String(Math.round(room.basePrice * 0.88))
    );

    setFeedbackMsg("");
    setFeedbackError("");
  };

  const handleSaveRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setFeedbackMsg("");
    setFeedbackError("");

    const cleanPhotos = formPhotos.filter((p) => p && p.trim().length > 0);

    const payload = {
      name: formName,
      basePrice: Number(formBasePrice),
      totalRooms: Number(formTotalRooms),
      bedType: formBedType,
      maxGuests: Number(formMaxGuests),
      sizeSqft: Number(formSizeSqft),
      photos: cleanPhotos,
      hourlyPrices: {
        hours3: hours3Price ? Number(hours3Price) : null,
        hours4: hours4Price ? Number(hours4Price) : null,
        hours5: hours5Price ? Number(hours5Price) : null,
        hours6: hours6Price ? Number(hours6Price) : null,
        hours12: hours12Price ? Number(hours12Price) : null,
      },
    };

    try {
      const url = isNewRoom
        ? "/api/hotel-partner/rooms"
        : `/api/hotel-partner/rooms/${editingRoom?._id}`;
      const method = isNewRoom ? "POST" : "PUT";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        setFeedbackError(data.error || "Failed to save room details.");
        setIsSaving(false);
        return;
      }

      setFeedbackMsg("Room tariffs & photos updated successfully!");
      await fetchData();
      setTimeout(() => {
        setEditingRoom(null);
      }, 1000);
    } catch {
      setFeedbackError("Network error. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteRoom = async (id: string) => {
    if (!confirm("Are you sure you want to delete this room type?")) return;

    try {
      const res = await fetch(`/api/hotel-partner/rooms/${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        await fetchData();
      }
    } catch (err) {
      console.error("Delete room error", err);
    }
  };

  const isVerified = verificationStatus === "verified";

  return (
    <div className="flex-1 flex flex-col">
      <PartnerHeader
        title="Rooms Inventory & Pricing Control"
        subtitle="Manage overnight room tariffs and configure hourly stay rates (3h, 4h, 5h, 6h, 12h)"
        hotelName={hotelName}
        verificationStatus={verificationStatus as any}
        hotelSlug={hotelSlug}
      />

      <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl">
        {/* Verification Notice: Shown when pending, but doesn't block room configuration */}
        {!isVerified && (
          <div className="p-4 sm:p-5 rounded-2xl bg-amber-950/30 border border-amber-500/40 text-amber-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-lg">
            <div className="flex items-start gap-3">
              <div className="p-2.5 rounded-xl bg-amber-500/20 text-amber-400 shrink-0">
                <Clock className="w-5 h-5 animate-pulse" />
              </div>
              <div className="space-y-1">
                <h3 className="font-bold text-white text-sm">
                  Property Verification In Progress
                </h3>
                <p className="text-xs text-amber-300 leading-relaxed max-w-2xl">
                  You can configure your room categories, upload photos, and set overnight and hourly tariffs right now so your hotel is ready to welcome guests immediately once documents are approved.
                </p>
              </div>
            </div>

            <Link
              href="/hotel-partner/documents"
              className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs uppercase tracking-wider shrink-0 flex items-center gap-1.5 shadow-md"
            >
              <FileCheck className="w-4 h-4" />
              <span>Document Status</span>
            </Link>
          </div>
        )}

        {/* Top Control Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-white">
              Room Categories ({rooms.length})
            </h2>
            <p className="text-xs text-slate-400">
              Customize overnight tariffs and configure hourly stay microstay prices anytime.
            </p>
          </div>

          <button
            onClick={openAddModal}
            className="gold-gradient-bg text-neutral-950 px-4 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 shadow-md cursor-pointer shrink-0 hover:opacity-95 transition-transform hover:scale-[1.02]"
          >
            <Plus className="w-4 h-4" />
            <span>+ Add New Room Type</span>
          </button>
        </div>

        {/* Rooms Table */}
        <div className="bg-[#0D1B2A] border border-[#1b2b40] rounded-2xl overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs min-w-[700px]">
              <thead className="bg-[#142336] text-slate-400 uppercase text-[10px] font-bold tracking-wider">
                <tr>
                  <th className="py-3.5 px-4">Room Category & Photos</th>
                  <th className="py-3.5 px-4">Overnight Rate</th>
                  <th className="py-3.5 px-4">3 Hours Slot</th>
                  <th className="py-3.5 px-4">4 Hours Slot</th>
                  <th className="py-3.5 px-4">6 Hours Slot</th>
                  <th className="py-3.5 px-4 text-center">Available Units</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1b2b40]">
                {rooms.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-slate-400">
                      <div className="max-w-md mx-auto space-y-3">
                        <div className="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-400 border border-amber-500/20 flex items-center justify-center mx-auto">
                          <BedDouble className="w-6 h-6" />
                        </div>
                        <p className="text-sm font-semibold text-white">No room categories added yet</p>
                        <p className="text-xs text-slate-400">
                          Add Deluxe, Executive, Suite, or standard rooms with your desired pricing.
                        </p>
                        <button
                          onClick={openAddModal}
                          className="gold-gradient-bg text-neutral-950 px-4 py-2 rounded-xl font-bold text-xs uppercase tracking-wider inline-flex items-center gap-1.5 shadow-md hover:opacity-95 cursor-pointer"
                        >
                          <Plus className="w-4 h-4" />
                          <span>+ Add Your First Room Type</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ) : (
                  rooms.map((room) => {
                    const h3 = room.hourlyPrices?.hours3 || Math.round(room.basePrice * 0.45);
                    const h4 = room.hourlyPrices?.hours4 || Math.round(room.basePrice * 0.55);
                    const h6 = room.hourlyPrices?.hours6 || Math.round(room.basePrice * 0.75);
                    const roomPhotos = room.photos || [];

                    return (
                      <tr key={room._id} className="hover:bg-[#112240] transition-colors">
                        <td className="py-4 px-4 font-bold text-white">
                          <div className="flex items-start gap-3">
                            {/* Photo thumbnails strip */}
                            <div className="flex items-center -space-x-3 shrink-0">
                              {roomPhotos.length > 0 ? (
                                roomPhotos.slice(0, 3).map((p, pIdx) => (
                                  <div
                                    key={pIdx}
                                    className="relative w-12 h-10 rounded-lg overflow-hidden border-2 border-[#142336] shadow-sm bg-neutral-800"
                                  >
                                    <Image
                                      src={p}
                                      alt={`Room photo ${pIdx + 1}`}
                                      fill
                                      className="object-cover"
                                    />
                                  </div>
                                ))
                              ) : (
                                <div className="w-12 h-10 rounded-lg bg-blue-900/40 text-blue-400 flex items-center justify-center border border-blue-800/40">
                                  <BedDouble className="w-5 h-5" />
                                </div>
                              )}
                            </div>

                            <div>
                              <div className="flex items-center gap-1.5">
                                <span>{room.name}</span>
                                <span className="text-[10px] text-amber-400 font-normal">
                                  ({roomPhotos.length} {roomPhotos.length === 1 ? "Photo" : "Photos"})
                                </span>
                              </div>
                              <div className="text-[11px] text-slate-400 font-normal mt-0.5">
                                {room.bedType} &bull; Up to {room.maxGuests} Guests &bull; {room.sizeSqft} sq.ft
                              </div>
                            </div>
                          </div>
                        </td>

                        <td className="py-4 px-4">
                          <span className="text-sm font-black text-white block">
                            {formatINR(room.basePrice)}
                          </span>
                          <span className="text-[10px] text-slate-400">per night</span>
                        </td>

                        <td className="py-4 px-4">
                          <span className="text-xs font-bold text-amber-300 block">
                            {formatINR(h3)}
                          </span>
                          <span className="text-[10px] text-slate-400">3h micro-stay</span>
                        </td>

                        <td className="py-4 px-4">
                          <span className="text-xs font-bold text-amber-300 block">
                            {formatINR(h4)}
                          </span>
                          <span className="text-[10px] text-slate-400">4h micro-stay</span>
                        </td>

                        <td className="py-4 px-4">
                          <span className="text-xs font-bold text-amber-300 block">
                            {formatINR(h6)}
                          </span>
                          <span className="text-[10px] text-slate-400">6h micro-stay</span>
                        </td>

                        <td className="py-4 px-4 text-center font-bold text-white">
                          <span className="px-2.5 py-1 rounded-lg bg-[#142336] border border-[#223650]">
                            {room.totalRooms} Rooms
                          </span>
                        </td>

                        <td className="py-4 px-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => openEditModal(room)}
                              className="px-3 py-1.5 rounded-lg bg-[#142336] hover:bg-[#1b2b40] text-amber-300 text-xs font-bold flex items-center gap-1 transition-colors cursor-pointer border border-[#223650]"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                              <span>Update & Photos</span>
                            </button>
                            <button
                              onClick={() => handleDeleteRoom(room._id)}
                              className="p-1.5 rounded-lg hover:bg-rose-950/40 text-slate-500 hover:text-rose-400 transition-colors cursor-pointer"
                              title="Delete room"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Edit / Add Room Pricing Modal */}
      {editingRoom && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="bg-[#0D1B2A] border border-[#1b2b40] rounded-2xl w-full max-w-2xl max-h-[92dvh] overflow-y-auto p-4 sm:p-6 space-y-4 sm:space-y-5 text-white shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-[#1b2b40]">
              <div className="flex items-center gap-2">
                <BedDouble className="w-5 h-5 text-[#FBBF24]" />
                <h3 className="font-bold text-base">
                  {isNewRoom ? "Add New Room Category" : `Update ${editingRoom.name}`}
                </h3>
              </div>
              <button
                onClick={() => setEditingRoom(null)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {feedbackMsg && (
              <div className="p-3 rounded-xl bg-emerald-950/60 border border-emerald-800 text-xs text-emerald-300 flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>{feedbackMsg}</span>
              </div>
            )}

            {feedbackError && (
              <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-800 text-xs text-rose-300 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                <span>{feedbackError}</span>
              </div>
            )}

            <form onSubmit={handleSaveRoom} className="space-y-5">
              {/* Basic Room Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="sm:col-span-2">
                  <label className="block font-bold text-slate-300 mb-1">
                    Room Type Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="e.g. Deluxe King Suite"
                    className="w-full bg-[#142336] border border-[#223650] rounded-xl px-3 py-2 text-white focus:outline-none focus:border-[#17428B] font-medium"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-300 mb-1">
                    Overnight Tariff (₹ / Night) *
                  </label>
                  <input
                    type="number"
                    required
                    min={500}
                    value={formBasePrice}
                    onChange={(e) => setFormBasePrice(Number(e.target.value))}
                    className="w-full bg-[#142336] border border-[#223650] rounded-xl px-3 py-2 text-white font-bold focus:outline-none focus:border-[#17428B]"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-300 mb-1">
                    Total Inventory Rooms *
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={formTotalRooms}
                    onChange={(e) => setFormTotalRooms(Number(e.target.value))}
                    className="w-full bg-[#142336] border border-[#223650] rounded-xl px-3 py-2 text-white font-bold focus:outline-none focus:border-[#17428B]"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-300 mb-1">
                    Bed Configuration
                  </label>
                  <select
                    value={formBedType}
                    onChange={(e) => setFormBedType(e.target.value)}
                    className="w-full bg-[#142336] border border-[#223650] rounded-xl px-3 py-2 text-white focus:outline-none focus:border-[#17428B]"
                  >
                    <option value="1 King Bed">1 King Bed</option>
                    <option value="1 Queen Bed">1 Queen Bed</option>
                    <option value="2 Twin Beds">2 Twin Beds</option>
                    <option value="1 Double Bed">1 Double Bed</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-300 mb-1">
                    Room Size (Sq. Ft)
                  </label>
                  <input
                    type="number"
                    value={formSizeSqft}
                    onChange={(e) => setFormSizeSqft(Number(e.target.value))}
                    className="w-full bg-[#142336] border border-[#223650] rounded-xl px-3 py-2 text-white focus:outline-none focus:border-[#17428B]"
                  />
                </div>
              </div>

              {/* Multiple Room Photos Upload Section */}
              <div className="p-4 bg-[#112240] border border-[#1b345d] rounded-2xl space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                      <Camera className="w-4 h-4 text-amber-400" />
                      <span>Multiple Room Photos ({formPhotos.filter(Boolean).length} Uploaded)</span>
                    </h4>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Upload photos directly from your phone camera or laptop (Bed view, Washroom, Balcony).
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setFormPhotos([...formPhotos, ""])}
                    className="text-xs text-amber-400 font-bold hover:underline flex items-center gap-1 cursor-pointer bg-amber-500/10 px-2.5 py-1 rounded-lg border border-amber-500/30"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>+ Add Another Photo Slot</span>
                  </button>
                </div>

                <div className="space-y-3 pt-1">
                  {formPhotos.map((photoUrl, idx) => {
                    const slotLabels = [
                      "Photo 1: Master Bed & Suite View (Primary Cover Photo) *",
                      "Photo 2: Bathroom & Shower View",
                      "Photo 3: Room Balcony / Window View",
                      `Photo ${idx + 1}: Additional Room Interior`,
                    ];
                    const labelText = idx < 3 ? slotLabels[idx] : `Photo ${idx + 1}: Additional Room Interior`;

                    return (
                      <div
                        key={idx}
                        className="bg-[#142336] p-3 rounded-xl border border-[#223650] space-y-2"
                      >
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="font-semibold text-slate-300">{labelText}</span>
                          {formPhotos.length > 1 && (
                            <button
                              type="button"
                              onClick={() =>
                                setFormPhotos(formPhotos.filter((_, i) => i !== idx))
                              }
                              className="text-red-400 hover:text-red-300 flex items-center gap-1 cursor-pointer"
                            >
                              <Trash2 className="w-3 h-3" />
                              <span>Remove</span>
                            </button>
                          )}
                        </div>

                        <DeviceFileUploader
                          label=""
                          value={photoUrl}
                          onChange={(url) => {
                            const updated = [...formPhotos];
                            updated[idx] = url;
                            setFormPhotos(updated);
                          }}
                        />
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Hourly Stays Configuration (FabHotels 3hr, 4hr, 5hr, 6hr, 12hr) */}
              <div className="p-4 bg-amber-950/30 border border-amber-600/40 rounded-2xl space-y-3">
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#FBBF24]">
                  <Clock className="w-4 h-4 text-[#FBBF24]" />
                  <span>Configure Hourly Stays Pricing (₹)</span>
                </div>
                <p className="text-[11px] text-amber-200/80">
                  Specify tariffs for guests booking short micro-stays. Leave blank to use standard discount percentages.
                </p>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-1">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                      3 Hours Price (₹)
                    </label>
                    <input
                      type="number"
                      placeholder="e.g. 1199"
                      value={hours3Price}
                      onChange={(e) => setHours3Price(e.target.value)}
                      className="w-full bg-[#142336] border border-[#223650] rounded-xl px-3 py-1.5 text-xs text-amber-300 font-bold focus:outline-none focus:border-amber-400"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                      4 Hours Price (₹)
                    </label>
                    <input
                      type="number"
                      placeholder="e.g. 1499"
                      value={hours4Price}
                      onChange={(e) => setHours4Price(e.target.value)}
                      className="w-full bg-[#142336] border border-[#223650] rounded-xl px-3 py-1.5 text-xs text-amber-300 font-bold focus:outline-none focus:border-amber-400"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                      5 Hours Price (₹)
                    </label>
                    <input
                      type="number"
                      placeholder="e.g. 1699"
                      value={hours5Price}
                      onChange={(e) => setHours5Price(e.target.value)}
                      className="w-full bg-[#142336] border border-[#223650] rounded-xl px-3 py-1.5 text-xs text-amber-300 font-bold focus:outline-none focus:border-amber-400"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                      6 Hours Price (₹)
                    </label>
                    <input
                      type="number"
                      placeholder="e.g. 1899"
                      value={hours6Price}
                      onChange={(e) => setHours6Price(e.target.value)}
                      className="w-full bg-[#142336] border border-[#223650] rounded-xl px-3 py-1.5 text-xs text-amber-300 font-bold focus:outline-none focus:border-amber-400"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                      12 Hours Price (₹)
                    </label>
                    <input
                      type="number"
                      placeholder="e.g. 2199"
                      value={hours12Price}
                      onChange={(e) => setHours12Price(e.target.value)}
                      className="w-full bg-[#142336] border border-[#223650] rounded-xl px-3 py-1.5 text-xs text-amber-300 font-bold focus:outline-none focus:border-amber-400"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-2 flex gap-3">
                <button
                  type="button"
                  onClick={() => setEditingRoom(null)}
                  className="w-1/2 py-2.5 rounded-xl border border-slate-600 text-slate-300 text-xs font-bold hover:bg-slate-800 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="w-1/2 py-2.5 rounded-xl gold-gradient-bg text-neutral-950 text-xs font-bold flex items-center justify-center gap-1.5 shadow-md disabled:opacity-50 hover:opacity-95 transition-transform"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{isSaving ? "Saving..." : "Save Room & Photos"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

