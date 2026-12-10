// Barriere-Knopf: Schriftgroesse, Kontrast und Zeilenabstand, Auswahl bleibt im Browser gespeichert

(function () {
  var speichername = "gs_camerloher_barriere";
  var wurzel = document.documentElement;
  var einstellung = { schrift: "normal", kontrast: false, zeilen: false };

  try {
    var gespeichert = JSON.parse(localStorage.getItem(speichername));
    if (gespeichert) {
      if (gespeichert.schrift === "gross" || gespeichert.schrift === "sehrgross") einstellung.schrift = gespeichert.schrift;
      einstellung.kontrast = gespeichert.kontrast === true;
      einstellung.zeilen = gespeichert.zeilen === true;
    }
  } catch (fehler) {}

  function anwenden() {
    wurzel.classList.toggle("schrift_gross", einstellung.schrift === "gross");
    wurzel.classList.toggle("schrift_sehr_gross", einstellung.schrift === "sehrgross");
    wurzel.classList.toggle("hoher_kontrast", einstellung.kontrast);
    wurzel.classList.toggle("zeilen_gross", einstellung.zeilen);
  }

  function speichern() {
    try { localStorage.setItem(speichername, JSON.stringify(einstellung)); } catch (fehler) {}
  }

  // gleich im Kopf setzen, damit die Seite nicht kurz normal aufblitzt
  anwenden();

  var mensch = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="4.3" r="2.3" fill="currentColor"/><path d="M4 9c2.6.9 5.2 1.3 8 1.3S17.4 9.9 20 9M12 10.3v5M12 15.3l-3.4 5.7M12 15.3l3.4 5.7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';

  function aufbauen() {
    var bereich = document.createElement("div");
    bereich.className = "barriere";

    var knopf = document.createElement("button");
    knopf.type = "button";
    knopf.className = "barriere_knopf";
    knopf.setAttribute("aria-expanded", "false");
    knopf.setAttribute("aria-controls", "barriere_menue");
    knopf.setAttribute("aria-label", "Barrierefreiheit: Schriftgröße und Kontrast einstellen");
    knopf.innerHTML = mensch;

    var menue = document.createElement("div");
    menue.className = "barriere_menue";
    menue.id = "barriere_menue";
    menue.setAttribute("role", "dialog");
    menue.setAttribute("aria-labelledby", "barriere_titel");
    menue.hidden = true;
    menue.innerHTML =
      '<div class="barriere_kopf">' +
        '<h2 id="barriere_titel">Barrierefreiheit</h2>' +
        '<button type="button" class="barriere_zu" aria-label="Menü schließen">Schließen</button>' +
      '</div>' +
      '<fieldset class="barriere_schrift">' +
        '<legend>Schriftgröße</legend>' +
        '<button type="button" data-schrift="normal" aria-pressed="false">Normal</button>' +
        '<button type="button" data-schrift="gross" aria-pressed="false">Groß</button>' +
        '<button type="button" data-schrift="sehrgross" aria-pressed="false">Sehr groß</button>' +
      '</fieldset>' +
      '<button type="button" class="barriere_schalter" data-schalter="kontrast" aria-pressed="false">Hoher Kontrast</button>' +
      '<button type="button" class="barriere_schalter" data-schalter="zeilen" aria-pressed="false">Größerer Zeilenabstand</button>' +
      '<button type="button" class="barriere_zuruecksetzen">Alles zurücksetzen</button>';

    bereich.appendChild(menue);
    bereich.appendChild(knopf);
    document.body.appendChild(bereich);

    function anzeigen() {
      menue.querySelectorAll("[data-schrift]").forEach(function (b) {
        b.setAttribute("aria-pressed", b.getAttribute("data-schrift") === einstellung.schrift ? "true" : "false");
      });
      menue.querySelector('[data-schalter="kontrast"]').setAttribute("aria-pressed", einstellung.kontrast ? "true" : "false");
      menue.querySelector('[data-schalter="zeilen"]').setAttribute("aria-pressed", einstellung.zeilen ? "true" : "false");
    }

    function oeffnen(offen) {
      menue.hidden = !offen;
      knopf.setAttribute("aria-expanded", offen ? "true" : "false");
      if (offen) {
        menue.querySelector("[data-schrift]").focus();
      } else {
        knopf.focus();
      }
    }

    knopf.addEventListener("click", function () {
      oeffnen(menue.hidden);
    });
    menue.querySelector(".barriere_zu").addEventListener("click", function () {
      oeffnen(false);
    });

    menue.addEventListener("click", function (ereignis) {
      var b = ereignis.target.closest("button");
      if (!b) return;
      if (b.hasAttribute("data-schrift")) {
        einstellung.schrift = b.getAttribute("data-schrift");
      } else if (b.getAttribute("data-schalter") === "kontrast") {
        einstellung.kontrast = !einstellung.kontrast;
      } else if (b.getAttribute("data-schalter") === "zeilen") {
        einstellung.zeilen = !einstellung.zeilen;
      } else if (b.classList.contains("barriere_zuruecksetzen")) {
        einstellung = { schrift: "normal", kontrast: false, zeilen: false };
      } else {
        return;
      }
      anwenden();
      speichern();
      anzeigen();
      platzieren();
    });

    document.addEventListener("keydown", function (ereignis) {
      if (ereignis.key === "Escape" && !menue.hidden) oeffnen(false);
    });
    document.addEventListener("click", function (ereignis) {
      if (!menue.hidden && !bereich.contains(ereignis.target)) {
        menue.hidden = true;
        knopf.setAttribute("aria-expanded", "false");
      }
    });

    // Am Handy stehen auf Startseite und Analyse zwei Knoepfe fest unten,
    // der Barriere-Knopf sitzt dann darueber
    function platzieren() {
      var leiste = document.querySelector(".willkommen .knopfreihe");
      bereich.style.bottom = "";
      if (!leiste || getComputedStyle(leiste).position !== "fixed") return;
      var abstand = window.innerHeight - leiste.getBoundingClientRect().top;
      bereich.style.bottom = Math.round(abstand + 12) + "px";
    }

    window.addEventListener("resize", platzieren);
    anzeigen();
    platzieren();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", aufbauen);
  } else {
    aufbauen();
  }
})();
