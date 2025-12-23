// Language Management
const language = localStorage.getItem("language") || "en";

function setLanguage(lang) {
  localStorage.setItem("language", lang);
  location.reload();
}

// Update active button state
document.addEventListener("DOMContentLoaded", function() {
  const btnEn = document.getElementById("btn-en");
  const btnEs = document.getElementById("btn-es");
  
  if (language === "en") {
    btnEn.classList.add("active");
  } else {
    btnEs.classList.add("active");
  }
});

// Bilingual Content
const homepageContent = {
  en: `
    <section class="hero">
      <h1>Welcome to Plan The Next Trip</h1>
      <p>Empowering travel, tourism, and community partners across industries with AI-powered experience infrastructure.</p>
    </section>
    <section class="partner-intro">
      <h2>Our Partner Network</h2>
      <p>From local hosts to regional airports and tourism boards — explore how diverse partners use our platform to power travel, hospitality, and community experiences.</p>
    </section>
  `,
  es: `
    <section class="hero">
      <h1>Bienvenido a Plan The Next Trip</h1>
      <p>Empoderando socios de viajes, turismo y comunidad en múltiples industrias con infraestructura de experiencias impulsada por IA.</p>
    </section>
    <section class="partner-intro">
      <h2>Nuestra Red de Socios</h2>
      <p>Desde anfitriones locales hasta aeropuertos regionales y juntas de turismo — explora cómo diversos socios usan nuestra plataforma para impulsar viajes, hospitalidad y experiencias comunitarias.</p>
    </section>
  `
};

// UI Text Translations
const uiText = {
  en: {
    searchPlaceholder: "Search partners...",
    partnerTitle: "Featured Partners",
    partnerSubtitle: "Real-world examples of how our platform adapts across industries.",
    becomePartnerTitle: "Become a Partner",
    becomePartnerDesc: "Join our growing network of hosts, airports, municipalities, and organizations using our platform to power travel and community experiences.",
    becomePartnerBtn: "Get Started",
    poweredBy: "Powered by"
  },
  es: {
    searchPlaceholder: "Buscar socios...",
    partnerTitle: "Socios Destacados",
    partnerSubtitle: "Ejemplos reales de cómo nuestra plataforma se adapta a diferentes industrias.",
    becomePartnerTitle: "Conviértete en Socio",
    becomePartnerDesc: "Únete a nuestra creciente red de anfitriones, aeropuertos, municipios y organizaciones que usan nuestra plataforma para impulsar viajes y experiencias comunitarias.",
    becomePartnerBtn: "Comenzar",
    poweredBy: "Impulsado por"
  }
};

// Category Labels (Bilingual)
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

// Initialize Homepage Content
function initHomepage() {
  // Set dynamic homepage content
  document.getElementById("homepageContent").innerHTML = homepageContent[language];
  
  // Set UI text
  const text = uiText[language];
  document.getElementById("searchInput").placeholder = text.searchPlaceholder;
  document.getElementById("partnerTitle").textContent = text.partnerTitle;
  document.getElementById("partnerSubtitle").textContent = text.partnerSubtitle;
  document.getElementById("becomePartnerTitle").textContent = text.becomePartnerTitle;
  document.getElementById("becomePartnerDesc").textContent = text.becomePartnerDesc;
  document.getElementById("becomePartnerBtn").textContent = text.becomePartnerBtn;
  document.getElementById("poweredByText").innerHTML = `${text.poweredBy} <strong>Plan The Next Trip</strong>`;
}

// Search Functionality
document.getElementById("searchInput").addEventListener("input", function(e) {
  const query = e.target.value.toLowerCase();
  const cards = document.querySelectorAll(".partner-card");

  cards.forEach(card => {
    const name = card.querySelector("h3").textContent.toLowerCase();
    const desc = card.querySelector("p").textContent.toLowerCase();
    card.style.display = (name.includes(query) || desc.includes(query)) ? "block" : "none";
  });
});

// Load Partners Dynamically
async function loadPartners() {
  try {
    const listRes = await fetch("/partners/partners.json");
    const partnerList = await listRes.json();

    const grid = document.getElementById("partnerGrid");
    grid.innerHTML = "";

    for (const partner of partnerList) {
      const dataRes = await fetch(partner.path);
      const data = await dataRes.json();

      const desc = language === "es" ? data.description_es : data.description;
      const tag = categoryLabels[language][partner.category] || partner.category;

      const card = document.createElement("a");
      card.className = "partner-card";
      card.href = `/partner.html?p=${partner.id}`;
      card.innerHTML = `
        <h3>${data.name}</h3>
        <p>${desc}</p>
        <span class="partner-tag">${tag}</span>
      `;
      
      grid.appendChild(card);
    }
  } catch (err) {
    console.error("Error loading partners:", err);
  }
}

// Initialize on page load
document.addEventListener("DOMContentLoaded", function() {
  initHomepage();
  loadPartners();
});
