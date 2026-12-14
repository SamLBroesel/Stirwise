# Stirwise – Designvorgaben für Claude Code

Diese Datei beschreibt den Markenauftritt und das Designsystem für die Stirwise-Webseite und Web-App. Bei der Umsetzung diese Vorgaben berücksichtigen und in vorhandene Komponenten, Frameworks und Projektstrukturen integrieren. Bestehende Projektanweisungen und ausdrücklich abweichende Nutzerwünsche weiterhin beachten.

## 1. Produkt und Marke

**Name:** Stirwise

Stirwise verwaltet Rezepte und begleitet Nutzer bei der Zubereitung. Ein Kochmodus führt durch einzelne Arbeitsschritte und bietet passende Hinweise, Timer und Fortschrittsanzeigen.

**Hauptclaim:** Cook smart. Eat happy.

**Ergänzende Markenbeschreibung:** Your kitchen buddy.

Verwendung:

- Hauptclaim für Startseite, Marketing und den zentralen Markenauftritt.
- „Your kitchen buddy.“ als persönliche Ergänzung im Willkommenstext oder in der App-Beschreibung.
- Beispiel für einen Willkommenstext: „Meet Stirwise. Your kitchen buddy.“
- Die beiden Sprüche müssen nicht ständig direkt nebeneinander stehen.
- Englische Markensprüche bestimmen nicht automatisch die Sprache der restlichen Benutzeroberfläche. Dafür die vorhandene Produktsprache und Lokalisierung verwenden.

## 2. Verbindliche gestalterische Richtung: mittleres Theme

Der bestätigte Bildentwurf ist die visuelle Referenz: [Stirwise Medium Theme](stirwise-medium-theme.png).

![Bestätigter Stirwise-Entwurf](stirwise-medium-theme.png)

Dieses Theme ersetzt das bisherige helle Design mit Offwhite und Kräutergrün. Es liegt bewusst zwischen einem hellen und einem dunklen Erscheinungsbild.

- Große Flächen in warmem mittlerem Grau und Greige.
- Rezeptkarten, Suchfelder und Tippflächen in abgestuften Beige- und Steintönen.
- Navigation und Kochbereich in warmem Anthrazit, mit heller beigefarbener Schrift.
- Gold als klarer Akzent für Hauptaktionen, Auswahl, aktive Navigation und Timer.
- Nahezu schwarzer Text auf mittleren und beigen Flächen.
- Keine großen weißen Flächen und kein durchgehend schwarzer Hintergrund.
- Grün ist keine allgemeine Akzentfarbe mehr. Gedämpftes Grün bleibt auf kleine semantische Erfolgsmeldungen begrenzt.
- Weiche Ecken, feine Konturen, dezente warme Schatten, natürliche Essensfotografie.
- Das generierte Bild ist eine visuelle Referenz. Für die Umsetzung gelten die exakten Farbwerte, Kontrastregeln und responsiven Vorgaben dieser Datei. Leichte Beleuchtungsverläufe im Bild nicht als verpflichtende CSS-Verläufe interpretieren.

### Aufbau entsprechend dem Bild

1. Anthrazitfarbene Kopfzeile mit goldenem Logo, heller Wortmarke, Navigation und goldener Unterstreichung des aktiven Eintrags.
2. Greigefarbener Hauptbereich mit schwarzer Überschrift, Claim und goldenem Hauptbutton.
3. Beige Suche und Filterchips; aktiver Filter anthrazit mit beiger Schrift.
4. Desktop: Rezeptbibliothek links (etwa zwei Drittel), dunkler Kochbereich rechts (etwa ein Drittel).
5. Unter den Rezepten eine zurückhaltende beigefarbene Hinweisfläche.
6. Mobil: Bereiche untereinander; keine auf Telefonbreite verkleinerte Desktopansicht. Bedienelemente und Kochschritte müssen vollständig lesbar bleiben.

## 3. Verbindliche Farbpalette

