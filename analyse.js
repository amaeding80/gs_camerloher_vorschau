console.log('Hallo im Quelltext. Gebaut von Alex (maeding.design). Wenn irgendwo was klemmt, einfach kurz schreiben.');

var whatsappNummer = '4917643433973'

// Ampel-Zahlen und Filter
var befunde = document.querySelectorAll('.befund')
var filterknoepfe = document.querySelectorAll('.filterknopf')

function zaehleBefunde() {
  var zahlen = { alle: befunde.length, rot: 0, gelb: 0, gruen: 0 }
  befunde.forEach(function (b) { zahlen[b.getAttribute('data-ampel')]++ })
  for (var name in zahlen) document.getElementById('zahl_' + name).textContent = '(' + zahlen[name] + ')'
}

filterknoepfe.forEach(function (knopf) {
  knopf.onclick = function () {
    var wahl = knopf.getAttribute('data-filter')
    filterknoepfe.forEach(function (k) { k.setAttribute('aria-pressed', k === knopf ? 'true' : 'false') })
    befunde.forEach(function (b) { b.hidden = wahl !== 'alle' && b.getAttribute('data-ampel') !== wahl })
  }
})
zaehleBefunde()

// Aufklappen, wenn der Link auf den Punkt zeigt
if (location.hash && document.querySelector('details' + location.hash)) {
  document.querySelector('details' + location.hash).open = true
}

// Vergleich: jetzige Webseite oder Entwurf
document.querySelectorAll('.umschaltknopf').forEach(function (knopf) {
  knopf.onclick = function () {
    var ansicht = knopf.getAttribute('data-ansicht')
    document.querySelectorAll('.umschaltknopf').forEach(function (k) { k.setAttribute('aria-pressed', k === knopf ? 'true' : 'false') })
    document.getElementById('ansicht_alt').hidden = ansicht !== 'alt'
    document.getElementById('ansicht_neu').hidden = ansicht !== 'neu'
  }
})

// Zielauswahl
var zielFelder = document.querySelectorAll('.ziel')

function leseAuswahl() {
  var auswahl = { wichtigste: [], wichtig: [], eigenes: document.getElementById('eigenes').value.trim() }
  zielFelder.forEach(function (feld) {
    var stufe = feld.querySelector('input:checked').value
    var titel = feld.getAttribute('data-ziel')
    if (stufe === '2') auswahl.wichtigste.push(titel)
    if (stufe === '1') auswahl.wichtig.push(titel)
  })
  return auswahl
}

function auswahlAlsText(auswahl) {
  var teile = []
  if (auswahl.wichtigste.length) teile.push('Am wichtigsten: ' + auswahl.wichtigste.join(', '))
  if (auswahl.wichtig.length) teile.push('Wichtig: ' + auswahl.wichtig.join(', '))
  if (auswahl.eigenes) teile.push('Außerdem: ' + auswahl.eigenes)
  return teile.join('. ')
}

function zeigeAuswahl() {
  var text = auswahlAlsText(leseAuswahl())
  document.getElementById('auswahltext').textContent = text || 'Noch nichts gewählt.'
  document.getElementById('terminauswahl').textContent = text ? 'Ihre Auswahl: ' + text : 'Sie haben noch keine Ziele gewählt. Sie können trotzdem einen Termin buchen.'
}

zielFelder.forEach(function (feld) {
  feld.querySelectorAll('input').forEach(function (eingabe) {
    eingabe.onchange = function () {
      var fehler = document.getElementById('zielfehler')
      fehler.textContent = ''
      if (eingabe.value === '2' && leseAuswahl().wichtigste.length > 3) {
        feld.querySelector('input[value="1"]').checked = true
        fehler.textContent = 'Es können höchstens drei Ziele „am wichtigsten“ sein. Bitte ändern Sie zuerst ein anderes Ziel.'
      }
      zeigeAuswahl()
    }
  })
})
document.getElementById('eigenes').oninput = zeigeAuswahl
document.getElementById('zuruecksetzen').onclick = function () {
  zielFelder.forEach(function (feld) { feld.querySelector('input[value="0"]').checked = true })
  document.getElementById('eigenes').value = ''
  document.getElementById('zielfehler').textContent = ''
  zeigeAuswahl()
}
zeigeAuswahl()

// WhatsApp
function schreibeWhatsapp(text) {
  window.open('https://wa.me/' + whatsappNummer + '?text=' + encodeURIComponent(text), '_blank')
}
document.getElementById('whatsapp').onclick = function () {
  var text = auswahlAlsText(leseAuswahl())
  schreibeWhatsapp('Hallo Herr Mäding, ich habe mir die Analyse für die Grundschule Camerloherstraße angesehen.' + (text ? ' ' + text : ''))
}

// Termin-Fenster
var fenster = document.getElementById('terminfenster')
var startzeit = 0

