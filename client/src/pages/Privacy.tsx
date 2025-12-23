import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { useLanguage } from "@/contexts/LanguageContext";

interface ListItem {
  label?: string;
  text: string;
}

interface Section {
  title: string;
  content: string;
  list?: ListItem[];
  footer?: string;
}

interface PrivacyContent {
  sections: Section[];
}

const privacyContentEn: PrivacyContent = {
  sections: [
    {
      title: "1. Introduction",
      content: "Welcome to TripPlanner. We respect your privacy and are committed to protecting your personal data. This privacy policy explains how we collect, use, and safeguard your information when you use our AI-powered trip planning service."
    },
    {
      title: "2. Information We Collect",
      content: "We may collect the following types of information:",
      list: [
        { label: "Account Information:", text: "Name, email address, and profile information when you create an account" },
        { label: "Trip Preferences:", text: "Destinations, travel dates, budget, interests, and travel style preferences you provide" },
        { label: "Usage Data:", text: "How you interact with our service, pages visited, and features used" },
        { label: "Device Information:", text: "Browser type, operating system, and device identifiers" },
        { label: "Cookies:", text: "We use cookies to enhance your experience (see our Cookie Policy for details)" }
      ]
    },
    {
      title: "3. How We Use Your Information",
      content: "We use your information to:",
      list: [
        { text: "Generate personalized AI-powered trip itineraries" },
        { text: "Display relevant tourist attractions and activity options" },
        { text: "Save and manage your trip plans" },
        { text: "Improve our services and user experience" },
        { text: "Send service-related communications" },
        { text: "Comply with legal obligations" }
      ]
    },
    {
      title: "4. Third-Party Services",
      content: "Our service integrates with third-party providers to display travel information:",
      list: [
        { label: "Weather:", text: "Weather data is sourced from OpenWeatherMap" },
        { label: "Currency:", text: "Exchange rates are sourced from third-party providers" },
        { label: "AI Services:", text: "We use OpenAI to generate itinerary recommendations" }
      ],
      footer: "When you click external links, you are subject to those third parties' privacy policies."
    },
    {
      title: "5. Data Security",
      content: "We implement appropriate technical and organizational measures to protect your personal data against unauthorized access, alteration, disclosure, or destruction. However, no method of transmission over the Internet is 100% secure."
    },
    {
      title: "6. Your Rights",
      content: "Depending on your location, you may have the right to:",
      list: [
        { text: "Access the personal data we hold about you" },
        { text: "Request correction of inaccurate data" },
        { text: "Request deletion of your data" },
        { text: "Object to or restrict processing of your data" },
        { text: "Data portability" },
        { text: "Withdraw consent at any time" }
      ]
    },
    {
      title: "7. Data Retention",
      content: "We retain your personal data only for as long as necessary to fulfill the purposes for which it was collected, or as required by law. Saved trip data is retained until you delete it or your account."
    },
    {
      title: "8. Children's Privacy",
      content: "Our service is not intended for children under 13 years of age. We do not knowingly collect personal information from children under 13."
    },
    {
      title: "9. Changes to This Policy",
      content: "We may update this privacy policy from time to time. We will notify you of any changes by posting the new policy on this page and updating the \"Last updated\" date."
    },
    {
      title: "10. Contact Us",
      content: "If you have questions about this privacy policy or our data practices, please contact us through our website or at the contact information provided in the footer."
    }
  ]
};

