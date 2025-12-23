import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Megaphone, Send, CheckCircle } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

const advertisingSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Please enter a valid email address"),
  subject: z.string().optional(),
  message: z.string().min(10, "Message must be at least 10 characters"),
});

type AdvertisingForm = z.infer<typeof advertisingSchema>;

export default function Contact() {
  const { toast } = useToast();
  const { t } = useLanguage();
  const [submitted, setSubmitted] = useState(false);

  const form = useForm<AdvertisingForm>({
    resolver: zodResolver(advertisingSchema),
    defaultValues: {
      name: "",
      email: "",
      subject: "",
      message: "",
    },
  });

  const mutation = useMutation({
    mutationFn: async (data: AdvertisingForm) => {
      return apiRequest("POST", "/api/inquiries", { ...data, type: "advertising" });
    },
    onSuccess: () => {
      setSubmitted(true);
      form.reset();
      toast({
        title: t("contact.requestSubmitted"),
        description: t("contact.thankYouPartner"),
      });
    },
    onError: () => {
      toast({
        title: t("common.error"),
        description: t("contact.errorSubmitting"),
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: AdvertisingForm) => {
    mutation.mutate(data);
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-2xl px-4 py-12">
        <div className="text-center mb-8">
          <h1 className="font-serif text-3xl font-bold mb-2">{t("contact.title")}</h1>
          <p className="text-muted-foreground">
            {t("contact.subtitle")}
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Megaphone className="h-5 w-5" />
              {t("contact.partnershipOpportunities")}
            </CardTitle>
            <CardDescription>
              {t("contact.partnershipDesc")}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {submitted ? (
              <div className="text-center py-8" data-testid="advertising-success">
                <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">{t("contact.successTitle")}</h3>
                <p className="text-muted-foreground mb-4">
                  {t("contact.successMessage")}
                </p>
                <Button variant="outline" onClick={() => setSubmitted(false)}>
                  {t("contact.submitAnother")}
                </Button>
              </div>
            ) : (
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="name">{t("contact.name")}</Label>
                    <Input
                      id="name"
                      placeholder={t("contact.namePlaceholder")}
                      {...form.register("name")}
                      data-testid="input-ad-name"
                    />
                    {form.formState.errors.name && (
                      <p className="text-sm text-destructive">{form.formState.errors.name.message}</p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">{t("contact.email")}</Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder={t("contact.emailPlaceholder")}
                      {...form.register("email")}
                      data-testid="input-ad-email"
                    />
                    {form.formState.errors.email && (
                      <p className="text-sm text-destructive">{form.formState.errors.email.message}</p>
                    )}
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="subject">{t("contact.advertisingTypeOptional")}</Label>
                  <Input
                    id="subject"
                    placeholder={t("contact.advertisingPlaceholder")}
                    {...form.register("subject")}
                    data-testid="input-ad-subject"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="message">{t("contact.proposal")}</Label>
                  <Textarea
                    id="message"
                    placeholder={t("contact.proposalPlaceholder")}
                    rows={5}
                    {...form.register("message")}
                    data-testid="input-ad-message"
                  />
                  {form.formState.errors.message && (
                    <p className="text-sm text-destructive">{form.formState.errors.message.message}</p>
                  )}
                </div>
                <Button type="submit" className="w-full gap-2" disabled={mutation.isPending} data-testid="button-submit-ad">
                  {mutation.isPending ? (
                    t("contact.sending")
                  ) : (
                    <>
                      <Send className="h-4 w-4" />
                      {t("contact.submit")}
                    </>
                  )}
                </Button>
              </form>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
