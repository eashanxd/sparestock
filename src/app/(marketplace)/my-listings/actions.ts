"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"

import { createClient } from "@/lib/supabase/server"

export async function deleteListing(_previous: string, formData: FormData) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) redirect("/login")

    const id = formData.get("id")
    if (typeof id !== "string" || !id) return "Missing listing ID."

    const { data, error } = await supabase
        .from("listings")
        .delete()
        .eq("id", id)
        .eq("owner_id", user.id)
        .eq("status", "published")
        .select("id")
        .maybeSingle()

    if (error?.code === "23503") {
        return "This listing has trade history and can’t be deleted."
    }

    if (error) return "Couldn’t delete the listing. Please try again."
    if (!data) return "This listing is no longer available to delete."

    revalidatePath("/")
    revalidatePath("/my-listings")
    return ""
}

export async function clearCompletedListings(): Promise<string> {
    const supabase = await createClient()
    const { error } = await supabase.rpc("clear_completed_listings")

    if (error) {
        return "Couldn’t clear completed listings. Please try again."
    }

    revalidatePath("/my-listings")
    return ""
}