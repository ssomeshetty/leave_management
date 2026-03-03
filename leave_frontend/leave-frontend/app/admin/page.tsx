import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/authOptions"
import { redirect } from "next/navigation"
import AdminLeaveTable from "@/components/AdminLeaveTable"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import Link from "next/link"

interface Leave {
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

interface PaginatedResponse {
    count: number
    next: string | null
    previous: string | null
    results: Leave[]
}

export const dynamic = "force-dynamic"

export default async function AdminPage({
    searchParams,
}: {
    searchParams: Promise<{ page?: string }>
}) {
    const session = await getServerSession(authOptions)

    if (!session) {
        redirect("/login")
    }

    if (session.role !== "admin") {
        redirect("/employee")
    }

    const params = await searchParams
    const currentPage = Number(params.page) || 1

    let leaves: Leave[] = []
    let totalCount = 0
    let hasNext = false
    let hasPrevious = false
    let fetchError = ""

    try {
        const url = new URL("http://localhost:8000/api/admin/leaves/")
        url.searchParams.set("page", String(currentPage))

        const res = await fetch(url.toString(), {
            headers: {
                Authorization: `Bearer ${session.accessToken}`,
            },
            cache: "no-store",
        })

        if (!res.ok) {
            throw new Error(`Failed to fetch leaves: ${res.status}`)
        }

        const data: PaginatedResponse = await res.json()
        leaves = data.results
        totalCount = data.count
        hasNext = !!data.next
        hasPrevious = !!data.previous
    } catch (err) {
        console.error("Error fetching admin leaves:", err)
        fetchError = "Failed to load leaves. Please try refreshing the page."
    }

    return (
        <div className="p-8">
            {/* Page Header */}
            <div className="mb-8 flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold">Leave Requests</h1>
                    <p className="text-muted-foreground mt-1">Manage and review team leave requests</p>
                </div>
                <div className="flex items-center gap-3">
                    <Badge variant="secondary" className="text-sm px-3 py-1">
                        {totalCount} total request{totalCount !== 1 ? "s" : ""}
                    </Badge>
                   
                </div>
            </div>

            {/* Error State */}
            {fetchError && (
                <Alert variant="destructive" className="mb-6">
                    <AlertDescription>{fetchError}</AlertDescription>
                </Alert>
            )}

            {/* Admin Leave Table (CSR with filtering) */}
            <AdminLeaveTable
                leaves={leaves}
                currentPage={currentPage}
                totalCount={totalCount}
                hasNext={hasNext}
                hasPrevious={hasPrevious}
            />
        </div>
    )
}
