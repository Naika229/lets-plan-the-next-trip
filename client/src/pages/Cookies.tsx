import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useLanguage } from "@/contexts/LanguageContext";

const cookiesContentEn = {
  sections: [
    {
      title: "1. What Are Cookies?",
      content: "Cookies are small text files that are stored on your device when you visit a website. They are widely used to make websites work more efficiently and provide information to the website owners."
    },
    {
      title: "2. How We Use Cookies",
      content: "TripPlanner uses cookies and similar technologies for the following purposes:",
      list: [
        { bold: "Essential Cookies:", text: "Required for the website to function properly" },
        { bold: "Preference Cookies:", text: "Remember your settings and preferences (e.g., dark mode)" },
        { bold: "Analytics Cookies:", text: "Help us understand how visitors use our site" },
        { bold: "Functional Cookies:", text: "Enable enhanced functionality and personalization" }
      ]
    },
    {
      title: "3. Types of Cookies We Use",
      isTable: true
    },
    {
      title: "4. Third-Party Cookies",
      content: "When you click on external links to third-party services (such as Google Flights, Booking.com, Airbnb, etc.), those websites may set their own cookies. We have no control over these third-party cookies. Please refer to the respective privacy policies of these services for more information."
    },
    {
      title: "5. Managing Cookies",
      content: "You can control and manage cookies in several ways:",
      list: [
        { bold: "Cookie Consent Banner:", text: "Use our cookie consent banner to accept or decline non-essential cookies" },
        { bold: "Browser Settings:", text: "Most browsers allow you to refuse or delete cookies through settings" },
        { bold: "Device Settings:", text: "On mobile devices, you can manage cookie preferences in your device settings" }
      ],
      afterList: "Please note that disabling certain cookies may affect the functionality of our website."
    },
    {
      title: "6. Local Storage",
      content: "In addition to cookies, we use local storage to store certain preferences and data on your device. This includes your cookie consent status and theme preferences. Local storage data remains on your device until you clear your browser data."
    },
    {
      title: "7. Changes to This Policy",
      content: "We may update this Cookie Policy from time to time. Any changes will be posted on this page with an updated revision date."
    },
    {
      title: "8. Contact Us",
      content: "If you have questions about our use of cookies, please contact us through our website or see the contact information in our Privacy Policy."
    }
  ],
  tableHeaders: {
    cookieName: "Cookie Name",
    purpose: "Purpose",
    duration: "Duration"
  },
  tableRows: [
    { name: "tripplanner_cookie_consent", purpose: "Stores your cookie consent preference", duration: "1 year" },
    { name: "theme", purpose: "Stores your light/dark mode preference", duration: "1 year" },
    { name: "session", purpose: "Maintains your login session", duration: "Session" }
  ]
};

