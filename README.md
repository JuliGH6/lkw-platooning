# Lkw-Platooning

Wie viel Diesel könnten zwei bis fünf elektronisch gekoppelte Sattelzüge sparen, wenn sie bei 80 km/h mit 3 statt 50 Metern Abstand fahren? Welche Rolle spielt die Reihenfolge bei einer Notbremsung?

**Ausprobieren** · Repository herunterladen, ZIP entpacken und [index.html](index.html) im Browser öffnen. Die drei Rechner laufen lokal ohne Installation, Server oder externe Bibliotheken. Für die automatisierten Rechentests genügt `node model.test.js`.

**Sicherheit** · 3 m sind ein hypothetischer Versuchsfall. Bei 80 km/h müssen Lkw über 3,5 t auf deutschen Autobahnen regulär mindestens 50 m Abstand halten ([§ 4 Abs. 3 StVO](https://www.gesetze-im-internet.de/stvo_2013/__4.html)). Die Modelle bilden weder ein Fahrzeugsteuergerät noch einen Sicherheitsnachweis.

## Ergebnis für 100 km bei konstanten 80 km/h

| Lkw | Gesamt bei 50 m | Gesamt bei 3 m | Ersparnis je Lkw | Anteil am Verbrauch bei 50 m |
|---:|---:|---:|---:|---:|
| 2 | 50,5 l | 45,9 l | 2,3 l | 9,1 % |
| 3 | 74,3 l | 65,2 l | 3,0 l | 12,2 % |
| 4 | 97,6 l | 84,3 l | 3,3 l | 13,6 % |
| 5 | 120,6 l | 103,3 l | 3,5 l | 14,3 % |

Die fünf Fahrzeuge sparen rechnerisch zusammen 17,3 Liter. Die Größenordnung hängt stark von den angenommenen Luftwiderständen ab. Die letzten Dezimalstellen dienen zum Nachrechnen. Alle Differenzen und Summen werden vor dem Runden berechnet.

## Was die drei Rechner zeigen

1. **Kolonne** · Die mittleren Lkw profitieren vom Windschatten und vom erhöhten Druck am Heck durch den nächsten Lkw. Auch bei 50 m wirkt bereits Windschatten.
2. **Windschatten** · Der separate Zweiervergleich variiert Tempo und Abstand relativ zu 25 m. Bei hypothetischen 100 km/h ergibt sich für 25 auf 3 m eine Ersparnis von 3,2 l je Lkw. Für denselben Vergleich bei 80 km/h sind es 2,1 l.
3. **Bremsweg** · Die Position des schwächer bremsenden Lkw und die Entfernung zum Hindernis lassen sich ändern. Die Rechnung prüft eine notwendige geometrische Bedingung für das Anhalten.

### Vom Luftwiderstand zum Dieselverbrauch

Für jedes Fahrzeug berechnet [model.js](model.js) die Kräfte auf ebener Strecke bei Windstille. Die Geschwindigkeit v wird von km/h durch Division durch 3,6 in m/s umgerechnet.

- Luftwiderstand bei Alleinfahrt in Newton · F = 0,5 × Luftdichte × Widerstandsfläche × v²
- Rollwiderstand in Newton · R = Rollwiderstandsbeiwert × Masse × Erdbeschleunigung
- Bedarf an mechanischer Arbeit über 100 km in Joule · E = (R + f × F) × 100.000
- Diesel in Litern · V = E / (36.000.000 × 0,40)

Der Faktor f beschreibt den verbleibenden Anteil des Luftwiderstands gegenüber Alleinfahrt. Mit 40.000 kg, 9,81 m/s², 0,0052 Rollwiderstandsbeiwert, 1,225 kg/m³ Luftdichte und 5,6 m² Widerstandsfläche ergibt sich bei 80 km/h V ≈ 14,17 + 11,76 × f. Wir nehmen einen konstanten Gesamtwirkungsgrad von 40 % an. Nebenverbraucher, Kühlbedarf, Steigungen, Verkehr und Beschleunigung fehlen.

Grundlagen sind die [ICCT-Flottendaten, Tabelle 9 und Abschnitt zum Rollwiderstand](https://theicct.org/wp-content/uploads/2024/12/ID-243-%E2%80%93-EU-CO2-trucks_final2.pdf#page=31) und der [Energiegehalt von Diesel, 36 MJ/l](https://eur-lex.europa.eu/eli/dir/2009/33/oj/deu/pdf#page=8).

### Woher kommen die Faktoren?

| Abstand | Fahrzeuge | Faktoren ab der Spitze |
|---|---:|---|
| 50 m | 2–5 | 1,00 / 0,88 / 0,82 / 0,78 / 0,75, bis zur jeweiligen Anzahl |
| 3 m | 2 | 0,74 / 0,75 |
| 3 m | 3 | 0,74 / 0,55 / 0,64 |
| 3 m | 4 | 0,74 / 0,55 / 0,47 / 0,59 |
| 3 m | 5 | 0,74 / 0,56 / 0,47 / 0,43 / 0,56 |

Die Tabellen sind gerundete Eingaben des Modells. Die Anwendung führt keine eigene Strömungssimulation aus.

- **Zwei Fahrzeuge** · [Törnell, Abb. 4.4](https://research.chalmers.se/publication/524080/file/524080_Fulltext.pdf#page=47) liefert Windkanalwerte bei 3 m ohne Seitenwind und seitlichen Versatz. Beim hinteren Fahrzeug reichten die Kraftmessungen nur bis 5 m. Für größere Abstände ergänzen wir Modellwerte. [paar.js](paar.js) interpoliert linear zwischen den Stützstellen.
- **50 m** · Vereinfachte Übertragung des [Nachlaufmodells von McAuliffe, Gleichungen 8–12](https://saemobilus.sae.org/downloads/articles/2024-01-2548/Full%20Text%20PDF#page=6) auf 16,5 m lange und 4 m hohe Frontlenker. Für entfernte Vorgänger reichen die effektiven Entfernungen über den untersuchten Bereich hinaus. Diese Faktoren sind besonders unsicher.
- **Drei bis fünf Fahrzeuge bei 3 m** · Für die Folgefahrzeuge übertragen wir die relativen Positionseffekte aus [Liang et al., Abb. 13](https://www.mdpi.com/1996-1073/17/24/6383) auf den Zweierwert 0,75. Dazu interpolieren wir die abgelesenen Werte zwischen 0,125 und 0,25 Fahrzeuglängen für 3/16,5 Fahrzeuglängen. Beispiel für Position 3 von 5 ≈ 0,75 × 0,435 / 0,695 ≈ 0,47. Die Studie verwendet eine andere Fahrzeuggeometrie und in dieser Abbildung 90 km/h. Die Übertragung ist eine Hypothese. Eine direkte Messung dieser Fünferkolonne steht aus.

### Bremsen und Koppeln

Bei konstanter Verzögerung a ist der kürzeste Bremsweg s = v² / (2a). Bei 80 km/h und angenommenen 6 bzw. 5 m/s² sind das 41,2 bzw. 49,4 m. Steht ein Hindernis 45 m vor der Spitze, hat der zweite Lkw selbst bei vollständigem Aufbrauchen der Lücke höchstens 48 m. Ihm fehlen 1,4 m, wenn er 49,4 m braucht.

Für Position i ab 1 mit 3 m Lücke ist die geometrische Untergrenze für den freien Weg an der Spitze das Maximum aller Werte sᵢ − 3 × (i − 1). Die Rechnung setzt sofortigen, gleichzeitigen Bremsbeginn voraus und betrachtet nur Endpositionen. Sie kann weder Zwischenkollisionen noch Funkfehler, unterschiedliche Bremsaufbauzeiten oder Änderungen der Haftung ausschließen.

Eine [WABCO-Patentanmeldung, Ansprüche 6–8](https://patents.google.com/patent/WO2020025243A1/en) beschreibt eine Anpassung der Bremsverzögerung bei schrumpfender Lücke. [ENSEMBLE, S. 33–35 und 56–58](https://publications.tno.nl/publication/34640453/jztJl9/willemsen-2022-V2.pdf#page=56) beschreibt die Kommunikation beim Beitritt und das Aufteilen der Gruppe beim Ausscheren. Beides sind hier Forschungsansätze. Der Rechner steuert keine Bremsen.

## Was im Straßenverkehr übrig bleibt

- [EDDI auf der A9, S. 6](https://www.deutschebahn.com/resource/blob/6860040/3227eac8b688106dc68e9292f4a173e9/Platooning_EDDI_Projektbericht_10052019_DE-data.pdf#page=6) berichtete rund 1,3 % vorne und 3–4 % hinten gegenüber einem Referenzfahrzeug. Die Abstände waren größer als 3 m.
- [HelmUK](https://nationalhighways.co.uk/media/ggcjaat5/helmuk-final-report.pdf) maß bei drei Fahrzeugen 0,5 % gegenüber einer Kolonne mit Abstandsregeltempomat. Der Unterschied war statistisch nicht signifikant. Die Gruppe konnte nur während 53,5 % der Fahrzeit gekoppelt bleiben.
- [ENSEMBLE](https://cordis.europa.eu/project/id/769115/reporting) demonstrierte herstellerübergreifende Assistenz. Die wirtschaftliche Perspektive für Flotten sah das Projekt vor allem bei fahrerlosen Folgefahrzeugen.

Die Referenzfahrten und Abstände unterscheiden sich. Für eine Wirtschaftlichkeitsrechnung müssten zusätzlich das Warten auf Partner, Auflösen und Wiederbeschleunigen, die Technik sowie der tatsächlich gemeinsam gefahrene Streckenanteil einfließen.