Alle Werte sind sRGB-Hexwerte. Das Markengold bleibt unverändert.

| Rolle | Name | Hexwert | CSS-Variable |
| --- | --- | --- | --- |
| Marke, Hauptbuttons, Timerakzent | Stirwise Gold | `#F2A93B` | `--sw-gold` |
| Gold bei Mausberührung | Dunkleres Gold | `#E69A26` | `--sw-gold-hover` |
| Gold beim Drücken | Kräftiges Gold | `#D88A18` | `--sw-gold-active` |
| Goldene Hinweisflächen | Gedämpftes Sandgold | `#D8BD83` | `--sw-gold-soft` |
| Goldbezogener Text auf mittleren Flächen | Dunkles Goldbraun | `#55350A` | `--sw-gold-text` |
| Seitenhintergrund | Mittleres warmes Greige | `#ACA69C` | `--sw-bg` |
| Karten, Eingabefelder | Warmer Stein | `#C9C1B4` | `--sw-surface` |
| Erhöhte Flächen, Tippstreifen | Helles Beige | `#DED3C0` | `--sw-surface-raised` |
| Navigation, Kochbereich | Warmes Anthrazit | `#2C2B28` | `--sw-dark` |
| Hover auf dunklen Flächen | Helleres Anthrazit | `#3A3833` | `--sw-dark-hover` |
| Haupttext auf Grau und Beige | Nahezu Schwarz | `#242320` | `--sw-ink` |
| Zusatztext auf Grau und Beige | Dunkles Taupe | `#403C36` | `--sw-muted` |
| Haupttext auf Anthrazit | Helles Warmbeige | `#EDE2D0` | `--sw-on-dark` |
| Zusatztext auf Anthrazit | Gedämpftes Beige | `#C9BEAC` | `--sw-on-dark-muted` |
| Dekorative Trennlinien | Mittleres Taupe | `#968D7F` | `--sw-divider` |
| Eingabefeldkontur, Buttonkontur auf Greige | Dunkles Taupe | `#514C44` | `--sw-input-border` |
| Konturen auf Anthrazit | Helles Taupe | `#B3A58F` | `--sw-dark-border` |
| Inaktive Timerspur auf Anthrazit | Dunkles Steingrau | `#5E584F` | `--sw-track` |

### Statusfarben

Statusfarben nur punktuell einsetzen; sie ersetzen nicht die neutrale Markenpalette.

| Status | Text/Icon auf zugehöriger Fläche | Hintergrund |
| --- | --- | --- |
| Erfolg | `#344536` | `#C1C7B5` |
| Hinweis | `#343C43` | `#CBC5BA` |
| Warnung | `#55350A` | `#D8BD83` |
| Fehler | `#6F201D` | `#D7B5A9` |

Fehlertext direkt auf Anthrazit erhält `#FFB8AE`. Status immer zusätzlich durch Text oder ein Symbol vermitteln. Goldene Markenaktionen und Warnungen durch Beschriftung, Symbol und Kontext unterscheiden.

## 4. Kontrast und Zugänglichkeit

