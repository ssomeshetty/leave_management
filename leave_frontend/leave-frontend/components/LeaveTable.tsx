"use client"

import { useState } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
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
    leave_type: string
    start_date: string
    end_date: string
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

export default function LeaveTable({ leaves }: { leaves: Leave[] }) {
    const [statusFilter, setStatusFilter] = useState("all")
    const [typeFilter, setTypeFilter] = useState("all")

    const filteredLeaves = leaves.filter((leave) => {
        const matchStatus = statusFilter === "all" || leave.status === statusFilter
        const matchType = typeFilter === "all" || leave.leave_type === typeFilter
        return matchStatus && matchType
    })

    const statusOptions = [
        { value: "all", label: "All" },
        { value: "pending", label: "Pending" },
        { value: "approved", label: "Approved" },
        { value: "rejected", label: "Rejected" },
    ]

    const typeOptions = [
        { value: "all", label: "All Types" },
        { value: "sick", label: "🤒 Sick" },
        { value: "casual", label: "🏖️ Casual" },
        { value: "vacation", label: "✈️ Vacation" },
    ]

    return (
        <div>
            {/* Filter Controls */}
            <div className="mb-4 flex flex-col sm:flex-row gap-4">
                {/* Status filter */}
                <div>
                    <p className="text-xs font-medium text-muted-foreground mb-2 uppercase tracking-wider">Status</p>
                    <div className="flex gap-1.5 flex-wrap">
                        {statusOptions.map((opt) => (
                            <Button
                                key={opt.value}
                                id={`filter-status-${opt.value}`}
                                size="sm"
                                variant={statusFilter === opt.value ? "default" : "outline"}
                                onClick={() => setStatusFilter(opt.value)}
                            >
                                {opt.label}
                            </Button>
                        ))}
                    </div>
                </div>

                {/* Type filter */}
                <div>
                    <p className="text-xs font-medium text-muted-foreground mb-2 uppercase tracking-wider">Leave Type</p>
                    <div className="flex gap-1.5 flex-wrap">
                        {typeOptions.map((opt) => (
                            <Button
                                key={opt.value}
                                id={`filter-type-${opt.value}`}
                                size="sm"
                                variant={typeFilter === opt.value ? "default" : "outline"}
                                onClick={() => setTypeFilter(opt.value)}
                            >
                                {opt.label}
                            </Button>
                        ))}
                    </div>
                </div>
            </div>

            {/* Results count */}
            <p className="text-sm text-muted-foreground mb-3">
                Showing <span className="font-semibold text-foreground">{filteredLeaves.length}</span> of {leaves.length} leave{leaves.length !== 1 ? "s" : ""}
            </p>

            {/* Table */}
            {filteredLeaves.length === 0 ? (
                <div className="text-center py-16 border rounded-lg bg-muted/30">
                    <div className="text-4xl mb-3">📋</div>
                    <p className="font-medium text-muted-foreground">No leaves found</p>
                    <p className="text-sm text-muted-foreground mt-1">
                        {leaves.length > 0 ? "Try adjusting your filters" : "You haven't applied for any leave yet"}
                    </p>
                </div>
            ) : (
                <div className="border rounded-lg overflow-hidden">
                    <Table id="leaves-table">
                        <TableHeader>
                            <TableRow>
                                <TableHead>Type</TableHead>
                                <TableHead>Start Date</TableHead>
                                <TableHead>End Date</TableHead>
                                <TableHead>Days</TableHead>
                                <TableHead>Status</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filteredLeaves.map((leave) => {
                                const days =
                                    Math.floor(
                                        (new Date(leave.end_date).getTime() - new Date(leave.start_date).getTime()) /
                                        (1000 * 60 * 60 * 24)
                                    ) + 1
                                return (
                                    <TableRow key={leave.id}>
                                        <TableCell>
                                            <div className="flex items-center gap-2">
                                                <span className="text-lg">{leaveTypeEmoji[leave.leave_type] || "📝"}</span>
                                                <span className="font-medium capitalize">{leave.leave_type}</span>
                                            </div>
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
                                        <TableCell className="font-medium">
                                            {days} day{days !== 1 ? "s" : ""}
                                        </TableCell>
                                        <TableCell>
                                            <StatusBadge status={leave.status} />
                                        </TableCell>
                                    </TableRow>
                                )
                            })}
                        </TableBody>
                    </Table>
                </div>
            )}
        </div>
    )
}
