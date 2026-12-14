"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"

import { createClient } from "@/lib/supabase/server"

export async function sendTradeMessage(
    tradeId: string,
    _previousMessage: string,
    formData: FormData
): Promise<string> {
    const body = String(formData.get("message") ?? "").trim()

    if (!body || body.length > 1000) {
        return "Enter a message between 1 and 1,000 characters."
    }

    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) redirect("/login")

    const { error } = await supabase.from("trade_messages").insert({
        trade_id: tradeId,
        sender_id: user.id,
        body,
    })

    if (error) {
        return error.code === "42501"
            ? "You can send messages only while your reservation is open."
            : "Couldn’t send your message. Please try again."
    }

    revalidatePath(`/trades/${tradeId}`)
    return ""
}