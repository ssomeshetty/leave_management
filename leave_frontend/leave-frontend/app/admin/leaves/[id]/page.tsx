import { getServerSession, Session } from "next-auth"
import { authOptions } from "@/lib/authOptions"
import { redirect } from "next/navigation"

declare module "next-auth" {
    interface Session {
        user?: {
            email?: string
            name?: string
            image?: string
        }
        role?: string
        accessToken?: string
    }
}

declare module "next-auth/jwt" {
    interface JWT {
        accessToken?: string
    }
}

declare global {
    namespace NodeJS {
        interface ProcessEnv {
            NEXTAUTH_SECRET?: string
        }
    }
}
import LeaveStatusUpdate from "@/components/LeaveStatusUpdate"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Separator } from "@/components/ui/separator"

interface LeaveDetail {
    id: number
    emp_id: number
    emp_email: string
    leave_type: string
    start_date: string
    end_date: string
    apply_date: string
    status: string
    approved_date: string | null
}

export const dynamic = "force-dynamic"

const leaveTypeInfo: Record<string, { label: string; emoji: string }> = {
    sick: { label: "Sick Leave", emoji: "🤒" },
    casual: { label: "Casual Leave", emoji: "🏖️" },
    vacation: { label: "Vacation", emoji: "✈️" },
}

function StatusBadge({ status }: { status: string }) {
    if (status === "approved") {
        return <Badge className="bg-black text-white hover:bg-black">{status.charAt(0).toUpperCase() + status.slice(1)}</Badge>
    }
    if (status === "rejected") {
        return <Badge variant="destructive">{status.charAt(0).toUpperCase() + status.slice(1)}</Badge>
    }
    return <Badge variant="outline">{status.charAt(0).toUpperCase() + status.slice(1)}</Badge>
}

export default async function AdminLeaveDetailPage({
    params,
}: {
    params: Promise<{ id: string }>
}) {
    const session = await getServerSession(authOptions)

    if (!session) {
        redirect("/login")
    }

    if ((session as any).role !== "admin") {
        redirect("/employee")
    }

    const { id } = await params
    let leave: LeaveDetail | null = null
    let fetchError = ""

    try {
        const res = await fetch(`http://localhost:8000/api/admin/leaves/${id}/`, {
            headers: {
                Authorization: `Bearer ${session.accessToken}`,
            },
            cache: "no-store",
        })

        if (!res.ok) {
            throw new Error(`Failed to fetch leave: ${res.status}`)
        }

        leave = await res.json()
    } catch (err) {
        console.error("Error fetching leave detail:", err)
        fetchError = "Failed to load leave details. Please try again."
    }

    if (fetchError || !leave) {
        return (
            <div className="p-8">
                <Button variant="ghost" size="sm" asChild className="mb-6 -ml-1 text-muted-foreground">
                    <Link href="/admin">
                        <ArrowLeft className="mr-1 h-4 w-4" />
                        Back
                    </Link>
                </Button>
                <Alert variant="destructive">
                    <AlertDescription>{fetchError || "Leave not found."}</AlertDescription>
                </Alert>
            </div>
        )
    }

    const days =
        Math.floor(
            (new Date(leave.end_date).getTime() - new Date(leave.start_date).getTime()) /
            (1000 * 60 * 60 * 24)
        ) + 1

    const typeInfo = leaveTypeInfo[leave.leave_type] || { label: leave.leave_type, emoji: "📝" }

    return (
        <div className="p-8 max-w-4xl">
            {/* Back link */}
            <div className="mb-6 flex items-center justify-between">
                <Button variant="ghost" size="sm" asChild className="-ml-1 text-muted-foreground">
                    <Link href="/admin" id="admin-back-to-list">
                        <ArrowLeft className="mr-1 h-4 w-4" />
                        Back
                    </Link>
                </Button>
                <StatusBadge status={leave.status} />
            </div>

            {/* Page Header */}
            <div className="mb-6">
                <h1 className="text-2xl font-bold">Leave Request #{leave.id}</h1>
                <p className="text-muted-foreground mt-1">
                    Submitted on {new Date(leave.apply_date).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}
                </p>
            </div>

            {/* Detail Card */}
            <Card>
                <CardHeader>
                    <CardTitle>Employee Information</CardTitle>
                    <CardDescription>Review the leave request details below</CardDescription>
                </CardHeader>
                <CardContent className="p-0">
                    {/* Grid of details */}
                    <div className="divide-y">
                        {/* Row 1: Employee Name | Leave Type */}
                        <div className="grid grid-cols-2 divide-x">
                            <div className="p-6">
                                <p className="text-xs text-muted-foreground mb-1">Employee Name</p>
                                <p className="font-semibold">{leave.emp_email}</p>
                            </div>
                            <div className="p-6">
                                <p className="text-xs text-muted-foreground mb-1">Leave Type</p>
                                <p className="font-semibold">{typeInfo.emoji} {typeInfo.label}</p>
                            </div>
                        </div>

                        {/* Row 2: Start Date | End Date */}
                        <div className="grid grid-cols-2 divide-x">
                            <div className="p-6">
                                <p className="text-xs text-muted-foreground mb-1">Start Date</p>
                                <p className="font-semibold">
                                    {new Date(leave.start_date).toLocaleDateString("en-IN", {
                                        day: "numeric",
                                        month: "long",
                                        year: "numeric",
                                    })}
                                </p>
                            </div>
                            <div className="p-6">
                                <p className="text-xs text-muted-foreground mb-1">End Date</p>
                                <p className="font-semibold">
                                    {new Date(leave.end_date).toLocaleDateString("en-IN", {
                                        day: "numeric",
                                        month: "long",
                                        year: "numeric",
                                    })}
                                </p>
                            </div>
                        </div>

                        {/* Row 3: Duration | Status */}
                        <div className="grid grid-cols-2 divide-x">
                            <div className="p-6">
                                <p className="text-xs text-muted-foreground mb-1">Duration</p>
                                <p className="font-semibold">{days} day{days !== 1 ? "s" : ""}</p>
                            </div>
                            <div className="p-6">
                                <p className="text-xs text-muted-foreground mb-1">Current Status</p>
                                <StatusBadge status={leave.status} />
                            </div>
                        </div>
                        <div className="grid grid-cols-2 divide-x">

                            <div className="p-6">
                                <p className="text-xs text-muted-foreground mb-1">Apply Date</p>
                                <p className="font-semibold">
                                    {new Date(leave.apply_date).toLocaleDateString("en-IN", {
                                        day: "numeric",
                                        month: "long",
                                        year: "numeric",
                                    })}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Action Section */}
                    <div className="p-6">

                        <LeaveStatusUpdate leaveId={leave.id} currentStatus={leave.status} />
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}
