# AGENTS.md

Instructies voor AI-codeerassistenten die in deze repo werken.

Gevelsanering is de applicatie van de gemeente Amsterdam (Wonen) voor het uitvoeren van werkzaamheden aan gevels: projecten aanmaken met een lijst adressen, deze afhandelen met de Camunda-workflow.

## Stack

Dezelfde stack als `zaken-frontend`: Vite, TypeScript, React 19, Amsterdam Design System (`@amsterdam/design-system-*`), CSS Modules, TanStack Query, react-hook-form + `@amsterdam/ee-ads-rhf` en React Router (`createBrowserRouter`). Het design volgt `zaken-frontend` en `zwd-frontend`; die laatste gebruikt geen TanStack Query, dus neem de API-laag over van `zaken-frontend`.

- **Eerst een voorbeeld, dan uitrollen.** Elke nieuwe soort wijziging begint met één pilot (één hook, component of pagina) die getest en goedgekeurd wordt. Voer een patroon nooit in één keer door de hele codebase door.
- Kijk voor een nieuw onderdeel eerst of het Amsterdam Design System het al heeft, en daarna of `zaken-frontend` of `zwd-frontend` er een voorbeeld van heeft. Verschillen die twee, volg dan de afspraken hieronder.
- **Namen in de code zijn Engels** (`page`, `pageSize`). Nederlands zijn alleen de teksten in de interface, de paden en parameters in de URL (`pagina`, `perPagina`), de velden van de API (`naam`, `num_adressen`) en de begrippen uit het domein (`saneringsproject`, `uitvoeringsproject`).
- Imports gebruiken de `@/`-alias voor `src/` (`@/components/...`, `@/api/hooks`).

## Structuur

De app is in opbouw. Een aantal onderdelen hieronder bestaat nog niet en komt nog, onder andere `FormDialog`, `RequirePermissions`, `useApiFetch`, de query keys, `src/types` en de Hulp-pagina. Heb je er een nodig, neem dan `zaken-frontend` als voorbeeld.

- `src/api`: de hooks voor de API (TanStack Query) per onderwerp in `src/api/hooks` (importeer ze uit `@/api/hooks`), de query keys en `useApiFetch`.
- `src/components`: gedeelde componenten (mappen met een hoofdletter, zoals `Table`, `FormPage`, `FormDialog`, `DefaultLayout`) en de componenten van één onderdeel van de app (mappen met een kleine letter, zoals `case`, `cases`, `addresses`, `tasks`).
- `src/pages`: de pagina's, per onderdeel van de app.
- `src/router`: de routes (`routes.tsx`), de rechten per route (`RequirePermissions`) en de titel van het tabblad. Een paginatest importeert `@/router/routes`: de routes geven hun titels door aan de breadcrumbs en de titel van het tabblad (`setRoutes` in `routeTitles.ts`). Importeer `routes.tsx` niet vanuit iets wat een pagina gebruikt: die kring laat Vite bij elke wijziging de hele pagina verversen.
- Tests staan in een map `__tests__` naast de code die ze testen.
- `src/config`, `src/hooks`, `src/shared`, `src/styles`, `src/types`: instellingen, gedeelde hooks, functies en constanten zonder React, globale stijlen en eigen types.

## Regels

### Dependencies

- Voeg geen nieuwe dependencies toe zonder expliciete toestemming. Los het eerst op met wat er al is.
- Is een nieuwe dependency echt nodig, leg dan uit waarom en welke alternatieven je hebt overwogen.

### Afspraken over de interface

- **Meldingen:** een geslaagde actie en een mislukt request geven een toast (`src/components/toasts`); voor een mislukt request gebeurt dat vanzelf in `src/api/queryClient.ts`. Op de pagina staat dan alleen een gewone regel tekst op de plek van de gegevens, zodat het niet lijkt alsof er niets is. Een ADS-`Alert` is voor informatie en voor fouten in een formulier. Toont een pagina een fout zelf in een `Alert`, zet de toast dan uit met `meta: { globalErrorToast: false }`.
- **Tabellen:** gebruik het gedeelde `Table`. Rijen zijn niet klikbaar: de laatste kolom heeft een link "Zaakdetails" (ADS `StandaloneLink`) met een uniek `aria-label`. Sorteren gaat via een apart veld "Sorteren op", niet via de kolomkop.
- **Filters:** staan boven de tabel (`src/components/filters`) en in de URL, met Nederlandse namen voor parameters en waarden. Vaste namen: `zoekterm` voor de zoekbalk (ook als de API het anders noemt), `pagina`, `perPagina` en `tab` voor het actieve tabblad.
- **Formulieren:** slaan direct op, zonder bevestigingsscherm. Een pagina gebruikt `FormPage` (bij een zaak `case/CaseFormPage`), een venster `FormDialog`.
- **Validatie:** op een pagina blijft de verzendknop aan en staat de `InvalidFormAlert` onder de paginatitel (uitzondering: kies je alleen iets uit een lijst, dan verschijnt de knop pas als er iets gekozen is); in een venster is de knop uit zolang het formulier ongeldig is. Gebruik `mapErrorsToAlert` uit `@/shared/mapErrorsToAlert`, niet die uit `ee-ads-rhf`.
- **Velden:** in een venster krijgt elk veld `inFieldSet`. Een voorwaardelijk veld gebruikt `shouldShow`, niet `{voorwaarde && ...}`. Kan een lijst lang worden, gebruik dan een keuzelijst in plaats van keuzerondjes.
- **Layout:** gebruik de layoutcomponenten van ADS (`Grid`, `Column`, `Row`) in plaats van eigen CSS.
- **Na een mutatie:** werk de cache bij voor wat de wijziging toont, in plaats van alles opnieuw op te halen.

### Hulp-pagina

De Hulp-pagina (`src/components/help/HelpContent`: `HelpContact.tsx` voor het tabblad Contact, `HelpExplanation.tsx` voor het tabblad Uitleg) beschrijft hoe je de applicatie gebruikt, niet elke knop.

- Werk de tekst bij als een wijziging iets wat er staat onjuist maakt.
- Voeg alleen iets toe bij een nieuwe werkwijze of een onderdeel dat niet voor zich spreekt. Een knop met een duidelijke naam of een bekend icoon hoort er niet bij.
- Twijfel je, voeg dan niets toe en noem het in je samenvatting.

### Controleren

Voor elke wijziging: `npm run typecheck`, `npm run lint` en `npm test` moeten slagen.
