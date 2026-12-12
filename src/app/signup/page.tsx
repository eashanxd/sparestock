"use client"

import Image from "next/image"
import Link from "next/link"
import { useEffect, useState } from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { createClient } from "@/lib/supabase/client"

import { checkUsername } from "./actions"

type Campus = {
    slug: string
    name: string
}

const fields = [
    { name: "displayName", label: "Display name", type: "text", autoComplete: "nickname" },
    { name: "username", label: "Username", type: "text", autoComplete: "username" },
    { name: "email", label: "Email", type: "email", autoComplete: "email" },
    { name: "password", label: "Password", type: "password", autoComplete: "new-password" },
]

export default function SignupPage() {
    const [message, setMessage] = useState("")
    const [isSigningUp, setIsSigningUp] = useState(false)
    const [campuses, setCampuses] = useState<Campus[]>([])
    const [campusError, setCampusError] = useState("")

    useEffect(() => {
        let active = true

        async function loadCampuses() {
            try {
                const { data, error } = await createClient()
                    .from("communities")
                    .select("slug, name")
                    .order("name")

                if (!active) return

                if (error || !data?.length) {
                    setCampusError("Couldn’t load campuses. Try refreshing the page.")
                    return
                }

                setCampuses(data)
            } catch {
                if (active) {
                    setCampusError("Couldn’t load campuses. Try refreshing the page.")
                }
            }
        }

        void loadCampuses()

        return () => {
            active = false
        }
    }, [])

    return (
        <main className="grid min-h-dvh place-items-center bg-[#E8C78D] px-4 py-8">
            <div className="grid w-full max-w-5xl overflow-hidden rounded-3xl shadow-md md:grid-cols-[2fr_3fr]">
                <div className="bg-[#353B26] px-6 py-10 text-[#FFF3DD] sm:px-10">
                    <Link href="/" className="text-2xl font-bold tracking-tight">
                        SpareStock
                    </Link>

                    <h1 className="mb-6 mt-5 text-2xl font-semibold">
                        Create an account
                    </h1>

                    <form
                        className="space-y-4"
                        onSubmit={async (event) => {
                            event.preventDefault()
                            if (isSigningUp) return

                            const form = event.currentTarget
                            const formData = new FormData(form)
                            const displayName = String(formData.get("displayName") ?? "").trim()
                            const username = String(formData.get("username") ?? "").trim().toLowerCase()
                            const email = String(formData.get("email") ?? "").trim()
                            const password = String(formData.get("password") ?? "")
                            const campusSlug = String(formData.get("campus") ?? "")

                            function showUsernameTaken() {
                                setMessage("That username is already taken. Try another one.")
                                form.querySelector<HTMLInputElement>("#username")?.focus()
                            }

                            if (!displayName || displayName.length > 80) {
                                setMessage("Enter a display name between 1 and 80 characters.")
                                return
                            }

                            if (!/^[\p{L}\p{M} .’'-]+$/u.test(displayName) || !/\p{L}/u.test(displayName)) {
                                setMessage("Use letters, spaces, apostrophes, periods, or hyphens in your display name.")
                                return
                            }

                            if (!/^[a-z0-9_]{3,24}$/.test(username)) {
                                setMessage("Use 3–24 letters, numbers, or underscores for your username.")
                                return
                            }

                            if (!/^[\x21-\x7E]+$/.test(email)) {
                                setMessage("Use an email address with standard keyboard characters.")
                                return
                            }

                            if (!/^[\x20-\x7E]+$/.test(password)) {
                                setMessage("Use standard keyboard characters for your password.")
                                return
                            }

                            if (!campuses.some(({ slug }) => slug === campusSlug)) {
                                setMessage("Choose your campus.")
                                form.querySelector<HTMLSelectElement>("#campus")?.focus()
                                return
                            }

                            setMessage("")
                            setIsSigningUp(true)

                            try {
                                const availability = await checkUsername(username)

                                if (availability.status === "taken") {
                                    showUsernameTaken()
                                    return
                                }

                                if (availability.status !== "available") {
                                    setMessage("Couldn’t check that username. Please try again.")
                                    return
                                }

                                const { data, error } = await createClient().auth.signUp({
                                    email,
                                    password,
                                    options: {
                                        data: {
                                            username,
                                            display_name: displayName,
                                            campus_slug: campusSlug,
                                        },
                                    },
                                })

                                if (error) {
                                    if (error.code === "unexpected_failure") {
                                        const latestAvailability = await checkUsername(username)

                                        if (latestAvailability.status === "taken") {
                                            showUsernameTaken()
                                        } else {
                                            setMessage("We couldn’t create your account. Please try again.")
                                        }

                                        return
                                    }

                                    setMessage(error.message)
                                    return
                                }

                                setMessage(
                                    data.session
                                        ? "Your account is ready. You can now browse SpareStock."
                                        : "Check your email to confirm your account, then return here to sign in."
                                )
                            } catch {
                                setMessage("Signup is unavailable right now. Please try again.")
                            } finally {
                                setIsSigningUp(false)
                            }
                        }}
                    >
                        {fields.map(({ name, label, type, autoComplete }) => (
                            <div key={name} className="space-y-2">
                                <Label htmlFor={name}>{label}</Label>
                                <Input
                                    id={name}
                                    name={name}
                                    type={type}
                                    autoComplete={autoComplete}
                                    required
                                    className="h-11 border-[#92966F] bg-[#454C32] text-[#FFF3DD] dark:bg-[#454C32] focus-visible:border-[#F0BE6F] focus-visible:ring-[#F0BE6F]/40"
                                />
                            </div>
                        ))}

                        <div className="space-y-2">
                            <Label htmlFor="campus">Campus</Label>
                            <select
                                id="campus"
                                name="campus"
                                defaultValue=""
                                required
                                disabled={campuses.length === 0}
                                aria-describedby={campusError ? "campus-error" : undefined}
                                className="h-11 w-full rounded-lg border border-[#92966F] bg-[#454C32] px-3 text-sm text-[#FFF3DD] focus-visible:outline-2 focus-visible:outline-[#F0BE6F] disabled:opacity-60"
                            >
                                <option value="" disabled>
                                    {campusError
                                        ? "Campuses unavailable"
                                        : campuses.length === 0
                                            ? "Loading campuses…"
                                            : "Choose your campus"}
                                </option>

                                {campuses.map(({ slug, name }) => (
                                    <option key={slug} value={slug}>
                                        {name}
                                    </option>
                                ))}
                            </select>

                            {campusError && (
                                <p id="campus-error" role="alert" className="text-sm text-[#FFD38A]">
                                    {campusError}
                                </p>
                            )}
                        </div>

                        <Button
                            type="submit"
                            className="h-11 w-full bg-[#F0BE6F] text-[#302516] hover:bg-[#FFD593]"
                            disabled={isSigningUp || campuses.length === 0}
                        >
                            {isSigningUp ? "Creating account…" : "Create account"}
                        </Button>

                        <p role="status" className="text-sm text-[#E1D7BC]">
                            {message}
                        </p>
                    </form>

                    <p className="mt-5 text-center text-sm text-[#E1D7BC]">
                        Already have an account?{" "}
                        <Link href="/login" className="font-semibold text-[#FFD38A] hover:underline">
                            Sign in
                        </Link>
                    </p>
                </div>

                <div className="relative aspect-square bg-[#666746] md:aspect-auto">
                    <Image
                        src="/login-image.png"
                        alt=""
                        fill
                        sizes="(min-width: 1056px) 614px, (min-width: 768px) 60vw, calc(100vw - 32px)"
                        className="object-cover"
                    />
                </div>
            </div>
        </main>
    )
}