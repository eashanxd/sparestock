# SpareStock

**Your extra is someone else’s just right.**

SpareStock is a campus marketplace for passing on materials left over from student projects. If you have spare cardboard, craft sticks, or packaging, you can list them for another student to pick up and reuse.

Built for the **Rethinking Waste** track at **Arbiter Hacks V1**.

[Watch the demo](YOUR_YOUTUBE_URL)

## How it works

1. **List an item.** Add a photo, condition, and coin price. Anyone can browse listings without signing in.
2. **Reserve it.** A signed-in student from the same campus requests the item, and SpareStock holds the required coins.
3. **Accept and arrange pickup.** The lister accepts the request, unlocking a private chat for the two students.
4. **Confirm pickup.** Once the requester confirms they received the item, the held coins go to the lister. The lister can spend those coins on other items.

## Tech stack

- **App** — Next.js, React, and TypeScript
- **UI** — Tailwind CSS, shadcn/ui, and Lucide
- **Backend** — Supabase Auth, PostgreSQL, Storage, and Realtime

## Run locally

You’ll need Node.js, npm, and a Supabase project configured for SpareStock.

```bash
git clone https://github.com/eashanxd/sparestock.git
cd sparestock
npm install
```

Create `.env.local` in the project root.

```dotenv
NEXT_PUBLIC_SUPABASE_URL=your_project_url
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your_publishable_key
SUPABASE_SECRET_KEY=your_server_only_secret_key
```

Keep `SUPABASE_SECRET_KEY` server-side and keep `.env.local` out of Git.

The Supabase project needs the SpareStock database schema, row-level security policies, trade functions, and seller-approval SQL. It also needs at least one campus record and a `listing-photos` storage bucket.

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). To try the full exchange, use two accounts on the same campus in separate browser sessions. List an item with one account, reserve it with the other, then accept the request, exchange a message, and confirm pickup.

## Production build

```bash
npm run lint
npm run build
npm run start
```

## Measuring waste reduction

A campus pilot would track confirmed pickups, the share of listings that result in a pickup, and the quantity of material reused. A short follow-up could ask listers whether they would have discarded the materials and ask recipients whether they used them in a project.