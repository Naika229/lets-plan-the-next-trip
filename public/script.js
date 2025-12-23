/* ============================================
   LANGUAGE & THEME SYSTEM
   ============================================ */

const language = localStorage.getItem("language") || "en";
const darkMode = localStorage.getItem("darkMode") === "true";

function setLanguage(lang) {
  localStorage.setItem("language", lang);
  location.reload();
}

function toggleDarkMode() {
  const isDark = document.body.classList.toggle("dark");
  localStorage.setItem("darkMode", isDark);
  updateDarkModeIcon();
}

function updateDarkModeIcon() {
  const icon = document.getElementById("darkModeIcon");
  if (icon) {
    icon.textContent = document.body.classList.contains("dark") ? "Light" : "Dark";
  }
}

function initTheme() {
  if (darkMode) {
    document.body.classList.add("dark");
  }
  updateDarkModeIcon();

  const btnEn = document.getElementById("btn-en");
  const btnEs = document.getElementById("btn-es");
  if (btnEn && btnEs) {
    if (language === "en") {
      btnEn.classList.add("active");
    } else {
      btnEs.classList.add("active");
    }
  }
}

/* ============================================
   BILINGUAL CONTENT
   ============================================ */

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

const uiText = {
  en: {
    navHome: "Home",
    navPlanTrip: "Plan a Trip",
    searchPlaceholder: "Search partners...",
    partnerTitle: "Featured Partners",
    partnerSubtitle: "Real-world examples of how our platform adapts across industries.",
    mapTitle: "Partner Locations",
    allCategories: "All Categories",
    poweredBy: "Powered by",
    aboutTitle: "About",
    featuresTitle: "Features",
    locationTitle: "Location",
    backLink: "Back to Partners"
  },
  es: {
    navHome: "Inicio",
    navPlanTrip: "Planificar Viaje",
    searchPlaceholder: "Buscar socios...",
    partnerTitle: "Socios Destacados",
    partnerSubtitle: "Ejemplos reales de cómo nuestra plataforma se adapta a diferentes industrias.",
    mapTitle: "Ubicaciones de Socios",
    allCategories: "Todas las Categorías",
    poweredBy: "Impulsado por",
    aboutTitle: "Acerca de",
    featuresTitle: "Características",
    locationTitle: "Ubicación",
    backLink: "Volver a Socios"
  }
};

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

/* ============================================
   HOMEPAGE FUNCTIONS
   ============================================ */

let allPartners = [];
let partnerMap = null;

function initHomepage() {
  const homepageEl = document.getElementById("homepageContent");
  if (homepageEl) {
    homepageEl.innerHTML = homepageContent[language];
  }

  const text = uiText[language];
  
  // Update navigation labels
  const navHome = document.querySelector('[data-testid="nav-home"]');
  if (navHome) navHome.textContent = text.navHome;
  
  const navPlanTrip = document.querySelector('[data-testid="nav-plan-trip"]');
  if (navPlanTrip) navPlanTrip.textContent = text.navPlanTrip;
  
  const searchInput = document.getElementById("searchInput");
  if (searchInput) searchInput.placeholder = text.searchPlaceholder;
  
  const partnerTitle = document.getElementById("partnerTitle");
  if (partnerTitle) partnerTitle.textContent = text.partnerTitle;
  
  const partnerSubtitle = document.getElementById("partnerSubtitle");
  if (partnerSubtitle) partnerSubtitle.textContent = text.partnerSubtitle;
  
  const mapTitle = document.getElementById("mapTitle");
  if (mapTitle) mapTitle.textContent = text.mapTitle;
  
  const poweredByText = document.getElementById("poweredByText");
  if (poweredByText) poweredByText.innerHTML = `${text.poweredBy} <strong>YourPlatformName</strong>`;

  updateCategoryFilterLabels();
}

function updateCategoryFilterLabels() {
  const filter = document.getElementById("categoryFilter");
  if (!filter) return;

  const text = uiText[language];
  const cats = categoryLabels[language];

  filter.innerHTML = `
    <option value="all">${text.allCategories}</option>
    <option value="Tourism">${cats.Tourism}</option>
    <option value="Hospitality">${cats.Hospitality}</option>
    <option value="Transportation">${cats.Transportation}</option>
  `;
}

/* ============================================
   PARTNER LOADING & FILTERING
   ============================================ */

async function loadPartners() {
  try {
    const listRes = await fetch("/partners/partners.json");
    const partnerList = await listRes.json();

    const grid = document.getElementById("partnerGrid");
    if (!grid) return;

    grid.innerHTML = "";
    allPartners = [];

    for (const partner of partnerList) {
      const dataRes = await fetch(partner.path);
      const data = await dataRes.json();
      data.category = partner.category;
      allPartners.push(data);
    }

    renderPartners(allPartners);
    initMap(allPartners);
  } catch (err) {
    console.error("Error loading partners:", err);
  }
}

