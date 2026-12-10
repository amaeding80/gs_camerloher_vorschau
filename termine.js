// Termine aus termine.json: vergangene Termine werden ausgeblendet

(function () {
  var anzahl = 6; // so viele nächste Termine werden gezeigt

  function heute() {
    var d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  }

  function alsDatum(text) {
    var teile = text.split("-");
    return new Date(Number(teile[0]), Number(teile[1]) - 1, Number(teile[2]));
  }

  function zeigeTermine(termine) {
    var jetzt = heute();
    var kommende = termine.filter(function (t) {
      return alsDatum(t.bis) >= jetzt;
    });
    kommende.sort(function (a, b) {
      return alsDatum(a.von) - alsDatum(b.von);
    });

    // Liste auf der Startseite
    var liste = document.getElementById("terminliste");
    if (liste) {
      liste.innerHTML = "";
      kommende.slice(0, anzahl).forEach(function (t) {
        var punkt = document.createElement("li");
        if (t.ferien) {
          punkt.className = "ferientermin";
        }
        var datum = document.createElement("span");
        datum.className = "termin_datum";
        datum.textContent = t.anzeige;
        var titel = document.createElement("span");
        titel.className = "termin_titel";
        titel.textContent = t.titel;
        punkt.appendChild(datum);
        punkt.appendChild(titel);
        liste.appendChild(punkt);
      });
    }

    // Einzelne Angaben in den Kacheln (z. B. nächste Ferien)
    var felder = document.querySelectorAll("[data-termin]");
    Array.prototype.forEach.call(felder, function (feld) {
      var kennung = feld.getAttribute("data-termin");
      var treffer = kommende.filter(function (t) {
        return t.kennung === kennung;
      })[0];
      if (treffer) {
        feld.textContent = treffer.titel.replace(/ \(.*\)$/, "") + ": " + treffer.anzeige;
      }
    });
  }

  fetch("termine.json")
    .then(function (antwort) {
      return antwort.json();
    })
    .then(function (daten) {
      zeigeTermine(daten.termine);
    })
    .catch(function () {
      var hinweis = document.getElementById("terminhinweis");
      if (hinweis) {
        hinweis.hidden = false;
      }
    });
})();
