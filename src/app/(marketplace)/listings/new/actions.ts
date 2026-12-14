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

    const coinPrice = formData.get("coinPrice")

    if (coinPrice !== "1" && coinPrice !== "2") {
        return "Choose a price of 1 or 2 coins."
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

    const photo = formData.get("photo")
    const photoBucket = supabase.storage.from("listing-photos")
    let photoPath: string | null = null

    if (photo instanceof File && photo.size > 0) {
        const extensions = new Map([
            ["image/jpeg", "jpg"],
            ["image/png", "png"],
            ["image/webp", "webp"],
        ])
        const extension = extensions.get(photo.type)

        if (!extension || photo.size > 750 * 1024) {
            return "Choose a JPG, PNG, or WebP photo up to 750 KB."
        }

        const path = `${user.id}/${crypto.randomUUID()}.${extension}`
        const { error: uploadError } = await photoBucket.upload(path, photo, {
            contentType: photo.type,
        })

        if (uploadError) {
            console.error("Listing photo upload failed:", uploadError.message)
            return "Couldn’t upload the photo. Please try again."
        }

        photoPath = path
    }

    const { error } = await supabase.from("listings").insert({
        owner_id: user.id,
        community_id: membership.community_id,
        title,
        description,
        category,
        condition,
        coin_price: Number(coinPrice),
        photo_path: photoPath,
        status: "published",
    })

    if (error) {
        if (photoPath) await photoBucket.remove([photoPath])
        return error.code === "23503"
            ? "Your account needs a profile before you can publish an item."
            : "Couldn’t publish the listing. Please try again."
    }

    revalidatePath("/")
    revalidatePath("/my-listings")
    redirect("/my-listings")
}