function zeigeSchritt(nummer) {
  for (var i = 1; i <= 3; i++) document.getElementById('schritt' + i).hidden = i !== nummer
  document.getElementById('terminueberschrift').textContent = nummer === 2 ? 'Wie darf ich Sie ansprechen?' : nummer === 3 ? 'Anfrage gesendet' : 'Wann passt es Ihnen?'
}

function zeigeTermine(liste) {
  var html = ''
  liste.forEach(function (termin) {
    html += '<label class="slot"><input type="radio" name="termin" value="' + termin + '">' + termin + '</label>'
  })
  document.getElementById('slots').innerHTML = '<div class="slotliste">' + html + '</div>'
}

function zeigeTermineNichtGeladen() {
  document.getElementById('slots').innerHTML = '<p>Die freien Termine lassen sich gerade nicht laden. Bitte schreiben Sie mir kurz per WhatsApp.</p>'
}

function oeffneFenster() {
  startzeit = Date.now()
  zeigeSchritt(1)
  document.getElementById('fehler1').textContent = ''
  document.getElementById('slots').innerHTML = '<p>Freie Termine werden geladen ...</p>'
  if (!fenster.open) fenster.showModal()
  fetch('https://praxisecht.de/slots.php')
    .then(function (antwort) { return antwort.json() })
    .then(function (liste) {
      if (Array.isArray(liste) && liste.length) zeigeTermine(liste)
      else zeigeTermineNichtGeladen()
    })
    .catch(zeigeTermineNichtGeladen)
}

document.querySelectorAll('[data-termin]').forEach(function (knopf) { knopf.onclick = oeffneFenster })
fenster.querySelectorAll('[data-schliessen]').forEach(function (knopf) { knopf.onclick = function () { fenster.close() } })
fenster.onclick = function (ereignis) { if (ereignis.target === fenster) fenster.close() }

document.getElementById('weiter1').onclick = function () {
  var gewaehlt = fenster.querySelector('[name=termin]:checked')
  if (!gewaehlt) { document.getElementById('fehler1').textContent = 'Bitte einen Termin wählen.'; return }
  document.getElementById('gewaehlt').textContent = 'Ihr Termin: ' + gewaehlt.value
  var text = auswahlAlsText(leseAuswahl())
  document.getElementById('fensterauswahl').textContent = text ? 'Ihre Auswahl wird mitgeschickt: ' + text : 'Sie haben keine Ziele gewählt. Das ist in Ordnung.'
  zeigeSchritt(2)
  document.getElementById('name').focus()
}
document.getElementById('zurueck2').onclick = function () { zeigeSchritt(1) }

document.getElementById('buchen').onclick = function () {
  var name = document.getElementById('name'), mail = document.getElementById('mail'), fehler = document.getElementById('fehler2')
  if (!name.value.trim()) { fehler.textContent = 'Bitte Ihren Namen eintragen.'; name.focus(); return }
  if (!mail.value.trim() || !mail.validity.valid) { fehler.textContent = 'Bitte eine gültige E-Mail eintragen.'; mail.focus(); return }
  fehler.textContent = ''
  if (document.getElementById('falle').value) return

  var termin = fenster.querySelector('[name=termin]:checked').value
  var auswahl = auswahlAlsText(leseAuswahl())
  var notiz = 'Grundschule Camerloherstraße Ismaning, Webseiten-Analyse. Termin: ' + termin + '.' + (auswahl ? ' ' + auswahl + '.' : '')

  var daten = new FormData()
  daten.append('hp_ms', String(Date.now() - startzeit)); daten.append('wiz-hp', '')
  daten.append('vorname', name.value.trim()); daten.append('email', mail.value.trim()); daten.append('termin', termin)
  daten.append('anfrage_art', 'webseite'); daten.append('website_hat', 'direkt')
  daten.append('notiz', notiz.slice(0, 900))

  var knopf = this
  knopf.disabled = true; knopf.textContent = 'Wird gesendet ...'
  fetch('https://praxisecht.de/sende-anfrage.php', { method: 'POST', body: daten })
    .then(function (antwort) { return antwort.json() })
    .then(function (antwort) {
      knopf.disabled = false; knopf.textContent = 'Termin buchen'
      if (!antwort.ok) { fehler.textContent = antwort.msg || 'Das hat nicht geklappt. Bitte noch einmal versuchen.'; return }
      document.getElementById('dankestext').textContent = 'Ihr Termin: ' + termin
      zeigeSchritt(3)
    })
    .catch(function () {
      knopf.disabled = false; knopf.textContent = 'Termin buchen'
      fehler.innerHTML = 'Das hat gerade nicht geklappt. <a href="#" id="whatsapp-ersatz">Termin lieber per WhatsApp schicken</a>'
      document.getElementById('whatsapp-ersatz').onclick = function (ereignis) {
        ereignis.preventDefault()
        schreibeWhatsapp('Hallo Herr Mäding, hier ist die Grundschule Camerloherstraße, wir hätten gern den Termin ' + termin + '. Viele Grüße, ' + name.value.trim() + (auswahl ? '. ' + auswahl : ''))
      }
    })
}
