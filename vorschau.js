// Hinweis-Fenster für Seiten, die es in der Vorschau noch nicht gibt

document.addEventListener("click", function (ereignis) {
  var ausloeser = ereignis.target.closest("[data-vorschau]");
  if (ausloeser) {
    ereignis.preventDefault();
    document.getElementById("vorschaufenster").showModal();
  }
});