const privacyContentEs: PrivacyContent = {
  sections: [
    {
      title: "1. Introducción",
      content: "Bienvenido a TripPlanner. Respetamos su privacidad y estamos comprometidos a proteger sus datos personales. Esta política de privacidad explica cómo recopilamos, usamos y protegemos su información cuando utiliza nuestro servicio de planificación de viajes impulsado por IA."
    },
    {
      title: "2. Información que Recopilamos",
      content: "Podemos recopilar los siguientes tipos de información:",
      list: [
        { label: "Información de la Cuenta:", text: "Nombre, dirección de correo electrónico e información del perfil cuando crea una cuenta" },
        { label: "Preferencias de Viaje:", text: "Destinos, fechas de viaje, presupuesto, intereses y preferencias de estilo de viaje que proporciona" },
        { label: "Datos de Uso:", text: "Cómo interactúa con nuestro servicio, páginas visitadas y funciones utilizadas" },
        { label: "Información del Dispositivo:", text: "Tipo de navegador, sistema operativo e identificadores del dispositivo" },
        { label: "Cookies:", text: "Usamos cookies para mejorar su experiencia (consulte nuestra Política de Cookies para más detalles)" }
      ]
    },
    {
      title: "3. Cómo Usamos Su Información",
      content: "Usamos su información para:",
      list: [
        { text: "Generar itinerarios de viaje personalizados impulsados por IA" },
        { text: "Mostrar atracciones turísticas y opciones de actividades relevantes" },
        { text: "Guardar y administrar sus planes de viaje" },
        { text: "Mejorar nuestros servicios y la experiencia del usuario" },
        { text: "Enviar comunicaciones relacionadas con el servicio" },
        { text: "Cumplir con las obligaciones legales" }
      ]
    },
    {
      title: "4. Servicios de Terceros",
      content: "Nuestro servicio se integra con proveedores externos para mostrar información de viaje:",
      list: [
        { label: "Clima:", text: "Los datos meteorológicos provienen de OpenWeatherMap" },
        { label: "Moneda:", text: "Las tasas de cambio provienen de proveedores externos" },
        { label: "Servicios de IA:", text: "Usamos OpenAI para generar recomendaciones de itinerarios" }
      ],
      footer: "Cuando hace clic en enlaces externos, está sujeto a las políticas de privacidad de esos terceros."
    },
    {
      title: "5. Seguridad de Datos",
      content: "Implementamos medidas técnicas y organizativas apropiadas para proteger sus datos personales contra acceso no autorizado, alteración, divulgación o destrucción. Sin embargo, ningún método de transmisión por Internet es 100% seguro."
    },
    {
      title: "6. Sus Derechos",
      content: "Dependiendo de su ubicación, puede tener derecho a:",
      list: [
        { text: "Acceder a los datos personales que tenemos sobre usted" },
        { text: "Solicitar la corrección de datos inexactos" },
        { text: "Solicitar la eliminación de sus datos" },
        { text: "Oponerse o restringir el procesamiento de sus datos" },
        { text: "Portabilidad de datos" },
        { text: "Retirar el consentimiento en cualquier momento" }
      ]
    },
    {
      title: "7. Retención de Datos",
      content: "Retenemos sus datos personales solo durante el tiempo necesario para cumplir con los propósitos para los que fueron recopilados, o según lo requiera la ley. Los datos de viajes guardados se conservan hasta que los elimine o elimine su cuenta."
    },
    {
      title: "8. Privacidad de los Niños",
      content: "Nuestro servicio no está destinado a niños menores de 13 años. No recopilamos conscientemente información personal de niños menores de 13 años."
    },
    {
      title: "9. Cambios a Esta Política",
      content: "Podemos actualizar esta política de privacidad de vez en cuando. Le notificaremos de cualquier cambio publicando la nueva política en esta página y actualizando la fecha de \"Última actualización\"."
    },
    {
      title: "10. Contáctenos",
      content: "Si tiene preguntas sobre esta política de privacidad o nuestras prácticas de datos, contáctenos a través de nuestro sitio web o en la información de contacto proporcionada en el pie de página."
    }
  ]
};

export default function Privacy() {
  const { t, language } = useLanguage();
  const content = language === "es" ? privacyContentEs : privacyContentEn;

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-4xl px-4 py-12">
        <Card>
          <CardHeader>
            <CardTitle className="font-serif text-3xl">{t("legal.privacyPolicy")}</CardTitle>
            <p className="text-sm text-muted-foreground">{t("legal.lastUpdated")}: December 17, 2025</p>
          </CardHeader>
          <CardContent className="prose prose-sm dark:prose-invert max-w-none space-y-6">
            {content.sections.map((section, index) => (
              <div key={index}>
                <section>
                  <h2 className="text-xl font-semibold">{section.title}</h2>
                  <p className="text-muted-foreground">{section.content}</p>
                  {section.list && (
                    <ul className="list-disc pl-6 text-muted-foreground space-y-2">
                      {section.list.map((item, itemIndex) => (
                        <li key={itemIndex}>
                          {item.label && <strong>{item.label}</strong>} {item.text}
                        </li>
                      ))}
                    </ul>
                  )}
                  {section.footer && (
                    <p className="text-muted-foreground mt-4">{section.footer}</p>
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
