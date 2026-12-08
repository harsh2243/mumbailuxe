"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import AdminHeader from "@/components/admin/AdminHeader";
import {
  Building2,
  UserPlus,
  KeyRound,
  CheckCircle2,
  Clock,
  Phone,
  Mail,
  MapPin,
  BedDouble,
  Search,
  Copy,
  ExternalLink,
  ShieldCheck,
  AlertCircle,
  X,
} from "lucide-react";

interface Application {
  _id: string;
  hotelName: string;
  ownerName: string;
  phone: string;
  email: string;
  area: string;
  address?: string;
  roomCount: number;
  notes?: string;
  status: "pending" | "contacted" | "account_created" | "rejected";
  adminNotes?: string;
  createdUserId?: {
    _id: string;
    name: string;
    email: string;
    phone: string;
  };
  createdHotelId?: {
    _id: string;
    name: string;
    slug: string;
    verificationStatus: string;
  };
  createdAt: string;
}

export function AdminPartnersContent() {
  const searchParams = useSearchParams();
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");

  // Create Hotelier Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedApp, setSelectedApp] = useState<Application | null>(null);
  const [formData, setFormData] = useState({
    hotelName: "",
    ownerName: "",
    email: "",
    phone: "",
    password: "",
    areaName: "Andheri East",
    address: "",
    commissionPercent: 20,
  });
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState("");

  // Created Credentials Success State
  const [createdCredentials, setCreatedCredentials] = useState<{
    email: string;
    password: string;
    hotelName: string;
  } | null>(null);
  const [copied, setCopied] = useState(false);

  const fetchApplications = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/partner-applications");
      const data = await res.json();
      if (res.ok) {
        const apps = data.applications || [];
        setApplications(apps);

        const appIdParam = searchParams.get("appId");
        if (appIdParam) {
          const match = apps.find((a: Application) => a._id === appIdParam);
          if (match) {
            openCreateModal(match);
          }
        }
      }
    } catch (err) {
      console.error("Error fetching applications:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  const openCreateModal = (app?: Application) => {
    if (app) {
      setSelectedApp(app);
      setFormData({
        hotelName: app.hotelName,
        ownerName: app.ownerName,
        email: app.email,
        phone: app.phone,
        password: generateRandomPassword(),
        areaName: app.area || "Andheri East",
        address: app.address || "",
        commissionPercent: 20,
      });
    } else {
      setSelectedApp(null);
      setFormData({
        hotelName: "",
        ownerName: "",
        email: "",
        phone: "",
        password: generateRandomPassword(),
        areaName: "Andheri East",
        address: "",
        commissionPercent: 20,
      });
    }
    setCreateError("");
    setModalOpen(true);
  };

  const generateRandomPassword = () => {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$";
    let pass = "";
    for (let i = 0; i < 10; i++) {
      pass += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return pass;
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    setCreateError("");

    try {
      const res = await fetch("/api/admin/partners/create-account", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          applicationId: selectedApp?._id,
          ...formData,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to create partner account");
      }

      setCreatedCredentials({
        email: formData.email,
        password: formData.password,
        hotelName: formData.hotelName,
      });
      setModalOpen(false);
      fetchApplications();
    } catch (err: any) {
      setCreateError(err.message || "Failed to create account");
    } finally {
      setCreating(false);
    }
  };

  const updateStatus = async (id: string, status: string) => {
    try {
      const res = await fetch("/api/partner-applications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
      if (res.ok) {
        fetchApplications();
      }
    } catch (err) {
      console.error("Failed to update status:", err);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const filteredApps = applications.filter((app) => {
    if (filterStatus !== "all" && app.status !== filterStatus) return false;
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return (
        app.hotelName.toLowerCase().includes(query) ||
        app.ownerName.toLowerCase().includes(query) ||
        app.email.toLowerCase().includes(query) ||
        app.phone.includes(query) ||
        app.area.toLowerCase().includes(query)
      );
    }
    return true;
  });

  return (
    <div className="flex-1 flex flex-col">
      <AdminHeader
        title="Partner Hotel Leads & Credential Issuance"
        subtitle="Hoteliers apply through the website footer form. Review applications and issue authorized Hotelier ID & Password"
      />

      <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl">
        {/* Top Banner */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#1b2336]">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs uppercase tracking-widest text-amber-400 font-bold">
                Hotel Partner Onboarding
              </span>
              <span className="bg-amber-500/20 text-amber-300 text-[10px] font-bold px-2 py-0.5 rounded-full border border-amber-500/30">
                Admin Exclusive
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl md:text-3xl font-black text-white mt-1">
              Partner Hotel Leads & Credential Issuance
            </h1>
            <p className="text-xs text-neutral-400 mt-1">
              Hoteliers apply through the website footer form. Review applications and issue authorized Hotelier ID & Password.
            </p>
          </div>

          <button
            onClick={() => openCreateModal()}
            className="gold-gradient-bg text-neutral-950 px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 hover:opacity-95 shadow-md transition-all self-start sm:self-auto cursor-pointer"
          >
            <UserPlus className="w-4 h-4 shrink-0" />
            <span>Create Hotelier Account Directly</span>
          </button>
        </div>

      {/* Created Credentials Banner Modal */}
      {createdCredentials && (
        <div className="bg-emerald-950/60 border-2 border-emerald-500/50 rounded-2xl p-5 text-emerald-100 shadow-xl relative animate-in fade-in duration-200">
          <button
            onClick={() => setCreatedCredentials(null)}
            className="absolute top-4 right-4 text-emerald-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div className="space-y-2 flex-1">
              <h3 className="text-base font-bold text-white">
                Hotelier Account Created for &ldquo;{createdCredentials.hotelName}&rdquo;!
              </h3>
              <p className="text-xs text-emerald-200">
                Share these login credentials with the hotel owner. They can now sign in at the regular <strong>Sign In</strong> button on the website to access their dashboard and upload compliance documents.
              </p>

              <div className="bg-[#090d16] border border-emerald-500/40 rounded-xl p-3.5 font-mono text-xs text-emerald-300 flex flex-wrap items-center justify-between gap-3 max-w-xl">
                <div>
                  <div><strong className="text-neutral-400">Login Email:</strong> {createdCredentials.email}</div>
                  <div><strong className="text-neutral-400">Password:</strong> {createdCredentials.password}</div>
                  <div><strong className="text-neutral-400">Login URL:</strong> /login</div>
                </div>

                <button
                  onClick={() =>
                    copyToClipboard(
                      `Welcome to Mumbai Luxe!\nHere are your Hotel Partner Login Credentials:\nEmail: ${createdCredentials.email}\nPassword: ${createdCredentials.password}\nLogin Page: https://mumbailuxe.com/login\n\nPlease log in to upload required legal documents (GST, Trade License) and configure your room pricing.`
                    )
                  }
                  className="px-3 py-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 text-xs font-sans font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>{copied ? "Copied to WhatsApp Format!" : "Copy WhatsApp Message"}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Controls & Search */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-[#0d1322] border border-[#1b2336] p-3.5 rounded-2xl">
        <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto">
          {[
            { label: "All Applications", value: "all" },
            { label: "Pending", value: "pending" },
            { label: "Account Created", value: "account_created" },
            { label: "Contacted", value: "contacted" },
            { label: "Rejected", value: "rejected" },
          ].map((tab) => (
            <button
              key={tab.value}
              onClick={() => setFilterStatus(tab.value)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                filterStatus === tab.value
                  ? "bg-amber-500 text-neutral-950 shadow-sm"
                  : "text-neutral-400 hover:text-white hover:bg-[#131a2c]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search hotel or phone..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#131a2c] border border-[#1b2336] focus:border-amber-400 focus:outline-none rounded-xl pl-9 pr-3 py-1.5 text-xs text-white placeholder:text-neutral-500"
          />
        </div>
      </div>

      {/* Applications Table / Cards */}
      {loading ? (
        <div className="text-center py-12 text-neutral-400 text-xs">
          Loading partner applications...
        </div>
      ) : filteredApps.length === 0 ? (
        <div className="bg-[#0d1322] border border-[#1b2336] rounded-2xl p-12 text-center text-neutral-400 space-y-3">
          <Building2 className="w-10 h-10 text-neutral-600 mx-auto" />
          <h3 className="text-base font-bold text-white">No Partner Applications Found</h3>
          <p className="text-xs max-w-sm mx-auto">
            Hoteliers can submit their property details via the public footer form, or you can create partner accounts directly above.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filteredApps.map((app) => {
            const statusBadgeMap: Record<string, { bg: string; text: string; label: string }> = {
              pending: { bg: "bg-amber-500/20 border-amber-500/40", text: "text-amber-300", label: "Pending Review" },
              contacted: { bg: "bg-blue-500/20 border-blue-500/40", text: "text-blue-300", label: "Contacted" },
              account_created: { bg: "bg-emerald-500/20 border-emerald-500/40", text: "text-emerald-300", label: "Account Created" },
              rejected: { bg: "bg-red-500/20 border-red-500/40", text: "text-red-300", label: "Rejected" },
            };
            const badge = statusBadgeMap[app.status] || statusBadgeMap.pending;

            return (
              <div
                key={app._id}
                className="bg-[#0d1322] border border-[#1b2336] rounded-2xl p-5 hover:border-[#2a3854] transition-all space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#1b2336]">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-bold text-white">{app.hotelName}</h3>
                      <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${badge.bg} ${badge.text}`}>
                        {badge.label}
                      </span>
                    </div>
                    <p className="text-xs text-neutral-400 flex items-center gap-1.5 mt-0.5">
                      <MapPin className="w-3.5 h-3.5 text-amber-400" />
                      <span>{app.area}</span>
                      {app.address && <span>&bull; {app.address}</span>}
                    </p>
                  </div>

                  <div className="text-xs text-neutral-400">
                    Applied: {new Date(app.createdAt).toLocaleDateString()}
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div>
                    <span className="text-neutral-500 block font-medium">Owner / Contact</span>
                    <span className="font-bold text-neutral-200">{app.ownerName}</span>
                  </div>
                  <div>
                    <span className="text-neutral-500 block font-medium">Phone / WhatsApp</span>
                    <a href={`tel:${app.phone}`} className="font-bold text-amber-400 hover:underline">
                      {app.phone}
                    </a>
                  </div>
                  <div>
                    <span className="text-neutral-500 block font-medium">Email Address</span>
                    <span className="font-bold text-neutral-200">{app.email}</span>
                  </div>
                  <div>
                    <span className="text-neutral-500 block font-medium">Inventory</span>
                    <span className="font-bold text-neutral-200">{app.roomCount} Rooms</span>
                  </div>
                </div>

                {app.notes && (
                  <div className="bg-[#131a2c] p-3 rounded-xl border border-[#1b2336] text-xs text-neutral-300">
                    <strong className="text-neutral-400">Property Notes:</strong> {app.notes}
                  </div>
                )}

                {/* Account Linked Info */}
                {app.createdUserId && (
                  <div className="bg-emerald-950/30 border border-emerald-500/30 rounded-xl p-3 text-xs text-emerald-200 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <strong className="text-emerald-400">Active Hotelier Account:</strong> {app.createdUserId.email}
                      {app.createdHotelId && (
                        <span> &bull; Hotel: {app.createdHotelId.name} ({app.createdHotelId.verificationStatus})</span>
                      )}
                    </div>
                    <span className="text-[10px] text-emerald-400 bg-emerald-500/20 px-2 py-0.5 rounded font-bold">
                      Credentials Active
                    </span>
                  </div>
                )}

                {/* Actions Strip */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#1b2336]">
                  <div className="flex items-center gap-2">
                    {app.status === "pending" && (
                      <button
                        onClick={() => updateStatus(app._id, "contacted")}
                        className="px-3 py-1.5 rounded-lg bg-[#131a2c] hover:bg-[#1c263f] text-neutral-300 text-xs font-semibold cursor-pointer"
                      >
                        Mark Contacted
                      </button>
                    )}
                    {app.status !== "rejected" && app.status !== "account_created" && (
                      <button
                        onClick={() => updateStatus(app._id, "rejected")}
                        className="px-3 py-1.5 rounded-lg text-red-400 hover:bg-red-500/10 text-xs font-semibold cursor-pointer"
                      >
                        Reject
                      </button>
                    )}
                  </div>

                  <button
                    onClick={() => openCreateModal(app)}
                    className="px-4 py-2 rounded-xl gold-gradient-bg text-neutral-950 text-xs font-bold flex items-center gap-1.5 hover:opacity-90 cursor-pointer shadow-sm ml-auto"
                  >
                    <KeyRound className="w-3.5 h-3.5" />
                    <span>
                      {app.status === "account_created" ? "Re-issue / Reset Credentials" : "✓ Approve & Create Login ID/Password"}
                    </span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create Hotelier Account Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
          <div className="bg-[#0d1322] border-2 border-amber-500/40 rounded-2xl w-full max-w-lg max-h-[92dvh] overflow-y-auto p-4 sm:p-6 space-y-4 text-white relative shadow-2xl">
            <button
              onClick={() => setModalOpen(false)}
              className="absolute top-4 right-4 text-neutral-400 hover:text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div>
              <div className="flex items-center gap-2 text-amber-400 text-xs font-bold uppercase tracking-wider">
                <KeyRound className="w-4 h-4" />
                <span>Admin Hotelier Credential Generator</span>
              </div>
              <h3 className="text-xl font-bold mt-1">
                {selectedApp ? `Create Partner Account for ${selectedApp.hotelName}` : "Create New Hotel Partner Account"}
              </h3>
              <p className="text-xs text-neutral-400 mt-1">
                This will generate the official login email and password for the hotelier. They will log in using the website&apos;s standard Sign In page.
              </p>
            </div>

            {createError && (
              <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{createError}</span>
              </div>
            )}

            <form onSubmit={handleCreateSubmit} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-neutral-400 font-bold mb-1">Hotel / Property Name *</label>
                <input
                  type="text"
                  required
                  value={formData.hotelName}
                  onChange={(e) => setFormData({ ...formData, hotelName: e.target.value })}
                  className="w-full bg-[#131a2c] border border-[#1b2336] focus:border-amber-400 focus:outline-none rounded-xl px-3 py-2 text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-neutral-400 font-bold mb-1">Owner Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.ownerName}
                    onChange={(e) => setFormData({ ...formData, ownerName: e.target.value })}
                    className="w-full bg-[#131a2c] border border-[#1b2336] focus:border-amber-400 focus:outline-none rounded-xl px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-neutral-400 font-bold mb-1">Phone Number *</label>
                  <input
                    type="text"
                    required
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full bg-[#131a2c] border border-[#1b2336] focus:border-amber-400 focus:outline-none rounded-xl px-3 py-2 text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-neutral-400 font-bold mb-1">Login Email Address *</label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full bg-[#131a2c] border border-[#1b2336] focus:border-amber-400 focus:outline-none rounded-xl px-3 py-2 text-white font-mono"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-neutral-400 font-bold">Password *</label>
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, password: generateRandomPassword() })}
                    className="text-amber-400 hover:underline text-[10px] cursor-pointer"
                  >
                    Generate Random
                  </button>
                </div>
                <input
                  type="text"
                  required
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="w-full bg-[#131a2c] border border-[#1b2336] focus:border-amber-400 focus:outline-none rounded-xl px-3 py-2 text-white font-mono"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-neutral-400 font-bold mb-1">Mumbai Area</label>
                  <input
                    type="text"
                    value={formData.areaName}
                    onChange={(e) => setFormData({ ...formData, areaName: e.target.value })}
                    className="w-full bg-[#131a2c] border border-[#1b2336] focus:border-amber-400 focus:outline-none rounded-xl px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-neutral-400 font-bold mb-1">Commission %</label>
                  <input
                    type="number"
                    min="5"
                    max="50"
                    value={formData.commissionPercent}
                    onChange={(e) => setFormData({ ...formData, commissionPercent: Number(e.target.value) || 20 })}
                    className="w-full bg-[#131a2c] border border-[#1b2336] focus:border-amber-400 focus:outline-none rounded-xl px-3 py-2 text-white"
                  />
                </div>
              </div>

              <div className="pt-3 flex items-center justify-end gap-2 border-t border-[#1b2336]">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-[#131a2c] text-neutral-300 font-semibold hover:bg-[#1b2336] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="px-5 py-2 rounded-xl gold-gradient-bg text-neutral-950 font-bold hover:opacity-90 disabled:opacity-50 cursor-pointer shadow-md"
                >
                  {creating ? "Creating Account..." : "Confirm & Create Hotelier"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      </div>
    </div>
  );
}

export default function AdminPartnersPage() {
  return (
    <Suspense fallback={<div className="p-8 text-neutral-400 text-xs">Loading partner applications...</div>}>
      <AdminPartnersContent />
    </Suspense>
  );
}

