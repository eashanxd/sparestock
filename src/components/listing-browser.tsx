"use client"

import Image from "next/image"
import { useState } from "react"

import Link from 'next/link'

import { GraduationCap } from "lucide-react"
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"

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

const controlFeedback =
    "hover:border-[#726D4C] focus-visible:border-[#59623B] " +
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#59623B] " +
    "motion-safe:transition-colors motion-safe:duration-150"

function ListingCard({
    item,
    campusName,
}: {
    item: Listing
    campusName?: string
}) {
    return (
        <Link
            href={`/listings/${item.id}`}
            className="block rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#59623B]"
        >
            <article className="listing-card overflow-hidden rounded-2xl border border-[#E4D9BC] bg-[#FFFCF6] shadow-sm hover:border-[#B9AA7D] hover:shadow-md">
                <div className="relative aspect-[16/10] overflow-hidden bg-[#EDE6D2]">
                    <Image
                        unoptimized={Boolean(item.photo)}
                        src={item.photo || "/listing-placeholder.png"}
                        alt={item.photo ? item.title : ""}
                        fill
                        sizes="(min-width: 1280px) 33vw, (min-width: 640px) 50vw, 100vw"
                        className="listing-card-photo object-cover"
                    />
                </div>

                <div className="space-y-3 p-4">
                    <div className="space-y-2">
                        <p className="inline-flex rounded-full bg-[#F7E5BC] px-2.5 py-1 text-xs font-semibold text-[#4F412A]">
                            {item.category}
                        </p>

                        <h2 className="break-words text-lg font-semibold leading-snug tracking-tight text-[#353B26]">
                            {item.title}
                        </h2>
                    </div>

                    <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-2 border-t border-[#E4D9BC] pt-3 text-sm">
                        <dt className="text-[#636750]">Condition</dt>
                        <dd className="break-words font-medium text-[#353B26]">
                            {item.condition}
                        </dd>

                        {campusName && (
                            <>
                                <dt className="text-[#636750]">Campus</dt>
                                <dd className="break-words font-medium text-[#353B26]">
                                    {campusName}
                                </dd>
                            </>
                        )}

                        {item.owner && (
                            <>
                                <dt className="text-[#636750]">Listed by</dt>
                                <dd className="break-words font-medium text-[#353B26]">
                                    {item.owner}
                                </dd>
                            </>
                        )}
                    </dl>
                </div>
            </article>
        </Link>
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
    const campusOptions = [
        { value: "", label: "All campuses" },
        ...communities.map(({ id, name }) => ({ value: id, label: name })),
    ]
    const selectedCampusId = memberCampusId ?? campusId
    const search = query.trim().toLowerCase()

    const matchingListings = listings.filter((item) =>
        (selectedCampusId === "" || item.community_id === selectedCampusId) &&
        `${item.title} ${item.category}`.toLowerCase().includes(search)
    )

    const availableCategories = [
        ...new Set(matchingListings.map((item) => item.category)),
    ]

    const activeCategory =
        category !== null && availableCategories.includes(category)
            ? category
            : null

    const categories =
        availableCategories.length > 0 ? [null, ...availableCategories] : []

    const visibleListings = matchingListings.filter(
        (item) => activeCategory === null || item.category === activeCategory
    )

    const resultCount = visibleListings.length

    return (
        <section aria-labelledby="browse-title" className="space-y-5">
            {memberCampusId !== null ? (
                <p className="inline-flex items-center gap-2 rounded-lg border border-[#B9AA7D] bg-[#F7E5BC] px-3 py-2 text-sm font-semibold text-[#353B26]">
                    <GraduationCap aria-hidden="true" className="size-4 shrink-0" />
                    {campusNames.get(memberCampusId) ?? "Your campus"}
                </p>
            ) : (
                <Select
                    items={campusOptions}
                    value={campusId}
                    onValueChange={(value) => setCampusId(value ?? "")}
                >
                    <SelectTrigger
                        aria-label="Filter by campus"
                        className="w-full gap-2 rounded-lg border-[#B9AA7D] bg-[#FFFCF6] px-3 text-[#353B26] shadow-sm hover:border-[#8A805C] hover:bg-[#F7E5BC] focus-visible:ring-[#59623B]/40 motion-safe:transition-colors sm:w-64"
                    >
                        <GraduationCap aria-hidden="true" className="size-4 shrink-0" />
                        <SelectValue placeholder="Choose a campus" />
                    </SelectTrigger>

                    <SelectContent className="rounded-xl border border-[#D2C5A5] bg-[#FFFCF6] text-[#353B26] shadow-lg">
                        <SelectGroup className="motion-safe:animate-[campus-options-in_150ms_ease-out_both]">
                            {campusOptions.map(({ value, label }) => (
                                <SelectItem
                                    key={value}
                                    value={value}
                                    className="rounded-md focus:bg-[#F7E5BC] focus:text-[#353B26] data-[highlighted]:bg-[#F7E5BC] data-[highlighted]:text-[#353B26] motion-safe:transition-colors motion-safe:duration-100"
                                >
                                    {label}
                                </SelectItem>
                            ))}
                        </SelectGroup>
                    </SelectContent>
                </Select>
            )}

            <div className="flex flex-col gap-3 rounded-2xl border border-[#E4D9BC] bg-inherit p-3 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex flex-wrap gap-2 empty:hidden">
                    {categories.map((name) => (
                        <button
                            key={name === null ? "all-categories" : `category-${name}`}
                            type="button"
                            aria-pressed={activeCategory === name}
                            onClick={() => setCategory(name)}
                            className="rounded-full border border-[#A89B76] px-4 py-2 text-sm font-medium hover:border-[#B68A42] hover:bg-[#F7E5BC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#59623B] aria-pressed:border-[#353B26] aria-pressed:bg-[#353B26] aria-pressed:text-[#FFF3DD] motion-safe:transition motion-safe:duration-150 motion-safe:active:scale-[0.97]"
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
                    className={`w-full rounded-lg border border-[#A89B76] bg-[#FAF5E9] px-4 py-2.5 text-sm lg:max-w-xs ${controlFeedback}`}
                />
            </div>

            <p role="status" className="text-sm text-[#50563F]">
                {resultCount} {resultCount === 1 ? "item" : "items"}
            </p>

            {resultCount > 0 ? (
                <div
                    key={selectedCampusId}
                    className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 motion-safe:animate-[campus-results-in_160ms_ease-out_both]"
                >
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
                        className="mt-2 rounded-sm text-sm font-semibold underline underline-offset-4 hover:text-[#8C462B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#59623B] motion-safe:transition-colors motion-safe:duration-150"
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