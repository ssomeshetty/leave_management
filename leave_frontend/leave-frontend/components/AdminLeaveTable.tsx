"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Eye, ChevronLeft, ChevronRight, Search } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"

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

const leaveTypeEmoji: Record<string, string> = {
    sick: "🤒",
    casual: "🏖️",
    vacation: "✈️",
}

function StatusBadge({ status }: { status: string }) {
    if (status === "approved") {
        return <Badge className="bg-black text-white hover:bg-black">Approved</Badge>
    }
    if (status === "rejected") {
        return <Badge variant="destructive">Rejected</Badge>
    }
    return <Badge variant="outline">Pending</Badge>
}

interface AdminLeaveTableProps {
    leaves: Leave[]
    currentPage: number
    totalCount: number
    hasNext: boolean
    hasPrevious: boolean
}

export default function AdminLeaveTable({
    leaves,
    currentPage,
    totalCount,
    hasNext,
    hasPrevious,
}: AdminLeaveTableProps) {
    const router = useRouter()
    const [statusFilter, setStatusFilter] = useState("all")
    const [userSearch, setUserSearch] = useState("")

    const filteredLeaves = leaves.filter((leave) => {
        const matchStatus = statusFilter === "all" || leave.status === statusFilter
        const matchUser =
            userSearch === "" ||
            leave.emp_email.toLowerCase().includes(userSearch.toLowerCase())
        return matchStatus && matchUser
    })

    const statusOptions = [
        { value: "all", label: "All" },
        { value: "pending", label: "Pending" },
        { value: "approved", label: "Approved" },
        { value: "rejected", label: "Rejected" },
    ]

    const pageSize = 5
    const totalPages = Math.ceil(totalCount / pageSize)

    return (
        <div>
            {/* Filter Controls */}
            <div className="mb-4 flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
                {/* Status tabs */}
                <div className="flex gap-1.5 flex-wrap">
                    {statusOptions.map((opt) => (
                        <Button
                            key={opt.value}
                            id={`admin-filter-status-${opt.value}`}
                            size="sm"
                            variant={statusFilter === opt.value ? "default" : "ghost"}
                            onClick={() => setStatusFilter(opt.value)}
                        >
                            {opt.label}
                        </Button>
                    ))}
                </div>

                {/* Search
                <div className="relative w-full sm:w-64">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                        type="text"
                        id="admin-filter-user-search"
                        placeholder="Search by name..."
                        value={userSearch}
                        onChange={(e) => setUserSearch(e.target.value)}
                        className="pl-9"
                    />
                </div> */}
            </div>

            {/* Table */}
            {filteredLeaves.length === 0 ? (
                <div className="text-center py-16 border rounded-lg bg-muted/30">
                    <div className="text-4xl mb-3">📋</div>
                    <p className="font-medium text-muted-foreground">No leaves found</p>
                    <p className="text-sm text-muted-foreground mt-1">
                        {leaves.length > 0 ? "Try adjusting your filters" : "No leave requests yet"}
                    </p>
                </div>
            ) : (
                <div className="border rounded-lg overflow-hidden">
                    <Table id="admin-leaves-table">
                        <TableHeader>
                            <TableRow>
                                {/* <TableHead>Employee Name</TableHead> */}
                                <TableHead>Leave Type</TableHead>
                                <TableHead>Start Date</TableHead>
                                <TableHead>End Date</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead>Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filteredLeaves.map((leave) => {
                                return (
                                    <TableRow key={leave.id}>
                                        {/* <TableCell className="font-medium">{leave.emp_email}</TableCell> */}
                                        <TableCell>
                                            <span className="capitalize">
                                                {leaveTypeEmoji[leave.leave_type] || "📝"} {leave.leave_type}
                                            </span>
                                        </TableCell>
                                        <TableCell>
                                            {new Date(leave.start_date).toLocaleDateString("en-IN", {
                                                day: "numeric",
                                                month: "short",
                                                year: "numeric",
                                            })}
                                        </TableCell>
                                        <TableCell>
                                            {new Date(leave.end_date).toLocaleDateString("en-IN", {
                                                day: "numeric",
                                                month: "short",
                                                year: "numeric",
                                            })}
                                        </TableCell>
                                        <TableCell>
                                            <StatusBadge status={leave.status} />
                                        </TableCell>
                                        <TableCell>
                                            <Button
                                                asChild
                                                variant="ghost"
                                                size="sm"
                                                id={`admin-view-leave-${leave.id}`}
                                            >
                                                <Link href={`/admin/leaves/${leave.id}`}>
                                                    <Eye className="mr-1 h-3.5 w-3.5" />
                                                    View
                                                </Link>
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                )
                            })}
                        </TableBody>
                    </Table>
                </div>
            )}

            {/* Pagination */}
            <div className="mt-4 flex items-center justify-between text-sm text-muted-foreground">
                <p>
                    Showing {filteredLeaves.length} of {totalCount} requests
                </p>
                {totalPages > 1 && (
                    <div className="flex items-center gap-2">
                        <Button
                            id="admin-pagination-prev"
                            variant="outline"
                            size="sm"
                            onClick={() => router.push(`/admin?page=${currentPage - 1}`)}
                            disabled={!hasPrevious}
                        >
                            <ChevronLeft className="h-4 w-4" />
                            Previous
                        </Button>
                        <span className="px-2 py-1 rounded border bg-muted text-xs font-medium">
                            {currentPage}
                        </span>
                        <Button
                            id="admin-pagination-next"
                            variant="outline"
                            size="sm"
                            onClick={() => router.push(`/admin?page=${currentPage + 1}`)}
                            disabled={!hasNext}
                        >
                            Next
                            <ChevronRight className="h-4 w-4" />
                        </Button>
                    </div>
                )}
            </div>
        </div>
    )
}
