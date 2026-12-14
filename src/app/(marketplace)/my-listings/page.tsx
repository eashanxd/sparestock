import { Plus } from "lucide-react"
import { cn } from "@/lib/utils"
import Image from "next/image"
import Link from "next/link"
import { redirect } from "next/navigation"
import { connection } from "next/server"
import { Suspense } from "react"

import { buttonVariants } from "@/components/ui/button"
import { createClient } from "@/lib/supabase/server"
import DeleteListingButton from "./delete-listing-button"

import ClearCompletedListingsButton from "./clear-completed-listings-button"

const statusStyles: Record<string, string> = {
    published: "bg-[#C8F0C6] text-[#205824]",
    reserved: "bg-[#FFE6A1] text-[#674600]",
    draft: "bg-[#EEE8DB] text-[#5C5447]",
    claimed: "bg-[#E8D7FF] text-[#54258C]",
}

async function OwnedListings() {
    await connection()

    const supabase = await createClient()
    const {
        data: { user },
    } = await supabase.auth.getUser()

    if (!user) redirect("/login")

    const { data: listings, error } = await supabase
        .from("listings")
        .select("id, title, category, condition, status")
        .eq("owner_id", user.id)
        .eq("completed_hidden", false)
        .order("created_at", { ascending: false })
        .select("id, title, category, condition, status, photo_path")

    if (error) {
        return (
            <p role="alert" className="text-sm text-[#8C462B]">
                Couldn’t load your listings. Try refreshing.
            </p>
        )
    }

    if (!listings?.length) {
        return (
            <div className="rounded-xl border border-[#B9AF8C] bg-[#FFFCF6] p-6">
                <h2 className="font-semibold">You haven’t listed anything yet.</h2>
                <p className="mt-1 text-sm text-[#50563F]">
                    Have something spare? List it for someone on your campus.
                </p>
            </div>
        )
    }

    return (
        <div className="space-y-3">
            {listings.some((item) => item.status === "claimed") && (
                <div className="flex justify-end">
                    <ClearCompletedListingsButton />
                </div>
            )}
            <ul className="divide-y divide-[#E4D9BC] overflow-hidden rounded-xl border border-[#B9AF8C] bg-[#FFFCF6]">
                {listings.map((item) => (
                    <li
                        key={item.id}
                        className="grid grid-cols-[3.5rem_minmax(0,1fr)] items-center gap-x-4 gap-y-2 p-4 sm:grid-cols-[3.5rem_minmax(0,1fr)_auto] sm:px-6"
                    >
                        <div className="relative size-14 overflow-hidden rounded-lg bg-[#EDE6D2]">
                            <Image
                                src={
                                    item.photo_path
                                        ? supabase.storage
                                            .from("listing-photos")
                                            .getPublicUrl(item.photo_path).data.publicUrl
                                        : "/listing-placeholder.png"
                                }
                                alt=""
                                fill
                                unoptimized={Boolean(item.photo_path)}
                                sizes="56px"
                                className="object-cover"
                            />
                        </div>

                        <div className="min-w-0">
                            <h2 className="break-words font-semibold">{item.title}</h2>
                            <p className="mt-1 text-sm text-[#50563F]">
                                {item.category} · {item.condition}
                            </p>
                        </div>

                        <div className="col-start-2 flex flex-wrap items-center gap-2 sm:col-start-3 sm:row-start-1 sm:justify-self-end">
                            <span
                                className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold capitalize ${statusStyles[item.status] ?? "bg-[#EEE8DB] text-[#5C5447]"
                                    }`}
                            >
                                {item.status}
                            </span>

                            {item.status === "published" && (
                                <DeleteListingButton id={item.id} title={item.title} />
                            )}
                        </div>
                    </li>
                ))}
            </ul>
        </div>
    )
}

function MyListingsSkeleton() {
    return (
        <div role="status">
            <span className="sr-only">Loading your listings…</span>

            <ul
                aria-hidden="true"
                className="divide-y divide-[#E4D9BC] overflow-hidden rounded-xl border border-[#B9AF8C] bg-[#FFFCF6] motion-safe:animate-pulse"
            >
                {[1, 2, 3].map((row) => (
                    <li
                        key={row}
                        className="grid grid-cols-[3.5rem_minmax(0,1fr)] items-center gap-x-4 gap-y-2 p-4 sm:grid-cols-[3.5rem_minmax(0,1fr)_auto] sm:px-6"
                    >
                        <div className="size-14 rounded-lg bg-[#D8DEC8]" />

                        <div className="space-y-2">
                            <div className="h-4 w-2/3 max-w-52 rounded bg-[#D8DEC8]" />
                            <div className="h-3 w-1/2 max-w-32 rounded bg-[#E4E7D7]" />
                        </div>

                        <div className="col-start-2 h-6 w-20 rounded-full bg-[#F7E5BC] sm:col-start-3 sm:row-start-1" />
                    </li>
                ))}
            </ul>
        </div>
    )
}

export default function MyListingsPage() {
    return (
        <main className="mx-auto max-w-6xl px-5 py-6 sm:px-8">
            <h1 className="mb-6 font-serif text-4xl tracking-tight sm:text-5xl">
                My Listings
            </h1>

            <Suspense fallback={<MyListingsSkeleton />}>
                <OwnedListings />
            </Suspense>

            <div className="mt-8 flex justify-center">
                <Link
                    href="/listings/new"
                    className={cn(
                        buttonVariants(),
                        "h-11 gap-2  bg-[#353B26] px-5 text-[#FFF3DD]",
                        "hover:bg-[#F0BE6F] hover:text-[#353B26]",
                        "focus-visible:ring-2 focus-visible:ring-[#59623B] focus-visible:ring-offset-2",
                        "motion-safe:transition-colors motion-safe:duration-200 motion-safe:ease-out"
                    )}
                >
                    <Plus aria-hidden="true" className="size-4" />
                    List an item
                </Link>
            </div>
        </main>
    )
}