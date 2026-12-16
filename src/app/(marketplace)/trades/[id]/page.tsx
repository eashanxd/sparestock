import Link from "next/link"
import { notFound, redirect } from "next/navigation"
import { connection } from "next/server"
import { Suspense } from "react"

import { createClient } from "@/lib/supabase/server"
import MessageForm from "./message-form"
import TradeChatRealtime from "./trade-chat-realtime"

type ChatPageProps = {
    params: Promise<{ id: string }>
}

async function TradeChat({ params }: ChatPageProps) {
    await connection()

    const { id } = await params
    if (!/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id)) {
        notFound()
    }

    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) redirect("/login")

    const { data: trade, error: tradeError } = await supabase
        .from("trades")
        .select("item_title, status, seller_accepted_at")
        .eq("id", id)
        .maybeSingle()

    if (tradeError) return <p role="alert">Couldn’t load this trade.</p>
    if (!trade) notFound()

    if (!trade.seller_accepted_at) {
        return (
            <p className="rounded-2xl border border-[#D2C5A5] bg-[#FFFCF6] p-5 text-sm text-[#50563F]">
                Chat opens after the seller accepts the reservation.
            </p>
        )
    }

    const { data: messages, error: messagesError } = await supabase
        .from("trade_messages")
        .select("id, sender_id, body")
        .eq("trade_id", id)
        .order("created_at", { ascending: false })
        .order("id", { ascending: false })
        .limit(100)

    if (messagesError) return <p role="alert">Couldn’t load messages.</p>

    const thread = [...(messages ?? [])].reverse()
    const canSend = ["requested", "accepted", "awaiting_confirmation"].includes(trade.status)

    return (
        <section className="overflow-hidden rounded-2xl border border-[#D2C5A5] bg-[#FFFCF6]">
            <TradeChatRealtime key={id} tradeId={id} />
            <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[#CCD6BD] bg-[#EDF1E4] px-5 py-4">
                <h1 className="min-w-0 break-words font-serif text-2xl leading-tight text-[#353B26] sm:text-3xl">
                    {trade.item_title}
                </h1>

                <span className="rounded-full border border-[#CCD6BD] bg-[#FFFCF6] px-3 py-1 text-xs font-semibold text-[#50563F]">
                    {canSend ? "Pickup chat" : "Chat closed"}
                </span>
            </header>

            <div className="max-h-[50dvh] min-h-48 overflow-y-auto bg-[#FAF6EC] px-4 py-5 sm:px-5">
                {thread.length === 0 ? (
                    <p className="text-sm text-[#50563F]">No messages yet.</p>
                ) : (
                    <ol className="space-y-3">
                        {thread.map((message) => {
                            const mine = message.sender_id === user.id

                            return (
                                <li key={message.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                                    <p
                                        className={`max-w-[85%] whitespace-pre-wrap break-words rounded-2xl border px-4 py-2.5 text-sm leading-relaxed text-[#353B26] ${mine
                                                ? "rounded-br-sm border-[#CBD5BC] bg-[#E2EAD7]"
                                                : "rounded-bl-sm border-[#E4D9BC] bg-[#FFFCF6]"
                                            }`}
                                    >
                                        <span className="sr-only">
                                            {mine ? "You: " : "Trade partner: "}
                                        </span>
                                        {message.body}
                                    </p>
                                </li>
                            )
                        })}
                    </ol>
                )}
            </div>

            <div className="border-t border-[#E4D9BC] p-5">
                {canSend ? (
                    <MessageForm tradeId={id} />
                ) : (
                    <p className="text-sm text-[#50563F]">This conversation is closed.</p>
                )}
            </div>
        </section>
    )
}

export default function TradeChatPage({ params }: ChatPageProps) {
    return (
        <main className="mx-auto max-w-3xl space-y-5 px-5 py-6 sm:px-8">
            <Link href="/trades" className="inline-block text-sm font-semibold hover:underline">
                ← My Trades
            </Link>

            <Suspense fallback={<p role="status">Loading conversation…</p>}>
                <TradeChat params={params} />
            </Suspense>
        </main>
    )
}