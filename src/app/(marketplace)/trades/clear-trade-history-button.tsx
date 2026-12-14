"use client"

import { useActionState } from "react"

import { Button } from "@/components/ui/button"
import { clearTradeHistory } from "./actions"

export default function ClearTradeHistoryButton() {
    const [message, formAction, isPending] = useActionState(clearTradeHistory, "")

    return (
        <form action={formAction}>
            <Button
                type="submit"
                variant="outline"
                size="sm"
                disabled={isPending}
                className="rounded-full border-[#B9C3A1] bg-[#FFFCF6] text-[#353B26] hover:bg-[#E5EAD8]"
            >
                {isPending ? "Clearing…" : "Clear history"}
            </Button>

            {message && (
                <p role="alert" className="mt-2 text-sm text-[#8C462B]">
                    {message}
                </p>
            )}
        </form>
    )
}