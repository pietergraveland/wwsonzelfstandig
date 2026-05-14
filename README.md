# WWS Huurprijscalculator Onzelfstandige Woonruimte

Nieuwe React/TypeScript webapp voor het berekenen van de maximale kale huurprijs van een onzelfstandige woonruimte.

De app gebruikt:

- de WWS-rubrieken voor onzelfstandige woonruimte;
- afronding per rubriek op kwartpunten;
- afronding van het puntentotaal op hele punten;
- de maximale huurprijsgrenzen uit `Maximale huurprijsgrenzen onzelfstandige woningen per 1 januari 2026.xlsx`.

## Gebruik

```bash
npm run dev
npm run build
```

Open daarna de lokale Vite-URL die in de terminal verschijnt.

## Invoer

De calculator rekent automatisch met oppervlakte, gedeelde voorzieningen, verwarming/koeling, keuken, sanitair en buitenruimte. Rubrieken die sterk afhankelijk zijn van beleidsboekdetails of externe gegevens, zoals energieprestatie, WOZ, renovatie, monumenten en overige posten, kunnen handmatig als punten worden ingevoerd.

## Bronnen

- Beleidsboek woningwaardering onzelfstandige woonruimte, januari 2026.
- Maximale huurprijsgrenzen onzelfstandige woningen per 1 januari 2026.
