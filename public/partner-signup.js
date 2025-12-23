document.getElementById("partnerForm").addEventListener("submit", function(e) {
  e.preventDefault();

  const data = {
    name: document.getElementById("partnerName").value,
    type: document.getElementById("partnerType").value,
    location: document.getElementById("partnerLocation").value,
    description: document.getElementById("partnerDescription").value
  };

  console.log("New partner submitted:", data);

  document.getElementById("partnerForm").style.display = "none";
  document.getElementById("partnerSuccess").style.display = "block";
});
