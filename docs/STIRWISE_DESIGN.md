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

## 2. Gestalterische Richtung

Warm, ruhig, freundlich und praktisch. Natürliche Farben, großzügige Abstände und gut lesbare Inhalte. Rezepte und Essensbilder stehen im Mittelpunkt.

- Helle, warme Flächen als Grundlage.
- Gold für die wichtigste Aktion und ausgewählte Highlights.
- Dunkles Grün für Text, Struktur, Links und funktionale Anzeigen.
- Gold sparsam einsetzen; keine großflächige goldene Benutzeroberfläche.
- Weiche Ecken und dezente Schatten.
- Keine dekorativen Farbverläufe, starken Schatten oder unnötigen Animationen im Grunddesign.
- Das folgende System beschreibt das helle Erscheinungsbild. Ein dunkles Erscheinungsbild muss gesondert ausgearbeitet und geprüft werden.

## 3. Farbpalette

Alle Werte sind sRGB-Hexwerte.

| Rolle | Name | Hexwert | CSS-Variable |
| --- | --- | --- | --- |
| Marke, Hauptbuttons | Stirwise Gold | `#F2A93B` | `--sw-gold` |
| Hauptbutton bei Mausberührung | Dunkleres Gold | `#E69A26` | `--sw-gold-hover` |
| Hauptbutton beim Drücken | Kräftiges Gold | `#D88A18` | `--sw-gold-active` |
| Hervorhebungsflächen | Helles Gold | `#FFF0D5` | `--sw-gold-soft` |
| Text auf goldenen Hervorhebungen | Warmes Braun | `#87530D` | `--sw-gold-text` |
| Seitenhintergrund | Warmes Offwhite | `#F7F6F0` | `--sw-bg` |
| Karten und Eingabefelder | Helles Porzellan | `#FFFDF8` | `--sw-surface` |
| Einstiegsbereich, Logo-Hintergrund | Creme | `#FFF8EB` | `--sw-cream` |
| Überschriften und Haupttext | Dunkles Waldgrün | `#25352D` | `--sw-ink` |
| Zusatzinformationen | Gedämpftes Graugrün | `#5F6B62` | `--sw-muted` |
| Links, Timer, Fortschritt | Kräutergrün | `#315441` | `--sw-green` |
| Grüne Aktion bei Mausberührung | Dunkleres Kräutergrün | `#254333` | `--sw-green-hover` |
| Timer- und Nebenaktionsflächen | Helles Grün | `#EAF1E9` | `--sw-green-soft` |
| Dekorative Trennlinien | Warmes Grau | `#DDDCD2` | `--sw-divider` |
| Begrenzung von Eingabefeldern | Graugrün | `#7D877B` | `--sw-input-border` |

### Statusfarben

| Status | Text und Icon | Hintergrund |
| --- | --- | --- |
| Erfolg | `#2F6849` | `#EAF3EC` |
| Hinweis | `#315D78` | `#EAF1F7` |
| Warnung | `#87530D` | `#FFF0D5` |
| Fehler | `#AD3831` | `#FBEDEA` |

Status immer zusätzlich durch Text oder ein Symbol vermitteln. Goldene Markenaktionen und Warnungen durch Beschriftung, Symbol und Kontext unterscheiden.

### Dunkles Erscheinungsbild (in der App verwendet)

Die Stirwise-App nutzt das dunkle Erscheinungsbild. Es übernimmt die Rollen der hellen Palette; die Werte sind für dunkle Flächen abgeleitet. Die CSS-Variablen behalten ihre Namen, damit Komponenten nach Rolle statt nach Farbwert gestaltet werden. Kontraste wie oben berechnet.

| Rolle | Hexwert | CSS-Variable | Kontrast |
| --- | --- | --- | --- |
| Marke, Hauptbuttons | `#F2A93B` | `--sw-gold` | 9,1:1 auf Hintergrund |
| Hauptbutton bei Mausberührung | `#F5B65A` | `--sw-gold-hover` | |
| Hauptbutton beim Drücken, Kontur goldener Buttons | `#D88A18` | `--sw-gold-active`, `--sw-gold-border` | |
| Schrift auf Gold | `#25352D` | `--sw-on-gold` | 6,5:1 auf Gold, 4,7:1 auf Aktivgold |
| Hervorhebungsflächen | `#3A2A10` | `--sw-gold-soft` | |
| Text auf goldenen Hervorhebungen, Zutaten im Schritt | `#F2C27A` | `--sw-gold-text` | 8,4:1 auf Hervorhebung |
| Seitenhintergrund | `#121614` | `--sw-bg` | |
| Karten, Leisten, Eingabefelder | `#1D2320` | `--sw-surface` | |
| Tipps, Bildplatzhalter | `#211E17` | `--sw-cream` | |
| Überschriften und Haupttext | `#F2F0E8` | `--sw-ink` | 16:1 auf Hintergrund |
| Zusatzinformationen | `#A9B3AA` | `--sw-muted` | 8,4:1 auf Hintergrund |
| Links, Timer, Fortschritt, Nebenbuttons | `#8CC4A0` | `--sw-green` | 9,1:1 auf Hintergrund |
| Grüne Aktion bei Mausberührung | `#A6D4B5` | `--sw-green-hover` | |
| Timer- und Nebenaktionsflächen | `#1E3328` | `--sw-green-soft` | Grün darauf 6,8:1 |
| Dekorative Trennlinien | `#343C37` | `--sw-divider` | |
| Begrenzung von Eingabefeldern | `#7D877B` | `--sw-input-border` | 4,3:1 auf Karte |
| Deaktiviert: Fläche, Text, Kontur | `#2A302C`, `#8A948B`, `#4A534D` | `--sw-disabled-*` | |

