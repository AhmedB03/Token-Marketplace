import Link from "next/link";
import { ArrowRight, Shield, Zap, TrendingDown } from "lucide-react";

export default function HomePage() {
  return (
    <div className="flex flex-col">
      {/* Hero */}
      <section className="relative overflow-hidden px-4 pt-20 pb-24 sm:pt-32 sm:pb-32">
        {/* Background glow */}
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-indigo-600/10 blur-[100px] rounded-full" />
        </div>

        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-sm font-medium mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse" />
            Dev marketplace for AI credits
          </div>

          <h1 className="text-4xl sm:text-6xl font-bold text-white leading-tight tracking-tight mb-6">
            Buy discounted AI credits.{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-violet-400">
              Sell unused ones.
            </span>
          </h1>

          <p className="text-lg text-gray-400 max-w-2xl mx-auto mb-10 leading-relaxed">
            TokenFlow is a peer-to-peer marketplace for unused AI API credits. Get up to 20% off
            OpenAI, Anthropic, and Gemini credits — or monetize allocations you won&apos;t use.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link href="/listings" className="btn-primary flex items-center gap-2 px-6 py-3 text-base">
              Browse listings
              <ArrowRight size={16} />
            </Link>
            <Link href="/listings/new" className="btn-secondary flex items-center gap-2 px-6 py-3 text-base">
              Sell your credits
            </Link>
          </div>
        </div>
      </section>

      {/* Stats bar */}
      <section className="border-y border-white/[0.06] bg-white/[0.02] py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 text-center">
            {[
              { label: "Active listings", value: "142" },
              { label: "Avg. discount", value: "16%" },
              { label: "Total traded", value: "$84k" },
              { label: "Verified sellers", value: "38" },
            ].map((stat) => (
              <div key={stat.label}>
                <div className="text-2xl font-bold text-white font-mono">{stat.value}</div>
                <div className="text-sm text-gray-500 mt-0.5">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-4">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-2xl font-bold text-white text-center mb-12">
            Built for developers, by developers
          </h2>
          <div className="grid sm:grid-cols-3 gap-6">
            {[
              {
                icon: Shield,
                title: "Escrow protection",
                description:
                  "Stripe holds payment until the credit transfer is confirmed. No risk for buyers or sellers.",
              },
              {
                icon: TrendingDown,
                title: "Real discounts",
                description:
                  "Credits listed below face value — typically 10–20% off. Filter by platform, amount, and price.",
              },
              {
                icon: Zap,
                title: "Fast transfers",
                description:
                  "Sellers specify transfer method upfront. API key handoffs, org invites, or billing transfers.",
              },
            ].map((feature) => (
              <div key={feature.title} className="card p-6">
                <div className="w-10 h-10 rounded-lg bg-indigo-500/10 flex items-center justify-center mb-4">
                  <feature.icon size={20} className="text-indigo-400" />
                </div>
                <h3 className="font-semibold text-white mb-2">{feature.title}</h3>
                <p className="text-sm text-gray-400 leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-4 pb-20">
        <div className="max-w-2xl mx-auto card p-10 text-center relative overflow-hidden">
          <div className="absolute inset-0 -z-10 bg-gradient-to-br from-indigo-600/10 to-violet-600/5" />
          <h2 className="text-2xl font-bold text-white mb-3">Have credits sitting idle?</h2>
          <p className="text-gray-400 mb-6">
            List your unused allocation in under 2 minutes. We handle escrow and take a 5% platform
            fee on completed sales.
          </p>
          <Link href="/listings/new" className="btn-primary inline-flex items-center gap-2 px-6 py-3">
            Create a listing
            <ArrowRight size={16} />
          </Link>
        </div>
      </section>
    </div>
  );
}
