import { redirect } from "next/navigation"
import { connection } from "next/server"
import { Suspense } from "react"

import { createClient } from "@/lib/supabase/server"
import ListingForm from "./listing-form"

async function ProtectedListingForm() {
    await connection()

    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) redirect("/login")

    const { data: membership } = await supabase
        .from("community_memberships")
        .select("community_id")
        .eq("user_id", user.id)
        .maybeSingle()

    const { data: listings } = membership
        ? await supabase
            .from("listings")
            .select("category")
            .eq("community_id", membership.community_id)
            .eq("status", "published")
            .order("category")
        : { data: [] }

    const categories = [...new Set(
        (listings ?? []).map(({ category }) => category.trim()).filter(Boolean)
    )]

    return <ListingForm categories={categories} />
}

function ListingFormSkeleton() {
    return (
        <div role="status">
            <span className="sr-only">Loading listing form…</span>

            <div
                aria-hidden="true"
                className="overflow-hidden rounded-2xl border border-[#D2C5A5] bg-[#FFFCF6] shadow-sm"
            >
                <div className="space-y-5 p-5 motion-safe:animate-pulse sm:p-7">
                    <div className="space-y-2">
                        <div className="h-4 w-32 rounded bg-[#D8DEC8]" />
                        <div className="h-16 rounded-xl border border-dashed border-[#92966F] bg-[#FAF5E9]" />
                        <div className="h-3 w-36 rounded bg-[#E4E7D7]" />
                    </div>

                    <div className="space-y-2">
                        <div className="h-4 w-20 rounded bg-[#D8DEC8]" />
                        <div className="h-11 rounded-xl bg-[#E4E7D7]" />
                    </div>

                    <div className="space-y-2">
                        <div className="h-4 w-24 rounded bg-[#D8DEC8]" />
                        <div className="h-28 rounded-xl bg-[#E4E7D7]" />
                    </div>

                    <div className="grid gap-5 sm:grid-cols-2">
                        {["category", "condition"].map((field) => (
                            <div key={field} className="space-y-2">
                                <div className="h-4 w-20 rounded bg-[#D8DEC8]" />
                                <div className="h-11 rounded-xl bg-[#E4E7D7]" />
                            </div>
                        ))}
                    </div>
                </div>

                <div className="flex flex-col gap-3 border-t border-[#E4D9BC] bg-[#F3EDDF] px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-7">
                    <div className="h-4 w-52 max-w-full rounded bg-[#D8DEC8] motion-safe:animate-pulse" />
                    <div className="h-11 w-full rounded-full bg-[#F7E5BC] motion-safe:animate-pulse sm:w-36" />
                </div>
            </div>
        </div>
    )
}

export default function NewListingPage() {
    return (
        <main className="mx-auto max-w-2xl px-5 py-6 sm:px-8">
            <h1 className="mb-6 font-serif text-4xl tracking-tight">
                List an item
            </h1>

            <Suspense fallback={<ListingFormSkeleton />}>
                <ProtectedListingForm />
            </Suspense>
        </main>
    )
}