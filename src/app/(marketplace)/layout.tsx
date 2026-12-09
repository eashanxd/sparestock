"use client"

import Image from "next/image"
import Link from "next/link"
import { usePathname } from "next/navigation"
import type { ReactNode } from "react"

import { buttonVariants } from "@/components/ui/button"

const navigation = [
    { href: "/", label: "Browse" },
    { href: "/my-listings", label: "My Listings" },
    { href: "/trades", label: "My Trades" },
]

export default function MarketplaceLayout({
    children,
}: {
    children: ReactNode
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
                <header className="border-b border-[#E4D9BC] px-5 py-4 sm:px-8">
                    <div className="flex flex-wrap items-center justify-end gap-4">
                        <div className="inline-flex h-9 shrink-0 items-center gap-2 rounded-lg border border-[#D9BD83] bg-[#F7E5BC] px-3">
                            <Image
                                src="/coin-image.png"
                                alt=""
                                width={24}
                                height={24}
                                className="object-contain motion-safe:animate-[coin-bob_3s_ease-in-out_infinite]"
                            />
                            <span className="text-sm font-semibold tabular-nums">
                                3<span className="sr-only"> coins</span>
                            </span>
                        </div>

                        <Link
                            href="/login"
                            className={buttonVariants({
                                variant: "outline",
                                className: "border-[#A89B76] bg-[#FAF5E9] text-[#353B26] hover:bg-[#F7E5BC] hover:text-[#353B26]",
                            })}
                        >
                            Sign in
                        </Link>

                        <Link
                            href="/login"
                            className={buttonVariants({
                                variant: "default",
                                className: "bg-[#F0BE6F] text-[#302516] hover:bg-[#FFD593]",
                            })}
                        >
                            List an item
                        </Link>
                    </div>
                </header>

                {children}
            </div>
        </div>
    )
}