- Goldene Buttons verwenden fast schwarze Schrift (`#242320`), keine weiße Schrift.
- Kontrast Schwarz auf Markengold: etwa **7,87:1**; auf Gold-Hover **6,75:1**, auf Gold-Aktiv **5,66:1**.
- Gold auf Anthrazit: etwa **7,09:1**. Dort eignet es sich für Timer, aktive Navigation und kurze Hervorhebungen.
- Helles Warmbeige auf Anthrazit: etwa **11,05:1**; gedämpftes Beige auf Anthrazit etwa **7,72:1**.
- Haupttext auf Greige: etwa **6,50:1**. Zusatztext auf Greige etwa **4,53:1** und auf Karten etwa **6,14:1**. Textfarben nicht zusätzlich durch reduzierte Deckkraft abschwächen.
- Gold ist auf Beige und Greige für kleine Texte oder alleinige funktionale Icons nicht ausreichend kontrastreich. Dort dunkle Text-/Iconfarben verwenden.
- Goldene Auswahlkonturen auf beigen Karten durch eine dunkle Kontur und zusätzliche Auswahlkennzeichnung ergänzen. Eine goldene Linie allein reicht nicht.
- Eingabefeldkontur auf Greige: etwa **3,52:1**, auf Kartenflächen stärker. Dekorative Trennlinien nicht als einzige Begrenzung von Formularfeldern verwenden.
- Die goldene Timerspur auf `#5E584F` erreicht etwa **3,52:1**; die digitale Restzeit und eine Zustandsbeschriftung bleiben zusätzlich sichtbar.
- Fokus auf mittleren/beigen Flächen: 3 px Anthrazit mit 3 px Abstand. Fokus im dunklen Bereich: 3 px Gold mit 3 px Abstand. Für goldene Bedienelemente im dunklen Bereich eine zweifarbige Fokusmarkierung aus Anthrazit und Gold verwenden.
- Buttons und Eingabefelder mindestens 48 px hoch; interaktive Filterchips mindestens 44 px.
- Sichtbare Labels, zugängliche Namen für Icon-Buttons und verständliche Formularfehler vorsehen.
- Auswahl, Fehler, aktive Navigation und Fortschritt nicht ausschließlich durch Farbe vermitteln.
- Reduzierte Bewegung über `prefers-reduced-motion` berücksichtigen.
- Die Kontraste sind für die exakten sRGB-Werte berechnet. Das Bild ist keine bestandene Zugänglichkeitsprüfung; die gerenderte Oberfläche zusätzlich prüfen.

## 5. Typografie

**Schriftfamilie:**

```css
font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
```

Unter Windows wird dadurch in der Regel Segoe UI verwendet. Keine zusätzliche Schriftdatei erforderlich.

| Verwendung | Größe | Stil |
| --- | --- | --- |
| Fließtext | 16 px | Normal; Zeilenhöhe ca. 1,55 |
| Labels, Metadaten, Hilfstexte | 14 px | Normal oder halbfett |
| Kochanweisungen | 18–20 px | Normal; Zeilenhöhe ca. 1,65 |
| Karten- und Abschnittsuntertitel | 20–24 px | Fett |
| Abschnittsüberschriften | 24–32 px | Fett |
| Seitenüberschrift | 32–40 px | Fett |
| Große Überschrift im Einstiegsbereich | 40–56 px | Fett; responsiv skalieren |
| Timer-Ziffern | 40–56 px | Fett; gleichbreite Ziffern |

- Normal für Texte, halbfett für Buttons und Labels, fett für Überschriften.
- Überschriften mit kompakter Zeilenhöhe um 1,15 und leicht reduziertem Buchstabenabstand.
- Lesetexte auf ungefähr 65 Zeichen pro Zeile begrenzen.
- Timer mit `font-variant-numeric: tabular-nums`, damit die Anzeige beim Herunterzählen nicht springt.

## 6. Layout, Abstände und Formen

- Abstandsreihe: **4, 8, 12, 16, 24, 32, 48, 64 px**.
- Maximale Inhaltsbreite: **1200 px**.
- Seitlicher Abstand auf kleinen Bildschirmen: **16 px**; auf größeren mindestens **24 px**.
- Kartenabstand im Raster: **24 px**.
- Karteninnenabstand: **24 px**, mobil bei Bedarf **16 px**.
- Abschnittsabstand: etwa **48 px**, mobil **32 px**.
- Kochanweisungen: Inhaltsbreite maximal etwa **672 px**.
- Button- und Eingabefeldradius: **12 px**.
- Kartenradius: **20 px**.
- Kleine Kennzeichnungen und Filterchips: vollständig abgerundete Enden.
- Standard-Schatten: `0 4px 20px rgb(36 35 32 / 10%)`.
- Erhöhter Schatten für interaktive Karten: `0 8px 28px rgb(36 35 32 / 16%)`.
- Zurückhaltende Zustandswechsel: etwa **160 ms**.

