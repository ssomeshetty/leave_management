"use client"

import { useState } from "react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { CheckCircle, XCircle, Loader2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Separator } from "@/components/ui/separator"

interface LeaveStatusUpdateProps {
    leaveId: number
    currentStatus: string
}

export default function LeaveStatusUpdate({ leaveId, currentStatus }: LeaveStatusUpdateProps) {
    const { data: session } = useSession()
    const router = useRouter()
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState("")
    const [success, setSuccess] = useState("")
    const [displayStatus, setDisplayStatus] = useState(currentStatus)

    const handleStatusUpdate = async (newStatus: "approved" | "rejected") => {
        setLoading(true)
        setError("")
        setSuccess("")

        try {
            const res = await fetch(`http://localhost:8000/api/admin/leaves/${leaveId}/`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${session?.accessToken}`,
                },
                body: JSON.stringify({ status: newStatus }),
            })

            if (!res.ok) {
                const data = await res.json().catch(() => null)
                throw new Error(data?.detail || `Failed to update status: ${res.status}`)
            }

            setDisplayStatus(newStatus)
            setSuccess(`Leave request has been ${newStatus} successfully!`)
            router.refresh()
        } catch (err) {
            setError(err instanceof Error ? err.message : "Failed to update status. Please try again.")
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="space-y-4">
            <Separator />

            {success && (
                <Alert>
                    <CheckCircle className="h-4 w-4" />
                    <AlertDescription>{success}</AlertDescription>
                </Alert>
            )}

            {error && (
                <Alert variant="destructive">
                    <XCircle className="h-4 w-4" />
                    <AlertDescription>{error}</AlertDescription>
                </Alert>
            )}

            {displayStatus === "pending" ? (
                <div className="flex items-center gap-3">
                    <Button
                        id="admin-reject-leave"
                        variant="destructive"
                        onClick={() => handleStatusUpdate("rejected")}
                        disabled={loading}
                        className="flex-1"
                    >
                        {loading ? (
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        ) : (
                            <XCircle className="mr-2 h-4 w-4" />
                        )}
                        Reject Request
                    </Button>
                    <Button
                        id="admin-approve-leave"
                        onClick={() => handleStatusUpdate("approved")}
                        disabled={loading}
                        className="flex-1"
                    >
                        {loading ? (
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        ) : (
                            <CheckCircle className="mr-2 h-4 w-4" />
                        )}
                        Approve Request
                    </Button>
                </div>
            ) : (
                <p className="text-sm text-muted-foreground text-center py-2">
                    This leave request has already been{" "}
                    <span className="font-semibold text-foreground">{displayStatus}</span>.
                </p>
            )}
        </div>
    )
}
