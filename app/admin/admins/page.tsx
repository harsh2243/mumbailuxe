"use client";

import { useState, useEffect } from "react";
import {
  ShieldCheck,
  UserPlus,
  KeyRound,
  Trash2,
  Mail,
  Phone,
  Calendar,
  AlertCircle,
  CheckCircle2,
  X,
  Lock,
} from "lucide-react";
import { useSession } from "next-auth/react";
import AdminHeader from "@/components/admin/AdminHeader";

interface AdminUser {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  role: string;
  createdAt: string;
}

export default function AdminAdminsPage() {
  const { data: session } = useSession();
  const [admins, setAdmins] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
  });
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const fetchAdmins = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/admins");
      const data = await res.json();
      if (res.ok) {
        setAdmins(data.admins || []);
      }
    } catch (err) {
      console.error("Failed to fetch admin accounts:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdmins();
  }, []);

  const generateRandomPassword = () => {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$%^&*";
    let pass = "";
    for (let i = 0; i < 12; i++) {
      pass += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return pass;
  };

  const openCreateModal = () => {
    setFormData({
      name: "",
      email: "",
      password: generateRandomPassword(),
      phone: "",
    });
    setCreateError("");
    setModalOpen(true);
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    setCreateError("");

    try {
      const res = await fetch("/api/admin/admins", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to create admin account");
      }

      setSuccessMessage(`Admin account for "${formData.name}" (${formData.email}) created successfully!`);
      setTimeout(() => setSuccessMessage(""), 5000);
      setModalOpen(false);
      fetchAdmins();
    } catch (err: any) {
      setCreateError(err.message || "Failed to create admin");
    } finally {
      setCreating(false);
    }
  };

  const handleDeleteAdmin = async (adminId: string, email: string) => {
    if (!confirm(`Are you sure you want to revoke admin privileges and delete "${email}"?`)) {
      return;
    }

    try {
      const res = await fetch(`/api/admin/admins?id=${adminId}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data.error || "Failed to delete admin");
        return;
      }
      fetchAdmins();
    } catch (err) {
      console.error("Error deleting admin:", err);
    }
  };

  return (
    <div className="flex-1 flex flex-col">
      <AdminHeader
        title="Admin Accounts & Security"
        subtitle="Manage administrator profiles, issue credentials, and configure super admin permissions"
      />

      <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-6xl">
        {/* Top Banner */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#1b2336]">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs uppercase tracking-widest text-amber-400 font-bold">
                Team & Security
              </span>
              <span className="bg-amber-500/20 text-amber-300 text-[10px] font-bold px-2 py-0.5 rounded-full border border-amber-500/30">
                Super Admin Access
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl md:text-3xl font-black text-white mt-1">
              Admin Accounts Management
            </h1>
            <p className="text-xs text-neutral-400 mt-1 max-w-2xl">
              Create and manage multiple administrative IDs and passwords. Admin credentials are completely invisible to the public. Admins log in through the unified <strong>Sign In</strong> button on the website and are automatically routed to this console.
            </p>
          </div>

          <button
            onClick={openCreateModal}
            className="gold-gradient-bg text-neutral-950 px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 hover:opacity-95 shadow-md transition-all self-start sm:self-auto cursor-pointer"
          >
            <UserPlus className="w-4 h-4 shrink-0" />
            <span>Add New Admin</span>
          </button>
        </div>

      {successMessage && (
        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}

      {/* Info Card */}
      <div className="bg-[#0d1322] border border-[#1b2336] rounded-2xl p-4 text-xs text-neutral-300 flex items-start gap-3">
        <ShieldCheck className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <span className="font-bold text-white">How Admin Authentication Works:</span>
          <p className="text-neutral-400 text-[11px] leading-relaxed">
            There is no public &ldquo;Admin Login&rdquo; button on the front page. All staff and managers use the single unified <strong>&ldquo;Sign In&rdquo;</strong> button in the navigation header. The system detects their admin role and immediately redirects them here.
          </p>
        </div>
      </div>

      {/* Admins Table */}
      {loading ? (
        <div className="text-center py-12 text-neutral-400 text-xs">
          Loading admin accounts...
        </div>
      ) : (
        <div className="bg-[#0d1322] border border-[#1b2336] rounded-2xl overflow-hidden shadow-sm">
          <div className="px-5 py-4 border-b border-[#1b2336] flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-amber-400" />
              <span>Active Administrators ({admins.length})</span>
            </h3>
          </div>

          <div className="divide-y divide-[#1b2336]">
            {admins.map((adm) => {
              const isCurrentUser = session?.user?.email === adm.email;

              return (
                <div
                  key={adm._id}
                  className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#131a2c]/50 transition-colors"
                >
                  <div className="flex items-start gap-3.5">
                    <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-300 border border-amber-500/30 flex items-center justify-center font-bold text-sm shrink-0">
                      {adm.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-white">{adm.name}</span>
                        {isCurrentUser && (
                          <span className="bg-emerald-500/20 text-emerald-300 text-[10px] font-bold px-2 py-0.5 rounded border border-emerald-500/30">
                            You (Current Session)
                          </span>
                        )}
                        <span className="bg-amber-500/10 text-amber-400 text-[10px] font-bold px-2 py-0.5 rounded uppercase">
                          {adm.role}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-4 text-xs text-neutral-400 mt-1">
                        <span className="flex items-center gap-1 font-mono">
                          <Mail className="w-3.5 h-3.5 text-neutral-500" />
                          {adm.email}
                        </span>
                        {adm.phone && (
                          <span className="flex items-center gap-1">
                            <Phone className="w-3.5 h-3.5 text-neutral-500" />
                            {adm.phone}
                          </span>
                        )}
                        <span className="flex items-center gap-1 text-[11px] text-neutral-500">
                          <Calendar className="w-3.5 h-3.5" />
                          Created: {new Date(adm.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-auto">
                    {!isCurrentUser ? (
                      <button
                        onClick={() => handleDeleteAdmin(adm._id, adm.email)}
                        className="px-3 py-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Revoke Access</span>
                      </button>
                    ) : (
                      <span className="text-[11px] text-neutral-500 italic">Primary Active</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
      </div>

      {/* Create New Admin Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
          <div className="bg-[#0d1322] border-2 border-amber-500/40 rounded-2xl w-full max-w-md max-h-[92dvh] overflow-y-auto p-4 sm:p-6 space-y-4 text-white relative shadow-2xl">
            <button
              onClick={() => setModalOpen(false)}
              className="absolute top-4 right-4 text-neutral-400 hover:text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div>
              <div className="flex items-center gap-2 text-amber-400 text-xs font-bold uppercase tracking-wider">
                <ShieldCheck className="w-4 h-4" />
                <span>Super Admin Privileges</span>
              </div>
              <h3 className="text-lg sm:text-xl font-bold mt-1">Create New Admin Account</h3>
              <p className="text-xs text-neutral-400 mt-1">
                The new administrator will have full access to approve hotels, manage rooms, inspect documents, and create partner accounts.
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
                <label className="block text-neutral-400 font-bold mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Vikram Mehta"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full bg-[#131a2c] border border-[#1b2336] focus:border-amber-400 focus:outline-none rounded-xl px-3 py-2 text-white"
                />
              </div>

              <div>
                <label className="block text-neutral-400 font-bold mb-1">Official Admin Email *</label>
                <input
                  type="email"
                  required
                  placeholder="admin.name@mumbaihotels.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full bg-[#131a2c] border border-[#1b2336] focus:border-amber-400 focus:outline-none rounded-xl px-3 py-2 text-white font-mono"
                />
              </div>

              <div>
                <label className="block text-neutral-400 font-bold mb-1">Contact Phone (Optional)</label>
                <input
                  type="tel"
                  placeholder="+91 98200 XXXXX"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full bg-[#131a2c] border border-[#1b2336] focus:border-amber-400 focus:outline-none rounded-xl px-3 py-2 text-white"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-neutral-400 font-bold">Secure Password *</label>
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, password: generateRandomPassword() })}
                    className="text-amber-400 hover:underline text-[10px] cursor-pointer"
                  >
                    Generate Strong Password
                  </button>
                </div>
                <div className="relative">
                  <Lock className="w-3.5 h-3.5 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    className="w-full bg-[#131a2c] border border-[#1b2336] focus:border-amber-400 focus:outline-none rounded-xl pl-9 pr-3 py-2 text-white font-mono"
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
                  {creating ? "Creating Admin..." : "Confirm & Create Admin"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

