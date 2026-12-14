"use client"

import { useActionState } from "react"

import { Button } from "@/components/ui/button"
import { clearCompletedListings } from "./actions"

export default function ClearCompletedListingsButton() {
    const [message, formAction, isPending] = useActionState(
        clearCompletedListings,
        ""
    )

    return (
        <form action={formAction}>
            <Button
                type="submit"
                variant="outline"
                disabled={isPending}
                className="rounded-full border-[#B9AF8C] bg-[#FFFCF6] text-[#353B26] hover:bg-[#F7E5BC]"
            >
                {isPending ? "Clearing…" : "Clear completed listings"}
            </Button>

            {message && <p role="alert" className="mt-2 text-sm text-[#8C462B]">{message}</p>}
        </form>
    )
}