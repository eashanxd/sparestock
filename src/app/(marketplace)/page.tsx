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

    return (
        <ListingBrowser
            listings={listingsResult.data ?? []}
            communities={communitiesResult.data ?? []}
            memberCampusId={memberCampusId}
        />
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

            <Suspense fallback={<p role="status">Loading listings…</p>}>
                <PublishedListings />
            </Suspense>
        </main>
    )
}