function renderPartners(partners) {
  const grid = document.getElementById("partnerGrid");
  if (!grid) return;

  grid.innerHTML = "";

  partners.forEach(data => {
    const desc = language === "es" ? data.description_es : data.description;
    const tag = categoryLabels[language][data.category] || data.category;

    grid.innerHTML += `
      <a class="partner-card" href="/partner.html?p=${data.id}" data-testid="partner-card-${data.id}">
        <h3>${data.name}</h3>
        <p>${desc}</p>
        <span class="partner-tag">${tag}</span>
      </a>
    `;
  });
}

function filterPartners() {
  const searchQuery = document.getElementById("searchInput")?.value.toLowerCase() || "";
  const categoryValue = document.getElementById("categoryFilter")?.value || "all";

  const filtered = allPartners.filter(partner => {
    const name = partner.name.toLowerCase();
    const desc = (language === "es" ? partner.description_es : partner.description).toLowerCase();
    const matchesSearch = name.includes(searchQuery) || desc.includes(searchQuery);
    const matchesCategory = categoryValue === "all" || partner.category === categoryValue;
    return matchesSearch && matchesCategory;
  });

  renderPartners(filtered);
}

/* ============================================
   MAP FUNCTIONS
   ============================================ */

function initMap(partners) {
  const mapContainer = document.getElementById("partnerMap");
  if (!mapContainer || typeof L === "undefined") return;

  if (partnerMap) {
    partnerMap.remove();
  }

  partnerMap = L.map("partnerMap").setView([18.2, -66.4], 8);

  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "OpenStreetMap"
  }).addTo(partnerMap);

  partners.forEach(partner => {
    if (partner.lat && partner.lng) {
      const tag = categoryLabels[language][partner.category] || partner.category;
      L.marker([partner.lat, partner.lng])
        .addTo(partnerMap)
        .bindPopup(`<strong>${partner.name}</strong><br>${tag}`);
    }
  });
}

/* ============================================
   PARTNER PAGE FUNCTIONS
   ============================================ */

async function loadPartnerPage() {
  const params = new URLSearchParams(window.location.search);
  const partnerId = params.get("p");

  if (!partnerId) {
    window.location.href = "/index-static.html";
    return;
  }

  try {
    const dataRes = await fetch(`/partners/${partnerId}/data.json`);
    const data = await dataRes.json();
    renderPartnerDetail(data, partnerId);
  } catch (err) {
    console.error("Error loading partner:", err);
    window.location.href = "/index-static.html";
  }
}

function renderPartnerDetail(data, partnerId) {
  const text = uiText[language];

  document.title = `${data.name} | YourPlatformName`;

  const hero = document.getElementById("partnerHero");
  if (hero) {
    hero.style.backgroundImage = `url('/partners/${partnerId}/hero.jpg')`;
  }

  const nameEl = document.getElementById("partnerName");
  if (nameEl) nameEl.textContent = data.name;

  const typeEl = document.getElementById("partnerType");
  if (typeEl) typeEl.textContent = language === "es" ? (data.type_es || data.type) : data.type;

  const aboutTitle = document.getElementById("aboutTitle");
  if (aboutTitle) aboutTitle.textContent = text.aboutTitle;

  const descEl = document.getElementById("partnerDescription");
  if (descEl) descEl.textContent = language === "es" ? data.description_es : data.description;

  const featuresTitle = document.getElementById("featuresTitle");
  if (featuresTitle) featuresTitle.textContent = text.featuresTitle;

  const featuresEl = document.getElementById("partnerFeatures");
  if (featuresEl) {
    const features = language === "es" ? data.features_es : data.features;
    featuresEl.innerHTML = features.map(f => `<li>${f}</li>`).join("");
  }

  const locationTitle = document.getElementById("locationTitle");
  if (locationTitle) locationTitle.textContent = text.locationTitle;

  const locationEl = document.getElementById("partnerLocation");
  if (locationEl) locationEl.textContent = data.location;

  const backLink = document.getElementById("backLink");
  if (backLink) backLink.textContent = text.backLink;

  const poweredByText = document.getElementById("poweredByText");
  if (poweredByText) poweredByText.innerHTML = `${text.poweredBy} <strong>YourPlatformName</strong>`;

  initPartnerLocationMap(data);
}

function initPartnerLocationMap(data) {
  const mapContainer = document.getElementById("partnerLocationMap");
  if (!mapContainer || typeof L === "undefined" || !data.lat || !data.lng) return;

  const map = L.map("partnerLocationMap").setView([data.lat, data.lng], 12);

  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "OpenStreetMap"
  }).addTo(map);

  L.marker([data.lat, data.lng])
    .addTo(map)
    .bindPopup(`<strong>${data.name}</strong>`)
    .openPopup();
}

/* ============================================
   EVENT LISTENERS
   ============================================ */

document.addEventListener("DOMContentLoaded", function() {
  initTheme();
  initHomepage();

  if (document.getElementById("partnerGrid")) {
    loadPartners();

    const searchInput = document.getElementById("searchInput");
    if (searchInput) {
      searchInput.addEventListener("input", filterPartners);
    }

    const categoryFilter = document.getElementById("categoryFilter");
    if (categoryFilter) {
      categoryFilter.addEventListener("change", filterPartners);
    }
  }
});
