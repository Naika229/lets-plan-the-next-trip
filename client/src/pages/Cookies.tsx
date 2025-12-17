import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export default function Cookies() {
  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-4xl px-4 py-12">
        <Card>
          <CardHeader>
            <CardTitle className="font-serif text-3xl">Cookie Policy</CardTitle>
            <p className="text-sm text-muted-foreground">Last updated: December 17, 2025</p>
          </CardHeader>
          <CardContent className="prose prose-sm dark:prose-invert max-w-none space-y-6">
            <section>
              <h2 className="text-xl font-semibold">1. What Are Cookies?</h2>
              <p className="text-muted-foreground">
                Cookies are small text files that are stored on your device when you visit a website. They are 
                widely used to make websites work more efficiently and provide information to the website owners.
              </p>
            </section>

            <Separator />

            <section>
              <h2 className="text-xl font-semibold">2. How We Use Cookies</h2>
              <p className="text-muted-foreground">
                TripPlanner uses cookies and similar technologies for the following purposes:
              </p>
              <ul className="list-disc pl-6 text-muted-foreground space-y-2">
                <li><strong>Essential Cookies:</strong> Required for the website to function properly</li>
                <li><strong>Preference Cookies:</strong> Remember your settings and preferences (e.g., dark mode)</li>
                <li><strong>Analytics Cookies:</strong> Help us understand how visitors use our site</li>
                <li><strong>Functional Cookies:</strong> Enable enhanced functionality and personalization</li>
              </ul>
            </section>

            <Separator />

            <section>
              <h2 className="text-xl font-semibold">3. Types of Cookies We Use</h2>
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Cookie Name</TableHead>
                      <TableHead>Purpose</TableHead>
                      <TableHead>Duration</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <TableRow>
                      <TableCell className="font-medium">tripplanner_cookie_consent</TableCell>
                      <TableCell>Stores your cookie consent preference</TableCell>
                      <TableCell>1 year</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-medium">theme</TableCell>
                      <TableCell>Stores your light/dark mode preference</TableCell>
                      <TableCell>1 year</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-medium">session</TableCell>
                      <TableCell>Maintains your login session</TableCell>
                      <TableCell>Session</TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </div>
            </section>

            <Separator />

            <section>
              <h2 className="text-xl font-semibold">4. Third-Party Cookies</h2>
              <p className="text-muted-foreground">
                When you click on external links to third-party services (such as Google Flights, Booking.com, 
                Airbnb, etc.), those websites may set their own cookies. We have no control over these third-party 
                cookies. Please refer to the respective privacy policies of these services for more information.
              </p>
            </section>

            <Separator />

            <section>
              <h2 className="text-xl font-semibold">5. Managing Cookies</h2>
              <p className="text-muted-foreground">
                You can control and manage cookies in several ways:
              </p>
              <ul className="list-disc pl-6 text-muted-foreground space-y-2">
                <li><strong>Cookie Consent Banner:</strong> Use our cookie consent banner to accept or decline non-essential cookies</li>
                <li><strong>Browser Settings:</strong> Most browsers allow you to refuse or delete cookies through settings</li>
                <li><strong>Device Settings:</strong> On mobile devices, you can manage cookie preferences in your device settings</li>
              </ul>
              <p className="text-muted-foreground mt-4">
                Please note that disabling certain cookies may affect the functionality of our website.
              </p>
            </section>

            <Separator />

            <section>
              <h2 className="text-xl font-semibold">6. Local Storage</h2>
              <p className="text-muted-foreground">
                In addition to cookies, we use local storage to store certain preferences and data on your device. 
                This includes your cookie consent status and theme preferences. Local storage data remains on your 
                device until you clear your browser data.
              </p>
            </section>

            <Separator />

            <section>
              <h2 className="text-xl font-semibold">7. Changes to This Policy</h2>
              <p className="text-muted-foreground">
                We may update this Cookie Policy from time to time. Any changes will be posted on this page with 
                an updated revision date.
              </p>
            </section>

            <Separator />

            <section>
              <h2 className="text-xl font-semibold">8. Contact Us</h2>
              <p className="text-muted-foreground">
                If you have questions about our use of cookies, please contact us through our website or see the 
                contact information in our Privacy Policy.
              </p>
            </section>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
