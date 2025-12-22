import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Card,
  CardContent,
} from "@/components/ui/card";
import {
  UserPlus,
  Mail,
  MessageCircle,
  Copy,
  Check,
  Users,
  Edit3,
  Eye,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { type TripPlan } from "@shared/schema";

interface InviteTravelersProps {
  tripPlan: TripPlan;
}

export function InviteTravelers({ tripPlan }: InviteTravelersProps) {
  const { toast } = useToast();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<"editor" | "viewer">("editor");
  const [copied, setCopied] = useState(false);

  const destination = tripPlan.preferences.destination.split(",")[0];
  const tripDuration = tripPlan.itinerary.length;
  const startDate = tripPlan.preferences.startDate;
  const endDate = tripPlan.preferences.endDate;

  const generateInviteMessage = () => {
    const roleText = role === "editor" ? "help plan" : "view";
    return `You're invited to ${roleText} my trip to ${destination}!

Trip Details:
- Destination: ${tripPlan.preferences.destination}
- Dates: ${startDate} to ${endDate}
- Duration: ${tripDuration} days

I'd love for you to join in planning this adventure!

Plan your trip at: ${window.location.origin}/plan`;
  };

  const handleEmailInvite = () => {
    if (!email.trim()) {
      toast({
        title: "Email required",
        description: "Please enter an email address to send the invite.",
        variant: "destructive",
      });
      return;
    }

    const subject = encodeURIComponent(`You're invited to my trip to ${destination}!`);
    const body = encodeURIComponent(generateInviteMessage());
    window.open(`mailto:${email}?subject=${subject}&body=${body}`, "_blank");
    
    toast({
      title: "Email invite opened",
      description: `Your email app should open with the invite to ${email}.`,
    });
    
    setEmail("");
    setDialogOpen(false);
  };

  const handleSmsInvite = () => {
    const body = encodeURIComponent(generateInviteMessage());
    window.open(`sms:${email}?body=${body}`, "_blank");
    
    toast({
      title: "Text message opened",
      description: "Your messaging app should open with the invite.",
    });
    
    setEmail("");
    setDialogOpen(false);
  };

  const handleCopyLink = async () => {
    const message = generateInviteMessage();
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
      toast({
        title: "Invite copied!",
        description: "The invite message has been copied to your clipboard.",
      });
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast({
        title: "Could not copy",
        description: "Please manually copy the invite message.",
        variant: "destructive",
      });
    }
  };

  return (
    <>
      <Button
        variant="outline"
        size="sm"
        onClick={() => setDialogOpen(true)}
        data-testid="button-invite-travelers"
      >
        <UserPlus className="mr-2 h-4 w-4" />
        Invite Co-Adventurers
      </Button>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Users className="h-5 w-5 text-primary" />
              Invite Co-Adventurers
            </DialogTitle>
            <DialogDescription>
              Invite friends or family to view or help plan your trip to {destination}.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="invite-email">Email or Phone Number</Label>
              <Input
                id="invite-email"
                type="text"
                placeholder="friend@email.com or phone number"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                data-testid="input-invite-email"
              />
            </div>

            <div className="space-y-3">
              <Label>What can they do?</Label>
              <RadioGroup value={role} onValueChange={(v) => setRole(v as "editor" | "viewer")}>
                <Card className={`cursor-pointer transition-colors ${role === "editor" ? "border-primary bg-primary/5" : ""}`}>
                  <CardContent className="p-3">
                    <label className="flex items-start gap-3 cursor-pointer">
                      <RadioGroupItem value="editor" id="role-editor" className="mt-0.5" data-testid="radio-role-editor" />
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-sm">Can Edit</span>
                          <Badge variant="default" className="text-xs">
                            <Edit3 className="h-3 w-3 mr-1" />
                            Editor
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">
                          They can add activities, edit times, and customize the itinerary
                        </p>
                      </div>
                    </label>
                  </CardContent>
                </Card>

                <Card className={`cursor-pointer transition-colors ${role === "viewer" ? "border-primary bg-primary/5" : ""}`}>
                  <CardContent className="p-3">
                    <label className="flex items-start gap-3 cursor-pointer">
                      <RadioGroupItem value="viewer" id="role-viewer" className="mt-0.5" data-testid="radio-role-viewer" />
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-sm">View Only</span>
                          <Badge variant="secondary" className="text-xs">
                            <Eye className="h-3 w-3 mr-1" />
                            Viewer
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">
                          They can see the itinerary but cannot make changes
                        </p>
                      </div>
                    </label>
                  </CardContent>
                </Card>
              </RadioGroup>
            </div>

            <div className="pt-2 border-t">
              <Label className="text-sm text-muted-foreground mb-3 block">Send invite via:</Label>
              <div className="grid grid-cols-3 gap-2">
                <Button
                  variant="outline"
                  onClick={handleEmailInvite}
                  className="flex-col h-auto py-3"
                  data-testid="button-send-email"
                >
                  <Mail className="h-5 w-5 mb-1" />
                  <span className="text-xs">Email</span>
                </Button>
                <Button
                  variant="outline"
                  onClick={handleSmsInvite}
                  className="flex-col h-auto py-3"
                  data-testid="button-send-sms"
                >
                  <MessageCircle className="h-5 w-5 mb-1" />
                  <span className="text-xs">Text</span>
                </Button>
                <Button
                  variant="outline"
                  onClick={handleCopyLink}
                  className="flex-col h-auto py-3"
                  data-testid="button-copy-invite"
                >
                  {copied ? (
                    <Check className="h-5 w-5 mb-1 text-green-500" />
                  ) : (
                    <Copy className="h-5 w-5 mb-1" />
                  )}
                  <span className="text-xs">{copied ? "Copied!" : "Copy"}</span>
                </Button>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="ghost" onClick={() => setDialogOpen(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
