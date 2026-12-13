"use client"

import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState, type ComponentProps } from "react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

import { signIn } from "./actions"

const inputClassName =
    "h-11 border-[#92966F] bg-[#454C32] text-[#FFF3DD] " +
    "dark:bg-[#454C32] dark:text-[#FFF3DD] " +
    "focus-visible:border-[#F0BE6F] focus-visible:ring-[#F0BE6F]/40"

export default function LoginPage() {
    const router = useRouter()
    const [message, setMessage] = useState("")
    const [isSigningIn, setIsSigningIn] = useState(false)

    const handleSubmit: NonNullable<ComponentProps<"form">["onSubmit"]> = async (event) => {
        event.preventDefault()
        if (isSigningIn) return

        const formData = new FormData(event.currentTarget)
        setMessage("")
        setIsSigningIn(true)

        try {
            const { error } = await signIn(formData)

            if (error) {
                setMessage(error)
                return
            }

            router.replace("/")
            router.refresh()
        } catch {
            setMessage("Sign-in is unavailable right now. Please try again.")
        } finally {
            setIsSigningIn(false)
        }
    }

    return (
        <main className="grid min-h-dvh place-items-center px-4 py-8 sm:py-12 bg-[#E8C78D]">
            <div className="grid w-full max-w-5xl overflow-hidden rounded-3xl border border-[#A89B76] shadow-md shadow-[#4B4028]/10 md:min-h-[34rem] md:grid-cols-[2fr_3fr]">
                <div className="flex min-w-0 flex-col justify-center bg-[#353B26] px-6 py-10 text-[#FFF3DD] sm:px-10">
                    <header className="mb-5">
                        <p className="text-3xl font-bold tracking-tight">SpareStock</p>
                    </header>

                    <Card className="gap-5 border-0 bg-transparent py-0 text-inherit shadow-none ring-0">
                        <CardHeader className="px-0">
                            <h1 className="text-2xl font-semibold tracking-tight">Sign in</h1>
                            <p className="text-sm text-[#E1D7BC]">
                                Pick up where you left off.
                            </p>
                        </CardHeader>

                        <CardContent className="px-0">
                            <form className="space-y-4" onSubmit={handleSubmit}>
                                <div className="space-y-2">
                                    <Label htmlFor="identifier">Email or username</Label>
                                    <Input
                                        id="identifier"
                                        name="identifier"
                                        type="text"
                                        autoComplete="username"
                                        autoCapitalize="none"
                                        spellCheck={false}
                                        className={inputClassName}
                                        required
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="password">Password</Label>
                                    <Input
                                        id="password"
                                        name="password"
                                        type="password"
                                        autoComplete="current-password"
                                        className={inputClassName}
                                        required
                                    />
                                </div>

                                <Button
                                    type="submit"
                                    disabled={isSigningIn}
                                    className="h-11 w-full bg-[#F0BE6F] text-[#302516] hover:bg-[#FFD593] focus-visible:ring-[#F0BE6F]/50"
                                >
                                    {isSigningIn ? "Signing in…" : "Sign in"}
                                </Button>

                                <p role="status" className="text-sm text-[#E1D7BC]">
                                    {message}
                                </p>
                            </form>

                            <p className="mt-5 text-center text-sm text-[#E1D7BC]">
                                New to SpareStock?{" "}
                                <Link href="/signup" className="font-semibold text-[#FFD38A] hover:underline">
                                    Create an account
                                </Link>
                            </p>

                            <Link
                                href="/"
                                className="mt-4 block text-center text-sm text-[#FFD38A] hover:underline"
                            >
                                Browse items
                            </Link>
                        </CardContent>
                    </Card>
                </div>

                <div className="relative isolate flex aspect-square items-end overflow-hidden bg-[#666746] p-6 sm:p-10 md:aspect-auto md:min-h-64">
                    <Image
                        src="/login-image.png"
                        alt=""
                        fill
                        sizes="(min-width: 1056px) 614px, (min-width: 768px) 60vw, calc(100vw - 32px)"
                        className="object-cover object-center"
                    />

                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-linear-to-t from-[#201F12]/90 via-[#201F12]/15 to-transparent"
                    />

                    <p className="relative max-w-[20ch] text-balance font-serif text-2xl leading-[1.15] tracking-tight text-[#FFF6E7] sm:text-3xl lg:text-4xl">
                        Your extra is someone else’s{" "}
                        <em className="whitespace-nowrap text-[#FFD38A]">
                            just right.
                        </em>
                    </p>
                </div>
            </div>
        </main>
    )
}