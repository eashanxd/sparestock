import ListingBrowser from "@/components/listing-browser"

export default function HomePage() {
  return (
    <main className="mx-auto max-w-6xl px-5 py-6 sm:px-8">
      <h1
        id="browse-title"
        className="mb-6 font-serif text-4xl tracking-tight sm:text-5xl"
      >
        Browse items
      </h1>

      <ListingBrowser />
    </main>
  )
}