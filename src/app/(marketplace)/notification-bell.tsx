"use client"

import { Bell } from "lucide-react"
import Link from "next/link"
import { useEffect, useState } from "react"

import { createClient } from "@/lib/supabase/client"

type TradeNotification = {
    id: string
    trade_id: string
    body: string
    is_read: boolean
}

export default function NotificationBell({ userId }: { userId: string }) {
    const [supabase] = useState(createClient)
    const [notifications, setNotifications] = useState<TradeNotification[]>([])
    const [unreadCount, setUnreadCount] = useState(0)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState("")

    useEffect(() => {
        let active = true
        let requestNumber = 0

        async function loadNotifications() {
            const request = ++requestNumber
            const [list, unread] = await Promise.all([
                supabase
                    .from("notifications")
                    .select("id, trade_id, body, is_read")
                    .eq("recipient_id", userId)
                    .order("created_at", { ascending: false })
                    .order("id", { ascending: false })
                    .limit(20),
                supabase
                    .from("notifications")
                    .select("id", { count: "exact", head: true })
                    .eq("recipient_id", userId)
                    .eq("is_read", false),
            ])

            if (!active || request !== requestNumber) return

            setLoading(false)
            if (list.error || unread.error) {
                setError("Couldn’t load notifications.")
                return
            }

            setError("")
            setNotifications(list.data ?? [])
            setUnreadCount(unread.count ?? 0)
        }

        const channel = supabase
            .channel(`notifications:${userId}`)
            .on(
                "postgres_changes",
                {
                    event: "*",
                    schema: "public",
                    table: "notifications",
                    filter: `recipient_id=eq.${userId}`,
                },
                () => void loadNotifications()
            )
            .subscribe((status) => {
                if (status === "SUBSCRIBED") void loadNotifications()
            })

        void loadNotifications()

        return () => {
            active = false
            void supabase.removeChannel(channel)
        }
    }, [supabase, userId])

    async function markAsRead(notification: TradeNotification) {
        if (notification.is_read) return

        const { error } = await supabase
            .from("notifications")
            .update({ is_read: true })
            .eq("id", notification.id)
            .eq("recipient_id", userId)

        if (error) setError("Couldn’t mark the notification as read.")
    }

    return (
        <details className="relative">
            <summary
                aria-label={`Notifications, ${unreadCount} unread`}
                className="relative grid size-11 cursor-pointer list-none place-items-center rounded-full border border-[#B9AF8C] bg-[#FFFCF6] text-[#353B26] hover:bg-[#F7E5BC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#59623B] [&::-webkit-details-marker]:hidden"
            >
                <Bell aria-hidden="true" className="size-5" />
                {unreadCount > 0 && (
                    <span aria-hidden="true" className="absolute -right-1 -top-1 rounded-full bg-[#353B26] px-1.5 text-xs font-semibold text-[#FFF3DD]">
                        {unreadCount > 99 ? "99+" : unreadCount}
                    </span>
                )}
            </summary>

            <div className="absolute right-0 top-full z-50 mt-2 w-72 overflow-hidden rounded-2xl border border-[#D2C5A5] bg-[#FFFCF6] shadow-lg sm:w-80">
                <h2 className="border-b border-[#E4D9BC] px-4 py-3 font-semibold">
                    Notifications
                </h2>

                {loading && <p role="status" className="p-4 text-sm">Loading notifications…</p>}
                {error && <p role="alert" className="p-4 text-sm text-[#8C462B]">{error}</p>}
                {!loading && !error && notifications.length === 0 && (
                    <p className="p-4 text-sm text-[#50563F]">No notifications yet.</p>
                )}

                <ul className="max-h-80 divide-y divide-[#E4D9BC] overflow-y-auto">
                    {notifications.map((notification) => (
                        <li key={notification.id}>
                            <Link
                                href={`/trades/${notification.trade_id}`}
                                onClick={(event) => {
                                    event.currentTarget.closest("details")?.removeAttribute("open")
                                    void markAsRead(notification)
                                }}
                                className={`block break-words px-4 py-3 text-sm hover:bg-[#F7E5BC] ${
                                    notification.is_read ? "text-[#50563F]" : "bg-[#F4F6EC] font-semibold text-[#353B26]"
                                }`}
                            >
                                {!notification.is_read && <span className="sr-only">Unread. </span>}
                                {notification.body}
                            </Link>
                        </li>
                    ))}
                </ul>
            </div>
        </details>
    )
}