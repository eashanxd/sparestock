"use client"

import { cn } from "@/lib/utils"
import { LogIn, LogOut, Plus } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { usePathname } from "next/navigation"
import type { ReactNode } from "react"

import { Button, buttonVariants } from "@/components/ui/button"
import { signOut } from "./actions"
import NotificationBell from "./notification-bell"

const navigation = [
    { href: "/", label: "Browse" },
    { href: "/my-listings", label: "My Listings" },
    { href: "/trades", label: "My Trades" },
]

const accountButtonClass =
    "h-11 gap-2 rounded-full border-[#78835B] bg-[#FFFCF6] px-4 text-[#353B26] " +
    "hover:border-[#59623B] hover:bg-[#E5EAD8] hover:text-[#353B26] " +
    "focus-visible:ring-2 focus-visible:ring-[#59623B] focus-visible:ring-offset-2 " +
    "motion-safe:transition-colors motion-safe:duration-200 motion-safe:ease-out"

export default function MarketplaceShell({
    children,
    displayName,
    coinBalance,
    userId,
}: {
    children: ReactNode
    displayName: string | null
    coinBalance: number | null
    userId: string | null
}) {
    const pathname = usePathname()

    return (
        <div className="min-h-dvh bg-[#E5EAD8] text-[#303924] lg:grid lg:grid-cols-[13rem_minmax(0,1fr)]">
            <aside className="bg-[#353B26] px-5 py-4 text-[#FFF3DD] lg:p-6">
                <Link href="/" className="text-xl font-bold tracking-tight">
                    SpareStock
                </Link>

                <nav
                    aria-label="Marketplace navigation"
                    className="mt-4 flex flex-wrap gap-2 lg:flex-col"
                >
                    {navigation.map(({ href, label }) => (
                        <Link
                            key={href}
                            href={href}
                            aria-current={pathname === href ? "page" : undefined}
                            className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-[#FFF3DD]/10 aria-[current=page]:bg-[#FFF3DD]/10"
                        >
                            {label}
                        </Link>
                    ))}
                </nav>
            </aside>

            <div className="min-w-0">
                <header className="relative border-b border-[#E4D9BC]">
                    <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-3 px-5 py-4 sm:px-8">
                        {displayName && (
                            <div className="flex min-w-0 items-center gap-2.5">
                                <span
                                    aria-hidden="true"
                                    className="grid size-9 shrink-0 place-items-center rounded-full bg-[#353B26] text-sm font-semibold text-[#FFF3DD]"
                                >
                                    {displayName.trim().charAt(0).toUpperCase()}
                                </span>

                                <p className="max-w-48 truncate text-sm font-semibold text-[#353B26]">
                                    {displayName === "Your account" ? (
                                        "Your account"
                                    ) : (
                                        <>
                                            Hi,{" "}
                                            <strong className="font-semibold text-[#353B26]">
                                                {displayName}
                                            </strong>
                                            !
                                        </>
                                    )}
                                </p>
                            </div>
                        )}

                        <div className="ml-auto flex flex-wrap items-center justify-end gap-3">
                            {coinBalance !== null && (
                                <div className="inline-flex h-9 shrink-0 items-center gap-2 rounded-lg border border-[#D9BD83] bg-[#F7E5BC] px-3">
                                    <Image
                                        src="/coin-image.png"
                                        alt=""
                                        width={24}
                                        height={24}
                                        className="object-contain motion-safe:animate-[coin-bob_3s_ease-in-out_infinite]"
                                    />
                                    <span className="text-sm font-semibold tabular-nums">
                                        {coinBalance}
                                        <span className="sr-only"> coins</span>
                                    </span>
                                </div>
                            )}

                            {userId && <NotificationBell key={userId} userId={userId} />}

                            {displayName ? (
                                <form action={signOut}>
                                    <Button type="submit" variant="outline" className={accountButtonClass}>
                                        <LogOut aria-hidden="true" className="size-4" />
                                        Sign out
                                    </Button>
                                </form>
                            ) : (
                                <Link
                                    href="/login"
                                    className={cn(buttonVariants({ variant: "outline" }), accountButtonClass)}
                                >
                                    <LogIn aria-hidden="true" className="size-4" />
                                    Sign in
                                </Link>
                            )}

                            <Link
                                href="/listings/new"
                                className={cn(
                                    buttonVariants(),
                                    "h-11 gap-2 rounded-full bg-[#353B26] px-5 text-[#FFF3DD]",
                                    "hover:bg-[#F0BE6F] hover:text-[#353B26]",
                                    "focus-visible:ring-2 focus-visible:ring-[#59623B] focus-visible:ring-offset-2",
                                    "motion-safe:transition-colors motion-safe:duration-200 motion-safe:ease-out"
                                )}
                            >
                                <Plus aria-hidden="true" className="size-4" />
                                List an item
                            </Link>
                        </div>
                    </div>
                </header>

                {children}
            </div>
        </div>
    )
}