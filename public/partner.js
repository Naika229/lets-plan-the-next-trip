// Get partner ID from URL
const urlParams = new URLSearchParams(window.location.search);
const partner = urlParams.get('p');

// Get language from localStorage
const language = localStorage.getItem('language') || 'en';

async function loadPartner() {
  if (!partner) {
    document.getElementById('partnerContent').innerHTML = '<p>Partner not found.</p>';
    return;
  }

  try {
    const res = await fetch(`/partners/${partner}/data.json`);
    if (!res.ok) throw new Error('Partner not found');
    const data = await res.json();

    // Display hero image
    document.getElementById('partnerHeroImage').innerHTML = `
      <img src="/partners/${partner}/hero.jpg" class="partner-hero-img" alt="${data.name}">
    `;

    // Get localized content
    const description = language === 'es' ? data.description_es : data.description;
    const features = language === 'es' ? data.features_es : data.features;
    const featuresTitle = language === 'es' ? 'Características' : 'Features';
    const backText = language === 'es' ? 'Volver a Socios' : 'Back to Partners';

    // Display partner content
    document.getElementById('partnerContent').innerHTML = `
      <div class="partner-header">
        <h1>${data.name}</h1>
        <p class="partner-type">${data.type}</p>
        <p class="partner-location">${data.location}</p>
      </div>
      <p class="partner-description">${description}</p>
      <div class="partner-features">
        <h3>${featuresTitle}</h3>
        <ul>
          ${features.map(f => `<li>${f}</li>`).join('')}
        </ul>
      </div>
      <a href="/" class="back-link">${backText}</a>
    `;

    // Update page title
    document.title = `${data.name} | Plan The Next Trip`;

  } catch (err) {
    console.error('Error loading partner:', err);
    document.getElementById('partnerContent').innerHTML = '<p>Partner not found.</p>';
  }
}

loadPartner();
