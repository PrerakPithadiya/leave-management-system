import { Badge } from "@/components/ui/badge";
import type { LeaveStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

export function LeaveStatusBadge({ status }: { status: LeaveStatus }) {
  return (
    <Badge
      className={cn(
        "capitalize",
        status === "Approved" && "bg-green-100 text-green-800 border-green-200",
        (status === "Rejected by HOD" || status === "Rejected by Principal") && "bg-red-100 text-red-800 border-red-200",
        status === "Pending HOD Approval" && "bg-yellow-100 text-yellow-800 border-yellow-200",
        status === "Pending Principal Approval" && "bg-blue-100 text-blue-800 border-blue-200",
        status === "Withdrawn" && "bg-gray-100 text-gray-800 border-gray-200"
      )}
      variant="outline"
    >
      {status}
    </Badge>
  );
}
