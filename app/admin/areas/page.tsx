import connectDB from "@/lib/mongodb";
import Area from "@/models/Area";
import AdminHeader from "@/components/admin/AdminHeader";
import Link from "next/link";
import Image from "next/image";
import { MapPin, Plus, Edit, ExternalLink, HelpCircle, CheckCircle, ArrowRight } from "lucide-react";

export default async function AdminAreasPage() {
  await connectDB();
  const areas = await Area.find({}).sort({ popularRank: 1 }).lean();

  return (
    <div className="flex-1 flex flex-col">
      <AdminHeader
        title="Mumbai Neighborhoods & SEO Hubs"
        subtitle={`Total ${areas.length} dedicated Mumbai area landing pages configured for Google search`}
        actionText="Add New Mumbai Area"
        actionHref="/admin/areas/new"
      />

      <div className="p-3 sm:p-6 lg:p-8 space-y-6 max-w-7xl">
        {/* Info banner */}
        <div className="luxury-glass bg-[#121828] border border-amber-500/20 p-4 rounded-2xl flex items-center justify-between text-xs text-neutral-300">
          <div>
            <span className="font-semibold text-amber-300 block">
              SEO High-Priority Mumbai Strategy
            </span>
            <span className="text-[11px] text-neutral-400">
              Each area automatically receives a dedicated URL (`/hotels-in-[slug]`), unique schema markup (FAQPage & Breadcrumbs), and customized concierge guidance.
            </span>
          </div>
        </div>

        {/* Areas Table */}
        <div className="luxury-glass bg-[#111726] border border-[#232d44] rounded-2xl overflow-hidden shadow-2xl">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-left text-xs">
              <thead>
                <tr className="border-b border-[#20293d] bg-[#0c111e] text-neutral-400 uppercase tracking-wider text-[10px]">
                  <th className="py-3 px-4 font-semibold">Area / Destination</th>
                  <th className="py-3 px-4 font-semibold">URL Path</th>
                  <th className="py-3 px-4 font-semibold">Rank</th>
                  <th className="py-3 px-4 font-semibold">Hotels</th>
                  <th className="py-3 px-4 font-semibold">SEO FAQs</th>
                  <th className="py-3 px-4 font-semibold">Status</th>
                  <th className="py-3 px-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1b2438]">
                {areas.map((a: any) => (
                  <tr key={a._id.toString()} className="hover:bg-[#151c2e] transition-colors">
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-3">
                        <div className="relative w-12 h-10 rounded-lg overflow-hidden shrink-0 border border-neutral-700">
                          <Image
                            src={a.heroImage || "https://images.unsplash.com/photo-1570168007204-dfb528c6958f?auto=format&fit=crop&w=300&q=80"}
                            alt={a.name}
                            fill
                            className="object-cover"
                          />
                        </div>
                        <div>
                          <span className="font-bold text-white text-sm block">
                            {a.name}
                          </span>
                          <span className="text-[11px] text-neutral-400 block line-clamp-1 max-w-sm">
                            {a.metaTitle}
                          </span>
                        </div>
                      </div>
                    </td>

                    <td className="py-4 px-4">
                      <code className="text-amber-400 font-mono text-[11px] bg-[#0a0e19] px-2 py-1 rounded border border-[#232c42]">
                        /hotels-in-{a.slug}
                      </code>
                    </td>

                    <td className="py-4 px-4">
                      <span className="font-bold text-neutral-300">
                        #{a.popularRank || 0}
                      </span>
                    </td>

                    <td className="py-4 px-4">
                      <span className="px-2.5 py-1 rounded-full bg-[#172033] text-amber-300 font-bold border border-[#27344d] text-xs">
                        {a.hotelCount || 0} Hotels
                      </span>
                    </td>

                    <td className="py-4 px-4">
                      <span className="text-neutral-400 flex items-center gap-1">
                        <HelpCircle className="w-3.5 h-3.5 text-neutral-500" />
                        {a.faqs?.length || 0} Questions
                      </span>
                    </td>

                    <td className="py-4 px-4">
                      {a.isActive ? (
                        <span className="text-emerald-400 font-semibold flex items-center gap-1 text-[11px]">
                          <CheckCircle className="w-3 h-3" />
                          Indexed
                        </span>
                      ) : (
                        <span className="text-neutral-500">Draft</span>
                      )}
                    </td>

                    <td className="py-4 px-4 text-right space-x-1.5 whitespace-nowrap">
                      <Link
                        href={`/hotels-in-${a.slug}`}
                        target="_blank"
                        className="p-2 rounded-lg bg-[#182136] text-neutral-400 hover:text-white inline-block"
                        title="View public area page"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </Link>
                      <Link
                        href={`/admin/areas/${a._id}/edit`}
                        className="p-2 rounded-lg bg-amber-500/15 text-amber-300 hover:bg-amber-500/25 inline-block"
                        title="Edit area and SEO text"
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
