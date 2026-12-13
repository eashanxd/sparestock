"use client"

import { Trash2 } from "lucide-react"
import { useActionState, useState } from "react"

import {
    AlertDialog,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"

import { deleteListing } from "./actions"

export default function DeleteListingButton({
    id,
    title,
}: {
    id: string
    title: string
}) {
    const [open, setOpen] = useState(false)
    const [error, action, pending] = useActionState(deleteListing, "")

    return (
        <AlertDialog
            open={open}
            onOpenChange={(nextOpen) => {
                if (!pending) setOpen(nextOpen)
            }}
        >
            <AlertDialogTrigger
                render={
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="h-8 gap-1.5 rounded-full border-[#B97B65] bg-transparent px-3 text-xs font-semibold text-[#8C462B] hover:border-[#8C462B] hover:bg-[#F3DDD0] hover:text-[#723F2E] motion-safe:transition-colors"
                    />
                }
            >
                <Trash2 aria-hidden="true" className="size-3.5" />
                Delete
            </AlertDialogTrigger>

            <AlertDialogContent className="rounded-2xl border border-[#D2C5A5] bg-[#FFFCF6] text-[#353B26] shadow-xl">
                <AlertDialogHeader>
                    <div className="mb-2 grid size-10 place-items-center rounded-xl bg-[#F3DDD0] text-[#8C462B]">
                        <Trash2 aria-hidden="true" className="size-5" />
                    </div>
                    <AlertDialogTitle className="font-serif text-2xl">
                        Delete this listing?
                    </AlertDialogTitle>
                    <AlertDialogDescription className="break-words text-[#50563F]">
                        <strong className="font-semibold text-[#353B26]">{title}</strong>
                        {" "}will be permanently removed from My Listings and Browse.
                    </AlertDialogDescription>
                </AlertDialogHeader>

                <form action={action} aria-busy={pending}>
                    <input type="hidden" name="id" value={id} />

                    {error && (
                        <p role="alert" className="mb-4 rounded-lg bg-[#F3DDD0] px-3 py-2 text-sm text-[#723F2E]">
                            {error}
                        </p>
                    )}

                    <AlertDialogFooter>
                        <AlertDialogCancel
                            type="button"
                            disabled={pending}
                            className="rounded-full border-[#A89B76] bg-[#FFFCF6] text-[#353B26] hover:bg-[#E5EAD8] hover:text-[#353B26]"
                        >
                            Cancel
                        </AlertDialogCancel>

                        <Button
                            type="submit"
                            disabled={pending}
                            className="rounded-full bg-[#8C462B] px-5 text-white hover:bg-[#723F2E] motion-safe:transition-colors"
                        >
                            {pending ? "Deleting…" : "Delete listing"}
                        </Button>
                    </AlertDialogFooter>
                </form>
            </AlertDialogContent>
        </AlertDialog>
    )
}