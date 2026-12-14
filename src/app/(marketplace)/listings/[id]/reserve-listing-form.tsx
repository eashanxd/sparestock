"use client"

import { useActionState } from "react"

import { Button } from "@/components/ui/button"
import { reserveListing } from "./actions"

export default function ReserveListingForm({
    listingId,
    coinPrice,
}: {
    listingId: string
    coinPrice: number
}) {
    const [message, formAction, isPending] = useActionState(
        reserveListing.bind(null, listingId),
        ""
    )

    return (
        <form action={formAction} className="mt-6 space-y-2">
            <Button
                type="submit"
                disabled={isPending}
                className="h-11 w-full rounded-full bg-[#353B26] px-5 text-[#FFF3DD] hover:bg-[#F0BE6F] hover:text-[#353B26] motion-safe:transition-colors motion-safe:duration-200 sm:w-auto"
            >
                {isPending
                    ? "Reserving…"
                    : `Reserve for ${coinPrice} ${coinPrice === 1 ? "coin" : "coins"}`}
            </Button>

            {message && (
                <p role="alert" className="text-sm text-[#8C462B]">
                    {message}
                </p>
            )}
        </form>
    )
}