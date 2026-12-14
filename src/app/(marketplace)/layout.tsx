import { createClient } from "@/lib/supabase/server"
import MarketplaceShell from "./marketplace-shell"

import { Suspense, type ReactNode } from "react"
import CoinBalanceRealtime from "./coin-balance-realtime"
import { connection } from "next/server"

async function MarketplaceWithSession({ children }: { children: ReactNode }) {
    await connection()

    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    let displayName: string | null = null
    let coinBalance: number | null = null

    if (user) {
        displayName = "Your account"

        const { data: profile } = await supabase
            .from("profiles")
            .select("display_name, coin_balance")
            .eq("id", user.id)
            .maybeSingle()

        displayName = profile?.display_name ?? displayName
        coinBalance = profile?.coin_balance ?? null
    }

    return (
        <MarketplaceShell
            displayName={displayName}
            coinBalance={coinBalance}
            userId={user?.id ?? null}
        >
            {user && <CoinBalanceRealtime key={user.id} userId={user.id} />}
            {children}
        </MarketplaceShell>
    )
}

export default function MarketplaceLayout({ children }: { children: ReactNode }) {
    return (
        <Suspense fallback={null}>
            <MarketplaceWithSession>{children}</MarketplaceWithSession>
        </Suspense>
    )
}