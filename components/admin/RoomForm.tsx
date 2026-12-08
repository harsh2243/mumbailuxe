"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { BedDouble, Save, ArrowLeft, AlertCircle, Plus, Trash2 } from "lucide-react";
import { DeviceFileUploader } from "@/components/ui/DeviceFileUploader";

interface HotelOption {
  _id: string;
  name: string;
}

interface RoomFormProps {
  initialData?: any;
  hotels: HotelOption[];
  preselectedHotelId?: string;
  isEditing?: boolean;
}

export function RoomForm({
  initialData,
  hotels,
  preselectedHotelId,
  isEditing = false,
}: RoomFormProps) {
  const router = useRouter();

  const [hotelId, setHotelId] = useState(
    initialData?.hotelId?._id || initialData?.hotelId || preselectedHotelId || hotels[0]?._id || ""
  );
  const [name, setName] = useState(initialData?.name || "");
  const [description, setDescription] = useState(initialData?.description || "");
  const [basePrice, setBasePrice] = useState(initialData?.basePrice || 4500);
  const [taxesPercent, setTaxesPercent] = useState(initialData?.taxesPercent || 12);
  const [maxGuests, setMaxGuests] = useState(initialData?.maxGuests || 2);
  const [bedType, setBedType] = useState(initialData?.bedType || "1 King Bed");
  const [sizeSqft, setSizeSqft] = useState(initialData?.sizeSqft || 350);
  const [totalRooms, setTotalRooms] = useState(initialData?.totalRooms || 5);
  const [isActive, setIsActive] = useState(initialData?.isActive ?? true);

  // Meal plans
  const standardMealPlans = ["Room Only", "Free Breakfast Included", "Breakfast & Dinner Included"];
  const [mealPlans, setMealPlans] = useState<string[]>(
    initialData?.mealPlans || ["Room Only", "Free Breakfast Included"]
  );

  // Photos
  const [photos, setPhotos] = useState<string[]>(
    initialData?.photos || [
      "https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=800&q=80",
    ]
  );
  const [newPhotoUrl, setNewPhotoUrl] = useState("");

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleToggleMeal = (plan: string) => {
    if (mealPlans.includes(plan)) {
      setMealPlans(mealPlans.filter((p) => p !== plan));
    } else {
      setMealPlans([...mealPlans, plan]);
    }
  };

  const handleAddPhoto = () => {
    if (!newPhotoUrl.trim()) return;
    setPhotos([...photos, newPhotoUrl.trim()]);
    setNewPhotoUrl("");
  };

  const handleRemovePhoto = (index: number) => {
    setPhotos(photos.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    const payload = {
      hotelId,
      name,
      description,
      basePrice,
      taxesPercent,
      maxGuests,
      bedType,
      sizeSqft,
      mealPlans,
      totalRooms,
      isActive,
      photos,
    };

    try {
      const url = isEditing
        ? `/api/admin/rooms/${initialData._id}`
        : "/api/admin/rooms";
      const method = isEditing ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Failed to save room");
        setIsLoading(false);
        return;
      }

      router.push(`/admin/rooms?hotelId=${hotelId}`);
      router.refresh();
    } catch {
      setError("An unexpected network error occurred.");
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-4xl">
      {error && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-xs text-red-300 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Main Details */}
      <div className="luxury-glass bg-[#111726] border border-[#232d44] p-4 sm:p-6 rounded-2xl space-y-4">
        <h3 className="text-base font-serif font-bold text-white flex items-center gap-2">
          <BedDouble className="w-4 h-4 text-amber-400" />
          Room Type & Pricing
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-neutral-300 mb-1">
              Select Hotel Property *
            </label>
            <select
              value={hotelId}
              onChange={(e) => setHotelId(e.target.value)}
              className="w-full bg-[#0a0e19] border border-[#242f47] rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400 cursor-pointer"
            >
              {hotels.map((h) => (
                <option key={h._id} value={h._id}>
                  {h.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-neutral-300 mb-1">
              Room Type / Name *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Deluxe Executive King Room"
              className="w-full bg-[#0a0e19] border border-[#242f47] rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-neutral-300 mb-1">
              Base Price per Night (₹ INR) *
            </label>
            <input
              type="number"
              required
              min={100}
              value={basePrice}
              onChange={(e) => setBasePrice(Number(e.target.value))}
              className="w-full bg-[#0a0e19] border border-[#242f47] rounded-xl px-3.5 py-2.5 text-xs text-amber-300 font-bold focus:outline-none focus:border-amber-400"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-neutral-300 mb-1">
              Taxes (GST %)
            </label>
            <input
              type="number"
              min={0}
              max={50}
              value={taxesPercent}
              onChange={(e) => setTaxesPercent(Number(e.target.value))}
              className="w-full bg-[#0a0e19] border border-[#242f47] rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-neutral-300 mb-1">
              Bed Configuration
            </label>
            <input
              type="text"
              value={bedType}
              onChange={(e) => setBedType(e.target.value)}
              placeholder="1 King Bed, 2 Twin Beds, etc."
              className="w-full bg-[#0a0e19] border border-[#242f47] rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-neutral-300 mb-1">
              Maximum Guests
            </label>
            <input
              type="number"
              min={1}
              max={10}
              value={maxGuests}
              onChange={(e) => setMaxGuests(Number(e.target.value))}
              className="w-full bg-[#0a0e19] border border-[#242f47] rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-neutral-300 mb-1">
              Room Size (sq. ft)
            </label>
            <input
              type="number"
              min={50}
              value={sizeSqft}
              onChange={(e) => setSizeSqft(Number(e.target.value))}
              className="w-full bg-[#0a0e19] border border-[#242f47] rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-neutral-300 mb-1">
              Total Room Units Available
            </label>
            <input
              type="number"
              min={1}
              value={totalRooms}
              onChange={(e) => setTotalRooms(Number(e.target.value))}
              className="w-full bg-[#0a0e19] border border-[#242f47] rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-neutral-300 mb-1">
              Room Description
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Spacious room featuring triple-glazed soundproofing, rain shower, and marble bathroom..."
              className="w-full bg-[#0a0e19] border border-[#242f47] rounded-xl p-3 text-xs text-white focus:outline-none focus:border-amber-400 leading-relaxed"
            />
          </div>
        </div>

        {/* Meal plans */}
        <div className="pt-2">
          <label className="block text-xs font-semibold text-neutral-300 mb-2">
            Meal Options Offered
          </label>
          <div className="flex flex-wrap gap-2">
            {standardMealPlans.map((plan) => {
              const isSelected = mealPlans.includes(plan);
              return (
                <button
                  key={plan}
                  type="button"
                  onClick={() => handleToggleMeal(plan)}
                  className={`px-3 py-1.5 rounded-lg border text-xs cursor-pointer ${
                    isSelected
                      ? "bg-amber-500/20 border-amber-500/40 text-amber-300 font-semibold"
                      : "bg-[#0a0e19] border-[#222a3d] text-neutral-400 hover:bg-[#121929]"
                  }`}
                >
                  {isSelected ? "✓ " : "+ "}
                  {plan}
                </button>
              );
            })}
          </div>
        </div>

        {/* Active status */}
        <div className="pt-2">
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="rounded border-neutral-700 bg-neutral-900 text-amber-500 focus:ring-0"
            />
            <span className="text-xs font-medium text-neutral-200">
              Active Room (Visible for booking on the website)
            </span>
          </label>
        </div>
      </div>

      {/* Photos */}
      <div className="luxury-glass bg-[#111726] border border-[#232d44] p-4 sm:p-6 rounded-2xl space-y-4">
        <h3 className="text-base font-serif font-bold text-white">Room Photos</h3>
        
        {/* Device Direct Upload */}
        <div className="p-3 bg-[#0a0e19] border border-[#242f47] rounded-xl space-y-2">
          <DeviceFileUploader
            label="Upload Room Photo from Phone / Laptop"
            value=""
            onChange={(uploadedUrl) => {
              if (uploadedUrl && !photos.includes(uploadedUrl)) {
                setPhotos([...photos, uploadedUrl]);
              }
            }}
            helperText="Capture with phone camera or select image from computer / phone gallery (JPG, PNG, WebP)"
          />
        </div>

        <div>
          <label className="block text-[11px] text-neutral-400 mb-1.5 font-medium">Or Add Image via URL:</label>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="url"
              value={newPhotoUrl}
              onChange={(e) => setNewPhotoUrl(e.target.value)}
              placeholder="Paste room photo image URL..."
              className="flex-1 bg-[#0a0e19] border border-[#242f47] rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
            />
            <button
              type="button"
              onClick={handleAddPhoto}
              className="px-4 py-2 rounded-xl bg-[#1d273f] hover:bg-amber-500/20 text-neutral-200 hover:text-amber-300 text-xs font-semibold border border-neutral-700 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add URL</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
          {photos.map((url, idx) => (
            <div
              key={url + idx}
              className="relative group rounded-xl overflow-hidden border border-[#27324b] bg-[#090d16]"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={url} alt="Room" className="w-full h-24 object-cover" />
              <button
                type="button"
                onClick={() => handleRemovePhoto(idx)}
                className="absolute top-2 right-2 p-1 rounded bg-black/70 text-red-400 hover:text-red-300 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Submit Buttons */}
      <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-4">
        <Link
          href={`/admin/rooms?hotelId=${hotelId}`}
          className="flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#141b2e] hover:bg-[#1a233b] text-neutral-300 text-xs font-semibold transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Cancel & Back</span>
        </Link>

        <button
          type="submit"
          disabled={isLoading}
          className="gold-gradient-btn px-6 py-3 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-amber-500/10 disabled:opacity-50"
        >
          <Save className="w-4 h-4" />
          <span>{isLoading ? "Saving Room..." : isEditing ? "Update Room" : "Save Room"}</span>
        </button>
      </div>
    </form>
  );
}

export default RoomForm;
