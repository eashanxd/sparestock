"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"

import { createClient } from "@/lib/supabase/server"

const tradeMessages = new Set([
    "Trade not found.",
    "This reservation is no longer active.",
    "Only the person receiving the item can confirm pickup.",
    "This listing is no longer reserved.",
])

export async function finishTrade(
    tradeId: string,
    _previousMessage: string,
    formData: FormData
): Promise<string> {
    const action = formData.get("action")

    if (action !== "confirm" && action !== "cancel") {
        return "Choose whether to confirm pickup or cancel the reservation."
    }

    if (!/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(tradeId)) {
        return "This trade link is invalid."
    }

    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) redirect("/login")

    const { error } = await supabase.rpc("finish_listing_trade", {
        p_trade_id: tradeId,
        p_action: action,
    })

    if (error) {
        if (error.code === "P0001" && tradeMessages.has(error.message)) {
            return error.message
        }

        console.error("Couldn’t update trade:", error.code, error.message)
        return "Couldn’t update this trade. Please try again."
    }

    revalidatePath("/", "layout")
    return ""
}

export async function acceptTrade(
    tradeId: string,
    _previousMessage: string,
    _formData: FormData
): Promise<string> {
    if (!/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(tradeId)) {
        return "This trade link is invalid."
    }

    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) redirect("/login")

    const { error } = await supabase.rpc("accept_listing_trade", {
        p_trade_id: tradeId,
    })

    if (error) {
        return "Couldn’t accept this reservation. Refresh My Trades and try again."
    }

    revalidatePath("/trades")
    revalidatePath(`/trades/${tradeId}`)
    return ""
}

export async function clearTradeHistory(): Promise<string> {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) redirect("/login")

    const { error } = await supabase.rpc("clear_trade_history")

    if (error) {
        return "Couldn’t clear your trade history. Please try again."
    }

    revalidatePath("/trades")
    return ""
}