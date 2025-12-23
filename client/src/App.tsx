import { useEffect } from "react";
import { Switch, Route, useParams, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/lib/theme-context";
import { CurrencyProvider } from "@/lib/currency-context";
import { PartnerProvider } from "@/contexts/PartnerContext";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { CookieConsent } from "@/components/CookieConsent";
import { LanguageSelectionModal } from "@/components/LanguageSelectionModal";
import { AppSEO } from "@/components/AppSEO";
import { usePageTracking } from "@/hooks/usePageTracking";
import { Home } from "@/pages/Home";
import { HomeSaaS } from "@/pages/HomeSaaS";
import { ForPartners } from "@/pages/ForPartners";
import { Pricing } from "@/pages/Pricing";
import { Demo } from "@/pages/Demo";
import { PlatformOverview } from "@/pages/PlatformOverview";
import { PlatformFeature } from "@/pages/PlatformFeature";
import { AIFeatures } from "@/pages/AIFeatures";
import { VerticalLanding } from "@/pages/VerticalLanding";
import { Solutions } from "@/pages/Solutions";
import { Plan } from "@/pages/Plan";
import { Destinations } from "@/pages/Destinations";
import { Inspiration } from "@/pages/Inspiration";
import { FAQs } from "@/pages/FAQs";
import Privacy from "@/pages/Privacy";
import Terms from "@/pages/Terms";
import Cookies from "@/pages/Cookies";
import Contact from "@/pages/Contact";
import Admin from "@/pages/Admin";
import Analytics from "@/pages/Analytics";
import QRCodes from "@/pages/QRCodes";
import PartnerDashboard from "@/pages/PartnerDashboard";
import PartnerLogin from "@/pages/PartnerLogin";
import TeamManagement from "@/pages/TeamManagement";
import { SavedTrips } from "@/pages/SavedTrips";
import { ExampleExperience } from "@/pages/ExampleExperience";
import { StartTrial } from "@/pages/StartTrial";
import { Docs } from "@/pages/Docs";
import { UseCase } from "@/pages/UseCase";
import RetrieveTrip from "@/pages/RetrieveTrip";
import OteroFlyer from "@/pages/OteroFlyer";
import TweedFlyer from "@/pages/TweedFlyer";
import NotFound from "@/pages/not-found";
import { partners } from "@/lib/partners";

function PartnerPage() {
  const params = useParams<{ partnerName: string; rest?: string }>();
  const partnerName = params.partnerName;
  const rest = params.rest || "";
  
  const partnerExists = partners.some(p => p.subdomain === partnerName);
  
  // Extract just the path without query parameters
  const pathWithoutQuery = rest.split("?")[0];
  const pagePath = pathWithoutQuery ? `/${pathWithoutQuery}` : "/";
  
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [partnerName, rest]);
  
  switch (pagePath) {
    case "/":
      return <Home />;
    case "/plan":
      return <Plan />;
    case "/my-trips":
      return <SavedTrips />;
    case "/retrieve":
      return <RetrieveTrip />;
    case "/destinations":
      return <Destinations />;
    case "/inspiration":
      return <Inspiration />;
    case "/faqs":
      return <FAQs />;
    case "/privacy":
      return <Privacy />;
    case "/terms":
      return <Terms />;
    case "/cookies":
      return <Cookies />;
    case "/contact":
      return <Contact />;
    case "/admin":
      return <Admin />;
    case "/analytics":
      return <Analytics />;
    case "/qr-codes":
      return <QRCodes />;
    default:
      if (!partnerExists) {
        return <Home />;
      }
      return <NotFound />;
  }
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={HomeSaaS} />
      <Route path="/example-experience" component={ExampleExperience} />
      <Route path="/plan" component={Plan} />
      <Route path="/my-trips" component={SavedTrips} />
      <Route path="/retrieve" component={RetrieveTrip} />
      <Route path="/destinations" component={Destinations} />
      <Route path="/inspiration" component={Inspiration} />
      <Route path="/faqs" component={FAQs} />
      <Route path="/privacy" component={Privacy} />
      <Route path="/terms" component={Terms} />
      <Route path="/cookies" component={Cookies} />
      <Route path="/contact" component={Contact} />
      <Route path="/for-partners" component={ForPartners} />
      <Route path="/partners" component={ForPartners} />
      <Route path="/start-trial" component={StartTrial} />
      <Route path="/docs" component={Docs} />
      <Route path="/pricing" component={Pricing} />
      <Route path="/demo" component={Demo} />
      <Route path="/platform/:feature" component={PlatformFeature} />
      <Route path="/platform" component={PlatformOverview} />
      <Route path="/ai-features" component={AIFeatures} />
      <Route path="/solutions" component={Solutions} />
      <Route path="/solutions/:vertical" component={VerticalLanding} />
      <Route path="/use-cases/:vertical" component={UseCase} />
      <Route path="/admin" component={Admin} />
      <Route path="/analytics" component={Analytics} />
      <Route path="/qr-codes" component={QRCodes} />
      <Route path="/partner-login" component={PartnerLogin} />
      <Route path="/partner-dashboard" component={PartnerDashboard} />
      <Route path="/partner-dashboard/team" component={TeamManagement} />
      <Route path="/flyer/otero" component={OteroFlyer} />
      <Route path="/flyer/tweed" component={TweedFlyer} />
      <Route path="/partner/:partnerName" component={PartnerPage} />
      <Route path="/partner/:partnerName/:rest*" component={PartnerPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function ScrollToTop() {
  const [location] = useLocation();
  
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location]);
  
  return null;
}

function AppContent() {
  usePageTracking();
  
  return (
    <TooltipProvider>
      <ScrollToTop />
      <AppSEO />
      <Switch>
        <Route path="/flyer/otero" component={OteroFlyer} />
        <Route path="/flyer/tweed" component={TweedFlyer} />
        <Route>
          <div className="flex min-h-screen flex-col">
            <Header />
            <main className="flex-1">
              <Router />
            </main>
            <Footer />
          </div>
        </Route>
      </Switch>
      <Toaster />
      <CookieConsent />
      <LanguageSelectionModal />
    </TooltipProvider>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <LanguageProvider>
          <CurrencyProvider>
            <PartnerProvider>
              <AppContent />
            </PartnerProvider>
          </CurrencyProvider>
        </LanguageProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
