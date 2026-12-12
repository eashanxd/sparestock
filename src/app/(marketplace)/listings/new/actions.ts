"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"

import { createClient } from "@/lib/supabase/server"

export async function publishListing(_previous: string, formData: FormData) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) redirect("/login")

    const title = String(formData.get("title") ?? "").trim()
    const description = String(formData.get("description") ?? "").trim()
    const category = String(formData.get("category") ?? "").trim()
    const condition = String(formData.get("condition") ?? "").trim()

    if (!title || !description || !category || !condition) {
        return "Fill in all four fields."
    }

    if (
        title.length > 120 ||
        description.length > 1000 ||
        category.length > 60 ||
        condition.length > 80
    ) {
        return "One of the fields exceeds its character limit."
    }

    const { data: membership, error: membershipError } = await supabase
        .from("community_memberships")
        .select("community_id")
        .eq("user_id", user.id)
        .maybeSingle()

    if (membershipError) {
        return "Couldn’t load your campus. Please try again."
    }

    if (!membership) {
        return "Your account doesn’t belong to a campus yet."
    }

    const { error } = await supabase.from("listings").insert({
        owner_id: user.id,
        community_id: membership.community_id,
        title,
        description,
        category,
        condition,
        status: "published",
    })

    if (error) {
        return error.code === "23503"
            ? "Your account needs a profile before you can publish an item."
            : "Couldn’t publish the listing. Please try again."
    }

    revalidatePath("/")
    revalidatePath("/my-listings")
    redirect("/my-listings")
}