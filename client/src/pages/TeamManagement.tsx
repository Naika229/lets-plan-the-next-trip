/**
 * Team Management Page
 * 
 * Allows partner owners to:
 * - View all team members
 * - Invite new team members with roles
 * - Update team member roles
 * - Remove team members
 * 
 * FUTURE ENHANCEMENTS:
 * - Email invites: Currently shows a placeholder invite link. Integrate with SendGrid/Mailgun
 *   to send actual email invitations to team members.
 * - Password setup: Add an accept-invite flow where invited users can set their password
 *   and complete their account setup.
 * - Activity log: Show recent actions by team members for audit purposes.
 */

import { useState, useEffect } from "react";
import { useLocation, Link } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { getToken, getPartnerData, clearAuth } from "@/lib/auth-utils";
import { 
  Users, 
  UserPlus, 
  Mail,
  Shield,
  Pencil,
  Trash2,
  ArrowLeft,
  Loader2,
  LogOut,
  Crown,
  Eye,
  Clock,
  Copy,
  Check,
} from "lucide-react";

interface TeamMember {
  id: string;
  userId: string;
  name: string;
  email: string;
  role: "owner" | "editor" | "viewer";
  inviteStatus: "pending" | "accepted" | "expired";
  inviteToken?: string;
  createdAt: string;
  invitedAt: string;
  acceptedAt?: string;
}

const roleIcons = {
  owner: Crown,
  editor: Pencil,
  viewer: Eye,
};

const roleColors: Record<string, "default" | "secondary" | "outline"> = {
  owner: "default",
  editor: "secondary",
  viewer: "outline",
};

const roleDescriptions = {
  owner: "Full access to all features",
  editor: "Can edit content and manage QR codes",
  viewer: "Can view dashboard and analytics only",
};

