/**
 * White-Label Dashboard JavaScript
 * 
 * Handles theme selection, color customization, domain configuration,
 * and custom CSS editing with live preview.
 */

const API_BASE = '/api';
let partnerId = null;
let currentSettings = {};

document.addEventListener('DOMContentLoaded', init);

async function init() {
  const token = localStorage.getItem('partnerToken');
  if (!token) {
    window.location.href = '/partner/login';
    return;
  }

  try {
    const meRes = await fetch(`${API_BASE}/partners/me`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    
    if (!meRes.ok) {
      localStorage.removeItem('partnerToken');
      window.location.href = '/partner/login';
      return;
    }
    
    const data = await meRes.json();
    partnerId = data.partner.id;
    document.getElementById('partner-name').textContent = data.partner.name;
    
    await loadWhitelabelSettings();
    setupEventListeners();
    updatePreviewUrl(data.partner.subdomain);
    
    if (data.partner.plan === 'starter') {
      document.getElementById('css-section').classList.add('disabled');
      document.getElementById('custom-css').disabled = true;
      document.getElementById('save-css-btn').style.display = 'none';
      document.getElementById('css-upgrade-notice').style.display = 'block';
    }
  } catch (error) {
    console.error('Init error:', error);
    showToast('Failed to initialize', 'error');
  }
}

async function loadWhitelabelSettings() {
  const token = localStorage.getItem('partnerToken');
  
  try {
    const res = await fetch(`${API_BASE}/dashboard/${partnerId}/whitelabel`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    
    if (!res.ok) throw new Error('Failed to load settings');
    
    currentSettings = await res.json();
    populateForm(currentSettings);
  } catch (error) {
    console.error('Load settings error:', error);
    showToast('Failed to load white-label settings', 'error');
  }
}

function populateForm(settings) {
  const themeCards = document.querySelectorAll('.theme-card');
  themeCards.forEach(card => {
    card.classList.remove('selected');
    if (card.dataset.theme === (settings.theme || 'default')) {
      card.classList.add('selected');
    }
  });

  const branding = settings.branding || {};
  if (branding.primaryColor) {
    document.getElementById('primary-color').value = branding.primaryColor;
    document.getElementById('primary-color-picker').value = hslToHex(branding.primaryColor);
  }
  if (branding.secondaryColor) {
    document.getElementById('secondary-color').value = branding.secondaryColor;
    document.getElementById('secondary-color-picker').value = hslToHex(branding.secondaryColor);
  }
  if (branding.accentColor) {
    document.getElementById('accent-color').value = branding.accentColor;
    document.getElementById('accent-color-picker').value = hslToHex(branding.accentColor);
  }

  if (branding.logoUrl) {
    document.getElementById('logo-url').value = branding.logoUrl;
    document.getElementById('logo-preview').style.backgroundImage = `url(${branding.logoUrl})`;
  }
  if (branding.faviconUrl) {
    document.getElementById('favicon-url').value = branding.faviconUrl;
    document.getElementById('favicon-preview').style.backgroundImage = `url(${branding.faviconUrl})`;
  }
  if (branding.heroImageUrl) {
    document.getElementById('hero-image-url').value = branding.heroImageUrl;
    document.getElementById('hero-preview').style.backgroundImage = `url(${branding.heroImageUrl})`;
  }
  if (branding.backgroundImageUrl) {
    document.getElementById('background-url').value = branding.backgroundImageUrl;
    document.getElementById('background-preview').style.backgroundImage = `url(${branding.backgroundImageUrl})`;
  }

  if (settings.customDomain) {
    document.getElementById('custom-domain').value = settings.customDomain;
    
    const domainInputGroup = document.querySelector('.domain-input-group');
    
    if (settings.customDomainVerified) {
      document.getElementById('domain-status').style.display = 'none';
      if (domainInputGroup) domainInputGroup.style.display = 'none';
      document.getElementById('domain-verification').style.display = 'none';
      document.getElementById('domain-verified').style.display = 'flex';
      document.getElementById('verified-domain').textContent = settings.customDomain;
    } else {
      document.getElementById('domain-verification').style.display = 'block';
      document.getElementById('dns-record-name').textContent = `_planthenexttrip.${settings.customDomain}`;
      document.getElementById('dns-record-value').textContent = settings.verificationToken || 'Loading...';
    }
  }

  if (settings.customCSS) {
    document.getElementById('custom-css').value = settings.customCSS;
    updateCSSSize();
  }
}

function setupEventListeners() {
  document.querySelectorAll('.theme-card').forEach(card => {
    card.addEventListener('click', () => selectTheme(card.dataset.theme));
  });

  document.getElementById('save-colors-btn').addEventListener('click', saveColors);
  document.getElementById('save-assets-btn').addEventListener('click', saveAssets);
  document.getElementById('save-domain-btn').addEventListener('click', saveDomain);
  document.getElementById('verify-domain-btn')?.addEventListener('click', verifyDomain);
  document.getElementById('remove-domain-btn')?.addEventListener('click', removeDomain);
  document.getElementById('remove-verified-domain-btn')?.addEventListener('click', removeDomain);
  document.getElementById('save-css-btn').addEventListener('click', saveCSS);
  document.getElementById('refresh-preview-btn').addEventListener('click', refreshPreview);

  ['primary', 'secondary', 'accent'].forEach(color => {
    const picker = document.getElementById(`${color}-color-picker`);
    const input = document.getElementById(`${color}-color`);
    
    picker.addEventListener('input', () => {
      input.value = hexToHsl(picker.value);
    });
    
    input.addEventListener('input', () => {
      try {
        picker.value = hslToHex(input.value);
      } catch (e) {}
    });
  });

  ['logo', 'favicon', 'hero-image', 'background'].forEach(asset => {
    const input = document.getElementById(`${asset}-url`) || document.getElementById(`${asset.replace('-image', '-image')}-url`);
    const preview = document.getElementById(`${asset.replace('-image', '')}-preview`);
    
    if (input && preview) {
      input.addEventListener('input', () => {
        if (input.value) {
          preview.style.backgroundImage = `url(${input.value})`;
          preview.textContent = '';
        } else {
          preview.style.backgroundImage = '';
          preview.textContent = 'No image';
        }
      });
    }
  });

  document.getElementById('custom-css').addEventListener('input', updateCSSSize);
}

async function selectTheme(theme) {
  const token = localStorage.getItem('partnerToken');
  
  document.querySelectorAll('.theme-card').forEach(card => {
    card.classList.remove('selected');
    if (card.dataset.theme === theme) {
      card.classList.add('selected');
    }
  });
  
  try {
    const res = await fetch(`${API_BASE}/dashboard/${partnerId}/branding/theme`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ theme })
    });
    
    if (!res.ok) throw new Error('Failed to update theme');
    
    showToast('Theme updated successfully', 'success');
    refreshPreview();
  } catch (error) {
    console.error('Theme update error:', error);
    showToast('Failed to update theme', 'error');
  }
}

