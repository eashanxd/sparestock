"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"

import { createClient } from "@/lib/supabase/server"

const reservationMessages = new Set([
    "This item is no longer available.",
    "You can’t reserve your own item.",
    "You can only reserve items from your campus.",
    "You don’t have enough coins to reserve this item.",
])

export async function reserveListing(
    listingId: string,
    _previousMessage: string,
    _formData: FormData
): Promise<string> {
    if (!/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(listingId)) {
        return "This listing link is invalid."
    }

    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) redirect("/login")

    const { error } = await supabase.rpc("reserve_listing", {
        p_listing_id: listingId,
    })

    if (error) {
        if (error.code === "P0001" && reservationMessages.has(error.message)) {
            return error.message
        }

        console.error("Listing reservation failed:", error.code, error.message)
        return "Couldn’t reserve this item. Please try again."
    }

    // Refresh the marketplace layout so the coin balance updates too.
    revalidatePath("/", "layout")
    redirect("/trades")
}