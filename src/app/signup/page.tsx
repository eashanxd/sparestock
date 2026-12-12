"use client"

import Image from "next/image"
import Link from "next/link"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

import { createClient } from "@/lib/supabase/client"

const fields = [
    { name: "displayName", label: "Display name", type: "text", autoComplete: "nickname" },
    { name: "username", label: "Username", type: "text", autoComplete: "username" },
    { name: "email", label: "Email", type: "email", autoComplete: "email" },
    { name: "password", label: "Password", type: "password", autoComplete: "new-password" },
]

export default function SignupPage() {
    const [message, setMessage] = useState("")
    const [isSigningUp, setIsSigningUp] = useState(false)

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

                            const formData = new FormData(event.currentTarget)
                            const displayName = String(formData.get("displayName") ?? "").trim()
                            const username = String(formData.get("username") ?? "").trim().toLowerCase()
                            const email = String(formData.get("email") ?? "").trim()
                            const password = String(formData.get("password") ?? "")

                            if (!displayName || displayName.length > 80) {
                                setMessage("Enter a display name between 1 and 80 characters.")
                                return
                            }

                            if (!/^[a-z0-9_]{3,24}$/.test(username)) {
                                setMessage("Use 3–24 letters, numbers, or underscores for your username.")
                                return
                            }

                            setMessage("")
                            setIsSigningUp(true)

                            try {
                                const { data, error } = await createClient().auth.signUp({
                                    email,
                                    password,
                                    options: {
                                        data: { username, display_name: displayName },
                                    },
                                })

                                if (error) {
                                    setMessage(
                                        error.code === "unexpected_failure"
                                            ? "We couldn’t create your account. Try a different username."
                                            : error.message
                                    )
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

                        <Button
                            type="submit"
                            className="h-11 w-full bg-[#F0BE6F] text-[#302516] hover:bg-[#FFD593]"
                            disabled={isSigningUp}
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