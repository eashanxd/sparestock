const tradeGroups = [
    {
        title: "Incoming requests",
        headerStyle: "border-[#E8BC54] bg-[#FFDA74] text-[#49320C]",
        trades: [
            {
                id: "lamp",
                item: "Adjustable LED desk lamp",
                trader: "Mark",
                coins: 2,
                status: "Requested",
                nextStep: "Review Mark’s request",
            },
            {
                id: "lab-coat",
                item: "White lab coat · Size M",
                trader: "Riya",
                coins: 1,
                status: "Awaiting confirmation",
                nextStep: "Waiting for Riya to confirm receipt",
            },
        ],
    },
    {
        title: "Outgoing requests",
        headerStyle: "border-[#A8C8F5] bg-[#CDE2FF] text-[#183A68]",
        trades: [
            {
                id: "calculator",
                item: "Casio fx-991ES Plus calculator",
                trader: "Meera",
                coins: 1,
                status: "Accepted",
                nextStep: "Arrange pickup with Meera",
            },
            {
                id: "drawing-kit",
                item: "Engineering drawing kit",
                trader: "Kabir",
                coins: 2,
                status: "Completed",
                nextStep: "Receipt confirmed",
            },
        ],
    },
] as const

const statusStyles = {
    Requested: "bg-[#FFE6A1] text-[#674600]",
    Accepted: "bg-[#CDE2FF] text-[#183A68]",
    "Awaiting confirmation": "bg-[#E8D7FF] text-[#54258C]",
    Completed: "bg-[#C8F0C6] text-[#205824]",
}

export default function MyTradesPage() {
    return (
        <main className="mx-auto max-w-6xl px-5 py-6 sm:px-8">
            <h1 className="mb-6 font-serif text-4xl tracking-tight sm:text-5xl">
                My Trades
            </h1>

            <div className="grid gap-6 xl:grid-cols-2">
                {tradeGroups.map((group) => {
                    const incoming = group.title === "Incoming requests"

                    return (
                        <section
                            key={group.title}
                            className={`min-w-0 overflow-hidden rounded-2xl border shadow-sm ${incoming
                                    ? "border-[#E8BC54] bg-[#FFF1CA]"
                                    : "border-[#A8C8F5] bg-[#E6F0FF]"
                                }`}
                        >
                            <h2 className={`border-b px-5 py-4 font-bold ${group.headerStyle}`}>
                                {group.title}
                            </h2>

                            <ul className="space-y-3 p-3 sm:p-4">
                                {group.trades.map((trade) => (
                                    <li
                                        key={trade.id}
                                        className="rounded-xl border border-[#E4D9BC] bg-white p-4"
                                    >
                                        <div className="flex flex-wrap items-start justify-between gap-2">
                                            <h3 className="font-semibold leading-snug">
                                                {trade.item}
                                            </h3>
                                            <span
                                                className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusStyles[trade.status]}`}
                                            >
                                                {trade.status}
                                            </span>
                                        </div>

                                        <p className="mt-2 text-sm text-[#50563F]">
                                            {incoming
                                                ? `${trade.trader} offered you`
                                                : `You offered ${trade.trader}`}{" "}
                                            <span className="font-semibold text-[#353B26]">
                                                {trade.coins} {trade.coins === 1 ? "coin" : "coins"}
                                            </span>
                                        </p>

                                        <p className="mt-4 border-t border-[#E4D9BC] pt-3 text-sm font-medium text-[#353B26]">
                                            {trade.nextStep}
                                        </p>
                                    </li>
                                ))}
                            </ul>
                        </section>
                    )
                })}
            </div>
        </main>
    )
}