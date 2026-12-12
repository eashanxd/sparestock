"use server"

import { createClient } from "@supabase/supabase-js"

export async function checkUsername(username: string) {
    const normalized = username.trim().toLowerCase()

    if (!/^[a-z0-9_]{3,24}$/.test(normalized)) {
        return { status: "invalid" } as const
    }

    const url = process.env.NEXT_PUBLIC_SUPABASE_URL
    const secretKey = process.env.SUPABASE_SECRET_KEY

    if (!url || !secretKey) {
        return { status: "unavailable" } as const
    }

    const supabase = createClient(url, secretKey, {
        auth: { persistSession: false, autoRefreshToken: false },
    })

    const { data, error } = await supabase
        .from("profiles")
        .select("username")
        .eq("username", normalized)
        .maybeSingle()

    if (error) return { status: "unavailable" } as const

    return { status: data ? "taken" : "available" } as const
}