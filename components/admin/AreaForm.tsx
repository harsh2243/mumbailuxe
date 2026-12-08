"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  MapPin,
  Save,
  ArrowLeft,
  AlertCircle,
  Plus,
  Trash2,
  HelpCircle,
  Sparkles,
} from "lucide-react";

interface FAQItem {
  question: string;
  answer: string;
}

interface AreaFormProps {
  initialData?: any;
  isEditing?: boolean;
}

export function AreaForm({ initialData, isEditing = false }: AreaFormProps) {
  const router = useRouter();

  const [name, setName] = useState(initialData?.name || "");
  const [slug, setSlug] = useState(initialData?.slug || "");
  const [popularRank, setPopularRank] = useState(initialData?.popularRank || 1);
  const [heroImage, setHeroImage] = useState(
    initialData?.heroImage ||
      "https://images.unsplash.com/photo-1570168007204-dfb528c6958f?auto=format&fit=crop&w=1200&q=80"
  );
  const [description, setDescription] = useState(initialData?.description || "");
  const [richSeoContent, setRichSeoContent] = useState(initialData?.richSeoContent || "");
  const [metaTitle, setMetaTitle] = useState(initialData?.metaTitle || "");
  const [metaDescription, setMetaDescription] = useState(initialData?.metaDescription || "");
  const [isActive, setIsActive] = useState(initialData?.isActive ?? true);

  // Landmarks
  const [landmarks, setLandmarks] = useState<string[]>(
    initialData?.landmarks || [
      "Chhatrapati Shivaji Maharaj International Airport T2 (10 mins)",
      "Metro Station (5 mins)",
    ]
  );
  const [newLandmark, setNewLandmark] = useState("");

  // FAQs
  const [faqs, setFaqs] = useState<FAQItem[]>(
    initialData?.faqs || [
      {
        question: "How far is this area from Mumbai International Airport T2?",
        answer: "Most hotels in this area are located within 10 to 15 minutes drive from Airport T2.",
      },
    ]
  );
  const [newQuestion, setNewQuestion] = useState("");
  const [newAnswer, setNewAnswer] = useState("");

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleGenerateSlug = () => {
    const generated = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)+/g, "");
    setSlug(generated);
    if (!metaTitle) {
      setMetaTitle(`Best Hotels in ${name} Mumbai | Verified Luxury & Boutique Stays`);
    }
  };

  const handleAddLandmark = () => {
    if (!newLandmark.trim()) return;
    setLandmarks([...landmarks, newLandmark.trim()]);
    setNewLandmark("");
  };

  const handleRemoveLandmark = (idx: number) => {
    setLandmarks(landmarks.filter((_, i) => i !== idx));
  };

  const handleAddFaq = () => {
    if (!newQuestion.trim() || !newAnswer.trim()) return;
    setFaqs([...faqs, { question: newQuestion.trim(), answer: newAnswer.trim() }]);
    setNewQuestion("");
    setNewAnswer("");
  };

  const handleRemoveFaq = (idx: number) => {
    setFaqs(faqs.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    const payload = {
      city: "Mumbai",
      name,
      slug,
      popularRank,
      heroImage,
      description,
      richSeoContent,
      metaTitle,
      metaDescription,
      isActive,
      landmarks,
      faqs,
    };

    try {
      const url = isEditing
        ? `/api/admin/areas/${initialData._id}`
        : "/api/admin/areas";
      const method = isEditing ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Failed to save area");
        setIsLoading(false);
        return;
      }

      router.push("/admin/areas");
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

      {/* Basic Area Details */}
      <div className="luxury-glass bg-[#111726] border border-[#232d44] p-6 rounded-2xl space-y-4">
        <h3 className="text-base font-serif font-bold text-white flex items-center gap-2">
          <MapPin className="w-4 h-4 text-amber-400" />
          Mumbai Area Definition & Ranking
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-neutral-300 mb-1">
              Area Name *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Bandra West (Queen of Suburbs)"
              className="w-full bg-[#0a0e19] border border-[#242f47] rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-semibold text-neutral-300">
                URL Slug (/hotels-in-[slug]) *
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
              placeholder="bandra-west"
              className="w-full bg-[#0a0e19] border border-[#242f47] rounded-xl px-3.5 py-2.5 text-xs text-white font-mono focus:outline-none focus:border-amber-400"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-neutral-300 mb-1">
              Popularity Display Rank (1 = Top)
            </label>
            <input
              type="number"
              min={1}
              value={popularRank}
              onChange={(e) => setPopularRank(Number(e.target.value))}
              className="w-full bg-[#0a0e19] border border-[#242f47] rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-neutral-300 mb-1">
              Hero Cover Image URL
            </label>
            <input
              type="url"
              required
              value={heroImage}
              onChange={(e) => setHeroImage(e.target.value)}
              placeholder="https://images.unsplash.com/..."
              className="w-full bg-[#0a0e19] border border-[#242f47] rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-neutral-300 mb-1">
              Top Area Overview (Shown in Hero Section) *
            </label>
            <textarea
              required
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Write an intro explaining why travelers should stay in this Mumbai neighborhood..."
              className="w-full bg-[#0a0e19] border border-[#242f47] rounded-xl p-3 text-xs text-white focus:outline-none focus:border-amber-400 leading-relaxed"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-amber-400 mb-1">
              In-Depth 200–500 Word SEO Content Block (Primary Keywords for Google Page 1)
            </label>
            <textarea
              rows={6}
              value={richSeoContent}
              onChange={(e) => setRichSeoContent(e.target.value)}
              placeholder="Write a comprehensive 200-500+ word guide packed with relevant keywords like 'hotels in [area]', 'budget hotels near [landmark]', 'couple friendly hotels in [area]', 'transit rooms', 'pay at hotel'..."
              className="w-full bg-[#0a0e19] border border-[#242f47] rounded-xl p-3 text-xs text-white focus:outline-none focus:border-amber-400 leading-relaxed font-sans"
            />
            <span className="text-[10px] text-neutral-400 mt-1 block">
              This in-depth keyword text is displayed prominently at the bottom of the area page alongside price comparison tables to dominate Google rankings.
            </span>
          </div>
        </div>
      </div>

      {/* SEO Metadata */}
      <div className="luxury-glass bg-[#111726] border border-[#232d44] p-6 rounded-2xl space-y-4">
        <h3 className="text-base font-serif font-bold text-white flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-amber-400" />
          Google SEO Metadata
        </h3>

        <div>
          <label className="block text-xs font-semibold text-neutral-300 mb-1">
            Meta Title *
          </label>
          <input
            type="text"
            required
            value={metaTitle}
            onChange={(e) => setMetaTitle(e.target.value)}
            placeholder="e.g. Best Hotels in Bandra West Mumbai | Sea-Facing & Trendy Stays"
            className="w-full bg-[#0a0e19] border border-[#242f47] rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-neutral-300 mb-1">
            Meta Description *
          </label>
          <textarea
            required
            rows={2}
            value={metaDescription}
            onChange={(e) => setMetaDescription(e.target.value)}
            placeholder="e.g. Book handpicked boutique & luxury hotels in Bandra West, Mumbai near Bandstand, Carter Road..."
            className="w-full bg-[#0a0e19] border border-[#242f47] rounded-xl p-3 text-xs text-white focus:outline-none focus:border-amber-400 leading-relaxed"
          />
        </div>
      </div>

      {/* Landmarks Section */}
      <div className="luxury-glass bg-[#111726] border border-[#232d44] p-6 rounded-2xl space-y-4">
        <h3 className="text-base font-serif font-bold text-white">
          Nearby Landmarks & Connectivity
        </h3>
        <div className="flex gap-2">
          <input
            type="text"
            value={newLandmark}
            onChange={(e) => setNewLandmark(e.target.value)}
            placeholder="e.g. Bandra-Worli Sea Link Entrance (5 mins)"
            className="flex-1 bg-[#0a0e19] border border-[#242f47] rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
          />
          <button
            type="button"
            onClick={handleAddLandmark}
            className="px-4 py-2 rounded-xl bg-[#1d273f] hover:bg-amber-500/20 text-neutral-200 hover:text-amber-300 text-xs font-semibold border border-neutral-700 transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add</span>
          </button>
        </div>

        <div className="space-y-1.5 pt-2">
          {landmarks.map((landmark, idx) => (
            <div
              key={landmark + idx}
              className="flex items-center justify-between p-2.5 rounded-xl bg-[#0a0e19] border border-[#20293d] text-xs text-neutral-200"
            >
              <span>{landmark}</span>
              <button
                type="button"
                onClick={() => handleRemoveLandmark(idx)}
                className="text-red-400 hover:text-red-300 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* FAQ Builder for Schema.org */}
      <div className="luxury-glass bg-[#111726] border border-[#232d44] p-6 rounded-2xl space-y-4">
        <h3 className="text-base font-serif font-bold text-white flex items-center gap-2">
          <HelpCircle className="w-4 h-4 text-amber-400" />
          SEO FAQs (Builds Google FAQPage Schema)
        </h3>

        <div className="space-y-2 bg-[#090d16] p-4 rounded-xl border border-[#20293d]">
          <input
            type="text"
            value={newQuestion}
            onChange={(e) => setNewQuestion(e.target.value)}
            placeholder="Question: e.g. How far is Bandra West from Mumbai Airport?"
            className="w-full bg-[#111726] border border-[#242f47] rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
          />
          <textarea
            rows={2}
            value={newAnswer}
            onChange={(e) => setNewAnswer(e.target.value)}
            placeholder="Answer: e.g. Bandra West is located approximately 8 km (15 to 20 minutes) from Mumbai Domestic Airport..."
            className="w-full bg-[#111726] border border-[#242f47] rounded-xl p-3 text-xs text-white focus:outline-none focus:border-amber-400"
          />
          <button
            type="button"
            onClick={handleAddFaq}
            className="px-4 py-2 rounded-xl gold-gradient-btn text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add FAQ to Page</span>
          </button>
        </div>

        <div className="space-y-3 pt-2">
          {faqs.map((faq, idx) => (
            <div
              key={faq.question + idx}
              className="p-3.5 rounded-xl bg-[#0a0e19] border border-[#20293d] space-y-1 relative"
            >
              <div className="flex items-start justify-between gap-4">
                <span className="font-semibold text-white text-xs block">
                  Q: {faq.question}
                </span>
                <button
                  type="button"
                  onClick={() => handleRemoveFaq(idx)}
                  className="text-red-400 hover:text-red-300 shrink-0 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
              <p className="text-[11px] text-neutral-400 leading-relaxed">
                A: {faq.answer}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Buttons */}
      <div className="flex items-center justify-between pt-4">
        <Link
          href="/admin/areas"
          className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#141b2e] hover:bg-[#1a233b] text-neutral-300 text-xs font-semibold transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Cancel & Back</span>
        </Link>

        <button
          type="submit"
          disabled={isLoading}
          className="gold-gradient-btn px-6 py-3 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-2 cursor-pointer shadow-lg shadow-amber-500/10 disabled:opacity-50"
        >
          <Save className="w-4 h-4" />
          <span>{isLoading ? "Saving Area..." : isEditing ? "Update Area" : "Save Area"}</span>
        </button>
      </div>
    </form>
  );
}

export default AreaForm;
