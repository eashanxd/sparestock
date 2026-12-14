"use client"

import { useActionState, useRef } from "react"

import { Button } from "@/components/ui/button"
import { sendTradeMessage } from "./actions"

export default function MessageForm({ tradeId }: { tradeId: string }) {
    const formRef = useRef<HTMLFormElement>(null)

    const [message, formAction, isPending] = useActionState(
        async (previousMessage: string, formData: FormData) => {
            const error = await sendTradeMessage(tradeId, previousMessage, formData)
            if (!error) formRef.current?.reset()
            return error
        },
        ""
    )

    return (
        <form ref={formRef} action={formAction} className="space-y-3">
            <label htmlFor="message" className="sr-only">Message</label>
            <textarea
                id="message"
                name="message"
                rows={2}
                maxLength={1000}
                required
                placeholder="Arrange a pickup…"
                className="w-full rounded-xl border border-[#B9AF8C] bg-[#FFFCF6] p-3 text-sm"
            />
            <Button
                type="submit"
                disabled={isPending}
                className="rounded-full bg-[#353B26] text-[#FFF3DD] hover:bg-[#F0BE6F] hover:text-[#353B26]"
            >
                {isPending ? "Sending…" : "Send message"}
            </Button>
            {message && <p role="alert" className="text-sm text-[#8C462B]">{message}</p>}
        </form>
    )
}