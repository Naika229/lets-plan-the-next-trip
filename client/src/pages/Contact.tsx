import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { useLanguage } from "@/contexts/LanguageContext";
import {
  Send,
  CheckCircle,
  Layers,
  Palette,
  Users,
  Code,
  UserCheck,
  DollarSign,
  Target,
  PenTool,
  MapPin,
  Settings,
  Headphones
} from "lucide-react";

const contactSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  organization: z.string().min(2, "Organization must be at least 2 characters"),
  email: z.string().email("Please enter a valid email address"),
  phone: z.string().optional(),
  message: z.string().min(10, "Message must be at least 10 characters"),
});

type ContactForm = z.infer<typeof contactSchema>;

export default function Contact() {
  const { toast } = useToast();
  const { t } = useLanguage();
  const [submitted, setSubmitted] = useState(false);

  const form = useForm<ContactForm>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      name: "",
      organization: "",
      email: "",
      phone: "",
      message: "",
    },
  });

  const mutation = useMutation({
    mutationFn: async (data: ContactForm) => {
      return apiRequest("POST", "/api/inquiries", { ...data, type: "sales" });
    },
    onSuccess: () => {
      setSubmitted(true);
      form.reset();
      toast({
        title: t("contact.form.success"),
        description: t("contact.form.success"),
      });
    },
    onError: () => {
      toast({
        title: t("contact.form.error"),
        description: t("contact.form.error"),
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: ContactForm) => {
    mutation.mutate(data);
  };

  const whyPoints = [
    { icon: Layers, text: t("contact.why.point1") },
    { icon: Palette, text: t("contact.why.point2") },
    { icon: Users, text: t("contact.why.point3") },
    { icon: Code, text: t("contact.why.point4") },
    { icon: UserCheck, text: t("contact.why.point5") },
    { icon: DollarSign, text: t("contact.why.point6") },
  ];

  const helpPoints = [
    { icon: Target, text: t("contact.help.point1") },
    { icon: PenTool, text: t("contact.help.point2") },
    { icon: MapPin, text: t("contact.help.point3") },
    { icon: Settings, text: t("contact.help.point4") },
    { icon: Headphones, text: t("contact.help.point5") },
  ];

  return (
    <div className="min-h-screen bg-background">
      <section className="relative py-20 md:py-28 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/5" />
        <div className="container mx-auto px-6 relative z-10">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="font-serif text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight mb-6" data-testid="text-contact-hero-title">
              {t("contact.hero.title")}
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto" data-testid="text-contact-hero-subtitle">
              {t("contact.hero.subtitle")}
            </p>
          </div>
        </div>
      </section>

      <section className="py-16 md:py-20 bg-muted/30">
        <div className="container mx-auto px-6">
          <div className="max-w-4xl mx-auto">
            <h2 className="font-serif text-2xl md:text-3xl font-bold text-center mb-10" data-testid="text-contact-why-title">
              {t("contact.why.title")}
            </h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {whyPoints.map((point, index) => (
                <div key={index} className="flex items-center gap-4 p-4 rounded-lg bg-background/50">
                  <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <point.icon className="h-5 w-5 text-primary" />
                  </div>
                  <span className="text-foreground font-medium" data-testid={`text-contact-why-point-${index}`}>{point.text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 md:py-20">
        <div className="container mx-auto px-6">
          <div className="max-w-4xl mx-auto">
            <h2 className="font-serif text-2xl md:text-3xl font-bold text-center mb-10" data-testid="text-contact-help-title">
              {t("contact.help.title")}
            </h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {helpPoints.map((point, index) => (
                <div key={index} className="flex items-center gap-4 p-4 rounded-lg bg-muted/30">
                  <div className="flex-shrink-0 w-10 h-10 rounded-full bg-accent/10 flex items-center justify-center">
                    <point.icon className="h-5 w-5 text-accent" />
                  </div>
                  <span className="text-foreground" data-testid={`text-contact-help-point-${index}`}>{point.text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 md:py-20 bg-muted/30">
        <div className="container mx-auto px-6">
          <div className="max-w-2xl mx-auto">
            <Card className="border-0 bg-background">
              <CardHeader className="text-center pb-6">
                <CardTitle className="font-serif text-2xl md:text-3xl" data-testid="text-contact-form-title">
                  {t("contact.form.title")}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {submitted ? (
                  <div className="text-center py-8" data-testid="contact-success">
                    <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold mb-2">{t("contact.form.success")}</h3>
                    <Button variant="outline" onClick={() => setSubmitted(false)}>
                      Send another message
                    </Button>
                  </div>
                ) : (
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="space-y-2">
                        <Label htmlFor="name">{t("contact.form.name")}</Label>
                        <Input
                          id="name"
                          placeholder={t("contact.form.name")}
                          {...form.register("name")}
                          data-testid="input-contact-name"
                        />
                        {form.formState.errors.name && (
                          <p className="text-sm text-destructive">{form.formState.errors.name.message}</p>
                        )}
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="organization">{t("contact.form.organization")}</Label>
                        <Input
                          id="organization"
                          placeholder={t("contact.form.organization")}
                          {...form.register("organization")}
                          data-testid="input-contact-organization"
                        />
                        {form.formState.errors.organization && (
                          <p className="text-sm text-destructive">{form.formState.errors.organization.message}</p>
                        )}
                      </div>
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="space-y-2">
                        <Label htmlFor="email">{t("contact.form.email")}</Label>
                        <Input
                          id="email"
                          type="email"
                          placeholder={t("contact.form.email")}
                          {...form.register("email")}
                          data-testid="input-contact-email"
                        />
                        {form.formState.errors.email && (
                          <p className="text-sm text-destructive">{form.formState.errors.email.message}</p>
                        )}
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="phone">{t("contact.form.phone")}</Label>
                        <Input
                          id="phone"
                          type="tel"
                          placeholder={t("contact.form.phone")}
                          {...form.register("phone")}
                          data-testid="input-contact-phone"
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="message">{t("contact.form.message")}</Label>
                      <Textarea
                        id="message"
                        placeholder={t("contact.form.message")}
                        rows={5}
                        {...form.register("message")}
                        data-testid="input-contact-message"
                      />
                      {form.formState.errors.message && (
                        <p className="text-sm text-destructive">{form.formState.errors.message.message}</p>
                      )}
                    </div>
                    <Button type="submit" className="w-full gap-2" disabled={mutation.isPending} data-testid="button-contact-submit">
                      {mutation.isPending ? (
                        "Sending..."
                      ) : (
                        <>
                          <Send className="h-4 w-4" />
                          {t("contact.form.submit")}
                        </>
                      )}
                    </Button>
                  </form>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </section>
    </div>
  );
}
