import { Copy, MessageCircle, Mail } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export function ShareBar() {
  const { toast } = useToast();

  const copyLink = () => {
    const url = window.location.href;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(url)
        .then(() => toast({ title: "Link copied!", description: "Share it with your travel companions." }))
        .catch(() => {
          prompt("Copy this link:", url);
        });
    } else {
      prompt("Copy this link:", url);
    }
  };

  const sendText = () => {
    const url = window.location.href;
    const body = encodeURIComponent(url);
    window.location.href = `sms:?&body=${body}`;
  };

  const sendEmail = () => {
    const url = window.location.href;
    const subject = encodeURIComponent("Check out our trip plan!");
    const body = encodeURIComponent(`I'm planning a trip and wanted to share it with you:\n\n${url}`);
    window.location.href = `mailto:?subject=${subject}&body=${body}`;
  };

  return (
    <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 flex gap-3 px-4 py-2 rounded-full bg-background border shadow-lg md:static md:translate-x-0 md:shadow-none md:border-0 md:bg-transparent md:justify-center" data-testid="share-bar">
      <button
        onClick={copyLink}
        className="w-10 h-10 rounded-full border bg-muted/50 flex items-center justify-center hover-elevate active-elevate-2"
        data-testid="button-copy-link"
        title="Copy link"
      >
        <Copy className="h-4 w-4" />
      </button>
      <button
        onClick={sendText}
        className="w-10 h-10 rounded-full border bg-muted/50 flex items-center justify-center hover-elevate active-elevate-2"
        data-testid="button-send-text"
        title="Send via text"
      >
        <MessageCircle className="h-4 w-4" />
      </button>
      <button
        onClick={sendEmail}
        className="w-10 h-10 rounded-full border bg-muted/50 flex items-center justify-center hover-elevate active-elevate-2"
        data-testid="button-send-email"
        title="Send via email"
      >
        <Mail className="h-4 w-4" />
      </button>
    </div>
  );
}
