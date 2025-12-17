import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

export default function Privacy() {
  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-4xl px-4 py-12">
        <Card>
          <CardHeader>
            <CardTitle className="font-serif text-3xl">Privacy Policy</CardTitle>
            <p className="text-sm text-muted-foreground">Last updated: December 17, 2025</p>
          </CardHeader>
          <CardContent className="prose prose-sm dark:prose-invert max-w-none space-y-6">
            <section>
              <h2 className="text-xl font-semibold">1. Introduction</h2>
              <p className="text-muted-foreground">
                Welcome to TripPlanner. We respect your privacy and are committed to protecting your personal data. 
                This privacy policy explains how we collect, use, and safeguard your information when you use our 
                AI-powered trip planning service.
              </p>
            </section>

            <Separator />

            <section>
              <h2 className="text-xl font-semibold">2. Information We Collect</h2>
              <p className="text-muted-foreground">We may collect the following types of information:</p>
              <ul className="list-disc pl-6 text-muted-foreground space-y-2">
                <li><strong>Account Information:</strong> Name, email address, and profile information when you create an account</li>
                <li><strong>Trip Preferences:</strong> Destinations, travel dates, budget, interests, and travel style preferences you provide</li>
                <li><strong>Usage Data:</strong> How you interact with our service, pages visited, and features used</li>
                <li><strong>Device Information:</strong> Browser type, operating system, and device identifiers</li>
                <li><strong>Cookies:</strong> We use cookies to enhance your experience (see our Cookie Policy for details)</li>
              </ul>
            </section>

            <Separator />

            <section>
              <h2 className="text-xl font-semibold">3. How We Use Your Information</h2>
              <p className="text-muted-foreground">We use your information to:</p>
              <ul className="list-disc pl-6 text-muted-foreground space-y-2">
                <li>Generate personalized AI-powered trip itineraries</li>
                <li>Display relevant flight, hotel, and activity options</li>
                <li>Save and manage your trip plans</li>
                <li>Improve our services and user experience</li>
                <li>Send service-related communications</li>
                <li>Comply with legal obligations</li>
              </ul>
            </section>

            <Separator />

            <section>
              <h2 className="text-xl font-semibold">4. Third-Party Services</h2>
              <p className="text-muted-foreground">
                Our service integrates with third-party providers to display travel information:
              </p>
              <ul className="list-disc pl-6 text-muted-foreground space-y-2">
                <li><strong>Flight Data:</strong> We link to Google Flights and Skyscanner for flight comparison</li>
                <li><strong>Accommodation:</strong> We link to Booking.com, Hotels.com, and Airbnb for accommodation options</li>
                <li><strong>Weather:</strong> Weather data is sourced from OpenWeatherMap</li>
                <li><strong>Currency:</strong> Exchange rates are sourced from third-party providers</li>
                <li><strong>AI Services:</strong> We use OpenAI to generate itinerary recommendations</li>
              </ul>
              <p className="text-muted-foreground mt-4">
                When you click external links, you are subject to those third parties' privacy policies.
              </p>
            </section>

            <Separator />

            <section>
              <h2 className="text-xl font-semibold">5. Data Security</h2>
              <p className="text-muted-foreground">
                We implement appropriate technical and organizational measures to protect your personal data against 
                unauthorized access, alteration, disclosure, or destruction. However, no method of transmission over 
                the Internet is 100% secure.
              </p>
            </section>

            <Separator />

            <section>
              <h2 className="text-xl font-semibold">6. Your Rights</h2>
              <p className="text-muted-foreground">Depending on your location, you may have the right to:</p>
              <ul className="list-disc pl-6 text-muted-foreground space-y-2">
                <li>Access the personal data we hold about you</li>
                <li>Request correction of inaccurate data</li>
                <li>Request deletion of your data</li>
                <li>Object to or restrict processing of your data</li>
                <li>Data portability</li>
                <li>Withdraw consent at any time</li>
              </ul>
            </section>

            <Separator />

            <section>
              <h2 className="text-xl font-semibold">7. Data Retention</h2>
              <p className="text-muted-foreground">
                We retain your personal data only for as long as necessary to fulfill the purposes for which it was 
                collected, or as required by law. Saved trip data is retained until you delete it or your account.
              </p>
            </section>

            <Separator />

            <section>
              <h2 className="text-xl font-semibold">8. Children's Privacy</h2>
              <p className="text-muted-foreground">
                Our service is not intended for children under 13 years of age. We do not knowingly collect personal 
                information from children under 13.
              </p>
            </section>

            <Separator />

            <section>
              <h2 className="text-xl font-semibold">9. Changes to This Policy</h2>
              <p className="text-muted-foreground">
                We may update this privacy policy from time to time. We will notify you of any changes by posting 
                the new policy on this page and updating the "Last updated" date.
              </p>
            </section>

            <Separator />

            <section>
              <h2 className="text-xl font-semibold">10. Contact Us</h2>
              <p className="text-muted-foreground">
                If you have questions about this privacy policy or our data practices, please contact us through 
                our website or at the contact information provided in the footer.
              </p>
            </section>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