## 7. Komponenten

### Hauptbutton

- Gold `#F2A93B`, fast schwarze halbfette Schrift `#242320`.
- Auf mittleren und beigen Flächen: dunkle Kontur `#514C44`.
- Auf Anthrazit: Gold hebt sich bereits deutlich ab; dezente goldene Kontur.
- Hover `#E69A26`, gedrückt `#D88A18`.
- Mindestens 48 px hoch; Innenabstand etwa 12 px vertikal und 20 px horizontal.
- Pro Handlungskontext eine klar erkennbare Hauptaktion, z. B. „Rezept hinzufügen“ oder „Nächster Schritt“.

### Nebenbutton und weitere Zustände

- Auf Grau/Beige: helle beigefarbene Fläche `#DED3C0`, fast schwarze Schrift, dunkle Kontur `#514C44`; bei Hover Steinfläche `#C9C1B4`. (Geändert am 14.12.2026: transparente Nebenbuttons waren auf Greige kaum vom Hintergrund zu unterscheiden.)
- Auf Anthrazit: transparente Fläche, helle beigefarbene Schrift und Kontur; bei Hover `#3A3833`.
- Zusätzliche dunkle Buttonvariante: Anthrazit mit heller beigefarbener Schrift.
- Destruktive Aktion: dunkles Rot `#6F201D` mit heller Schrift; Hover `#591A17`.
- Deaktiviert auf Grau/Beige: Fläche `#B6AFA2`, Text `#514C44`, Kontur `#514C44`.
- Deaktiviert auf Anthrazit: Fläche `#3A3833`, Text `#C9BEAC`, Kontur `#B3A58F`.
- Deaktivierte Aktionen tatsächlich gegen Auslösung sperren; `aria-disabled` allein genügt nicht.

### Navigation und Filter

- Kopfzeile anthrazit; Wortmarke und Navigation hellbeige.
- Aktuelle Seite: goldene Unterstreichung, optional goldener Text; zusätzlich `aria-current="page"`.
- Filter in Stein/Beige mit dunkler Schrift.
- Ausgewählter Filter: Anthrazit, helle Schrift und sichtbare Auswahlkennzeichnung; Zustand beispielsweise mit `aria-pressed` mitteilen.

### Rezeptkarten

- Steinfarbene Karten mit warmer Kontur, weichem Schatten und 20 px Radius.
- Bildformat vorzugsweise 4:3 mit `object-fit: cover`.
- Titel fast schwarz; Dauer, Portionen und Zusatzinformationen dunkles Taupe.
- Auswahl durch goldene Außenmarkierung plus dunkle Kontur und Häkchen oder eindeutige Beschriftung zeigen.
- Keine weißen Kartenflächen. Kleine Kennzeichnungen beige oder gedämpft goldfarben.
- Interaktive Karten erhalten einen sichtbaren Tastaturfokus.

### Rezeptabschnitte (Rezeptansicht und Vorschau beim Bearbeiten)

- Zutaten, Mise en place und jeder einzelne Zubereitungsschritt stehen in einer eigenen steinfarbenen Karte `#C9C1B4` mit feiner warmer Kontur, Standard-Schatten und 20 px Radius.
- Schritte tragen ihre Nummer in einem kleinen anthrazitfarbenen Kreis mit hellbeiger Ziffer links oben in der Karte.
- Tipps innerhalb einer Karte bleiben helle Tippflächen `#DED3C0` mit goldenem Rand links und heben sich so von der Karte ab.

### Formulare

- Steinfarbene Eingabefläche mit dunkler Taupekontur.
- Fast schwarze Eingabeschrift und ausreichend dunkle Platzhalter.
- Labels oberhalb, Hilfstexte darunter.
- Fehler mit kräftiger roter Kontur und verständlichem Text anzeigen; semantisch mit dem Feld verknüpfen.
- Formulare im dunklen Bereich erhalten dunkle Flächen, helle Schrift und helle Konturen; Fehlertext dort hellrot.

