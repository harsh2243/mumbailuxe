"use client";

import { useState, useEffect } from "react";
import PartnerHeader from "@/components/partner/PartnerHeader";
import { DeviceFileUploader } from "@/components/ui/DeviceFileUploader";
import {
  Building2,
  MapPin,
  Phone,
  Save,
  CheckCircle,
  AlertCircle,
  Clock,
  Heart,
  ShieldCheck,
  Camera,
  Plus,
  Trash2,
} from "lucide-react";

export default function PartnerHotelProfilePage() {
  const [hotel, setHotel] = useState<any>(null);
  const [address, setAddress] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [shortDescription, setShortDescription] = useState("");
  const [fullDescription, setFullDescription] = useState("");
  const [checkInTime, setCheckInTime] = useState("12:00");
  const [checkOutTime, setCheckOutTime] = useState("11:00");
  const [coupleFriendly, setCoupleFriendly] = useState(true);
  const [coverPhoto, setCoverPhoto] = useState("");
  const [galleryPhotos, setGalleryPhotos] = useState<string[]>([]);

  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const fetchHotel = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/hotel-partner/hotel");
      const data = await res.json();
      if (res.ok && data.hotel) {
        setHotel(data.hotel);
        setAddress(data.hotel.address || "");
        setContactPhone(data.hotel.contactPhone || "");
        setShortDescription(data.hotel.shortDescription || "");
        setFullDescription(data.hotel.fullDescription || "");
        setCheckInTime(data.hotel.policies?.checkIn || "12:00");
        setCheckOutTime(data.hotel.policies?.checkOut || "11:00");
        setCoupleFriendly(data.hotel.policies?.coupleFriendly ?? true);

        // Load existing photos
        const existingCover = data.hotel.photos?.find((p: any) => p.isCover)?.url || data.hotel.photos?.[0]?.url || "";
        setCoverPhoto(existingCover);
        const existingOthers = data.hotel.photos?.filter((p: any) => !p.isCover && p.url !== existingCover).map((p: any) => p.url) || [];
        setGalleryPhotos(existingOthers.length > 0 ? existingOthers : ["", "", ""]);
      }
    } catch (err) {
      console.error("Failed to load hotel profile", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHotel();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setSuccessMsg("");
    setErrorMsg("");

    // Prepare photos array
    const photosArray = [];
    if (coverPhoto) {
      photosArray.push({
        url: coverPhoto,
        alt: `${hotel?.name || "Hotel"} Main Photo`,
        order: 0,
        isCover: true,
      });
    }
    galleryPhotos.forEach((url, idx) => {
      if (url && url !== coverPhoto) {
        photosArray.push({
          url,
          alt: `${hotel?.name || "Hotel"} Photo ${idx + 1}`,
          order: idx + 1,
          isCover: false,
        });
      }
    });

    try {
      const res = await fetch("/api/hotel-partner/hotel", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          address,
          contactPhone,
          shortDescription,
          fullDescription,
          photos: photosArray,
          policies: {
            checkIn: checkInTime,
            checkOut: checkOutTime,
            coupleFriendly,
          },
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Failed to update hotel profile.");
        setIsSaving(false);
        return;
      }

      setSuccessMsg("Hotel profile updated successfully!");
    } catch {
      setErrorMsg("Network error. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  if (!hotel && loading) {
    return <div className="p-8 text-slate-400">Loading hotel profile...</div>;
  }

  return (
    <div className="flex-1 flex flex-col">
      <PartnerHeader
        title="Hotel Profile & Policies"
        subtitle="Manage contact information, house policies, descriptions, and couple friendly badges"
        hotelName={hotel?.name || "My Hotel"}
        verificationStatus={hotel?.verificationStatus || "pending_verification"}
        hotelSlug={hotel?.slug}
      />

      <div className="p-4 sm:p-6 lg:p-8 space-y-4 sm:space-y-6 max-w-4xl">
        {successMsg && (
          <div className="p-3.5 rounded-xl bg-emerald-950/60 border border-emerald-800 text-xs text-emerald-300 flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        {errorMsg && (
          <div className="p-3.5 rounded-xl bg-rose-950/60 border border-rose-800 text-xs text-rose-300 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-6">
          {/* Card 1: Basic Information */}
          <div className="bg-[#0D1B2A] border border-[#1b2b40] p-4 sm:p-6 rounded-2xl space-y-4">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Building2 className="w-4 h-4 text-[#FBBF24]" />
              <span>Property Overview</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block text-xs font-bold text-slate-400 mb-1">
                  Property Name (Registered)
                </label>
                <input
                  type="text"
                  disabled
                  value={hotel?.name || ""}
                  className="w-full bg-[#142336]/60 border border-[#223650] rounded-xl px-3 py-2 text-slate-400 cursor-not-allowed font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 mb-1">
                  Locality / Area
                </label>
                <input
                  type="text"
                  disabled
                  value={hotel?.areaId?.name || "Mumbai"}
                  className="w-full bg-[#142336]/60 border border-[#223650] rounded-xl px-3 py-2 text-slate-400 cursor-not-allowed font-medium"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  Complete Address *
                </label>
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full bg-[#142336] border border-[#223650] rounded-xl px-3 py-2 text-white focus:outline-none focus:border-[#17428B] font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  Front Desk Contact Phone *
                </label>
                <input
                  type="tel"
                  required
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  className="w-full bg-[#142336] border border-[#223650] rounded-xl px-3 py-2 text-white focus:outline-none focus:border-[#17428B] font-medium"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  Short Description
                </label>
                <textarea
                  rows={2}
                  value={shortDescription}
                  onChange={(e) => setShortDescription(e.target.value)}
                  className="w-full bg-[#142336] border border-[#223650] rounded-xl px-3 py-2 text-white focus:outline-none focus:border-[#17428B] font-medium"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  Full Description & Guest Facilities
                </label>
                <textarea
                  rows={4}
                  value={fullDescription}
                  onChange={(e) => setFullDescription(e.target.value)}
                  className="w-full bg-[#142336] border border-[#223650] rounded-xl px-3 py-2 text-white focus:outline-none focus:border-[#17428B] font-medium"
                />
              </div>
            </div>
          </div>

          {/* Card 2: Property Photos Upload (Direct from Device) */}
          <div className="bg-[#0D1B2A] border border-[#1b2b40] p-6 rounded-2xl space-y-4">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Camera className="w-4 h-4 text-[#FBBF24]" />
              <span>Property Photos (Upload from Phone or Laptop)</span>
            </h2>
            <p className="text-xs text-slate-400">
              Upload real exterior, lobby, and building photos directly from your phone camera or laptop storage.
            </p>

            <div className="space-y-4">
              <DeviceFileUploader
                label="Primary Cover Photo (Exterior / Entrance) *"
                value={coverPhoto}
                onChange={(url) => setCoverPhoto(url)}
                helperText="This photo appears as the primary banner on the website."
              />

              <div className="space-y-2 pt-2 border-t border-[#1b2b40]">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-300">
                    Additional Property & Lobby Photos ({galleryPhotos.length})
                  </label>
                  <button
                    type="button"
                    onClick={() => setGalleryPhotos([...galleryPhotos, ""])}
                    className="text-xs text-amber-400 font-bold hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Another Photo Slot</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {galleryPhotos.map((photoUrl, idx) => {
                    const criteriaLabels = [
                      "Photo 2: Reception & Front Desk Lobby",
                      "Photo 3: Dining, Restaurant & Facilities",
                      "Photo 4: Building Facade & Exterior Angle",
                      `Photo ${idx + 2}: Additional Property Photo`,
                    ];
                    const slotTitle = idx < 3 ? criteriaLabels[idx] : `Photo ${idx + 2}: Additional Property Photo`;

                    return (
                      <div key={idx} className="relative bg-[#142336] p-3 rounded-2xl border border-[#223650] space-y-2">
                        <div className="flex items-center justify-between text-[11px] text-slate-300 font-semibold">
                          <span>{slotTitle}</span>
                          {galleryPhotos.length > 1 && (
                            <button
                              type="button"
                              onClick={() => setGalleryPhotos(galleryPhotos.filter((_, i) => i !== idx))}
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
                            const updated = [...galleryPhotos];
                            updated[idx] = url;
                            setGalleryPhotos(updated);
                          }}
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Card 3: Check-in/Out & Couple Policies */}
          <div className="bg-[#0D1B2A] border border-[#1b2b40] p-6 rounded-2xl space-y-4">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#FBBF24]" />
              <span>Policies & House Rules</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  Standard Check-In Time
                </label>
                <input
                  type="text"
                  value={checkInTime}
                  onChange={(e) => setCheckInTime(e.target.value)}
                  placeholder="12:00"
                  className="w-full bg-[#142336] border border-[#223650] rounded-xl px-3 py-2 text-white focus:outline-none focus:border-[#17428B] font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  Standard Check-Out Time
                </label>
                <input
                  type="text"
                  value={checkOutTime}
                  onChange={(e) => setCheckOutTime(e.target.value)}
                  placeholder="11:00"
                  className="w-full bg-[#142336] border border-[#223650] rounded-xl px-3 py-2 text-white focus:outline-none focus:border-[#17428B] font-medium"
                />
              </div>

              <div className="sm:col-span-2 pt-2 border-t border-[#1b2b40]">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={coupleFriendly}
                    onChange={(e) => setCoupleFriendly(e.target.checked)}
                    className="w-4 h-4 text-[#17428B] rounded border-slate-600 focus:ring-0"
                  />
                  <div>
                    <span className="text-xs font-bold text-white block">
                      100% Couple Friendly (Local Indian IDs Allowed)
                    </span>
                    <span className="text-[11px] text-slate-400">
                      Enables the green &quot;Couple Friendly&quot; badge and couples filter on public search.
                    </span>
                  </div>
                </label>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSaving}
            className="w-full py-3 rounded-xl bg-[#17428B] hover:bg-[#102C5E] text-white text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 shadow-md cursor-pointer transition-colors disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{isSaving ? "Saving Changes..." : "Save Hotel Profile"}</span>
          </button>
        </form>
      </div>
    </div>
  );
}

