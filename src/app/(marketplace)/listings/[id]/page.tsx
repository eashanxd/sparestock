import { ArrowLeft } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"
import { connection } from "next/server"
import { Suspense } from "react"

import { createClient as createSupabaseClient } from "@supabase/supabase-js"

import ReserveListingForm from "./reserve-listing-form"

import { createClient } from "@/lib/supabase/server"

type ListingPageProps = {
    params: Promise<{ id: string }>
}

const cardClassName =
    "grid overflow-hidden rounded-3xl border border-[#D8CBA9] bg-[#FFFCF6] shadow-xl shadow-[#353B26]/10 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]"

const photoClassName =
    "relative aspect-[4/3] overflow-hidden border-b border-[#D8CBA9] bg-[#EDE6D2] md:aspect-auto md:min-h-96 md:border-r md:border-b-0"

const detailsClassName =
    "min-w-0 bg-linear-to-br from-[#FFFDF7] via-[#FFFAEF] to-[#F4EAD3] p-6 sm:p-8 lg:p-10"

function ListingDetailsSkeleton() {
    return (
        <div role="status">
            <span className="sr-only">Loading listing details…</span>

            <div aria-hidden="true" className={cardClassName}>
                <div className={photoClassName}>
                    <div className="absolute inset-0 bg-[#D8DEC8] motion-safe:animate-pulse" />
                </div>

                <div className={detailsClassName}>
                    <div className="motion-safe:animate-pulse">
                        <div className="h-6 w-24 rounded-full bg-[#F7E5BC]" />
                        <div className="mt-4 h-[3.125rem] w-3/4 max-w-80 rounded-md bg-[#D8DEC8] lg:h-[3.75rem]" />

                        <div className="mt-5 flex items-center gap-2">
                            <div className="h-4 w-16 rounded bg-[#E4E7D7]" />
                            <div className="h-7 w-20 rounded-full bg-[#E5EAD8]" />
                        </div>

                        <div className="mt-7 border-t border-[#E4D9BC] pt-5">
                            <div className="h-5 w-28 rounded bg-[#D8DEC8]" />
                            <div className="mt-2 space-y-2">
                                <div className="h-4 w-full rounded bg-[#E4E7D7]" />
                                <div className="h-4 w-4/5 rounded bg-[#E4E7D7]" />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

async function ListingDetails({ params }: ListingPageProps) {
    await connection()

    const { id } = await params

    if (!/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id)) {
        notFound()
    }

    const supabase = await createClient()
    const { data: item, error } = await supabase
        .from("listings")
        .select("title, description, category, condition, photo_path, owner_id, coin_price")
        .eq("id", id)
        .eq("status", "published")
        .maybeSingle()

    if (error) {
        return <p role="alert">Couldn’t load this listing. Try refreshing.</p>
    }

    if (!item) notFound()

    const url = process.env.NEXT_PUBLIC_SUPABASE_URL
    const secretKey = process.env.SUPABASE_SECRET_KEY

    const ownerLookup = url && secretKey
        ? createSupabaseClient(url, secretKey, {
            auth: { persistSession: false, autoRefreshToken: false },
        }).auth.admin.getUserById(item.owner_id)
        : Promise.resolve(null)

    const [{ data: { user } }, ownerResult] = await Promise.all([
        supabase.auth.getUser(),
        ownerLookup,
    ])

    const displayName = ownerResult?.data?.user?.user_metadata?.display_name
    const ownerName = typeof displayName === "string" && displayName.trim()
        ? displayName.trim()
        : "Campus member"

    const photo = item.photo_path
        ? supabase.storage.from("listing-photos").getPublicUrl(item.photo_path).data.publicUrl
        : "/listing-placeholder.png"

    return (
        <article className={`listing-detail ${cardClassName}`}>
            <div className={`listing-detail-photo ${photoClassName}`}>
                <Image
                    src={photo}
                    alt={item.photo_path ? item.title : ""}
                    fill
                    unoptimized={Boolean(item.photo_path)}
                    sizes="(min-width: 1152px) 600px, (min-width: 768px) 55vw, 100vw"
                    className="object-cover"
                />
            </div>

            <div className={`listing-detail-content ${detailsClassName}`}>
                <p className="inline-flex self-start rounded-full bg-[#F7E5BC] px-3 py-1 text-xs font-semibold capitalize text-[#4F412A]">
                    {item.category}
                </p>

                <h1 className="mt-4 break-words font-serif text-4xl leading-tight tracking-tight text-[#353B26] first-letter:uppercase lg:text-5xl">
                    {item.title}
                </h1>

                <p className="mt-2 break-words text-sm text-[#50563F]">
                    Listed by <span className="font-semibold text-[#353B26]">{ownerName}</span>
                </p>

                <dl className="mt-5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#CCD6BD] bg-[#EDF1E4] px-4 py-3 text-sm">
                    <dt className="font-medium text-[#50563F]">Condition</dt>
                    <dd className="rounded-full bg-[#DCE6CE] px-3 py-1 font-semibold capitalize text-[#353B26]">
                        {item.condition}
                    </dd>
                </dl>

                <div className="mt-4 rounded-2xl border border-[#E4D9BC] bg-[#FFFCF6] p-4 sm:p-5">
                    <h2 className="font-semibold text-[#353B26]">
                        About this item
                    </h2>
                    <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-7 text-[#50563F]">
                        {item.description}
                    </p>
                </div>
                <div className="mt-5 rounded-2xl border border-[#E5CCA0] bg-[#F8E9C9] p-4">
                    {!user ? (
                        <Link
                            href="/login"
                            className="mt-6 inline-flex min-h-11 items-center self-start rounded-full bg-[#353B26] px-5 text-sm font-semibold text-[#FFF3DD] hover:bg-[#F0BE6F] hover:text-[#353B26] motion-safe:transition-colors"
                        >
                            Sign in to reserve
                        </Link>
                    ) : user.id === item.owner_id ? (
                        <p className="mt-6 text-sm font-medium text-[#50563F]">
                            You listed this item.
                        </p>
                    ) : (
                        <ReserveListingForm listingId={id} coinPrice={item.coin_price} />
                    )}
                </div>
            </div>
        </article >
    )
}

export default function ListingPage({ params }: ListingPageProps) {
    return (
        <main className="mx-auto max-w-6xl space-y-5 px-5 py-6 sm:px-8">
            <Link
                href="/"
                className="group inline-flex min-h-10 items-center gap-2 rounded-full px-3 text-sm font-semibold text-[#353B26] hover:bg-[#F7E5BC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#59623B] motion-safe:transition-colors motion-safe:duration-200"
            >
                <ArrowLeft
                    aria-hidden="true"
                    className="size-4 motion-safe:transition-transform motion-safe:group-hover:-translate-x-0.5"
                />
                Browse items
            </Link>

            <Suspense fallback={<ListingDetailsSkeleton />}>
                <ListingDetails params={params} />
            </Suspense>
        </main>
    )
}