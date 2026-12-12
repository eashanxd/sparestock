"use client"

import Image from "next/image"
import { useState } from "react"

type Listing = {
    id: string
    title: string
    category: string
    condition: string
    community_id: string | null
    owner?: string
    photo?: string
}

type Community = {
    id: string
    name: string
}

function ListingCard({
    item,
    campusName,
}: {
    item: Listing
    campusName?: string
}) {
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
                    {item.condition}
                    {item.owner && <> · Listed by {item.owner}</>}
                </p>
                {campusName && (
                    <p className="text-xs font-medium text-[#50563F]">
                        {campusName}
                    </p>
                )}
            </div>
        </article>
    )
}

export default function ListingBrowser({
    listings,
    communities,
    memberCampusId,
}: {
    listings: Listing[]
    communities: Community[]
    memberCampusId: string | null
}) {
    const [campusId, setCampusId] = useState("")
    const [query, setQuery] = useState("")
    const [category, setCategory] = useState<string | null>(null)

    const campusNames = new Map(communities.map(({ id, name }) => [id, name]))
    const selectedCampusId = memberCampusId ?? campusId
    const categories = [null, ...new Set(listings.map((item) => item.category))]
    const search = query.trim().toLowerCase()

    const visibleListings = listings.filter((item) =>
        (selectedCampusId === "" || item.community_id === selectedCampusId) &&
        (category === null || item.category === category) &&
        `${item.title} ${item.category}`.toLowerCase().includes(search)
    )
    const resultCount = visibleListings.length

    return (
        <section aria-labelledby="browse-title" className="space-y-5">
            {memberCampusId !== null ? (
                <p className="text-sm font-semibold text-[#353B26]">
                    {campusNames.get(memberCampusId) ?? "Your campus"}
                </p>
            ) : (
                <label className="flex flex-wrap items-center gap-2 text-sm font-semibold">
                    Campus
                    <select
                        value={campusId}
                        onChange={(event) => setCampusId(event.target.value)}
                        className="rounded-lg border border-[#A89B76] bg-[#FFFCF6] px-3 py-2 text-sm"
                    >
                        <option value="">All campuses</option>
                        {communities.map(({ id, name }) => (
                            <option key={id} value={id}>{name}</option>
                        ))}
                    </select>
                </label>
            )}

            <div className="flex flex-col gap-3 rounded-2xl border border-[#E4D9BC] bg-inherit p-3 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex flex-wrap gap-2">
                    {categories.map((name) => (
                        <button
                            key={name === null ? "all-categories" : `category-${name}`}
                            type="button"
                            aria-pressed={category === name}
                            onClick={() => setCategory(name)}
                            className="rounded-full border border-[#A89B76] px-4 py-2 text-sm font-medium hover:bg-[#F7E5BC] aria-pressed:border-[#353B26] aria-pressed:bg-[#353B26] aria-pressed:text-[#FFF3DD]"
                        >
                            {name ?? "All categories"}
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
                        <ListingCard
                            key={item.id}
                            item={item}
                            campusName={
                                item.community_id === null
                                    ? undefined
                                    : campusNames.get(item.community_id)
                            }
                        />
                    ))}
                </div>
            ) : (
                <div className="rounded-2xl border border-[#E4D9BC] bg-[#FFFCF6] p-6">
                    <p>No items match your filters.</p>
                    <button
                        type="button"
                        className="mt-2 text-sm font-semibold underline"
                        onClick={() => {
                            setCampusId("")
                            setQuery("")
                            setCategory(null)
                        }}
                    >
                        Clear filters
                    </button>
                </div>
            )}
        </section>
    )
}