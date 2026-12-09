"use client"

import Image from "next/image"
import { useState } from "react"

type Listing = {
    id: string
    title: string
    category: string
    condition: string
    owner: string
    photo?: string
}

const listings: Listing[] = [
    {
        id: "lab-coat",
        title: "White lab coat · Size M",
        category: "Campus essentials",
        condition: "Lightly used",
        owner: "Josh",
    },
    {
        id: "scientific-calculator",
        title: "Casio fx-991ES Plus calculator",
        category: "Campus essentials",
        condition: "Working, worn keys",
        owner: "Mark",
    },
    {
        id: "engineering-drawing-kit",
        title: "Engineering drawing kit",
        category: "Stationery",
        condition: "Complete set",
        owner: "Riya",
    },
    {
        id: "desk-lamp",
        title: "Adjustable LED desk lamp",
        category: "Room essentials",
        condition: "Working, minor scratches",
        owner: "Ananya",
    },
    {
        id: "extension-board",
        title: "Three-socket extension board",
        category: "Electronics",
        condition: "Good",
        owner: "Kabir",
    },
    {
        id: "badminton-racket",
        title: "Badminton racket with cover",
        category: "Sports",
        condition: "Used, grip worn",
        owner: "Meera",
    },
]

const categories = ["All", ...new Set(listings.map((item) => item.category))]

function ListingCard({ item }: { item: Listing }) {
    return (
        <article className="overflow-hidden rounded-2xl border border-[#E4D9BC] bg-[#FFFCF6]">
            <div className="relative aspect-[16/10] bg-[#EDE6D2]">
                <Image
                    src={item.photo || "/listing-placeholder.png"}
                    alt={item.photo ? item.title : ""}
                    fill
                    sizes="(min-width: 1280px) 33vw, (min-width: 640px) 50vw, 100vw"
                    className="object-cover"
                />
            </div>

            <div className="space-y-2 p-4">
                <p className="inline-flex rounded-full bg-[#F7E5BC] px-2.5 py-1 text-xs font-medium text-[#4F412A]">
                    {item.category}
                </p>
                <h2 className="text-base font-semibold leading-snug">
                    {item.title}
                </h2>
                <p className="text-sm text-[#50563F]">
                    {item.condition} · Listed by {item.owner}
                </p>
            </div>
        </article>
    )
}

export default function ListingBrowser() {
    const [query, setQuery] = useState("")
    const [category, setCategory] = useState("All")

    const search = query.trim().toLowerCase()
    const visibleListings = listings.filter((item) =>
        (category === "All" || item.category === category) &&
        `${item.title} ${item.category}`.toLowerCase().includes(search)
    )
    const resultCount = visibleListings.length

    return (
        <section aria-labelledby="browse-title" className="space-y-5">
            <div className="flex flex-col gap-3 rounded-2xl border border-[#E4D9BC] bg-inherit p-3 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex flex-wrap gap-2">
                    {categories.map((name) => (
                        <button
                            key={name}
                            type="button"
                            aria-pressed={category === name}
                            onClick={() => setCategory(name)}
                            className="rounded-full border border-[#A89B76] px-4 py-2 text-sm font-medium hover:bg-[#F7E5BC] aria-pressed:border-[#353B26] aria-pressed:bg-[#353B26] aria-pressed:text-[#FFF3DD]"
                        >
                            {name}
                        </button>
                    ))}
                </div>

                <input
                    type="search"
                    aria-label="Search items"
                    placeholder="Search items"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    className="w-full rounded-lg border border-[#A89B76] bg-[#FAF5E9] px-4 py-2.5 text-sm lg:max-w-xs"
                />
            </div>

            <p role="status" className="text-sm text-[#50563F]">
                {resultCount} {resultCount === 1 ? "item" : "items"}
            </p>

            {resultCount > 0 ? (
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    {visibleListings.map((item) => (
                        <ListingCard key={item.id} item={item} />
                    ))}
                </div>
            ) : (
                <div className="rounded-2xl border border-[#E4D9BC] bg-[#FFFCF6] p-6">
                    <p>No items match your search.</p>
                    <button
                        type="button"
                        className="mt-2 text-sm font-semibold underline"
                        onClick={() => {
                            setQuery("")
                            setCategory("All")
                        }}
                    >
                        Clear filters
                    </button>
                </div>
            )}
        </section>
    )
}