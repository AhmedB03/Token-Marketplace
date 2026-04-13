import Link from "next/link";
import { CheckCircle2, ShieldCheck, ArrowRight } from "lucide-react";

export default function CheckoutSuccessPage() {
  return (
    <div className="max-w-lg mx-auto px-4 py-24 text-center">
      <div className="w-16 h-16 rounded-full bg-emerald-500/10 flex items-center justify-center mx-auto mb-6">
        <CheckCircle2 size={32} className="text-emerald-400" />
      </div>
      <h1 className="text-2xl font-bold text-white mb-3">Payment authorized</h1>
      <p className="text-gray-400 leading-relaxed mb-8">
        Your payment is being held in escrow. The seller has been notified and has 48 hours to
        complete the credit transfer. You&apos;ll receive an email once it&apos;s done.
      </p>

      <div className="card p-5 text-left mb-8">
        <div className="flex items-start gap-3">
          <ShieldCheck size={18} className="text-indigo-400 mt-0.5 flex-shrink-0" />
          <div>
            <h3 className="text-sm font-semibold text-indigo-300 mb-1">What happens next</h3>
            <ol className="text-sm text-gray-400 space-y-1.5 list-decimal list-inside">
              <li>Seller initiates the credit transfer (within 48h)</li>
              <li>You confirm receipt of credits</li>
              <li>Funds are released to the seller</li>
            </ol>
          </div>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 justify-center">
        <Link href="/dashboard" className="btn-primary flex items-center justify-center gap-2">
          View my purchases
          <ArrowRight size={15} />
        </Link>
        <Link href="/listings" className="btn-secondary">
          Continue browsing
        </Link>
      </div>
    </div>
  );
}
