const myListings = [
    { id: "lab-coat", title: "White lab coat · Size M", status: "Published" },
    { id: "desk-lamp", title: "Adjustable LED desk lamp", status: "Reserved" },
    { id: "notebook", title: "Spare ruled notebook", status: "Draft" },
] as const

const statusStyles = {
    Published: "bg-[#E4E9D7] text-[#353B26]",
    Reserved: "bg-[#F7E5BC] text-[#59401E]",
    Draft: "bg-[#EEE8DB] text-[#5C5447]",
}

export default function MyListingsPage() {
    return (
        <main className="mx-auto max-w-6xl px-5 py-6 sm:px-8">
            <div className="mb-6 flex flex-wrap items-baseline justify-between gap-2">
                <h1 id="my-listings-title" className="font-serif text-4xl tracking-tight sm:text-5xl">
                    My Listings
                </h1>
                <p className="text-sm text-[#50563F]">
                    {myListings.length} listings
                </p>
            </div>

            <ul
                aria-labelledby="my-listings-title"
                className="divide-y divide-[#E4D9BC] overflow-hidden rounded-2xl border border-[#E4D9BC] bg-[#FFFCF6]"
            >
                {myListings.map((item) => (
                    <li
                        key={item.id}
                        className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-4 sm:px-6 sm:py-5"
                    >
                        <h2 className="min-w-0 font-semibold leading-snug">
                            {item.title}
                        </h2>
                        <span
                            className={`inline-flex shrink-0 rounded-full px-3 py-1 text-xs font-medium ${statusStyles[item.status]}`}
                        >
                            {item.status}
                        </span>
                    </li>
                ))}
            </ul>
        </main>
    )
}