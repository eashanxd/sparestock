import Link from "next/link"
import { redirect } from "next/navigation"
import { connection } from "next/server"
import { Suspense, type ReactNode } from "react"

import { createClient } from "@/lib/supabase/server"

import ClearTradeHistoryButton from "./clear-trade-history-button"
import TradeActions from "./trade-actions"

const statuses = {
    requested: ["Requested", "bg-[#FFE6A1] text-[#674600]"],
    accepted: ["Accepted", "bg-[#CDE2FF] text-[#183A68]"],
    awaiting_confirmation: ["Awaiting confirmation", "bg-[#E8D7FF] text-[#54258C]"],
    completed: ["Completed", "bg-[#C8F0C6] text-[#205824]"],
    declined: ["Declined", "bg-[#F3DDD0] text-[#723F2E]"],
    cancelled: ["Cancelled", "bg-[#EEE8DB] text-[#5C5447]"],
} as const

type Trade = {
    id: string
    owner_id: string
    requester_id: string
    item_title: string
    coins: number
    coins_held: boolean
    status: keyof typeof statuses
    seller_accepted_at: string | null
}

type TradeGroup = {
    title: string
    tone: string
    emptyMessage: string
    trades: Trade[]
}

function TradesSkeleton() {
    return (
        <div role="status">
            <span className="sr-only">Loading your trades…</span>

            <div aria-hidden="true" className="grid gap-6 xl:grid-cols-2">
                {["bg-[#FFDA74]", "bg-[#CDE2FF]"].map((tone) => (
                    <div
                        key={tone}
                        className="overflow-hidden rounded-2xl border border-[#D2C5A5] bg-[#FFFCF6] motion-safe:animate-pulse"
                    >
                        <div className={`h-14 ${tone}`} />
                        <div className="space-y-3 p-5">
                            <div className="h-5 w-2/3 rounded bg-[#D8DEC8]" />
                            <div className="h-4 w-1/3 rounded bg-[#E4E7D7]" />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}

function TradePanel({
    group,
    userId,
    headerAction,
}: {
    group: TradeGroup
    userId: string
    headerAction?: ReactNode
}) {
    return (
        <section className={`min-w-0 overflow-hidden rounded-2xl border shadow-sm ${group.tone}`}>
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-current/15 px-5 py-4">
                <h2 className="font-semibold">{group.title}</h2>
                {headerAction}
            </div>

            {group.trades.length === 0 ? (
                <p className="bg-[#FFFCF6] px-5 py-6 text-sm text-[#50563F]">
                    {group.emptyMessage}
                </p>
            ) : (
                <ul className="space-y-3 bg-[#F8F4E9] p-3 sm:p-4">
                    {group.trades.map((trade) => {
                        const incoming = trade.owner_id === userId
                        const sellerAccepted = trade.seller_accepted_at !== null
                        const [label, badgeStyle] =
                            sellerAccepted && trade.status === "requested"
                                ? statuses.accepted
                                : statuses[trade.status]
                        const coinLabel = `${trade.coins} ${trade.coins === 1 ? "coin" : "coins"}`

                        return (
                            <li
                                key={trade.id}
                                className="space-y-3 rounded-xl border border-[#E4D9BC] bg-[#FFFCF6] p-4 shadow-sm"
                            >
                                <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-2">
                                    <h3 className="min-w-0 flex-1 break-words font-serif text-lg leading-snug text-[#353B26]">
                                        {trade.item_title}
                                    </h3>

                                    <span
                                        className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${badgeStyle}`}
                                    >
                                        {label}
                                    </span>
                                </div>

                                <p className="text-sm text-[#50563F]">
                                    {incoming ? "Incoming" : "Outgoing"} · {coinLabel}
                                    {trade.coins_held && " held"}
                                </p>

                                {sellerAccepted && (
                                    <Link
                                        href={`/trades/${trade.id}`}
                                        className="motion-safe:animate-[trade-chat-reveal_220ms_ease-out_both] inline-block rounded-full border border-[#B9AF8C] px-3 py-1.5 text-sm font-semibold text-[#353B26] hover:bg-[#F7E5BC] motion-safe:transition-colors"
                                    >
                                        Open chat
                                    </Link>
                                )}

                                {trade.status === "requested" && trade.coins_held && (
                                    <TradeActions
                                        tradeId={trade.id}
                                        canAccept={incoming && !sellerAccepted}
                                        canConfirm={trade.requester_id === userId && sellerAccepted}
                                        sellerAccepted={sellerAccepted}
                                    />
                                )}
                            </li>
                        )
                    })}
                </ul>
            )}
        </section>
    )
}

async function UserTrades() {
    await connection()

    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) redirect("/login")

    const [tradesResult, hiddenResult] = await Promise.all([
        supabase
            .from("trades")
            .select("id, owner_id, requester_id, item_title, coins, coins_held, status, seller_accepted_at")
            .order("created_at", { ascending: false }),
        supabase
            .from("hidden_trade_history")
            .select("trade_id")
            .eq("user_id", user.id),
    ])

    if (tradesResult.error || hiddenResult.error) {
        return <p role="alert">Couldn’t load your trades. Try refreshing.</p>
    }

    const trades = (tradesResult.data ?? []) as Trade[]
    const hiddenIds = new Set((hiddenResult.data ?? []).map(({ trade_id }) => trade_id))

    const open = trades.filter(({ status }) =>
        status === "requested" || status === "accepted" || status === "awaiting_confirmation"
    )

    const history = trades.filter(({ id, status }) =>
        !hiddenIds.has(id) &&
        (status === "completed" || status === "declined" || status === "cancelled")
    )

    const incoming = {
        title: "Incoming requests",
        tone: "border-[#E8BC54] bg-[#FFDA74] text-[#49320C]",
        emptyMessage: "You have no open requests for your items.",
        trades: open.filter(({ owner_id }) => owner_id === user.id),
    }

    const outgoing = {
        title: "Outgoing requests",
        tone: "border-[#A8C8F5] bg-[#CDE2FF] text-[#183A68]",
        emptyMessage: "You have no open requests for other items.",
        trades: open.filter(({ owner_id }) => owner_id !== user.id),
    }

    return (
        <div className="space-y-6">
            <div className="grid items-start gap-6 xl:grid-cols-2">
                <TradePanel group={incoming} userId={user.id} />
                <TradePanel group={outgoing} userId={user.id} />
            </div>

            <TradePanel
                userId={user.id}
                headerAction={history.length > 0 ? <ClearTradeHistoryButton /> : undefined}
                group={{
                    title: "Trade history",
                    tone: "border-[#B9C3A1] bg-[#D8DEC8] text-[#353B26]",
                    emptyMessage: "You have no visible trade history.",
                    trades: history,
                }}
            />

            {trades.length === 0 && (
                <Link href="/" className="inline-block text-sm font-semibold underline underline-offset-4">
                    Browse items
                </Link>
            )}
        </div>
    )
}

export default function MyTradesPage() {
    return (
        <main className="mx-auto max-w-6xl px-5 py-6 sm:px-8">
            <h1 className="mb-6 font-serif text-4xl tracking-tight sm:text-5xl">
                My Trades
            </h1>

            <Suspense fallback={<TradesSkeleton />}>
                <UserTrades />
            </Suspense>
        </main>
    )
}