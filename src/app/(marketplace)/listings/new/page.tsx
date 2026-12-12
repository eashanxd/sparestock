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

    return <ListingForm />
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