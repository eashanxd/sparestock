import { connection } from "next/server"
import { Suspense } from "react"

import ListingBrowser from "@/components/listing-browser"
import { createClient } from "@/lib/supabase/server"

async function PublishedListings() {
    await connection()

    const supabase = await createClient()
    const { data: listings, error } = await supabase
        .from("listings")
        .select("id, title, category, condition")
        .eq("status", "published")
        .order("created_at", { ascending: false })

    if (error) {
        return (
            <p role="status" className="text-sm text-[#8C462B]">
                Couldn’t load listings. Try refreshing the page.
            </p>
        )
    }

    return <ListingBrowser listings={listings ?? []} />
}

export default function HomePage() {
    return (
        <main className="mx-auto max-w-6xl px-5 py-6 sm:px-8">
            <h1
                id="browse-title"
                className="mb-6 font-serif text-4xl tracking-tight sm:text-5xl"
            >
                Browse items
            </h1>

            <Suspense fallback={<p role="status">Loading listings…</p>}>
                <PublishedListings />
            </Suspense>
        </main>
    )
}