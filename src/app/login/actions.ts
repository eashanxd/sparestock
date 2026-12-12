"use server"

import { createServerClient } from "@supabase/ssr"
import { createClient } from "@supabase/supabase-js"
import { cookies } from "next/headers"

const invalidCredentials = {
    error: "Couldn’t sign in. Check your email or username and password.",
}

const unavailable = {
    error: "Sign-in is unavailable right now. Please try again.",
}

export async function signIn(formData: FormData) {
    const identifier = formData.get("identifier")
    const password = formData.get("password")

    if (typeof identifier !== "string" || typeof password !== "string") {
        return invalidCredentials
    }

    const login = identifier.trim()
    if (!login || !password) return invalidCredentials

    const url = process.env.NEXT_PUBLIC_SUPABASE_URL
    const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
    if (!url || !publishableKey) return unavailable

    let email = login

    if (!login.includes("@")) {
        const username = login.toLowerCase()
        if (!/^[a-z0-9_]{3,24}$/.test(username)) return invalidCredentials

        const secretKey = process.env.SUPABASE_SECRET_KEY
        if (!secretKey) return unavailable

        const admin = createClient(url, secretKey, {
            auth: { persistSession: false, autoRefreshToken: false },
        })

        const { data: profile, error: lookupError } = await admin
            .from("profiles")
            .select("id")
            .eq("username", username)
            .maybeSingle()

        if (lookupError) return unavailable
        if (!profile) return invalidCredentials

        const { data, error } = await admin.auth.admin.getUserById(profile.id)
        if (error || !data.user?.email) return invalidCredentials

        email = data.user.email
    }

    const cookieStore = await cookies()
    const supabase = createServerClient(url, publishableKey, {
        cookies: {
            getAll: () => cookieStore.getAll(),
            setAll: (updates) => {
                for (const { name, value, options } of updates) {
                    cookieStore.set(name, value, options)
                }
            },
        },
    })

    const { error } = await supabase.auth.signInWithPassword({ email, password })

    if (error?.status === 429) {
        return { error: "Too many sign-in attempts. Wait a moment and try again." }
    }

    return error ? invalidCredentials : { error: null }
}