async function saveColors() {
  const token = localStorage.getItem('partnerToken');
  const primaryColor = document.getElementById('primary-color').value;
  const secondaryColor = document.getElementById('secondary-color').value;
  const accentColor = document.getElementById('accent-color').value;
  
  try {
    const res = await fetch(`${API_BASE}/dashboard/${partnerId}/branding/theme`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ primaryColor, secondaryColor, accentColor })
    });
    
    if (!res.ok) throw new Error('Failed to update colors');
    
    showToast('Colors saved successfully', 'success');
    refreshPreview();
  } catch (error) {
    console.error('Save colors error:', error);
    showToast('Failed to save colors', 'error');
  }
}

async function saveAssets() {
  const token = localStorage.getItem('partnerToken');
  const logoUrl = document.getElementById('logo-url').value;
  const faviconUrl = document.getElementById('favicon-url').value;
  const heroImageUrl = document.getElementById('hero-image-url').value;
  const backgroundImageUrl = document.getElementById('background-url').value;
  
  try {
    const res = await fetch(`${API_BASE}/dashboard/${partnerId}/branding`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ logoUrl, faviconUrl, heroImageUrl, backgroundImageUrl })
    });
    
    if (!res.ok) throw new Error('Failed to update assets');
    
    showToast('Assets saved successfully', 'success');
    refreshPreview();
  } catch (error) {
    console.error('Save assets error:', error);
    showToast('Failed to save assets', 'error');
  }
}

async function saveDomain() {
  const token = localStorage.getItem('partnerToken');
  const customDomain = document.getElementById('custom-domain').value.trim();
  
  if (!customDomain) {
    showToast('Please enter a domain', 'error');
    return;
  }
  
  try {
    const res = await fetch(`${API_BASE}/dashboard/${partnerId}/domain`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ customDomain })
    });
    
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Failed to save domain');
    }
    
    const data = await res.json();
    
    document.getElementById('domain-verification').style.display = 'block';
    document.getElementById('dns-record-name').textContent = data.verificationInstructions.recordName;
    document.getElementById('dns-record-value').textContent = data.verificationToken;
    
    showToast('Domain saved. Please verify ownership.', 'success');
  } catch (error) {
    console.error('Save domain error:', error);
    showToast(error.message || 'Failed to save domain', 'error');
  }
}

async function verifyDomain() {
  const token = localStorage.getItem('partnerToken');
  
  try {
    const res = await fetch(`${API_BASE}/dashboard/${partnerId}/domain/verify`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      }
    });
    
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Verification failed');
    }
    
    const data = await res.json();
    
    document.getElementById('domain-status').style.display = 'none';
    document.getElementById('domain-verification').style.display = 'none';
    document.getElementById('domain-verified').style.display = 'flex';
    document.getElementById('verified-domain').textContent = data.customDomain;
    
    showToast('Domain verified successfully!', 'success');
  } catch (error) {
    console.error('Verify domain error:', error);
    showToast(error.message || 'Domain verification failed', 'error');
  }
}

