import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Loader2, CheckCircle, XCircle, Clock, User, Trash2 } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";

interface PartnerUser {
  id: string;
  name: string;
  email: string;
  subdomain: string;
  approvalStatus: string;
  createdAt: string;
  lastLoginAt: string | null;
}

interface AdminApprovalWidgetProps {
  adminToken: string;
}

export default function AdminApprovalWidget({ adminToken }: AdminApprovalWidgetProps) {
  const [pending, setPending] = useState<PartnerUser[]>([]);
  const [approved, setApproved] = useState<PartnerUser[]>([]);
  const [rejected, setRejected] = useState<PartnerUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);
  const { toast } = useToast();

  const loadUsers = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/users", {
        headers: {
          Authorization: `Bearer ${adminToken}`,
        },
      });
      const data = await res.json();

      if (data.success) {
        setPending(data.pending || []);
        setApproved(data.approved || []);
        setRejected(data.rejected || []);
      }
    } catch (error) {
      console.error("Failed to load users:", error);
      toast({
        title: "Error",
        description: "Failed to load users",
        variant: "destructive",
      });
    }
    setLoading(false);
  };

  const updateStatus = async (userId: string, status: string) => {
    setUpdating(userId);
    try {
      const res = await fetch("/api/admin/update-user-status", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ userId, status }),
      });

      const data = await res.json();

      if (data.success) {
        toast({
          title: "Success",
          description: data.message,
        });
        loadUsers();
      } else {
        toast({
          title: "Error",
          description: data.error || "Failed to update status",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Failed to update status:", error);
      toast({
        title: "Error",
        description: "Failed to update user status",
        variant: "destructive",
      });
    }
    setUpdating(null);
  };

  const deletePartner = async (userId: string, userName: string) => {
    setDeleting(userId);
    try {
      const res = await fetch(`/api/admin/delete-partner/${userId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${adminToken}`,
        },
      });

      const data = await res.json();

      if (data.success) {
        toast({
          title: "Partner Deleted",
          description: data.message,
        });
        loadUsers();
      } else {
        toast({
          title: "Error",
          description: data.error || "Failed to delete partner",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Failed to delete partner:", error);
      toast({
        title: "Error",
        description: "Failed to delete partner",
        variant: "destructive",
      });
    }
    setDeleting(null);
  };

  useEffect(() => {
    loadUsers();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
        <span className="ml-2 text-muted-foreground">Loading users...</span>
      </div>
    );
  }

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
          <div className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-yellow-500" />
            <CardTitle>Pending Approval</CardTitle>
            <Badge variant="secondary">{pending.length}</Badge>
          </div>
        </CardHeader>
        <CardContent>
          {pending.length === 0 ? (
            <p className="text-muted-foreground text-sm">No pending users</p>
          ) : (
            <div className="space-y-3">
              {pending.map((user) => (
                <div
                  key={user.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 border rounded-md bg-card"
                  data-testid={`card-pending-user-${user.id}`}
                >
                  <div className="flex items-center gap-3">
                    <User className="w-8 h-8 text-muted-foreground" />
                    <div>
                      <p className="font-medium" data-testid={`text-user-name-${user.id}`}>{user.name}</p>
                      <p className="text-sm text-muted-foreground">{user.email}</p>
                      <p className="text-xs text-muted-foreground">
                        {user.subdomain} | Registered {formatDate(user.createdAt)}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      onClick={() => updateStatus(user.id, "approved")}
                      disabled={updating === user.id}
                      data-testid={`button-approve-${user.id}`}
                    >
                      {updating === user.id ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <CheckCircle className="w-4 h-4 mr-1" />
                      )}
                      Approve
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => updateStatus(user.id, "rejected")}
                      disabled={updating === user.id}
                      data-testid={`button-reject-${user.id}`}
                    >
                      {updating === user.id ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <XCircle className="w-4 h-4 mr-1" />
                      )}
                      Reject
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
          <div className="flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-green-500" />
            <CardTitle>Approved Users</CardTitle>
            <Badge variant="secondary">{approved.length}</Badge>
          </div>
        </CardHeader>
        <CardContent>
          {approved.length === 0 ? (
            <p className="text-muted-foreground text-sm">No approved users yet</p>
          ) : (
            <div className="space-y-2">
              {approved.map((user) => (
                <div
                  key={user.id}
                  className="flex items-center justify-between gap-3 p-3 border rounded-md"
                  data-testid={`card-approved-user-${user.id}`}
                >
                  <div className="flex items-center gap-3">
                    <User className="w-6 h-6 text-muted-foreground" />
                    <div>
                      <p className="font-medium">{user.name}</p>
                      <p className="text-sm text-muted-foreground">{user.email}</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => updateStatus(user.id, "pending")}
                      disabled={updating === user.id}
                      data-testid={`button-revoke-${user.id}`}
                    >
                      Revoke
                    </Button>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button
                          size="sm"
                          variant="destructive"
                          disabled={deleting === user.id}
                          data-testid={`button-delete-${user.id}`}
                        >
                          {deleting === user.id ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <Trash2 className="w-4 h-4" />
                          )}
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Delete Partner?</AlertDialogTitle>
                          <AlertDialogDescription>
                            This will permanently delete "{user.name}" and all their data including QR codes and team members. This action cannot be undone.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction onClick={() => deletePartner(user.id, user.name)}>
                            Delete
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
          <div className="flex items-center gap-2">
            <XCircle className="w-5 h-5 text-red-500" />
            <CardTitle>Rejected Users</CardTitle>
            <Badge variant="secondary">{rejected.length}</Badge>
          </div>
        </CardHeader>
        <CardContent>
          {rejected.length === 0 ? (
            <p className="text-muted-foreground text-sm">No rejected users</p>
          ) : (
            <div className="space-y-2">
              {rejected.map((user) => (
                <div
                  key={user.id}
                  className="flex items-center justify-between gap-3 p-3 border rounded-md"
                  data-testid={`card-rejected-user-${user.id}`}
                >
                  <div className="flex items-center gap-3">
                    <User className="w-6 h-6 text-muted-foreground" />
                    <div>
                      <p className="font-medium">{user.name}</p>
                      <p className="text-sm text-muted-foreground">{user.email}</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => updateStatus(user.id, "approved")}
                      disabled={updating === user.id}
                      data-testid={`button-reapprove-${user.id}`}
                    >
                      Re-approve
                    </Button>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button
                          size="sm"
                          variant="destructive"
                          disabled={deleting === user.id}
                          data-testid={`button-delete-rejected-${user.id}`}
                        >
                          {deleting === user.id ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <Trash2 className="w-4 h-4" />
                          )}
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Delete Partner?</AlertDialogTitle>
                          <AlertDialogDescription>
                            This will permanently delete "{user.name}" and all their data. This action cannot be undone.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction onClick={() => deletePartner(user.id, user.name)}>
                            Delete
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
