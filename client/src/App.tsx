import { useEffect } from "react";
import { Switch, Route, useParams, useLocation, Redirect } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/lib/theme-context";
import { CurrencyProvider } from "@/lib/currency-context";
import { PartnerProvider } from "@/contexts/PartnerContext";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { MobileMenuProvider, useMobileMenu } from "@/contexts/MobileMenuContext";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { CookieConsent } from "@/components/CookieConsent";
import { LanguageSelectionModal } from "@/components/LanguageSelectionModal";
import { AppSEO } from "@/components/AppSEO";
import { usePageTracking } from "@/hooks/usePageTracking";
import { RouteGuard, RouteRedirect } from "@/components/RouteGuard";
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
import PartnerRegister from "@/pages/PartnerRegister";
import TeamManagement from "@/pages/TeamManagement";
import { SavedTrips } from "@/pages/SavedTrips";
import { ExampleExperience } from "@/pages/ExampleExperience";
import { StartTrial } from "@/pages/StartTrial";
import { Docs } from "@/pages/Docs";
import { UseCase } from "@/pages/UseCase";
import RetrieveTrip from "@/pages/RetrieveTrip";
import OteroFlyer from "@/pages/OteroFlyer";
import TweedFlyer from "@/pages/TweedFlyer";
import TenantOnboarding from "@/pages/TenantOnboarding";
import JoinTrip from "@/pages/JoinTrip";
import NotFound from "@/pages/not-found";
import { partners } from "@/lib/partners";

function SpanishSolutionsRedirect() {
  const params = useParams<{ vertical: string }>();
  return <Redirect to={`/solutions/${params.vertical || ""}`} />;
}

function PartnerPage() {
  const params = useParams<{ partnerName: string; rest?: string }>();
  const [location] = useLocation();
  const partnerName = params.partnerName;
  
  const partnerExists = partners.some(p => p.subdomain === partnerName);
  
  // Extract the page path from the full location for more reliable detection
  const partnerPrefix = `/partner/${partnerName}`;
  let pagePath = "/";
  if (location.startsWith(partnerPrefix)) {
    const remainder = location.slice(partnerPrefix.length);
    // Remove query parameters
    const pathWithoutQuery = remainder.split("?")[0];
    pagePath = pathWithoutQuery || "/";
  }
  
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location]);
  
  switch (pagePath) {
    case "/":
      return <Home />;
    case "/plan":
      return <Plan />;
    case "/example-experience":
      return <ExampleExperience />;
    case "/my-trips":
      return <SavedTrips />;
    case "/retrieve":
      return <RetrieveTrip />;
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
    case "/partner-login":
      return <PartnerLogin />;
    case "/partner-dashboard":
      return <PartnerDashboard />;
    case "/dashboard":
      return <PartnerDashboard />;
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
      
      {/* Collaborative trip invite routes - public access */}
      <Route path="/join/invite/:token" component={JoinTrip} />
      
      {/* Consumer routes kept for partner sites but redirect to enterprise alternatives from main site */}
      <Route path="/plan" component={Plan} />
      <Route path="/my-trips" component={SavedTrips} />
      <Route path="/retrieve" component={RetrieveTrip} />
      <Route path="/inspiration" component={Inspiration} />
      
      {/* Legacy route redirects */}
      <Route path="/destinations">{() => <Redirect to="/solutions/cities" />}</Route>
      <Route path="/plan-trip">{() => <Redirect to="/example-experience" />}</Route>
      <Route path="/trip-planner">{() => <Redirect to="/example-experience" />}</Route>
      <Route path="/start-planning">{() => <Redirect to="/example-experience" />}</Route>
      
      {/* Spanish route support */}
      <Route path="/es">{() => <Redirect to="/" />}</Route>
      <Route path="/es/platform">{() => <Redirect to="/platform" />}</Route>
      <Route path="/es/solutions">{() => <Redirect to="/solutions" />}</Route>
      <Route path="/es/solutions/:vertical" component={SpanishSolutionsRedirect} />
      <Route path="/es/pricing">{() => <Redirect to="/pricing" />}</Route>
      <Route path="/es/demo">{() => <Redirect to="/demo" />}</Route>
      <Route path="/es/docs">{() => <Redirect to="/docs" />}</Route>
      <Route path="/es/contact">{() => <Redirect to="/contact" />}</Route>
      <Route path="/es/start-trial">{() => <Redirect to="/start-trial" />}</Route>
      <Route path="/es/example-experience">{() => <Redirect to="/example-experience" />}</Route>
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
      <Route path="/admin">
        {() => (
          <RouteGuard requireAdmin>
            <Admin />
          </RouteGuard>
        )}
      </Route>
      <Route path="/analytics">
        {() => (
          <RouteGuard requirePartner>
            <Analytics />
          </RouteGuard>
        )}
      </Route>
      <Route path="/qr-codes">
        {() => (
          <RouteGuard requirePartner>
            <QRCodes />
          </RouteGuard>
        )}
      </Route>
      <Route path="/partner-login" component={PartnerLogin} />
      <Route path="/partner-register" component={PartnerRegister} />
      <Route path="/partner-dashboard">
        {() => (
          <RouteGuard requirePartner>
            <PartnerDashboard />
          </RouteGuard>
        )}
      </Route>
      <Route path="/partner-dashboard/team">
        {() => (
          <RouteGuard requirePartner>
            <TeamManagement />
          </RouteGuard>
        )}
      </Route>
      <Route path="/tenant-onboarding" component={TenantOnboarding} />
      
      {/* Enterprise route aliases with guards */}
      <Route path="/dashboard">
        {() => (
          <RouteGuard requirePartner>
            <PartnerDashboard />
          </RouteGuard>
        )}
      </Route>
      <Route path="/tenant">
        {() => (
          <RouteGuard requirePartner>
            <PartnerDashboard />
          </RouteGuard>
        )}
      </Route>
      <Route path="/manage">
        {() => (
          <RouteGuard requirePartner>
            <PartnerDashboard />
          </RouteGuard>
        )}
      </Route>
      <Route path="/flyer/otero" component={OteroFlyer} />
      <Route path="/flyer/tweed" component={TweedFlyer} />
      <Route path="/p/:partnerName" component={PartnerPage} />
      <Route path="/p/:partnerName/:rest*" component={PartnerPage} />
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

function MainLayout() {
  const { isMobileMenuOpen } = useMobileMenu();
  
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main 
        className="flex-1"
        {...(isMobileMenuOpen ? { inert: "" } : {})}
      >
        <Router />
      </main>
      <div {...(isMobileMenuOpen ? { inert: "" } : {})}>
        <Footer />
      </div>
    </div>
  );
}

function AppContent() {
  usePageTracking();
  
  return (
    <MobileMenuProvider>
      <TooltipProvider>
        <ScrollToTop />
        <AppSEO />
        <Switch>
          <Route path="/flyer/otero" component={OteroFlyer} />
          <Route path="/flyer/tweed" component={TweedFlyer} />
          <Route>
            <MainLayout />
          </Route>
        </Switch>
        <Toaster />
        <CookieConsent />
        <LanguageSelectionModal />
      </TooltipProvider>
    </MobileMenuProvider>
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
