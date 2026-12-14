"use client"

import { useRouter } from "next/navigation"
import { useEffect } from "react"

import { createClient } from "@/lib/supabase/client"

export default function TradeChatRealtime({ tradeId }: { tradeId: string }) {
    const router = useRouter()

    useEffect(() => {
        const supabase = createClient()

        const channel = supabase
            .channel(`trade-chat:${tradeId}`)
            .on(
                "postgres_changes",
                {
                    event: "INSERT",
                    schema: "public",
                    table: "trade_messages",
                    filter: `trade_id=eq.${tradeId}`,
                },
                () => router.refresh()
            )
            .on(
                "postgres_changes",
                {
                    event: "UPDATE",
                    schema: "public",
                    table: "trades",
                    filter: `id=eq.${tradeId}`,
                },
                () => router.refresh()
            )
            .subscribe((status) => {
                if (status === "SUBSCRIBED") router.refresh()
            })

        return () => {
            void supabase.removeChannel(channel)
        }
    }, [router, tradeId])

    return null
}