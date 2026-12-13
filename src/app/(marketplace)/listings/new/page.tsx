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

export default function NewListingPage() {
    return (
        <main className="mx-auto max-w-2xl px-5 py-6 sm:px-8">
            <h1 className="mb-6 font-serif text-4xl tracking-tight">
                List an item
            </h1>

            <Suspense fallback={<p role="status">Loading form…</p>}>
                <ProtectedListingForm />
            </Suspense>
        </main>
    )
}