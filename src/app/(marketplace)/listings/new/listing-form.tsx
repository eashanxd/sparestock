"use client"

import { ImagePlus, Plus } from "lucide-react"
import { useActionState, useEffect, useRef, useState } from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

import { publishListing } from "./actions"

const fieldClass =
    "w-full rounded-xl border border-[#A89B76] bg-[#FAF5E9] px-4 text-sm text-[#353B26] " +
    "placeholder:text-[#6B6E59] focus-visible:border-[#59623B] " +
    "focus-visible:ring-2 focus-visible:ring-[#59623B]/40 " +
    "motion-safe:transition-colors motion-safe:duration-150"

export default function ListingForm({ categories }: { categories: string[] }) {
    const [error, action, pending] = useActionState(publishListing, "")

    const photoInput = useRef<HTMLInputElement>(null)
    const [preview, setPreview] = useState<string | null>(null)
    const [photoError, setPhotoError] = useState("")

    useEffect(() => {
        if (!preview) return
        return () => URL.revokeObjectURL(preview)
    }, [preview])

    const [category, setCategory] = useState("")
    const categorySearch = category.trim().toLowerCase()

    const matchingCategories = categories
        .filter((name) => name.toLowerCase().includes(categorySearch))
        .slice(0, 6)

    return (
        <form
            action={action}
            aria-busy={pending}
            className="overflow-hidden rounded-2xl border border-[#D2C5A5] bg-[#FFFCF6] text-[#353B26] shadow-sm"
        >
            <div className="space-y-5 p-5 sm:p-7">

                <div className="space-y-2">
                    <Label htmlFor="photo">Item photo (optional)</Label>

                    {preview && (
                        <div
                            key={preview}
                            className="aspect-[16/10] overflow-hidden rounded-xl bg-[#EDE6D2] motion-safe:animate-[listing-photo-in_180ms_ease-out_both]"
                        >
                            {/* eslint-disable-next-line @next/next/no-img-element -- Local photo preview. */}
                            <img src={preview} alt="Item photo preview" className="size-full object-cover" />
                        </div>
                    )}

                    <div className="group flex flex-wrap items-center gap-3 rounded-xl border border-dashed border-[#92966F] bg-[#FAF5E9] p-4 hover:border-[#B68A42] hover:bg-[#F7E5BC] focus-within:border-[#59623B] focus-within:bg-[#F7E5BC] motion-safe:transition-colors motion-safe:duration-200">
                        <ImagePlus
                            aria-hidden="true"
                            className="size-5 text-[#59623B] motion-safe:transition-transform motion-safe:duration-200 motion-safe:group-hover:-translate-y-0.5"
                        />

                        <Input
                            ref={photoInput}
                            id="photo"
                            name="photo"
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            aria-describedby="photo-help"
                            aria-invalid={Boolean(photoError)}
                            className="min-w-0 flex-1 border-0 bg-transparent shadow-none cursor-pointer"
                            onChange={(event) => {
                                const input = event.currentTarget
                                const file = input.files?.[0]

                                setPreview(null)
                                setPhotoError("")
                                if (!file) return

                                if (
                                    !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
                                    file.size > 750 * 1024
                                ) {
                                    input.value = ""
                                    setPhotoError("Choose a JPG, PNG, or WebP photo up to 750 KB.")
                                    return
                                }

                                setPreview(URL.createObjectURL(file))
                            }}
                        />

                        {(preview || photoError) && (
                            <button
                                type="button"
                                className="text-sm font-semibold underline underline-offset-4"
                                onClick={() => {
                                    if (photoInput.current) photoInput.current.value = ""
                                    setPreview(null)
                                    setPhotoError("")
                                }}
                            >
                                Clear photo
                            </button>
                        )}
                    </div>

                    <p id="photo-help" className="text-xs text-[#50563F]">
                        JPG, PNG, or WebP · Up to 750 KB
                    </p>

                    {photoError && <p role="alert" className="text-sm text-[#723F2E]">{photoError}</p>}
                </div>

                <div className="space-y-2">
                    <Label htmlFor="title">Item name</Label>
                    <Input
                        id="title"
                        name="title"
                        placeholder="e.g. White lab coat, size M"
                        maxLength={120}
                        required
                        className={`h-11 ${fieldClass}`}
                    />
                </div>

                <div className="space-y-2">
                    <Label htmlFor="description">Description</Label>
                    <textarea
                        id="description"
                        name="description"
                        rows={4}
                        maxLength={1000}
                        required
                        placeholder="What’s included? Mention any wear or missing parts."
                        className={`block min-h-28 resize-y py-3 ${fieldClass}`}
                    />
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                    <div className="min-w-0 space-y-2">
                        <Label htmlFor="category">Category</Label>

                        <Input
                            id="category"
                            name="category"
                            value={category}
                            onChange={(event) => setCategory(event.target.value)}
                            placeholder="Choose or type a category"
                            maxLength={60}
                            required
                            className={`h-11 ${fieldClass}`}
                        />

                        {matchingCategories.length > 0 && (
                            <div role="group" aria-label="Suggested categories" className="flex flex-wrap gap-2 pt-1">
                                {matchingCategories.map((name) => (
                                    <button
                                        key={name}
                                        type="button"
                                        aria-pressed={category === name}
                                        onClick={() => setCategory(name)}
                                        className="rounded-full border border-[#A89B76] bg-[#FAF5E9] px-3 py-1.5 text-xs font-semibold text-[#353B26] hover:border-[#B68A42] hover:bg-[#F7E5BC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#59623B] aria-pressed:border-[#353B26] aria-pressed:bg-[#353B26] aria-pressed:text-[#FFF3DD] motion-safe:transition-colors motion-safe:duration-150"
                                    >
                                        {name}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="condition">Condition</Label>
                        <Input
                            id="condition"
                            name="condition"
                            placeholder="e.g. Lightly used"
                            maxLength={80}
                            required
                            className={`h-11 ${fieldClass}`}
                        />
                    </div>
                </div>

                <label className="block space-y-2">
                    <span className="text-sm font-semibold">Coin price</span>
                    <select
                        name="coinPrice"
                        defaultValue="1"
                        className="h-11 w-full rounded-lg border border-[#A89B76] bg-[#FFFCF6] px-3 text-sm"
                    >
                        <option value="1">1 coin</option>
                        <option value="2">2 coins</option>
                    </select>
                </label>

                {error && (
                    <p role="alert" className="rounded-lg bg-[#F3DDD0] px-4 py-3 text-sm text-[#723F2E]">
                        {error}
                    </p>
                )}
            </div>

            <div className="flex flex-col gap-3 border-t border-[#E4D9BC] bg-[#F3EDDF] px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-7">
                <p className="text-sm text-[#50563F]">
                    Your listing will appear on your campus’s Browse page.
                </p>

                <Button
                    type="submit"
                    disabled={pending}
                    className="h-11 w-full shrink-0 gap-2 rounded-full bg-[#353B26] px-5 text-[#FFF3DD] hover:bg-[#F0BE6F] hover:text-[#353B26] motion-safe:transition-colors motion-safe:duration-200 sm:w-auto"
                >
                    <Plus aria-hidden="true" className="size-4" />
                    {pending ? "Publishing…" : "Publish listing"}
                </Button>
            </div>
        </form>
    )
}