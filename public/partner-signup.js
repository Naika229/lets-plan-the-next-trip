document.getElementById('partnerForm').addEventListener('submit', async function(e) {
  e.preventDefault();

  const formData = {
    name: document.getElementById('partnerName').value,
    type: document.getElementById('partnerType').value,
    location: document.getElementById('partnerLocation').value,
    email: document.getElementById('partnerEmail').value,
    description: document.getElementById('partnerDescription').value,
    submittedAt: new Date().toISOString()
  };

  try {
    const response = await fetch('/api/partner-signup', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(formData)
    });

    if (response.ok) {
      document.getElementById('partnerForm').style.display = 'none';
      document.getElementById('partnerSuccess').style.display = 'block';
    } else {
      alert('There was an error submitting your application. Please try again.');
    }
  } catch (err) {
    console.error('Error:', err);
    alert('There was an error submitting your application. Please try again.');
  }
});