| Status | Text und Icon | Hintergrund |
| --- | --- | --- |
| Erfolg | `#7CC495` | `#1A2E22` |
| Hinweis | `#8BBBD9` | `#182A36` |
| Warnung | `#F2C27A` | `#3A2A10` |
| Fehler | `#FF8A80` | `#3A1D1B` |

Destruktive Buttons bleiben weiße Schrift auf `#AD3831` (Hover `#932F29`, 6,2:1), Variablen `--sw-error-fill` und `--sw-error-fill-hover`. Schatten: `0 4px 20px rgb(0 0 0 / 30%)`, erhöht `0 8px 28px rgb(0 0 0 / 45%)`. Browserleiste und Startbild (`theme-color`, Manifest) verwenden den Seitenhintergrund `#121614`.

Abweichend vom hellen Erscheinungsbild: Gold ist auf dunklem Grund auch für Text kontraststark, bleibt aber der Hauptaktion und Hervorhebungen vorbehalten. Grün übernimmt Text-Rollen in der hellen Variante `#8CC4A0`. Goldene Buttons erhalten eine Kontur in `#D88A18` statt Braun.

## 4. Kontrast und Zugänglichkeit

- Goldene Hauptbuttons erhalten dunkelgrüne Schrift (`#25352D`), keine weiße Schrift.
- Dunkelgrün auf Markengold erreicht etwa **6,47:1**. Weiß auf Markengold erreicht nur etwa **2:1** und reicht für normalen Text nicht aus.
- Die dunkle Schrift erreicht auf den vorgesehenen goldenen Hover- und Aktivfarben etwa **5,54:1** bzw. **4,66:1**.
- Weiß auf Kräutergrün erreicht etwa **8,48:1**.
- Graugrüner Zusatztext (`#5F6B62`) auf dem Seitenhintergrund erreicht etwa **5,15:1**.
- Kontraste wurden anhand der sRGB-Werte und der relativen Leuchtdichte berechnet. Die vollständige Oberfläche muss nach der Umsetzung zusätzlich geprüft werden.
- Gold nicht für kleine Texte oder alleinstehende funktionale Icons auf hellem Hintergrund verwenden. Dafür Dunkelgrün, Kräutergrün oder Braun verwenden.
- Goldene Buttons erhalten eine feine braune Kontur, damit ihre Begrenzung auf hellen Flächen deutlich sichtbar ist.
- Dezente Trennlinien sind dekorativ. Eingabefelder benötigen die kräftigere Begrenzungsfarbe `#7D877B`.
- Tastaturfokus: 3 px starke grüne Umrandung mit 3 px Abstand. In allen konkreten Komponenten sichtbar halten.
- Buttons und Eingabefelder mindestens 48 px hoch; interaktive Filterchips mindestens 44 px.
- Eingaben erhalten sichtbare Beschriftungen. Platzhalter ersetzen keine Beschriftung.
- Icon-Buttons erhalten einen zugänglichen Namen.
- Auswahl, Fehler, aktive Navigation und Fortschritt nicht ausschließlich durch Farbe vermitteln.
- Reduzierte Bewegung über `prefers-reduced-motion` berücksichtigen.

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
- Standard-Schatten: `0 4px 20px rgb(37 53 45 / 6%)`.
- Erhöhter Schatten für interaktive Karten: `0 8px 28px rgb(37 53 45 / 10%)`.
- Zurückhaltende Zustandswechsel: etwa **160 ms**.

## 7. Komponenten

### Hauptbutton

- Hintergrund: `#F2A93B`.
- Schrift: `#25352D`, halbfett.
- Kontur: 1 px `#87530D`.
- Hover: Hintergrund `#E69A26`.
- Gedrückt: Hintergrund `#D88A18`.
- Mindestens 48 px hoch; Innenabstand etwa 12 px vertikal und 20 px horizontal.
- Beispiele: „Kochen starten“, „Rezept speichern“.
- Pro Handlungskontext eine klar erkennbare Hauptaktion.

### Nebenbutton

- Transparenter Hintergrund.
- Grüne Schrift und grüne Kontur (`#315441`).
- Bei Mausberührung hellgrüner Hintergrund (`#EAF1E9`).

### Weitere Buttonzustände

