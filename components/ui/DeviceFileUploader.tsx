"use client";

import { useState, useRef } from "react";
import Image from "next/image";
import {
  Upload,
  Camera,
  Laptop,
  Smartphone,
  X,
  CheckCircle2,
  AlertCircle,
  FileText,
  Loader2,
} from "lucide-react";

interface DeviceFileUploaderProps {
  label: string;
  value: string;
  onChange: (url: string) => void;
  accept?: string;
  helperText?: string;
  isDocument?: boolean;
}

export function DeviceFileUploader({
  label,
  value,
  onChange,
  accept = "image/*",
  helperText,
  isDocument = false,
}: DeviceFileUploaderProps) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Check size (max 15MB)
    if (file.size > 15 * 1024 * 1024) {
      setError("File is too large. Maximum size is 15MB.");
      return;
    }

    setUploading(true);
    setError("");

    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to upload file from your device.");
      }

      onChange(data.url);
    } catch (err: any) {
      setError(err.message || "Upload failed. Please try again.");
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleRemove = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange("");
  };

  const isPdf =
    value?.toLowerCase().endsWith(".pdf") ||
    value?.startsWith("data:application/pdf");

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <label className="block text-xs font-bold text-slate-300">
          {label}
        </label>
        <span className="text-[10px] text-neutral-400 flex items-center gap-1">
          <Smartphone className="w-3 h-3 text-amber-400" />
          <span>Phone</span>
          <span className="text-neutral-600">&bull;</span>
          <Laptop className="w-3 h-3 text-amber-400" />
          <span>Laptop</span>
        </span>
      </div>

      <input
        type="file"
        ref={fileInputRef}
        accept={accept}
        onChange={handleFileChange}
        className="hidden"
      />

      {error && (
        <div className="p-2.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {value ? (
        <div className="relative rounded-2xl overflow-hidden border-2 border-emerald-500/40 bg-[#0d1322] p-2.5 group">
          {isDocument || isPdf ? (
            <div className="flex items-center gap-3 p-3 bg-[#131a2c] rounded-xl text-xs text-white">
              <div className="w-10 h-10 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                <FileText className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <span className="font-bold block truncate text-emerald-300">Document Uploaded Successfully</span>
                <span className="text-[10px] text-neutral-400 truncate block font-mono">{value}</span>
              </div>
              <button
                type="button"
                onClick={handleRemove}
                className="p-1.5 rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500/30 transition-colors"
                title="Remove and replace"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="relative h-44 w-full rounded-xl overflow-hidden bg-slate-900">
              <Image
                src={value}
                alt="Uploaded device preview"
                fill
                className="object-cover"
              />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="px-3 py-1.5 rounded-lg bg-amber-500 text-neutral-950 font-bold text-xs flex items-center gap-1 shadow-lg"
                >
                  <Camera className="w-3.5 h-3.5" />
                  <span>Change Photo</span>
                </button>
                <button
                  type="button"
                  onClick={handleRemove}
                  className="px-3 py-1.5 rounded-lg bg-red-600 text-white font-bold text-xs flex items-center gap-1 shadow-lg"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Remove</span>
                </button>
              </div>
              <div className="absolute bottom-2 left-2 px-2 py-0.5 rounded-md bg-emerald-950/80 border border-emerald-500/40 text-emerald-300 text-[10px] font-bold flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                <span>Uploaded from Device</span>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div
          onClick={() => fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-all hover:border-amber-400/80 hover:bg-[#131a2c]/60 ${
            uploading
              ? "bg-[#131a2c] border-amber-400"
              : "border-[#20293d] bg-[#0d1322]"
          }`}
        >
          {uploading ? (
            <div className="space-y-2 py-3">
              <Loader2 className="w-8 h-8 text-amber-400 animate-spin mx-auto" />
              <p className="text-xs font-bold text-white">Uploading file from your device...</p>
              <p className="text-[10px] text-neutral-400">Saving photo securely to server</p>
            </div>
          ) : (
            <div className="space-y-2 py-2">
              <div className="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-400 border border-amber-500/20 flex items-center justify-center mx-auto">
                <Upload className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs font-bold text-white">
                  Click to Upload from Phone or Laptop
                </p>
                <p className="text-[11px] text-neutral-400 mt-0.5">
                  Select photo from your camera, gallery, or local drive
                </p>
              </div>
              <div className="flex items-center justify-center gap-2 pt-1">
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#1b2336] text-neutral-300">
                  PNG, JPG, WEBP {isDocument && ", PDF"}
                </span>
                <span className="text-[10px] text-neutral-500">Up to 15MB</span>
              </div>
            </div>
          )}
        </div>
      )}

      {helperText && (
        <p className="text-[10px] text-neutral-500">{helperText}</p>
      )}
    </div>
  );
}

