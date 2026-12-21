// Vorschaufenster fuer Seiten, die es noch nicht gibt
// Kein Tracking und kein Cookie-Banner, die Vorschau braucht das nicht

console.log('Hallo im Quelltext. Gebaut von Alex (maeding.design). Wenn irgendwo was klemmt, einfach kurz schreiben.');

document.addEventListener("click", function (ereignis) {
  var ausloeser = ereignis.target.closest("[data-vorschau]");
  if (ausloeser) {
    ereignis.preventDefault();
    document.getElementById("vorschaufenster").showModal();
  }
});
