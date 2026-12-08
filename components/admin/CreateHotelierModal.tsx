"use client";

import { useState, useEffect } from "react";
import {
  X,
  Building2,
  KeyRound,
  UserPlus,
  Mail,
  Phone,
  MapPin,
  CheckCircle2,
  AlertCircle,
  Copy,
  Eye,
  EyeOff,
  Sparkles,
  Percent,
} from "lucide-react";
import { validateIndianMobileNumber } from "@/lib/utils";

interface HotelOption {
  _id: string;
  name: string;
  slug: string;
  areaName?: string;
  contactPhone?: string;
}

interface CreateHotelierModalProps {
  isOpen: boolean;
  onClose: () => void;
  preselectedHotelId?: string;
  preselectedHotelName?: string;
  onSuccess?: () => void;
}

export function CreateHotelierModal({
  isOpen,
  onClose,
  preselectedHotelId,
  preselectedHotelName,
  onSuccess,
}: CreateHotelierModalProps) {
  const [mode, setMode] = useState<"existing" | "new">(
    preselectedHotelId ? "existing" : "new"
  );
  const [existingHotels, setExistingHotels] = useState<HotelOption[]>([]);
  const [selectedHotelId, setSelectedHotelId] = useState(preselectedHotelId || "");

  const [formData, setFormData] = useState({
    hotelName: preselectedHotelName || "",
    ownerName: "",
    email: "",
    phone: "",
    password: "",
    areaName: "Andheri East",
    address: "",
    commissionPercent: 20,
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [createdCredentials, setCreatedCredentials] = useState<{
    hotelName: string;
    email: string;
    password?: string;
  } | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (preselectedHotelId) {
      setSelectedHotelId(preselectedHotelId);
      setMode("existing");
    }
    if (preselectedHotelName) {
      setFormData((prev) => ({ ...prev, hotelName: preselectedHotelName }));
    }
  }, [preselectedHotelId, preselectedHotelName]);

  // Fetch hotels for dropdown
  useEffect(() => {
    if (isOpen) {
      fetch("/api/admin/verifications")
        .then((res) => res.json())
        .then((data) => {
          if (data.hotels) {
            setExistingHotels(
              data.hotels.map((h: any) => ({
                _id: h._id,
                name: h.name,
                slug: h.slug,
                areaName: h.areaId?.name,
                contactPhone: h.contactPhone,
              }))
            );
          }
        })
        .catch((err) => console.error("Failed to load hotels list:", err));
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const generatePassword = () => {
    const chars =
      "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$%&*";
    let pass = "";
    for (let i = 0; i < 12; i++) {
      pass += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setFormData((prev) => ({ ...prev, password: pass }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const phoneCheck = validateIndianMobileNumber(formData.phone);
      if (!phoneCheck.isValid) {
        throw new Error(phoneCheck.error || "Please enter a valid 10-digit mobile number for the hotelier.");
      }

      const payload: any = {
        ownerName: formData.ownerName,
        email: formData.email,
        phone: phoneCheck.formatted || formData.phone,
        password: formData.password,
        commissionPercent: formData.commissionPercent,
      };

      if (mode === "existing") {
        if (!selectedHotelId) {
          throw new Error("Please select an existing hotel property from the dropdown.");
        }
        payload.existingHotelId = selectedHotelId;
        const hotelObj = existingHotels.find((h) => h._id === selectedHotelId);
        payload.hotelName = hotelObj?.name || formData.hotelName;
      } else {
        if (!formData.hotelName) {
          throw new Error("Please enter the hotel property name.");
        }
        payload.hotelName = formData.hotelName;
        payload.areaName = formData.areaName;
        payload.address = formData.address;
      }

      const res = await fetch("/api/admin/partners/create-account", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to create hotelier account");
      }

      const assignedHotelName =
        mode === "existing"
          ? existingHotels.find((h) => h._id === selectedHotelId)?.name ||
            formData.hotelName
          : formData.hotelName;

      setCreatedCredentials({
        hotelName: assignedHotelName,
        email: formData.email,
        password: formData.password,
      });

      if (onSuccess) onSuccess();
    } catch (err: any) {
      setError(err.message || "Failed to create partner hotelier account");
    } finally {
      setLoading(false);
    }
  };

  const handleCopyWhatsApp = () => {
    if (!createdCredentials) return;
    const msg = `🏨 *Welcome to Mumbai Luxe Hotel Partner Portal!*\n\nHere are your authorized Hotel Partner Login Credentials:\n\n• *Hotel Property:* ${createdCredentials.hotelName}\n• *Login ID (Email):* ${createdCredentials.email}\n• *Initial Password:* ${createdCredentials.password}\n• *Portal Login URL:* https://mumbailuxe.com/login\n\n*Next Steps for Verification:*\n1. Visit /login on your mobile or laptop.\n2. Go to 'Upload Documents' to upload your legal paper certificates (GST, Trade License, Lease Deed, Owner ID).\n3. Once reviewed by our concierge team, your hotel and rooms will be published live!`;
    navigator.clipboard.writeText(msg);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleReset = () => {
    setCreatedCredentials(null);
    setFormData({
      hotelName: "",
      ownerName: "",
      email: "",
      phone: "",
      password: "",
      areaName: "Andheri East",
      address: "",
      commissionPercent: 20,
    });
    setError("");
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div
        className="w-full max-w-xl bg-[#0e1422] border-2 border-amber-500/40 rounded-2xl shadow-2xl overflow-hidden text-neutral-100 max-h-[92dvh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-[#12192c] border-b border-[#212d47] px-4 sm:px-6 py-3.5 sm:py-4 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center justify-center shrink-0">
              <KeyRound className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
                <span>Create Partner Hotel Login & Password</span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 hidden sm:inline-block">
                  Hotelier Access
                </span>
              </h2>
              <p className="text-[11px] sm:text-xs text-neutral-400">
                Issue authorized email & password so the hotelier can log in and submit documents
              </p>
            </div>
          </div>
          <button
            onClick={handleReset}
            className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-800 transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-4 sm:p-6 overflow-y-auto">
          {createdCredentials ? (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-emerald-950/60 border border-emerald-500/50 flex items-start gap-3">
                <CheckCircle2 className="w-6 h-6 text-emerald-400 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <h3 className="font-bold text-white text-sm">
                    Hotelier Credentials Created for &ldquo;{createdCredentials.hotelName}&rdquo;!
                  </h3>
                  <p className="text-xs text-emerald-200">
                    The hotel manager can now sign in at the universal <strong>Sign In</strong> button (`/login`). Their rooms remain in verification review until you approve their uploaded documents.
                  </p>
                </div>
              </div>

              <div className="bg-[#090d16] border border-emerald-500/40 rounded-xl p-4 font-mono text-xs space-y-2">
                <div className="flex justify-between">
                  <span className="text-neutral-400">Hotel Property:</span>
                  <span className="font-bold text-white">{createdCredentials.hotelName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral-400">Hotelier Login Email:</span>
                  <span className="font-bold text-amber-300">{createdCredentials.email}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral-400">Initial Password:</span>
                  <span className="font-bold text-emerald-300">{createdCredentials.password}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral-400">Login Portal:</span>
                  <span className="text-blue-300">/login</span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleCopyWhatsApp}
                  className="w-full sm:flex-1 py-2.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                >
                  <Copy className="w-4 h-4" />
                  <span>{copied ? "Copied WhatsApp Message!" : "Copy WhatsApp Credentials Message"}</span>
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-[#1b253b] hover:bg-[#23304c] text-neutral-200 text-xs font-bold cursor-pointer transition-colors"
                >
                  Done / Close
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="p-3 rounded-xl bg-red-950/60 border border-red-500/40 text-red-200 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {/* Mode Toggle: Existing Hotel vs New Hotel */}
              <div className="flex items-center gap-2 p-1 bg-[#090d16] border border-[#212d47] rounded-xl">
                <button
                  type="button"
                  onClick={() => setMode("new")}
                  className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    mode === "new"
                      ? "bg-amber-500 text-neutral-950 shadow-sm"
                      : "text-neutral-400 hover:text-white"
                  }`}
                >
                  + Onboard New Partner Hotel
                </button>
                <button
                  type="button"
                  onClick={() => setMode("existing")}
                  className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    mode === "existing"
                      ? "bg-amber-500 text-neutral-950 shadow-sm"
                      : "text-neutral-400 hover:text-white"
                  }`}
                >
                  Assign to Existing Hotel
                </button>
              </div>

              {/* Hotel Selection */}
              {mode === "existing" ? (
                <div>
                  <label className="block text-xs font-semibold text-neutral-300 mb-1">
                    Select Hotel Property <span className="text-amber-400">*</span>
                  </label>
                  <select
                    value={selectedHotelId}
                    onChange={(e) => setSelectedHotelId(e.target.value)}
                    className="w-full bg-[#0b0f19] border border-[#212d47] rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400"
                  >
                    <option value="">-- Choose Existing Hotel --</option>
                    {existingHotels.map((h) => (
                      <option key={h._id} value={h._id}>
                        {h.name} ({h.areaName || "Mumbai"})
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-neutral-300 mb-1">
                      Hotel Property Name <span className="text-amber-400">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Hotel Sea Pearl Marine Drive"
                      value={formData.hotelName}
                      onChange={(e) =>
                        setFormData({ ...formData, hotelName: e.target.value })
                      }
                      className="w-full bg-[#0b0f19] border border-[#212d47] rounded-xl px-3.5 py-2.5 text-xs text-white placeholder:text-neutral-500 focus:outline-none focus:border-amber-400"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-neutral-300 mb-1">
                        Mumbai Locality / Area
                      </label>
                      <select
                        value={formData.areaName}
                        onChange={(e) =>
                          setFormData({ ...formData, areaName: e.target.value })
                        }
                        className="w-full bg-[#0b0f19] border border-[#212d47] rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400"
                      >
                        <option value="Andheri East">Andheri East & Airport</option>
                        <option value="Bandra West">Bandra West</option>
                        <option value="BKC">BKC (Bandra Kurla)</option>
                        <option value="Juhu">Juhu Beach</option>
                        <option value="Colaba">Colaba & Gateway</option>
                        <option value="Powai">Powai</option>
                        <option value="Worli">Worli & Lower Parel</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-neutral-300 mb-1">
                        Commission %
                      </label>
                      <input
                        type="number"
                        min={5}
                        max={40}
                        value={formData.commissionPercent}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            commissionPercent: Number(e.target.value),
                          })
                        }
                        className="w-full bg-[#0b0f19] border border-[#212d47] rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Owner / Manager Name */}
              <div>
                <label className="block text-xs font-semibold text-neutral-300 mb-1">
                  Owner / General Manager Name <span className="text-amber-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Ramesh Patel"
                  value={formData.ownerName}
                  onChange={(e) =>
                    setFormData({ ...formData, ownerName: e.target.value })
                  }
                  className="w-full bg-[#0b0f19] border border-[#212d47] rounded-xl px-3.5 py-2.5 text-xs text-white placeholder:text-neutral-500 focus:outline-none focus:border-amber-400"
                />
              </div>

              {/* Login Email */}
              <div>
                <label className="block text-xs font-semibold text-neutral-300 mb-1">
                  Hotelier Login ID (Email) <span className="text-amber-400">*</span>
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    placeholder="e.g. partner@seapearl.com"
                    value={formData.email}
                    onChange={(e) =>
                      setFormData({ ...formData, email: e.target.value })
                    }
                    className="w-full bg-[#0b0f19] border border-[#212d47] rounded-xl pl-9 pr-3 py-2.5 text-xs text-white placeholder:text-neutral-500 focus:outline-none focus:border-amber-400 font-mono"
                  />
                </div>
                <p className="text-[10px] text-neutral-500 mt-0.5">
                  Hotelier will use this exact email to log in at the website /login portal.
                </p>
              </div>

              {/* Password */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-semibold text-neutral-300">
                    Hotelier Login Password <span className="text-amber-400">*</span>
                  </label>
                  <button
                    type="button"
                    onClick={generatePassword}
                    className="text-[11px] font-bold text-amber-400 hover:text-amber-300 flex items-center gap-1 cursor-pointer"
                  >
                    <Sparkles className="w-3 h-3" />
                    <span>Auto-Generate</span>
                  </button>
                </div>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={6}
                    placeholder="Min 6 characters or click Auto-Generate"
                    value={formData.password}
                    onChange={(e) =>
                      setFormData({ ...formData, password: e.target.value })
                    }
                    className="w-full bg-[#0b0f19] border border-[#212d47] rounded-xl pl-9 pr-10 py-2.5 text-xs text-white placeholder:text-neutral-500 focus:outline-none focus:border-amber-400 font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-white"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              {/* Phone / WhatsApp */}
              <div>
                <label className="block text-xs font-semibold text-neutral-300 mb-1">
                  Hotelier Phone / WhatsApp <span className="text-amber-400">*</span>
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="tel"
                    required
                    placeholder="+91 98200 XXXXX"
                    value={formData.phone}
                    onChange={(e) =>
                      setFormData({ ...formData, phone: e.target.value })
                    }
                    className="w-full bg-[#0b0f19] border border-[#212d47] rounded-xl pl-9 pr-3 py-2.5 text-xs text-white placeholder:text-neutral-500 focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              {/* Submit Buttons */}
              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-xl text-xs font-semibold text-neutral-400 hover:text-white hover:bg-neutral-800 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="gold-gradient-bg text-neutral-950 px-5 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 hover:opacity-95 shadow-md transition-all cursor-pointer disabled:opacity-50"
                >
                  <KeyRound className="w-4 h-4" />
                  <span>{loading ? "Creating..." : "Create & Issue Hotelier Credentials"}</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

export default CreateHotelierModal;