### Kochmodus und Timer

- Im Desktoplayout ein anthrazitfarbenes Panel neben der Rezeptbibliothek, mit heller beigefarbener Schrift.
- Ein Arbeitsschritt steht im Mittelpunkt. Aktuellen Schritt klar benennen, z. B. „Schritt 3 von 6“.
- Anweisungen in 18–20 px mit großzügigem Zeilenabstand. Mengen und Zeiten fett hervorheben.
- Goldene kurze Überschrift oder Kennzeichnung für den Kochbereich.
- Timer direkt auf Anthrazit; große hellbeige Ziffern mit `tabular-nums`.
- Kreisförmiger Timer: goldener Fortschritt auf dunkler Steingrauspur `#5E584F`.
- Pause als klar umrandeter Icon-Button mit zugänglichem Namen.
- „Nächster Schritt“ als breiter goldener Hauptbutton.
- Schrittanzeige: Gold für erledigte/aktuelle Positionen, helle Konturen für kommende Schritte. Aktuellen Schritt zusätzlich durch Ring und Beschriftung unterscheiden.
- Lineare Fortschrittsbalken ebenfalls Gold auf dunkler Steingrauspur; im dunklen Panel platzieren.
- Zustände laufend, pausiert und abgelaufen durch Text oder Symbol vermitteln; keine ständig blinkende Anzeige.

### Tippfläche

- Helles Beige `#DED3C0`, dunkle Schrift, kurze klare Aussage.
- Funktionales Hinweissymbol dunkel; Gold kann ergänzend dekorativ eingesetzt werden.

## 8. Icons und Bilder

- Funktionale Icons: einfache, abgerundete Linien, auf Grau/Beige fast schwarz und auf Anthrazit hellbeige.
- Vorhandene Iconbibliothek des Projekts verwenden und deren Strichstärke konsistent halten.
- Funktionale Icons nicht mit dem Stirwise-Markensymbol verwechseln.
- Fotografie: natürliches Essen, warmes Licht, glaubwürdige Zutaten und Zubereitung.
- Unterschiedliche Rezeptbilder mit konsistenten Bildformaten und Zuschnitten zusammenhalten.
- Keine starken Farbfilter, die die Darstellung des Essens verfälschen.

## 9. Logo und bereitgestellte Dateien

Das freigegebene Logo ist ein kräftiges S mit integriertem Kochlöffel. Die verbindliche Markenfarbe ist **`#F2A93B`**.

- Vorhandene Logo-Dateien verwenden; das Symbol nicht neu zeichnen oder generieren.
- Seitenverhältnis beibehalten, nicht strecken oder stauchen.
- Für die Webseite bevorzugt SVG verwenden.
- Das goldene Logo bevorzugt auf Anthrazit einsetzen, wie in der bestätigten Kopfzeile. Für funktionale Bedienelemente gelten die Kontrastregeln aus Abschnitt 4.
- SVG-Pfade wurden aus dem freigegebenen PNG bereinigt und vektorisiert. Minimale Konturabweichungen durch die Glättung sind möglich.
- Die `currentColor`-Variante ist für einfarbige Darstellungen innerhalb der Anwendung vorgesehen.
- Die bereits gelieferten App-Icons behalten ihren deckenden cremefarbenen Hintergrund. Diese Theme-Anpassung ändert keine Logo- oder Icondateien. Ecken nicht vorab abrunden; die Plattform übernimmt die Maskierung.
- Bei 16 px bleibt vor allem das S erkennbar. Ab 32 px tritt auch der Kochlöffel deutlicher hervor.

Die folgenden Pfade sind relativ zu dieser Markdown-Datei und beschreiben den bereitgestellten Exportordner, nicht die endgültige Struktur des App-Projekts:

