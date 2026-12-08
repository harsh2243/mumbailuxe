"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { DeviceFileUploader } from "@/components/ui/DeviceFileUploader";
import { SUBCITIES, TRANSIT_STATIONS, METRO_CORRIDORS } from "@/lib/mumbaiLocations";
import {
  Building2,
  Save,
  ArrowLeft,
  Plus,
  Trash2,
  Image as ImageIcon,
  CheckCircle,
  AlertCircle,
  Sparkles,
} from "lucide-react";
import Link from "next/link";

interface AreaOption {
  _id: string;
  name: string;
  subcity?: string;
}

interface HotelFormProps {
  initialData?: any;
  areas: AreaOption[];
  isEditing?: boolean;
}

export function HotelForm({ initialData, areas, isEditing = false }: HotelFormProps) {
  const router = useRouter();

  const [name, setName] = useState(initialData?.name || "");
  const [slug, setSlug] = useState(initialData?.slug || "");
  const [subcity, setSubcity] = useState(initialData?.subcity || "Western Suburbs");
  const [areaId, setAreaId] = useState(initialData?.areaId?._id || initialData?.areaId || areas[0]?._id || "");
  const [nearestMetro, setNearestMetro] = useState(initialData?.nearestMetro || "");
  const [nearestStation, setNearestStation] = useState(initialData?.nearestStation || "");

  const filteredAreas = useMemo(() => {
    const list = areas.filter(
      (a) => !a.subcity || a.subcity.toLowerCase() === subcity.toLowerCase()
    );
    return list.length > 0 ? list : areas;
  }, [areas, subcity]);
  const [address, setAddress] = useState(initialData?.address || "");
  const [contactPhone, setContactPhone] = useState(initialData?.contactPhone || "+91 ");
  const [starRating, setStarRating] = useState(initialData?.starRating || 4);
  const [commissionPercent, setCommissionPercent] = useState(initialData?.commissionPercent || 20);
  const [startingPrice, setStartingPrice] = useState(initialData?.startingPrice || 3999);
  const [status, setStatus] = useState(initialData?.status || "published");
  const [isFeatured, setIsFeatured] = useState(initialData?.isFeatured || false);

  const [shortDescription, setShortDescription] = useState(initialData?.shortDescription || "");
  const [fullDescription, setFullDescription] = useState(initialData?.fullDescription || "");

  // Amenities
  const standardAmenities = [
    "Free High-Speed Wi-Fi",
    "Swimming Pool",
    "Spa & Wellness",
    "24/7 Room Service",
    "Free Airport T2 Shuttle",
    "Couple Friendly",
    "Valet Parking",
    "Restaurant & Bar",
    "Fitness Center",
    "Ocean View",
    "Bathtub",
    "Pet Friendly",
  ];
  const [amenities, setAmenities] = useState<string[]>(initialData?.amenities || ["Free High-Speed Wi-Fi", "Couple Friendly"]);

  // Policies
  const [checkIn, setCheckIn] = useState(initialData?.policies?.checkIn || "14:00");
  const [checkOut, setCheckOut] = useState(initialData?.policies?.checkOut || "11:00");
  const [cancellation, setCancellation] = useState(
    initialData?.policies?.cancellation || "Free cancellation up to 24 hours prior to check-in."
  );
  const [coupleFriendly, setCoupleFriendly] = useState(initialData?.policies?.coupleFriendly ?? true);
  const [idRequired, setIdRequired] = useState(
    initialData?.policies?.idRequired || "Valid Government ID required for all check-in guests."
  );

  // Photos
  const [photos, setPhotos] = useState<Array<{ url: string; alt: string; order: number; isCover: boolean }>>(
    initialData?.photos?.length > 0
      ? initialData.photos
      : [
          {
            url: "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80",
            alt: "Luxury Hotel Suite",
            order: 1,
            isCover: true,
          },
        ]
  );
  const [newPhotoUrl, setNewPhotoUrl] = useState("");

  // SEO
  const [metaTitle, setMetaTitle] = useState(initialData?.seo?.metaTitle || "");
  const [metaDescription, setMetaDescription] = useState(initialData?.seo?.metaDescription || "");

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleGenerateSlug = () => {
    const generated = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)+/g, "");
    setSlug(generated);
    if (!metaTitle) {
      setMetaTitle(`${name} | Luxury Handpicked Hotel Mumbai`);
    }
    if (!metaDescription && shortDescription) {
      setMetaDescription(shortDescription);
    }
  };

  const handleToggleAmenity = (item: string) => {
    if (amenities.includes(item)) {
      setAmenities(amenities.filter((a) => a !== item));
    } else {
      setAmenities([...amenities, item]);
    }
  };

  const handleAddPhoto = () => {
    if (!newPhotoUrl.trim()) return;
    setPhotos([
      ...photos,
      {
        url: newPhotoUrl.trim(),
        alt: `${name} photo`,
        order: photos.length + 1,
        isCover: photos.length === 0,
      },
    ]);
    setNewPhotoUrl("");
  };

  const handleRemovePhoto = (index: number) => {
    setPhotos(photos.filter((_, i) => i !== index));
  };

  const handleSetCover = (index: number) => {
    setPhotos(
      photos.map((p, i) => ({
        ...p,
        isCover: i === index,
      }))
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    const payload = {
      name,
      slug,
      city: "Mumbai",
      subcity,
      areaId,
      address,
      nearestMetro,
      nearestStation,
      contactPhone,
      starRating,
      commissionPercent,
      startingPrice,
      status,
      isFeatured,
      shortDescription,
      fullDescription,
      amenities,
      policies: {
        checkIn,
        checkOut,
        cancellation,
        coupleFriendly,
        idRequired,
        pets: false,
      },
      photos,
      seo: {
        metaTitle: metaTitle || `${name} | Hotels in Mumbai`,
        metaDescription: metaDescription || shortDescription,
      },
    };

    try {
      const url = isEditing
        ? `/api/admin/hotels/${initialData._id}`
        : "/api/admin/hotels";
      const method = isEditing ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Failed to save hotel");
        setIsLoading(false);
        return;
      }

      router.push("/admin/hotels");
      router.refresh();
    } catch {
      setError("An unexpected network error occurred.");
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8 max-w-5xl">
      {error && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-xs text-red-300 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* 1. Basic Details */}
      <div className="luxury-glass bg-[#111726] border border-[#232d44] p-4 sm:p-6 rounded-2xl space-y-4">
        <h3 className="text-base font-serif font-bold text-white flex items-center gap-2">
          <Building2 className="w-4 h-4 text-amber-400" />
          Basic Hotel Details
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-neutral-300 mb-1">
              Hotel Name *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. The Grand Starlight Mumbai Airport"
              className="w-full bg-[#0a0e19] border border-[#242f47] rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-semibold text-neutral-300">
                URL Slug *
              </label>
              <button
                type="button"
                onClick={handleGenerateSlug}
                className="text-[10px] text-amber-400 hover:underline"
              >
                Auto Generate
              </button>
            </div>
            <input
              type="text"
              required
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="the-grand-starlight-mumbai-airport"
              className="w-full bg-[#0a0e19] border border-[#242f47] rounded-xl px-3.5 py-2.5 text-xs text-white font-mono focus:outline-none focus:border-amber-400"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-neutral-300 mb-1">
              Subcity / Zone *
            </label>
            <select
              value={subcity}
              onChange={(e) => {
                const newSub = e.target.value;
                setSubcity(newSub);
                const matching = areas.find(
                  (a) => a.subcity?.toLowerCase() === newSub.toLowerCase()
                );
                if (matching) setAreaId(matching._id);
              }}
              className="w-full bg-[#0a0e19] border border-[#242f47] rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400 cursor-pointer font-bold text-amber-300"
            >
              {SUBCITIES.map((s) => (
                <option key={s.slug} value={s.name}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-neutral-300 mb-1">
              Mumbai Locality / Search Area ({filteredAreas.length}) *
            </label>
            <select
              value={areaId}
              onChange={(e) => setAreaId(e.target.value)}
              className="w-full bg-[#0a0e19] border border-[#242f47] rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400 cursor-pointer"
            >
              {filteredAreas.map((a) => (
                <option key={a._id} value={a._id}>
                  {a.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-neutral-300 mb-1">
              Nearest Metro Station (Optional)
            </label>
            <input
              type="text"
              value={nearestMetro}
              onChange={(e) => setNearestMetro(e.target.value)}
              placeholder="e.g. Airport Road Metro / Chakala Metro"
              className="w-full bg-[#0a0e19] border border-[#242f47] rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-neutral-300 mb-1">
              Nearest Railway Station / Airport (Optional)
            </label>
            <input
              type="text"
              value={nearestStation}
              onChange={(e) => setNearestStation(e.target.value)}
              placeholder="e.g. Andheri Railway Station / Mumbai Airport T2"
              className="w-full bg-[#0a0e19] border border-[#242f47] rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-neutral-300 mb-1">
              Internal Hotel Contact Phone (For Admin Confirmation Calls) *
            </label>
            <input
              type="text"
              required
              value={contactPhone}
              onChange={(e) => setContactPhone(e.target.value)}
              placeholder="+91 22 6677 8899"
              className="w-full bg-[#0a0e19] border border-[#242f47] rounded-xl px-3.5 py-2.5 text-xs text-white font-mono focus:outline-none focus:border-amber-400"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-neutral-300 mb-1">
              Complete Physical Address *
            </label>
            <input
              type="text"
              required
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Sahar Airport Road, Near T2 Terminal, Andheri East, Mumbai 400099"
              className="w-full bg-[#0a0e19] border border-[#242f47] rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400"
            />
          </div>
        </div>
      </div>

      {/* 2. Commercials & Commission */}
      <div className="luxury-glass bg-[#111726] border border-[#232d44] p-4 sm:p-6 rounded-2xl space-y-4">
        <h3 className="text-base font-serif font-bold text-white">
          Commercials, Commission & Rating
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-semibold text-neutral-300 mb-1">
              Commission Percent (%)
            </label>
            <input
              type="number"
              min="0"
              max="100"
              value={commissionPercent}
              onChange={(e) => setCommissionPercent(Number(e.target.value))}
              className="w-full bg-[#0a0e19] border border-[#242f47] rounded-xl px-3.5 py-2.5 text-xs text-amber-300 font-bold focus:outline-none focus:border-amber-400"
            />
            <span className="text-[10px] text-neutral-500 mt-1 block">Default 20%</span>
          </div>

          <div>
            <label className="block text-xs font-semibold text-neutral-300 mb-1">
              Starting Price (₹)
            </label>
            <input
              type="number"
              min="0"
              value={startingPrice}
              onChange={(e) => setStartingPrice(Number(e.target.value))}
              className="w-full bg-[#0a0e19] border border-[#242f47] rounded-xl px-3.5 py-2.5 text-xs text-amber-300 font-bold focus:outline-none focus:border-amber-400"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-neutral-300 mb-1">
              Star Rating (1-5)
            </label>
            <select
              value={starRating}
              onChange={(e) => setStarRating(Number(e.target.value))}
              className="w-full bg-[#0a0e19] border border-[#242f47] rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400 cursor-pointer"
            >
              <option value="5">5 Star Luxury</option>
              <option value="4">4 Star Premium</option>
              <option value="3">3 Star Boutique</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-neutral-300 mb-1">
              Catalog Status
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full bg-[#0a0e19] border border-[#242f47] rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400 cursor-pointer"
            >
              <option value="published">Published</option>
              <option value="draft">Draft (Hidden)</option>
              <option value="hidden">Hidden</option>
            </select>
          </div>
        </div>

        <div className="pt-2">
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={isFeatured}
              onChange={(e) => setIsFeatured(e.target.checked)}
              className="rounded border-neutral-700 bg-neutral-900 text-amber-500 focus:ring-0"
            />
            <span className="text-xs font-medium text-neutral-200">
              Display as Featured Hotel on Mumbai Homepage
            </span>
          </label>
        </div>
      </div>

      {/* 3. Descriptions */}
      <div className="luxury-glass bg-[#111726] border border-[#232d44] p-4 sm:p-6 rounded-2xl space-y-4">
        <h3 className="text-base font-serif font-bold text-white">Descriptions</h3>

        <div>
          <label className="block text-xs font-semibold text-neutral-300 mb-1">
            Short Description (Card Teaser &bull; max 300 chars) *
          </label>
          <textarea
            required
            rows={2}
            maxLength={300}
            value={shortDescription}
            onChange={(e) => setShortDescription(e.target.value)}
            placeholder="An oasis of five-star luxury situated 5 minutes from Mumbai Airport T2 with heated pool and 24/7 dining."
            className="w-full bg-[#0a0e19] border border-[#242f47] rounded-xl p-3 text-xs text-white focus:outline-none focus:border-amber-400 leading-relaxed"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-neutral-300 mb-1">
            Full Luxury Description (Hotel Detail Page) *
          </label>
          <textarea
            required
            rows={5}
            value={fullDescription}
            onChange={(e) => setFullDescription(e.target.value)}
            placeholder="Detailed narrative describing the hospitality experience, suites, dining options, location convenience..."
            className="w-full bg-[#0a0e19] border border-[#242f47] rounded-xl p-3 text-xs text-white focus:outline-none focus:border-amber-400 leading-relaxed"
          />
        </div>
      </div>

      {/* 4. Amenities Checklist */}
      <div className="luxury-glass bg-[#111726] border border-[#232d44] p-4 sm:p-6 rounded-2xl space-y-3">
        <h3 className="text-base font-serif font-bold text-white">
          Verified Amenities
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {standardAmenities.map((item) => {
            const isChecked = amenities.includes(item);
            return (
              <button
                key={item}
                type="button"
                onClick={() => handleToggleAmenity(item)}
                className={`flex items-center gap-2 p-2.5 rounded-xl border text-xs text-left transition-colors cursor-pointer ${
                  isChecked
                    ? "bg-amber-500/15 border-amber-500/40 text-amber-300 font-semibold"
                    : "bg-[#0a0e19] border-[#222a3d] text-neutral-400 hover:bg-[#121929]"
                }`}
              >
                <span className={`w-3.5 h-3.5 rounded flex items-center justify-center text-[10px] ${
                  isChecked ? "bg-amber-400 text-neutral-950 font-bold" : "border border-neutral-600"
                }`}>
                  {isChecked ? "✓" : ""}
                </span>
                <span>{item}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 5. Photos Management (Upload from Phone or Laptop) */}
      <div className="luxury-glass bg-[#111726] border border-[#232d44] p-6 rounded-2xl space-y-4">
        <h3 className="text-base font-serif font-bold text-white flex items-center gap-2">
          <ImageIcon className="w-4 h-4 text-amber-400" />
          <span>Photo Gallery (Upload Directly from Phone or Laptop)</span>
        </h3>
        <p className="text-xs text-neutral-400">
          Upload authentic exterior, lobby, and room photos directly from your phone camera or laptop storage.
        </p>

        <DeviceFileUploader
          label="Upload New Property Photo"
          value=""
          onChange={(uploadedUrl) => {
            if (uploadedUrl) {
              setPhotos((prev) => [
                ...prev,
                {
                  url: uploadedUrl,
                  alt: `${name || "Hotel"} Photo`,
                  order: prev.length + 1,
                  isCover: prev.length === 0,
                },
              ]);
            }
          }}
          helperText="Select a photo from your device. It will immediately appear in the gallery below."
        />

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
          {photos.map((photo, index) => (
            <div
              key={photo.url + index}
              className="relative group rounded-xl overflow-hidden border border-[#27324b] bg-[#090d16]"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={photo.url}
                alt={photo.alt}
                className="w-full h-28 object-cover"
              />
              <div className="p-2 bg-[#0d121f] flex items-center justify-between text-[10px]">
                <button
                  type="button"
                  onClick={() => handleSetCover(index)}
                  className={`font-semibold cursor-pointer ${
                    photo.isCover ? "text-amber-400 font-bold" : "text-neutral-500 hover:text-neutral-300"
                  }`}
                >
                  {photo.isCover ? "★ Cover" : "Make Cover"}
                </button>
                <button
                  type="button"
                  onClick={() => handleRemovePhoto(index)}
                  className="text-red-400 hover:text-red-300 cursor-pointer"
                  title="Delete photo"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 6. SEO Metadata */}
      <div className="luxury-glass bg-[#111726] border border-[#232d44] p-4 sm:p-6 rounded-2xl space-y-4">
        <h3 className="text-base font-serif font-bold text-white">
          SEO & Google Search Meta
        </h3>

        <div>
          <label className="block text-xs font-semibold text-neutral-300 mb-1">
            Meta Title (Target: 50-60 characters)
          </label>
          <input
            type="text"
            value={metaTitle}
            onChange={(e) => setMetaTitle(e.target.value)}
            placeholder="e.g. The Grand Starlight Mumbai Airport | 5-Star Hotel near T2"
            className="w-full bg-[#0a0e19] border border-[#242f47] rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-neutral-300 mb-1">
            Meta Description (Target: 140-160 characters)
          </label>
          <textarea
            rows={2}
            value={metaDescription}
            onChange={(e) => setMetaDescription(e.target.value)}
            placeholder="Compelling snippet for Google search results..."
            className="w-full bg-[#0a0e19] border border-[#242f47] rounded-xl p-3 text-xs text-white focus:outline-none focus:border-amber-400 leading-relaxed"
          />
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-4">
        <Link
          href="/admin/hotels"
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
          <span>{isLoading ? "Saving Hotel..." : isEditing ? "Update Hotel" : "Save & Publish Hotel"}</span>
        </button>
      </div>
    </form>
  );
}

export default HotelForm;
