"use client"

import { useSession, signOut } from "next-auth/react"
import { useRouter, usePathname } from "next/navigation"
import Link from "next/link"
import { useEffect } from "react"
import { ClipboardList, LogOut, Loader2, CalendarCheck } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { cn } from "@/lib/utils"

export default function AdminLayout({
    children,
}: {
    children: React.ReactNode
}) {
    const { data: session, status } = useSession()
    const router = useRouter()
    const pathname = usePathname()

    useEffect(() => {
        if (status === "unauthenticated") {
            router.push("/login")
        }
        if (status === "authenticated" && session?.role !== "admin") {
            router.push("/employee")
        }
    }, [status, session, router])

    if (status === "loading") {
        return (
            <div className="min-h-screen flex items-center justify-center bg-background">
                <div className="flex items-center gap-3 text-muted-foreground">
                    <Loader2 className="animate-spin w-5 h-5" />
                    Loading...
                </div>
            </div>
        )
    }

    if (status === "unauthenticated" || session?.role !== "admin") return null

    const navItems = [
        {
            href: "/admin",
            label: "Leave Requests",
            icon: <ClipboardList className="w-4 h-4" />,
        },
    ]

    return (
        <div className="min-h-screen flex bg-background">
            {/* Sidebar */}
            <aside className="w-64 min-h-screen border-r bg-background flex flex-col">
                {/* Logo */}
                <div className="p-6">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-foreground flex items-center justify-center text-background">
                            <CalendarCheck className="w-4 h-4" />
                        </div>
                        <div>
                            <p className="font-semibold text-sm">Wakefit.</p>
                            <p className="text-xs text-muted-foreground">D2C company</p>
                        </div>
                    </div>
                </div>

                <Separator />

                {/* Navigation */}
                <nav className="flex-1 p-4 space-y-1">
                    <p className="text-xs font-medium text-muted-foreground px-3 mb-2 uppercase tracking-wider">Navigation</p>
                    {navItems.map((item) => {
                        const isActive = pathname === item.href || pathname.startsWith(item.href + "/")
                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                id={`nav-${item.label.toLowerCase().replace(/\s+/g, "-")}`}
                            >
                                <Button
                                    variant={isActive ? "secondary" : "ghost"}
                                    className={cn("w-full justify-between font-normal", isActive && "font-medium")}
                                >
                                    <span className="flex items-center gap-3">
                                        {item.icon}
                                        {item.label}
                                    </span>
                                    <span className="text-muted-foreground">›</span>
                                </Button>
                            </Link>
                        )
                    })}
                </nav>

                <Separator />

                {/* User info & Logout */}
                <div className="p-4 space-y-3">
                    <div className="flex items-center gap-3 px-3">
                        <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-sm font-semibold">
                            {session?.user?.email?.charAt(0).toUpperCase()}
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium truncate">{session?.user?.email}</p>
                            <p className="text-xs text-muted-foreground">Admin</p>
                        </div>
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => signOut({ callbackUrl: "/login" })}
                            id="admin-logout-button"
                            className="h-8 w-8 text-muted-foreground hover:text-destructive"
                            title="Sign Out"
                        >
                            <LogOut className="w-4 h-4" />
                        </Button>
                    </div>
                </div>
            </aside>

            {/* Main content */}
            <main className="flex-1 overflow-auto">
                {children}
            </main>
        </div>
    )
}