const cookiesContentEs = {
  sections: [
    {
      title: "1. ¿Qué Son las Cookies?",
      content: "Las cookies son pequeños archivos de texto que se almacenan en su dispositivo cuando visita un sitio web. Se utilizan ampliamente para hacer que los sitios web funcionen de manera más eficiente y proporcionar información a los propietarios del sitio."
    },
    {
      title: "2. Cómo Usamos las Cookies",
      content: "TripPlanner utiliza cookies y tecnologías similares para los siguientes propósitos:",
      list: [
        { bold: "Cookies Esenciales:", text: "Necesarias para que el sitio web funcione correctamente" },
        { bold: "Cookies de Preferencias:", text: "Recuerdan sus configuraciones y preferencias (por ejemplo, modo oscuro)" },
        { bold: "Cookies de Análisis:", text: "Nos ayudan a entender cómo los visitantes usan nuestro sitio" },
        { bold: "Cookies Funcionales:", text: "Permiten funcionalidad mejorada y personalización" }
      ]
    },
    {
      title: "3. Tipos de Cookies que Usamos",
      isTable: true
    },
    {
      title: "4. Cookies de Terceros",
      content: "Cuando hace clic en enlaces externos a servicios de terceros (como Google Flights, Booking.com, Airbnb, etc.), esos sitios web pueden establecer sus propias cookies. No tenemos control sobre estas cookies de terceros. Por favor, consulte las políticas de privacidad respectivas de estos servicios para más información."
    },
    {
      title: "5. Gestión de Cookies",
      content: "Puede controlar y gestionar las cookies de varias maneras:",
      list: [
        { bold: "Banner de Consentimiento de Cookies:", text: "Use nuestro banner de consentimiento para aceptar o rechazar cookies no esenciales" },
        { bold: "Configuración del Navegador:", text: "La mayoría de los navegadores le permiten rechazar o eliminar cookies a través de la configuración" },
        { bold: "Configuración del Dispositivo:", text: "En dispositivos móviles, puede gestionar las preferencias de cookies en la configuración de su dispositivo" }
      ],
      afterList: "Tenga en cuenta que deshabilitar ciertas cookies puede afectar la funcionalidad de nuestro sitio web."
    },
    {
      title: "6. Almacenamiento Local",
      content: "Además de las cookies, usamos almacenamiento local para guardar ciertas preferencias y datos en su dispositivo. Esto incluye su estado de consentimiento de cookies y preferencias de tema. Los datos de almacenamiento local permanecen en su dispositivo hasta que borre los datos de su navegador."
    },
    {
      title: "7. Cambios a Esta Política",
      content: "Podemos actualizar esta Política de Cookies de vez en cuando. Cualquier cambio será publicado en esta página con una fecha de revisión actualizada."
    },
    {
      title: "8. Contáctenos",
      content: "Si tiene preguntas sobre nuestro uso de cookies, por favor contáctenos a través de nuestro sitio web o consulte la información de contacto en nuestra Política de Privacidad."
    }
  ],
  tableHeaders: {
    cookieName: "Nombre de Cookie",
    purpose: "Propósito",
    duration: "Duración"
  },
  tableRows: [
    { name: "tripplanner_cookie_consent", purpose: "Almacena su preferencia de consentimiento de cookies", duration: "1 año" },
    { name: "theme", purpose: "Almacena su preferencia de modo claro/oscuro", duration: "1 año" },
    { name: "session", purpose: "Mantiene su sesión de inicio", duration: "Sesión" }
  ]
};

export default function Cookies() {
  const { t, language } = useLanguage();
  const content = language === "es" ? cookiesContentEs : cookiesContentEn;

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-4xl px-4 py-12">
        <Card>
          <CardHeader>
            <CardTitle className="font-serif text-3xl">{t.legal.cookiePolicy}</CardTitle>
            <p className="text-sm text-muted-foreground">{t.legal.lastUpdated}: December 17, 2025</p>
          </CardHeader>
          <CardContent className="prose prose-sm dark:prose-invert max-w-none space-y-6">
            {content.sections.map((section, index) => (
              <div key={index}>
                <section>
                  <h2 className="text-xl font-semibold">{section.title}</h2>
                  {section.content && (
                    <p className="text-muted-foreground">{section.content}</p>
                  )}
                  {section.list && (
                    <ul className="list-disc pl-6 text-muted-foreground space-y-2">
                      {section.list.map((item, itemIndex) => (
                        <li key={itemIndex}>
                          <strong>{item.bold}</strong> {item.text}
                        </li>
                      ))}
                    </ul>
                  )}
                  {section.afterList && (
                    <p className="text-muted-foreground mt-4">{section.afterList}</p>
                  )}
                  {section.isTable && (
                    <div className="rounded-md border">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>{content.tableHeaders.cookieName}</TableHead>
                            <TableHead>{content.tableHeaders.purpose}</TableHead>
                            <TableHead>{content.tableHeaders.duration}</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {content.tableRows.map((row, rowIndex) => (
                            <TableRow key={rowIndex}>
                              <TableCell className="font-medium">{row.name}</TableCell>
                              <TableCell>{row.purpose}</TableCell>
                              <TableCell>{row.duration}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  )}
                </section>
                {index < content.sections.length - 1 && <Separator className="mt-6" />}
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
