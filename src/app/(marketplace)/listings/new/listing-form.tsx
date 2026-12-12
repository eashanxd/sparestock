"use client"

import { useActionState } from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { publishListing } from "./actions"

const fields = [
    { name: "title", label: "Item name", maxLength: 120 },
    { name: "category", label: "Category", maxLength: 60 },
    { name: "condition", label: "Condition", maxLength: 80 },
]

export default function ListingForm() {
    const [error, action, pending] = useActionState(publishListing, "")

    return (
        <form action={action} className="space-y-5 rounded-2xl border border-[#D2C5A5] bg-[#FFFCF6] p-5 sm:p-6">
            {fields.map(({ name, label, maxLength }) => (
                <div key={name} className="space-y-2">
                    <Label htmlFor={name}>{label}</Label>
                    <Input id={name} name={name} maxLength={maxLength} required />
                </div>
            ))}

            <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <textarea
                    id="description"
                    name="description"
                    rows={4}
                    maxLength={1000}
                    required
                    className="w-full rounded-lg border border-[#A89B76] px-3 py-2 text-sm"
                />
            </div>

            <Button
                type="submit"
                disabled={pending}
                className="bg-[#F0BE6F] text-[#302516] hover:bg-[#FFD593]"
            >
                {pending ? "Publishing…" : "Publish listing"}
            </Button>

            <p role="status" className="text-sm text-[#8C462B]">{error}</p>
        </form>
    )
}