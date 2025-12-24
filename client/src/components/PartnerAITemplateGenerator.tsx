import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Loader2, Sparkles, Copy, Check } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface PartnerAITemplateGeneratorProps {
  onTemplateGenerated?: (template: string) => void;
}

export default function PartnerAITemplateGenerator({ onTemplateGenerated }: PartnerAITemplateGeneratorProps) {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [output, setOutput] = useState("");
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();

  const generateTemplate = async () => {
    if (input.trim().length < 10) {
      toast({ 
        title: "Prompt too short", 
        description: "Please describe the template you want in at least 10 characters.",
        variant: "destructive" 
      });
      return;
    }

    setLoading(true);
    setOutput("");

    try {
      const res = await fetch("/api/partner/ai-template", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: input })
      });

      const data = await res.json();
      
      if (!res.ok) {
        throw new Error(data.error || "Failed to generate template");
      }

      if (data.template && data.template.trim()) {
        setOutput(data.template);
        onTemplateGenerated?.(data.template);
        toast({ title: "Template generated successfully" });
      } else {
        throw new Error("AI returned an empty template. Please try again.");
      }
    } catch (error) {
      toast({ 
        title: "Generation failed", 
        description: error instanceof Error ? error.message : "Please try again.",
        variant: "destructive" 
      });
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = async () => {
    await navigator.clipboard.writeText(output);
    setCopied(true);
    toast({ title: "Copied to clipboard" });
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="w-5 h-5" />
          AI Template Generator
        </CardTitle>
        <CardDescription>
          Describe the trip template you want and AI will generate it for you.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="template-prompt">Describe your template</Label>
          <Textarea
            id="template-prompt"
            placeholder="E.g., A 3-day adventure trip to El Yunque rainforest with hiking, waterfalls, and local cuisine..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            rows={4}
            className="resize-none"
            data-testid="textarea-ai-prompt"
          />
          {input.trim().length > 0 && input.trim().length < 10 && (
            <p className="text-sm text-muted-foreground">
              Please enter at least 10 characters ({10 - input.trim().length} more needed)
            </p>
          )}
          {input.trim().length === 0 && (
            <p className="text-sm text-muted-foreground">
              Type a description to enable generation
            </p>
          )}
        </div>

        <Button
          onClick={generateTemplate}
          disabled={loading || input.trim().length < 10}
          className="w-full"
          data-testid="button-generate-template"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Generating...
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4 mr-2" />
              Generate Template
            </>
          )}
        </Button>

        {output && (
          <div className="relative mt-4">
            <div className="absolute top-2 right-2">
              <Button
                variant="ghost"
                size="icon"
                onClick={copyToClipboard}
                data-testid="button-copy-template"
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              </Button>
            </div>
            <div 
              className="p-4 bg-muted rounded-md whitespace-pre-wrap text-sm"
              data-testid="text-generated-template"
            >
              {output}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