| Datei oder Verzeichnis | Inhalt |
| --- | --- |
| `stirwise-web-design.css` | Aktualisierte Variablen und Komponenten für das mittlere Theme |
| `stirwise-medium-theme.png` | Bestätigte visuelle Referenz des mittleren Themes |
| `stirwise-brand-kit.zip` | Komplettes Logo- und Iconpaket |
| `stirwise-brand-kit/stirwise-logo.svg` | Skalierbares Logo mit echten Vektorpfaden |
| `stirwise-brand-kit/in-app/stirwise-currentcolor.svg` | SVG, das die aktuelle Textfarbe übernimmt |
| `stirwise-brand-kit/in-app/` | Transparente PNGs in 24, 32, 48, 64, 128, 256, 512 und 1024 px |
| `stirwise-brand-kit/app-icons/` | Deckende PNGs in 1024, 512, 192, 180, 167, 152 und 120 px |
| `stirwise-brand-kit/favicons/favicon.svg` | Skalierbares Favicon |
| `stirwise-brand-kit/favicons/favicon.ico` | ICO mit 16, 32, 48 und 64 px |
| `stirwise-brand-kit/favicons/` | Zusätzlich einzelne transparente PNGs in 16, 32, 48 und 64 px |
| `stirwise-brand-kit/site.webmanifest` | Ausgangsbasis für das Web-App-Manifest |
| `stirwise-brand-kit/stirwise-preview.png` | Übersicht von Logo, App-Icon und Favicons |
| `stirwise-brand-kit/Liesmich.txt` | Hinweise zu den Exports und ihrer Einbindung |

Für eine native Android-App erzeugt der jeweilige Buildprozess zusätzliche adaptive und nach Pixeldichte gestaffelte Launcher-Assets. Das bereitgestellte Paket ist dafür eine Grundlage, kein vollständiger nativer Android-Ressourcensatz.

### Beispiel für die Web-Einbindung

Die Assets zunächst in das öffentliche Asset-Verzeichnis des tatsächlichen Projekts übernehmen und die folgenden Pfade entsprechend anpassen:

```html
<link rel="icon" href="/favicons/favicon.ico" sizes="any">
<link rel="icon" href="/favicons/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/app-icons/app-icon-180.png">
<link rel="manifest" href="/site.webmanifest">
<meta name="theme-color" content="#2C2B28">
```

## 10. Hinweise für die Umsetzung

1. Vorhandenes Framework, Komponenten und Projektkonventionen prüfen.
2. Die Farb- und Größenwerte zentral als Designvariablen anlegen. Die beiliegende CSS-Datei kann als Ausgangsbasis dienen.
3. Die CSS-Datei enthält globale Grundstile sowie Klassen mit dem Präfix `sw-`. Bei der Integration globale Regeln mit dem vorhandenen Stylesystem abstimmen, um unbeabsichtigte Änderungen zu vermeiden.
4. Logo, Icons und Referenzbild in die geeignete Projektstruktur übernehmen; Manifest- und HTML-Pfade anpassen. Das bestehende Manifest bei der Integration für das mittlere Theme auf `theme_color: "#2C2B28"` und `background_color: "#ACA69C"` setzen. Das exportierte Markenpaket enthält noch die früheren Startwerte.
5. Markenclaim und ergänzende Beschreibung passend zum jeweiligen Kontext einsetzen.
6. Ansichten auf kleinen und großen Bildschirmen prüfen; horizontales Überlaufen vermeiden.
7. Tastaturbedienung, Fokus, Beschriftungen, Formularfehler und Kontraste in der fertigen Oberfläche prüfen.
8. Die bestätigte Bildreferenz bei der Umsetzung danebenlegen und insbesondere die mittlere Grundhelligkeit, die dunklen Bereiche und die Goldakzente vergleichen.
9. Die vorhandenen Designvorgaben konsistent umsetzen. Zusätzliche Markenfarben oder neue Logoformen nur bei ausdrücklichem Änderungswunsch einführen.

Das Designsystem und die CSS-Datei sind Umsetzungsvorgaben und ein Ausgangspunkt. Sie ersetzen keine Prüfung der tatsächlich gerenderten Anwendung.
