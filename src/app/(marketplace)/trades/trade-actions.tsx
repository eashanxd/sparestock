"use client"

import { useActionState } from "react"

import { Button } from "@/components/ui/button"
import { acceptTrade, finishTrade } from "./actions"

export default function TradeActions({
    tradeId,
    canConfirm,
    canAccept,
    sellerAccepted,
}: {
    tradeId: string
    canConfirm: boolean
    canAccept: boolean
    sellerAccepted: boolean
}) {
    const [message, formAction, isPending] = useActionState(
        finishTrade.bind(null, tradeId),
        ""
    )

    const [acceptMessage, acceptAction, isAccepting] = useActionState(
        acceptTrade.bind(null, tradeId),
        ""
    )

    return (
        <form action={formAction} className="mt-4 space-y-2">
            {!sellerAccepted && !canAccept && (
                <p className="text-sm text-[#50563F]">
                    Waiting for seller approval.
                </p>
            )}

            {sellerAccepted && !canConfirm && (
                <p className="text-sm text-[#50563F]">
                    Waiting for the buyer to confirm pickup.
                </p>
            )}

            <div className="flex flex-wrap items-center gap-2">

                {canAccept && (
                    <Button
                        type="submit"
                        formAction={acceptAction}
                        disabled={isPending || isAccepting}
                        className="rounded-full bg-[#353B26] text-[#FFF3DD] hover:bg-[#F0BE6F] hover:text-[#353B26]"
                    >
                        {isAccepting ? "Accepting…" : "Accept reservation"}
                    </Button>
                )}

                {canConfirm && (
                    <Button
                        type="submit"
                        name="action"
                        value="confirm"
                        disabled={isPending || isAccepting}
                        className="rounded-full bg-[#353B26] text-[#FFF3DD] hover:bg-[#F0BE6F] hover:text-[#353B26] motion-safe:transition-colors"
                    >
                        Confirm pickup
                    </Button>
                )}

                <Button
                    type="submit"
                    name="action"
                    value="cancel"
                    variant="outline"
                    disabled={isPending || isAccepting}
                    className="rounded-full border-[#B9AF8C] bg-[#FFFCF6] text-[#353B26] hover:bg-[#F7E5BC] motion-safe:transition-colors"
                >
                    Cancel reservation
                </Button>
            </div>

            {isPending && (
                <p role="status" className="text-sm text-[#50563F]">
                    Updating trade…
                </p>
            )}

            {(acceptMessage || message) && (
                <p role="alert" className="text-sm text-[#8C462B]">
                    {acceptMessage || message}
                </p>
            )}
        </form>
    )
}