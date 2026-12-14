"use client"

import { useRouter } from "next/navigation"
import { useEffect } from "react"

import { createClient } from "@/lib/supabase/client"

export default function CoinBalanceRealtime({ userId }: { userId: string }) {
    const router = useRouter()

    useEffect(() => {
        const supabase = createClient()

        const channel = supabase
            .channel(`coin-balance:${userId}`)
            .on(
                "postgres_changes",
                {
                    event: "UPDATE",
                    schema: "public",
                    table: "profiles",
                    filter: `id=eq.${userId}`,
                },
                () => router.refresh()
            )
            .subscribe((status) => {
                if (status === "SUBSCRIBED") router.refresh()
            })

        return () => {
            void supabase.removeChannel(channel)
        }
    }, [router, userId])

    return null
}