- Grüne Variante: weißer Text auf `#315441`; Hover `#254333`.
- Destruktive Aktion: weißer Text auf `#AD3831`; Hover `#932F29`.
- Deaktiviert: Hintergrund `#E6E7DF`, Text `#5F6B62`, Kontur `#7D877B`.
- Deaktivierte Aktionen tatsächlich gegen Auslösung sperren. `aria-disabled` allein verhindert die Ausführung nicht.

### Navigation

- Aktiver Eintrag: hellgoldene Fläche, brauner Text, halbfett oder fett.
- Zusätzlich unterstreichen oder anderweitig sichtbar markieren.
- Aktuelle Seite semantisch mit `aria-current="page"` kennzeichnen.

### Rezeptkarten

- Porzellanfarbene Fläche mit dezenter grauer Kontur und weichem Schatten.
- Bildformat vorzugsweise **4:3**, mit `object-fit: cover`.
- Titel deutlich, Metadaten wie Dauer oder Portionen in Graugrün.
- Kategorien und kleine Kennzeichnungen als hellgoldene Chips mit brauner Schrift.
- Interaktive Karten erhalten einen sichtbaren Tastaturfokus.

### Formulare

- Porzellanfarbene Eingabefläche mit graugrüner Kontur.
- Dunkle Eingabeschrift, graugrüne Platzhalter.
- Labels oberhalb des Felds; Hilfstexte darunter.
- Fehler durch kräftigere rote Kontur und verständliche Fehlermeldung anzeigen; semantisch mit dem Feld verknüpfen.
- Fokus sichtbar grün umranden.

### Kochmodus

- Ein Arbeitsschritt steht im Mittelpunkt der Ansicht.
- Schritte klar nummerieren; beispielsweise „Schritt 3 von 8“ anzeigen.
- Anweisungen in 18–20 px mit großzügigem Zeilenabstand.
- Zutatenmengen und Zeiten fett hervorheben.
- Timer auf hellgrüner Fläche, mit grüner Kontur und großen dunkelgrünen Ziffern.
- Fortschrittsbalken grün auf einer hellen neutralen Spur; aktuellen Wert auch zugänglich beschriften.
- Gold für die nächste wichtige Aktion verwenden.
- Timerzustände wie laufend, pausiert und abgelaufen durch Text oder Symbole unterscheiden.
- Animationen zurückhaltend halten; keine ständig blinkenden Timer.

## 8. Icons und Bilder

- Funktionale Icons: einfache, abgerundete Linien, meist dunkelgrün.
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
- Auf hellen Flächen darf das Markenlogo goldfarben erscheinen. Für funktionale Bedienelemente gelten die Kontrastregeln aus Abschnitt 4.
- SVG-Pfade wurden aus dem freigegebenen PNG bereinigt und vektorisiert. Minimale Konturabweichungen durch die Glättung sind möglich.
- Die `currentColor`-Variante ist für einfarbige Darstellungen innerhalb der Anwendung vorgesehen.
- App-Icons haben einen deckenden cremefarbenen Hintergrund. Ecken nicht vorab abrunden; die Plattform übernimmt die Maskierung.
- Bei 16 px bleibt vor allem das S erkennbar. Ab 32 px tritt auch der Kochlöffel deutlicher hervor.

Die folgenden Pfade sind relativ zu dieser Markdown-Datei und beschreiben den bereitgestellten Exportordner, nicht die endgültige Struktur des App-Projekts:

| Datei oder Verzeichnis | Inhalt |
| --- | --- |
| `stirwise-web-design.css` | Designvariablen und grundlegende Komponentenstile |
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
<meta name="theme-color" content="#F2A93B">
```

## 10. Hinweise für die Umsetzung

1. Vorhandenes Framework, Komponenten und Projektkonventionen prüfen.
2. Die Farb- und Größenwerte zentral als Designvariablen anlegen. Die beiliegende CSS-Datei kann als Ausgangsbasis dienen.
3. Die CSS-Datei enthält globale Grundstile sowie Klassen mit dem Präfix `sw-`. Bei der Integration globale Regeln mit dem vorhandenen Stylesystem abstimmen, um unbeabsichtigte Änderungen zu vermeiden.
4. Logo und Icons in die Asset-Struktur des Projekts übernehmen; Manifest- und HTML-Pfade anpassen.
5. Markenclaim und ergänzende Beschreibung passend zum jeweiligen Kontext einsetzen.
6. Ansichten auf kleinen und großen Bildschirmen prüfen; horizontales Überlaufen vermeiden.
7. Tastaturbedienung, Fokus, Beschriftungen, Formularfehler und Kontraste in der fertigen Oberfläche prüfen.
8. Die vorhandenen Designvorgaben konsistent umsetzen. Zusätzliche Markenfarben oder neue Logoformen nur bei ausdrücklichem Änderungswunsch einführen.

Das Designsystem und die CSS-Datei sind Umsetzungsvorgaben und ein Ausgangspunkt. Sie ersetzen keine Prüfung der tatsächlich gerenderten Anwendung.
