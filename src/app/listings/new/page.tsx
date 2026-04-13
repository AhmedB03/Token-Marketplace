import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { CreateListingForm } from "@/components/CreateListingForm";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

export default async function NewListingPage() {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect("/api/auth/signin?callbackUrl=/listings/new");
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10">
      <Link
        href="/listings"
        className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-300 transition-colors mb-6"
      >
        <ArrowLeft size={14} />
        Back to listings
      </Link>

      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white mb-1">Create a listing</h1>
        <p className="text-gray-400 text-sm">
          List your unused AI API credits. You&apos;ll receive payment once the transfer is confirmed.
        </p>
      </div>

      <CreateListingForm />
    </div>
  );
}
