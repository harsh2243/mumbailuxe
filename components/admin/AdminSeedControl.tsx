"use client";

import { useState } from "react";
import { Database, RefreshCw, CheckCircle, AlertCircle } from "lucide-react";

interface AdminSeedControlProps {
  initialStats: {
    users: number;
    areas: number;
    hotels: number;
    rooms: number;
    bookings: number;
  };
}

export default function AdminSeedControl({ initialStats }: AdminSeedControlProps) {
  const [stats, setStats] = useState(initialStats);
  const [syncing, setSyncing] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleSyncAreas = async () => {
    setSyncing(true);
    setMessage("");
    setError("");
    try {
      const res = await fetch("/api/admin/seed-areas", { method: "POST" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Failed to sync areas");
      } else {
        setMessage(data.message || "Mumbai areas synced successfully!");
        if (data.stats) {
          setStats((prev) => ({
            ...prev,
            areas: data.stats.totalAreas ?? prev.areas,
            hotels: data.stats.totalHotels ?? prev.hotels,
          }));
        }
      }
    } catch {
      setError("Network error while syncing areas.");
    } finally {
      setSyncing(false);
    }
  };

  return (
    <div className="luxury-glass bg-[#111726] border border-[#232d44] p-4 sm:p-6 rounded-2xl space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h3 className="text-base font-serif font-bold text-white flex items-center gap-2">
            <Database className="w-4 h-4 text-amber-400" />
            Database Status &amp; Mumbai P1 Area Sync
          </h3>
          <p className="text-xs text-neutral-400">
            Live record counts from your connected MongoDB database. Safely sync all 6 subcities and 120+ Mumbai P1 localities anytime without overwriting hotels or bookings.
          </p>
        </div>

        <button
          type="button"
          onClick={handleSyncAreas}
          disabled={syncing}
          className="px-4 py-2.5 rounded-xl gold-gradient-bg text-neutral-950 font-bold text-xs uppercase tracking-wider flex items-center gap-2 shrink-0 cursor-pointer disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${syncing ? "animate-spin" : ""}`} />
          <span>{syncing ? "Syncing Areas..." : "Sync Mumbai P1 Areas"}</span>
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {[
          { label: "Users", value: stats.users },
          { label: "Mumbai Areas", value: stats.areas },
          { label: "Hotels", value: stats.hotels },
          { label: "Room Types", value: stats.rooms },
          { label: "Bookings", value: stats.bookings },
        ].map((item) => (
          <div
            key={item.label}
            className="bg-[#0a0e19] border border-[#242f47] rounded-xl p-3 text-center"
          >
            <div className="text-xl font-bold text-white">{item.value}</div>
            <div className="text-[11px] text-neutral-400 mt-0.5">{item.label}</div>
          </div>
        ))}
      </div>

      {message && (
        <div className="p-3 rounded-xl bg-emerald-950/60 border border-emerald-700/50 text-xs text-emerald-300 flex items-center gap-2">
          <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{message}</span>
        </div>
      )}

      {error && (
        <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-700/50 text-xs text-rose-300 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}