export default function TeamManagement() {
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  
  const [token, setToken] = useState<string | null>(() => getToken());
  const [partnerId, setPartnerId] = useState<string | null>(() => {
    const partnerData = getPartnerData();
    return partnerData?.id || null;
  });
  const [partnerRole, setPartnerRole] = useState<string | null>(() => {
    const partnerData = getPartnerData();
    return partnerData?.role || null;
  });
  
  const [isInviteOpen, setIsInviteOpen] = useState(false);
  const [inviteName, setInviteName] = useState("");
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<"owner" | "editor" | "viewer">("viewer");
  
  const [editingMember, setEditingMember] = useState<TeamMember | null>(null);
  const [newRole, setNewRole] = useState<"owner" | "editor" | "viewer">("viewer");
  
  const [deletingMember, setDeletingMember] = useState<TeamMember | null>(null);
  
  const [copiedToken, setCopiedToken] = useState<string | null>(null);

  useEffect(() => {
    if (!token) {
      setLocation("/partner-login");
    }
  }, [token, setLocation]);

  const handleLogout = () => {
    clearAuth();
    setToken(null);
    setPartnerId(null);
    toast({
      title: "Logged out",
      description: "You have been logged out successfully.",
    });
    setLocation("/partner-login");
  };

  const { data: teamData, isLoading: isLoadingTeam } = useQuery<{ team: TeamMember[] }>({
    queryKey: ["/api/dashboard", partnerId, "team"],
    enabled: !!token && !!partnerId,
    queryFn: async () => {
      const res = await fetch(`/api/dashboard/${partnerId}/team`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        throw new Error("Failed to fetch team");
      }
      return res.json();
    },
  });

  const inviteMutation = useMutation({
    mutationFn: async (data: { name: string; email: string; role: string }) => {
      const res = await fetch(`/api/dashboard/${partnerId}/team/invite`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || "Failed to invite team member");
      }
      return res.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard", partnerId, "team"] });
      setIsInviteOpen(false);
      setInviteName("");
      setInviteEmail("");
      setInviteRole("viewer");
      toast({
        title: "Team member invited",
        description: `${data.member.name} has been invited to join the team.`,
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to invite",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const updateRoleMutation = useMutation({
    mutationFn: async (data: { userId: string; role: string }) => {
      const res = await fetch(`/api/dashboard/${partnerId}/team/update-role`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || "Failed to update role");
      }
      return res.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard", partnerId, "team"] });
      setEditingMember(null);
      toast({
        title: "Role updated",
        description: `${data.member.name}'s role has been updated to ${data.member.role}.`,
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to update role",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const removeMutation = useMutation({
    mutationFn: async (userId: string) => {
      const res = await fetch(`/api/dashboard/${partnerId}/team/remove`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ userId }),
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || "Failed to remove team member");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard", partnerId, "team"] });
      const memberName = deletingMember?.name || "Team member";
      setDeletingMember(null);
      toast({
        title: "Team member removed",
        description: `${memberName} has been removed from the team.`,
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to remove",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleInvite = () => {
    if (!inviteName.trim() || !inviteEmail.trim()) {
      toast({
        title: "Missing information",
        description: "Please enter both name and email.",
        variant: "destructive",
      });
      return;
    }
    inviteMutation.mutate({ name: inviteName, email: inviteEmail, role: inviteRole });
  };

  const handleUpdateRole = () => {
    if (!editingMember) return;
    updateRoleMutation.mutate({ userId: editingMember.userId, role: newRole });
  };

  const handleRemove = () => {
    if (!deletingMember) return;
    removeMutation.mutate(deletingMember.userId);
  };

  const copyInviteLink = async (token: string) => {
    const inviteUrl = `${window.location.origin}/accept-invite/${token}`;
    await navigator.clipboard.writeText(inviteUrl);
    setCopiedToken(token);
    setTimeout(() => setCopiedToken(null), 2000);
    toast({
      title: "Copied",
      description: "Invite link copied to clipboard",
    });
  };

  const isOwner = partnerRole === "owner";

  if (!token) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-3">
              <Link href="/partner-dashboard">
                <Button variant="ghost" size="icon" data-testid="button-back">
                  <ArrowLeft className="h-5 w-5" />
                </Button>
              </Link>
              <div className="flex items-center gap-2">
                <Users className="h-6 w-6 text-primary" />
                <h1 className="text-xl font-semibold">Team Management</h1>
              </div>
            </div>
            <Button variant="ghost" size="icon" onClick={handleLogout} data-testid="button-logout">
              <LogOut className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between gap-4 flex-wrap">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Users className="h-5 w-5" />
                    Team Members
                  </CardTitle>
                  <CardDescription>
                    Manage who has access to your partner dashboard
                  </CardDescription>
                </div>
                {isOwner && (
                  <Dialog open={isInviteOpen} onOpenChange={setIsInviteOpen}>
                    <DialogTrigger asChild>
                      <Button data-testid="button-invite-member">
                        <UserPlus className="h-4 w-4 mr-2" />
                        Invite Member
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Invite Team Member</DialogTitle>
                        <DialogDescription>
                          Add a new member to your team. They will receive an invite link.
                        </DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4 py-4">
                        <div className="space-y-2">
                          <Label htmlFor="invite-name">Name</Label>
                          <Input
                            id="invite-name"
                            placeholder="John Doe"
                            value={inviteName}
                            onChange={(e) => setInviteName(e.target.value)}
                            data-testid="input-invite-name"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="invite-email">Email</Label>
                          <Input
                            id="invite-email"
                            type="email"
                            placeholder="john@example.com"
                            value={inviteEmail}
                            onChange={(e) => setInviteEmail(e.target.value)}
                            data-testid="input-invite-email"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="invite-role">Role</Label>
                          <Select value={inviteRole} onValueChange={(v) => setInviteRole(v as any)}>
                            <SelectTrigger id="invite-role" data-testid="select-invite-role">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="viewer">
                                <div className="flex items-center gap-2">
                                  <Eye className="h-4 w-4" />
                                  <span>Viewer - View only access</span>
                                </div>
                              </SelectItem>
                              <SelectItem value="editor">
                                <div className="flex items-center gap-2">
                                  <Pencil className="h-4 w-4" />
                                  <span>Editor - Can edit content</span>
                                </div>
                              </SelectItem>
                              <SelectItem value="owner">
                                <div className="flex items-center gap-2">
                                  <Crown className="h-4 w-4" />
                                  <span>Owner - Full access</span>
                                </div>
                              </SelectItem>
                            </SelectContent>
                          </Select>
                          <p className="text-sm text-muted-foreground">
                            {roleDescriptions[inviteRole]}
                          </p>
                        </div>
                      </div>
                      <DialogFooter>
                        <Button
                          variant="outline"
                          onClick={() => setIsInviteOpen(false)}
                          data-testid="button-cancel-invite"
                        >
                          Cancel
                        </Button>
                        <Button
                          onClick={handleInvite}
                          disabled={inviteMutation.isPending}
                          data-testid="button-send-invite"
                        >
                          {inviteMutation.isPending ? (
                            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                          ) : (
                            <Mail className="h-4 w-4 mr-2" />
                          )}
                          Send Invite
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                )}
              </div>
            </CardHeader>
            <CardContent>
              {isLoadingTeam ? (
                <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="flex items-center justify-between p-4 border rounded-md">
                      <div className="flex items-center gap-4">
                        <Skeleton className="h-10 w-10 rounded-full" />
                        <div className="space-y-2">
                          <Skeleton className="h-4 w-32" />
                          <Skeleton className="h-3 w-48" />
                        </div>
                      </div>
                      <Skeleton className="h-6 w-20" />
                    </div>
                  ))}
                </div>
              ) : teamData?.team && teamData.team.length > 0 ? (
                <div className="space-y-3">
                  {teamData.team.map((member) => {
                    const RoleIcon = roleIcons[member.role];
                    return (
                      <div
                        key={member.id}
                        className="flex items-center justify-between p-4 border rounded-md gap-4 flex-wrap"
                        data-testid={`team-member-${member.userId}`}
                      >
                        <div className="flex items-center gap-4">
                          <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center">
                            <span className="text-lg font-medium">
                              {member.name.charAt(0).toUpperCase()}
                            </span>
                          </div>
                          <div>
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-medium">{member.name}</span>
                              {member.inviteStatus === "pending" && (
                                <Badge variant="outline" className="text-xs">
                                  <Clock className="h-3 w-3 mr-1" />
                                  Pending
                                </Badge>
                              )}
                            </div>
                            <p className="text-sm text-muted-foreground">{member.email}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <Badge variant={roleColors[member.role]}>
                            <RoleIcon className="h-3 w-3 mr-1" />
                            {member.role.charAt(0).toUpperCase() + member.role.slice(1)}
                          </Badge>
                          {isOwner && member.inviteStatus === "pending" && member.inviteToken && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => copyInviteLink(member.inviteToken!)}
                              data-testid={`button-copy-invite-${member.userId}`}
                            >
                              {copiedToken === member.inviteToken ? (
                                <Check className="h-4 w-4" />
                              ) : (
                                <Copy className="h-4 w-4" />
                              )}
                            </Button>
                          )}
                          {isOwner && (
                            <>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => {
                                  setEditingMember(member);
                                  setNewRole(member.role);
                                }}
                                data-testid={`button-edit-role-${member.userId}`}
                              >
                                <Shield className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setDeletingMember(member)}
                                data-testid={`button-remove-${member.userId}`}
                              >
                                <Trash2 className="h-4 w-4 text-destructive" />
                              </Button>
                            </>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-12">
                  <Users className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-lg font-medium mb-2">No team members yet</h3>
                  <p className="text-muted-foreground mb-4">
                    Invite team members to collaborate on your partner dashboard
                  </p>
                  {isOwner && (
                    <Button onClick={() => setIsInviteOpen(true)} data-testid="button-invite-first">
                      <UserPlus className="h-4 w-4 mr-2" />
                      Invite Your First Team Member
                    </Button>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Role Permissions</CardTitle>
              <CardDescription>
                Understanding what each role can do
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-3">
                <div className="p-4 border rounded-md">
                  <div className="flex items-center gap-2 mb-2">
                    <Crown className="h-5 w-5 text-primary" />
                    <span className="font-medium">Owner</span>
                  </div>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>View all dashboard data</li>
                    <li>Edit branding and content</li>
                    <li>Generate and manage QR codes</li>
                    <li>Invite and manage team members</li>
                    <li>Update account settings</li>
                  </ul>
                </div>
                <div className="p-4 border rounded-md">
                  <div className="flex items-center gap-2 mb-2">
                    <Pencil className="h-5 w-5 text-muted-foreground" />
                    <span className="font-medium">Editor</span>
                  </div>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>View all dashboard data</li>
                    <li>Edit branding and content</li>
                    <li>Generate and manage QR codes</li>
                    <li className="line-through opacity-50">Manage team members</li>
                    <li className="line-through opacity-50">Update account settings</li>
                  </ul>
                </div>
                <div className="p-4 border rounded-md">
                  <div className="flex items-center gap-2 mb-2">
                    <Eye className="h-5 w-5 text-muted-foreground" />
                    <span className="font-medium">Viewer</span>
                  </div>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>View all dashboard data</li>
                    <li className="line-through opacity-50">Edit branding and content</li>
                    <li className="line-through opacity-50">Generate QR codes</li>
                    <li className="line-through opacity-50">Manage team members</li>
                    <li className="line-through opacity-50">Update account settings</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>

      <Dialog open={!!editingMember} onOpenChange={(open) => !open && setEditingMember(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Change Role</DialogTitle>
            <DialogDescription>
              Update the role for {editingMember?.name}
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <Label htmlFor="new-role">New Role</Label>
            <Select value={newRole} onValueChange={(v) => setNewRole(v as any)}>
              <SelectTrigger id="new-role" className="mt-2" data-testid="select-new-role">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="viewer">
                  <div className="flex items-center gap-2">
                    <Eye className="h-4 w-4" />
                    <span>Viewer</span>
                  </div>
                </SelectItem>
                <SelectItem value="editor">
                  <div className="flex items-center gap-2">
                    <Pencil className="h-4 w-4" />
                    <span>Editor</span>
                  </div>
                </SelectItem>
                <SelectItem value="owner">
                  <div className="flex items-center gap-2">
                    <Crown className="h-4 w-4" />
                    <span>Owner</span>
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
            <p className="text-sm text-muted-foreground mt-2">
              {roleDescriptions[newRole]}
            </p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditingMember(null)} data-testid="button-cancel-edit-role">
              Cancel
            </Button>
            <Button
              onClick={handleUpdateRole}
              disabled={updateRoleMutation.isPending}
              data-testid="button-save-role"
            >
              {updateRoleMutation.isPending ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : null}
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deletingMember} onOpenChange={(open) => !open && setDeletingMember(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove Team Member</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to remove {deletingMember?.name} from the team? 
              They will no longer have access to the dashboard.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="button-cancel-remove">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleRemove}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              data-testid="button-confirm-remove"
            >
              {removeMutation.isPending ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : null}
              Remove
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
