import { connection } from "next/server"
import { Suspense } from "react"

import ListingBrowser from "@/components/listing-browser"
import { createClient } from "@/lib/supabase/server"

async function PublishedListings() {
    await connection()

    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    let memberCampusId: string | null = null

    if (user) {
        const { data: membership, error } = await supabase
            .from("community_memberships")
            .select("community_id")
            .eq("user_id", user.id)
            .maybeSingle()

        if (error) {
            return <p role="alert">Couldn’t load your campus. Try refreshing.</p>
        }

        if (!membership) {
            return <p>You need a campus membership to browse as a member.</p>
        }

        memberCampusId = membership.community_id
    }

    let listingsQuery = supabase
        .from("listings")
        .select("id, title, category, condition, community_id")
        .eq("status", "published")
        .order("created_at", { ascending: false })
        .select("id, title, category, condition, community_id, photo_path")

    let communitiesQuery = supabase
        .from("communities")
        .select("id, name")
        .order("name")

    if (memberCampusId !== null) {
        listingsQuery = listingsQuery.eq("community_id", memberCampusId)
        communitiesQuery = communitiesQuery.eq("id", memberCampusId)
    }

    const [listingsResult, communitiesResult] = await Promise.all([
        listingsQuery,
        communitiesQuery,
    ])

    if (listingsResult.error || communitiesResult.error) {
        return <p role="alert">Couldn’t load listings. Try refreshing.</p>
    }

    const photoBucket = supabase.storage.from("listing-photos")
    const listings = (listingsResult.data ?? []).map(({ photo_path, ...item }) => ({
        ...item,
        photo: photo_path
            ? photoBucket.getPublicUrl(photo_path).data.publicUrl
            : undefined,
    }))

    return (
        <ListingBrowser
            listings={listings}
            communities={communitiesResult.data ?? []}
            memberCampusId={memberCampusId}
        />
    )
}

function BrowseSkeleton() {
    return (
        <div role="status">
            <span className="sr-only">Loading listings…</span>

            <div aria-hidden="true" className="space-y-5">
                <div className="h-10 w-48 rounded-lg bg-[#D8DEC8] motion-safe:animate-pulse" />

                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#D2C5A5] p-3 motion-safe:animate-pulse">
                    <div className="h-9 w-28 rounded-full bg-[#D8DEC8]" />
                    <div className="h-10 w-full rounded-lg bg-[#D8DEC8] sm:w-64" />
                </div>

                <div className="h-4 w-12 rounded bg-[#D8DEC8] motion-safe:animate-pulse" />

                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    {[1, 2, 3].map((card) => (
                        <div
                            key={card}
                            className="overflow-hidden rounded-2xl border border-[#E4D9BC] bg-[#FFFCF6] shadow-sm"
                        >
                            <div className="motion-safe:animate-pulse">
                                <div className="aspect-[16/10] bg-[#D8DEC8]" />

                                <div className="space-y-2 p-4">
                                    <div className="h-6 w-20 rounded-full bg-[#F7E5BC]" />
                                    <div className="h-5 w-2/3 rounded-md bg-[#E4E7D7]" />
                                    <div className="h-4 w-1/2 rounded-md bg-[#E4E7D7]" />
                                    <div className="h-3 w-28 rounded-md bg-[#E4E7D7]" />
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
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

            <Suspense fallback={<BrowseSkeleton />}>
                <PublishedListings />
            </Suspense>
        </main>
    )
}