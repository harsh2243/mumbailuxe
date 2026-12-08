"use client";

import { useState, useEffect } from "react";
import PartnerHeader from "@/components/partner/PartnerHeader";
import { DeviceFileUploader } from "@/components/ui/DeviceFileUploader";
import {
  FileCheck,
  Upload,
  CheckCircle,
  Clock,
  AlertCircle,
  FileText,
  ExternalLink,
  ShieldCheck,
  Building2,
  X,
} from "lucide-react";

interface DocumentItem {
  type: string;
  name: string;
  fileUrl: string;
  uploadedAt: string;
  status: "pending" | "verified" | "rejected";
  notes?: string;
}

export default function PartnerDocumentsPage() {
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [verificationStatus, setVerificationStatus] = useState<string>("pending_verification");
  const [verificationNotes, setVerificationNotes] = useState<string>("");
  const [hotelName, setHotelName] = useState<string>("My Hotel");
  const [hotelSlug, setHotelSlug] = useState<string>("");
  const [loading, setLoading] = useState(true);

  // Upload modal state
  const [activeUploadDoc, setActiveUploadDoc] = useState<{ type: string; title: string } | null>(null);
  const [uploadFileUrl, setUploadFileUrl] = useState("");
  const [uploadDocName, setUploadDocName] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState("");
  const [uploadError, setUploadError] = useState("");

  const requiredDocConfigs = [
    {
      type: "gst",
      title: "GST Registration Certificate",
      description: "Official GSTIN certificate or composition declaration document.",
      required: true,
    },
    {
      type: "trade_license",
      title: "Trade License / FSSAI Lodging License",
      description: "Municipal corporation trade permit or FSSAI lodging license.",
      required: true,
    },
    {
      type: "property_lease",
      title: "Property Ownership Proof / Registered Lease Deed",
      description: "Proof that you own or legally lease the property building.",
      required: true,
    },
    {
      type: "owner_id",
      title: "Owner / Director Government ID Proof",
      description: "Aadhaar Card, Passport, or Driving License of the authorized owner.",
      required: true,
    },
    {
      type: "bank_cheque",
      title: "Cancelled Cheque / Bank Statement",
      description: "For verifying bank account number & IFSC for weekly booking payouts.",
      required: true,
    },
    {
      type: "fire_safety",
      title: "Fire Safety NOC / Police Registration (Optional)",
      description: "Local fire safety clearance certificate or local police registration.",
      required: false,
    },
  ];

  const fetchDocuments = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/hotel-partner/documents");
      const data = await res.json();
      if (res.ok) {
        setDocuments(data.documents || []);
        setVerificationStatus(data.verificationStatus || "pending_verification");
        setVerificationNotes(data.verificationNotes || "");
      }

      const hotelRes = await fetch("/api/hotel-partner/hotel");
      const hotelData = await hotelRes.json();
      if (hotelRes.ok && hotelData.hotel) {
        setHotelName(hotelData.hotel.name);
        setHotelSlug(hotelData.hotel.slug);
      }
    } catch (err) {
      console.error("Failed to load documents", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, []);

  const openUploadModal = (type: string, title: string) => {
    setActiveUploadDoc({ type, title });
    setUploadDocName(title);
    setUploadFileUrl("");
    setUploadSuccess("");
    setUploadError("");
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeUploadDoc) return;
    setIsSubmitting(true);
    setUploadError("");
    setUploadSuccess("");

    try {
      const res = await fetch("/api/hotel-partner/documents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: activeUploadDoc.type,
          name: uploadDocName,
          fileUrl: uploadFileUrl || `https://docs.mumbaihotels.com/uploads/${activeUploadDoc.type}_${Date.now()}.pdf`,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setUploadError(data.error || "Failed to submit document");
        setIsSubmitting(false);
        return;
      }

      setUploadSuccess("Document uploaded successfully!");
      await fetchDocuments();
      setTimeout(() => {
        setActiveUploadDoc(null);
      }, 1000);
    } catch {
      setUploadError("Network error. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const getUploadedDoc = (type: string) => {
    return documents.find((d) => d.type === type);
  };

  return (
    <div className="flex-1 flex flex-col">
      <PartnerHeader
        title="Required Documents & Property Verification"
        subtitle="Upload verified legal documents to publish your hotel to the main website"
        hotelName={hotelName}
        verificationStatus={verificationStatus as any}
        hotelSlug={hotelSlug}
      />

      <div className="p-4 sm:p-6 lg:p-8 space-y-6 sm:space-y-8 max-w-6xl">
        {/* Verification Status Overview Banner */}
        <div className="p-4 sm:p-6 rounded-3xl bg-[#0D1B2A] border border-[#1b2b40] shadow-xl space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block">
                Public Website Listing Status
              </span>
              <div className="flex items-center gap-2">
                {verificationStatus === "verified" ? (
                  <span className="inline-flex items-center gap-1.5 text-base font-bold text-emerald-400">
                    <ShieldCheck className="w-5 h-5 text-emerald-400" />
                    Verified & Live on Public Website
                  </span>
                ) : verificationStatus === "rejected" ? (
                  <span className="inline-flex items-center gap-1.5 text-base font-bold text-rose-400">
                    <AlertCircle className="w-5 h-5 text-rose-400" />
                    Verification Rejected (Action Required)
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-base font-bold text-amber-400">
                    <Clock className="w-5 h-5 text-amber-400 animate-pulse" />
                    Pending Document Review & Verification
                  </span>
                )}
              </div>
            </div>

            <div className="text-right">
              <span className="text-xs text-slate-400 block">
                Documents Provided:
              </span>
              <span className="text-xl font-black text-white">
                {documents.length} / 5 Required
              </span>
            </div>
          </div>

          <div className="pt-3 border-t border-[#1b2b40] text-xs text-slate-300 leading-relaxed">
            <p>
              <strong>Compliance Policy:</strong> In accordance with hospitality aggregator regulations, only hotels with verified business licenses and owner proofs are displayed in public customer search. Once all documents are uploaded and verified by our operations team, your hotel will automatically be live and ready to take reservations.
            </p>
          </div>
        </div>

        {/* Documents Grid */}
        <div className="space-y-4">
          <div>
            <h2 className="text-lg font-bold text-white">
              Required Onboarding Documents
            </h2>
            <p className="text-xs text-slate-400">
              Submit clear PDF copies or photos of the documents below.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {requiredDocConfigs.map((cfg) => {
              const uploaded = getUploadedDoc(cfg.type);

              return (
                <div
                  key={cfg.type}
                  className="p-5 rounded-2xl bg-[#0D1B2A] border border-[#1b2b40] space-y-4 flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <div className="p-2 rounded-xl bg-blue-900/30 text-blue-400">
                          <FileText className="w-4 h-4" />
                        </div>
                        <h3 className="font-bold text-white text-sm">
                          {cfg.title}
                        </h3>
                      </div>
                      {cfg.required && (
                        <span className="text-[10px] font-bold text-[#FBBF24] bg-amber-950/60 border border-amber-800/80 px-2 py-0.5 rounded-full">
                          Required
                        </span>
                      )}
                    </div>

                    <p className="text-xs text-slate-400 leading-relaxed">
                      {cfg.description}
                    </p>
                  </div>

                  {/* Upload State & Actions */}
                  <div className="pt-3 border-t border-[#1b2b40] flex items-center justify-between">
                    <div>
                      {uploaded ? (
                        <div className="flex items-center gap-1.5 text-xs font-semibold">
                          {uploaded.status === "verified" ? (
                            <span className="text-emerald-400 flex items-center gap-1">
                              <CheckCircle className="w-3.5 h-3.5" />
                              Approved by Admin
                            </span>
                          ) : uploaded.status === "rejected" ? (
                            <span className="text-rose-400 flex items-center gap-1">
                              <AlertCircle className="w-3.5 h-3.5" />
                              Rejected (Please Re-upload)
                            </span>
                          ) : (
                            <span className="text-amber-400 flex items-center gap-1">
                              <Clock className="w-3.5 h-3.5" />
                              Pending Verification
                            </span>
                          )}
                        </div>
                      ) : (
                        <span className="text-xs text-slate-500 font-medium">
                          Not yet uploaded
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      {uploaded && (
                        <a
                          href={uploaded.fileUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-2.5 py-1 rounded-lg bg-[#142336] hover:bg-[#1b2b40] text-slate-300 text-xs font-semibold flex items-center gap-1"
                        >
                          <span>View</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}

                      <button
                        onClick={() => openUploadModal(cfg.type, cfg.title)}
                        className="px-3.5 py-1.5 rounded-xl bg-[#17428B] hover:bg-[#102C5E] text-white text-xs font-bold flex items-center gap-1.5 shadow-sm cursor-pointer"
                      >
                        <Upload className="w-3.5 h-3.5" />
                        <span>{uploaded ? "Update" : "Upload File"}</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Upload Document Modal */}
      {activeUploadDoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="bg-[#0D1B2A] border border-[#1b2b40] rounded-2xl w-full max-w-md max-h-[92dvh] overflow-y-auto p-4 sm:p-6 space-y-4 sm:space-y-5 text-white shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-[#1b2b40]">
              <div className="flex items-center gap-2">
                <FileCheck className="w-5 h-5 text-[#FBBF24]" />
                <h3 className="font-bold text-sm">
                  Upload {activeUploadDoc.title}
                </h3>
              </div>
              <button
                onClick={() => setActiveUploadDoc(null)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {uploadSuccess && (
              <div className="p-3 rounded-xl bg-emerald-950/60 border border-emerald-800 text-xs text-emerald-300 flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-400" />
                <span>{uploadSuccess}</span>
              </div>
            )}

            {uploadError && (
              <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-800 text-xs text-rose-300 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-400" />
                <span>{uploadError}</span>
              </div>
            )}

            <form onSubmit={handleUploadSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  Document Title / Identifier
                </label>
                <input
                  type="text"
                  required
                  value={uploadDocName}
                  onChange={(e) => setUploadDocName(e.target.value)}
                  className="w-full bg-[#142336] border border-[#223650] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#17428B]"
                />
              </div>

              <div>
                <DeviceFileUploader
                  label="Select File from Phone or Laptop *"
                  value={uploadFileUrl}
                  onChange={(url) => setUploadFileUrl(url)}
                  accept="application/pdf,image/png,image/jpeg,image/webp,image/heic"
                  isDocument={true}
                  helperText="Upload official scan copy (PDF or photo) directly from your device."
                />
              </div>

              <div className="pt-2 flex gap-3">
                <button
                  type="button"
                  onClick={() => setActiveUploadDoc(null)}
                  className="w-1/2 py-2.5 rounded-xl border border-slate-600 text-slate-300 text-xs font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting || !uploadFileUrl}
                  className="w-1/2 py-2.5 rounded-xl bg-[#17428B] hover:bg-[#102C5E] text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-md disabled:opacity-50 cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>{isSubmitting ? "Submitting..." : "Submit for Review"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

