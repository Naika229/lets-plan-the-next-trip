/* Language System */
const language = localStorage.getItem("language") || "en";

function setLanguage(lang) {
  localStorage.setItem("language", lang);
  location.reload();
}

/* Bilingual Homepage Content */
const homepageContent = {
  en: `
    <section class="hero">
      <h1>Welcome to YourPlatformName</h1>
      <p>Empowering travel, tourism, and community partners across industries.</p>
    </section>
    <section class="partner-intro">
      <h2>Featured Partners</h2>
      <p>Explore how diverse partners use our platform.</p>
    </section>
  `,
  es: `
    <section class="hero">
      <h1>Bienvenido a YourPlatformName</h1>
      <p>Empoderando socios de viajes, turismo y comunidad en múltiples industrias.</p>
    </section>
    <section class="partner-intro">
      <h2>Socios Destacados</h2>
      <p>Explora cómo diversos socios usan nuestra plataforma.</p>
    </section>
  `
};

document.getElementById("homepageContent").innerHTML = homepageContent[language];

/* Search Bar */
document.getElementById("searchInput").addEventListener("input", function(e) {
  const query = e.target.value.toLowerCase();
  const cards = document.querySelectorAll(".partner-card");

  cards.forEach(card => {
    const name = card.querySelector("h3").textContent.toLowerCase();
    const desc = card.querySelector("p").textContent.toLowerCase();
    card.style.display = name.includes(query) || desc.includes(query) ? "block" : "none";
  });
});

/* Dynamic Partner Loading */
async function loadPartners() {
  const listRes = await fetch("/partners/partners.json");
  const partnerList = await listRes.json();

  const categoryLabels = {
    en: {
      Tourism: "Tourism",
      Hospitality: "Hospitality",
      Transportation: "Transportation"
    },
    es: {
      Tourism: "Turismo",
      Hospitality: "Hospitalidad",
      Transportation: "Transporte"
    }
  };

  const grid = document.getElementById("partnerGrid");

  for (const partner of partnerList) {
    const dataRes = await fetch(partner.path);
    const data = await dataRes.json();

    const desc = language === "es" ? data.description_es : data.description;
    const tag = categoryLabels[language][partner.category];

    grid.innerHTML += `
      <a class="partner-card" href="/partner.html?p=${partner.id}">
        <h3>${data.name}</h3>
        <p>${desc}</p>
        <span class="partner-tag">${tag}</span>
      </a>
    `;
  }
}

loadPartners();
