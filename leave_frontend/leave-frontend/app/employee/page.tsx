"use client"

import { useSession } from "next-auth/react"
import { useRouter, useSearchParams } from "next/navigation"
import { useEffect, useState } from "react"
import LeaveTable from "@/components/LeaveTable"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"

interface Leave {
  id: number
  emp_id: number
  leave_type: string
  start_date: string
  end_date: string
  status: string
  approved_date: string | null
}

interface PaginatedResponse {
  count: number
  next: string | null
  previous: string | null
  results: Leave[]
}

export default function EmployeePage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const searchParams = useSearchParams()

  // Get page from URL query, default to 1
  const pageFromUrl = Number(searchParams.get("page")) || 1
  const [currentPage, setCurrentPage] = useState(pageFromUrl)
  const [leaves, setLeaves] = useState<Leave[]>([])
  const [hasNext, setHasNext] = useState(false)
  const [hasPrevious, setHasPrevious] = useState(false)
  const [fetchError, setFetchError] = useState("")

  // Redirect if not logged in
  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login")
    }
  }, [status, router])

  // Update URL when page changes
  useEffect(() => {
    router.replace(`/employee?page=${currentPage}`)
  }, [currentPage, router])

  // Fetch leaves whenever currentPage changes
  useEffect(() => {
    if (!session) return
    const fetchLeaves = async () => {
      try {
        const res = await fetch(`http://localhost:8000/api/leaves/?page=${currentPage}`, {
          headers: {
            Authorization: `Bearer ${session.accessToken}`,
          },
          cache: "no-store",
        })
        if (!res.ok) throw new Error(`Failed to fetch leaves: ${res.status}`)
        const data: PaginatedResponse = await res.json()
        setLeaves(data.results)
        setHasNext(!!data.next)
        setHasPrevious(!!data.previous)
      } catch (err) {
        console.error(err)
        setFetchError("Failed to load your leaves. Please try again.")
      }
    }
    fetchLeaves()
  }, [currentPage, session])

  if (status === "loading") return <p>Loading...</p>
  if (!session) return null

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">My Leaves</h1>
          <p className="text-muted-foreground mt-1">View and filter all your leave applications</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline">{leaves.filter(l => l.status === "pending").length} Pending</Badge>
          <Badge variant="outline">{leaves.filter(l => l.status === "approved").length} Approved</Badge>
          <Badge variant="outline">{leaves.filter(l => l.status === "rejected").length} Rejected</Badge>
        </div>
      </div>

      {fetchError && (
        <Alert variant="destructive" className="mb-6">
          <AlertDescription>{fetchError}</AlertDescription>
        </Alert>
      )}

      <LeaveTable leaves={leaves} />

      {/* Pagination */}
      <div className="mt-4 flex gap-2">
        <Button disabled={!hasPrevious} onClick={() => setCurrentPage(p => p - 1)}>Previous</Button>
        <Button disabled={!hasNext} onClick={() => setCurrentPage(p => p + 1)}>Next</Button>
      </div>
    </div>
  )
}