async function removeDomain() {
  const token = localStorage.getItem('partnerToken');
  
  if (!confirm('Are you sure you want to remove your custom domain?')) {
    return;
  }
  
  try {
    const res = await fetch(`${API_BASE}/dashboard/${partnerId}/domain`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    if (!res.ok) throw new Error('Failed to remove domain');
    
    document.getElementById('custom-domain').value = '';
    document.getElementById('domain-status').style.display = 'block';
    const domainInputGroup = document.querySelector('.domain-input-group');
    if (domainInputGroup) domainInputGroup.style.display = 'flex';
    document.getElementById('domain-verification').style.display = 'none';
    document.getElementById('domain-verified').style.display = 'none';
    
    showToast('Domain removed successfully', 'success');
  } catch (error) {
    console.error('Remove domain error:', error);
    showToast('Failed to remove domain', 'error');
  }
}

async function saveCSS() {
  const token = localStorage.getItem('partnerToken');
  const customCSS = document.getElementById('custom-css').value;
  
  try {
    const res = await fetch(`${API_BASE}/dashboard/${partnerId}/branding/css`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ customCSS })
    });
    
    if (!res.ok) {
      const err = await res.json();
      if (err.upgradeRequired) {
        showToast('Custom CSS requires Pro or Enterprise plan', 'error');
        return;
      }
      throw new Error(err.error || 'Failed to save CSS');
    }
    
    showToast('Custom CSS saved successfully', 'success');
    refreshPreview();
  } catch (error) {
    console.error('Save CSS error:', error);
    showToast(error.message || 'Failed to save custom CSS', 'error');
  }
}

function updateCSSSize() {
  const css = document.getElementById('custom-css').value;
  const size = css.length;
  const sizeText = `${size.toLocaleString()} / 50,000 characters`;
  document.getElementById('css-size').textContent = sizeText;
  
  if (size > 50000) {
    document.getElementById('css-size').style.color = 'var(--danger-color)';
  } else if (size > 40000) {
    document.getElementById('css-size').style.color = 'var(--warning-color)';
  } else {
    document.getElementById('css-size').style.color = 'var(--text-secondary)';
  }
}

function updatePreviewUrl(subdomain) {
  const previewUrl = `/partner/${subdomain}`;
  document.getElementById('preview-link').href = previewUrl;
  document.getElementById('preview-iframe').src = previewUrl;
}

function refreshPreview() {
  const iframe = document.getElementById('preview-iframe');
  iframe.src = iframe.src;
}

function hslToHex(hslString) {
  if (!hslString) return '#3b82f6';
  
  const parts = hslString.trim().split(/\s+/);
  if (parts.length !== 3) return '#3b82f6';
  
  const h = parseFloat(parts[0]);
  const s = parseFloat(parts[1]) / 100;
  const l = parseFloat(parts[2]) / 100;
  
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs((h / 60) % 2 - 1));
  const m = l - c / 2;
  
  let r, g, b;
  if (h < 60) { r = c; g = x; b = 0; }
  else if (h < 120) { r = x; g = c; b = 0; }
  else if (h < 180) { r = 0; g = c; b = x; }
  else if (h < 240) { r = 0; g = x; b = c; }
  else if (h < 300) { r = x; g = 0; b = c; }
  else { r = c; g = 0; b = x; }
  
  r = Math.round((r + m) * 255);
  g = Math.round((g + m) * 255);
  b = Math.round((b + m) * 255);
  
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
}

function hexToHsl(hex) {
  hex = hex.replace('#', '');
  
  const r = parseInt(hex.substr(0, 2), 16) / 255;
  const g = parseInt(hex.substr(2, 2), 16) / 255;
  const b = parseInt(hex.substr(4, 2), 16) / 255;
  
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h, s, l = (max + min) / 2;
  
  if (max === min) {
    h = s = 0;
  } else {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    
    switch (max) {
      case r: h = ((g - b) / d + (g < b ? 6 : 0)) * 60; break;
      case g: h = ((b - r) / d + 2) * 60; break;
      case b: h = ((r - g) / d + 4) * 60; break;
    }
  }
  
  return `${Math.round(h)} ${Math.round(s * 100)}% ${Math.round(l * 100)}%`;
}

function showToast(message, type = 'info') {
  const toast = document.getElementById('toast');
  const toastMessage = document.getElementById('toast-message');
  
  toast.className = `toast ${type}`;
  toastMessage.textContent = message;
  toast.style.display = 'block';
  
  setTimeout(() => {
    toast.style.display = 'none';
  }, 3000);
}
