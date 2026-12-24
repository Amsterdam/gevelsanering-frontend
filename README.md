# Gevelsanering Frontend

## Saneringsprojecten

De pagina `/saneringsprojecten` toont projecten uit
`GET /api/v1/saneringsprojecten/`, met naam, aantal
uitvoeringsprojecten (`num_uitvoeringsprojecten`) en aantal adressen
(`num_adressen`).
Zoeken gebruikt de API-parameter `naam` en gebeurt tijdens het typen, na een korte
pauze. De zoekterm, de pagina en het aantal items per pagina blijven bewaard in de
URL (`zoekterm`, `pagina` en `perPagina`).

Klik op 'Projectdetails' om `/saneringsprojecten/:id` te openen. De pagina
opent op het tabblad 'Adressen'. Het tabblad 'Contactpersoon' toont de
contactgegevens. Het tabblad 'Uitvoeringsprojecten' toont de
uitvoeringsprojecten binnen het
saneringsproject uit `GET /api/v1/saneringsprojecten/{id}/uitvoeringsprojecten/`,
met naam en aantal adressen (`num_adressen`). Contactpersonen staan niet in de
projectlijsten. De paginering van deze lijst
(`uitvoeringspagina`) blijft bewaard in de URL.

Het tabblad 'Adressen' toont de adressen uit
`GET /api/v1/saneringsprojecten/{id}/adressen/` met per adres de straat met
huisnummer, de postcode, de stad en de status uit de API.
De adressenlijst is gepagineerd; het paginanummer staat in de URL (`pagina`).
Zoeken op straatnaam of postcode (`zoekterm`, in de API `zoek`) staat boven de lijst
en blijft, net als het aantal items per pagina (`perPagina`), bewaard in de URL. Zoeken
vindt gedeeltelijke overeenkomsten zonder op hoofdletters te letten. Na zoeken begint
de lijst weer op pagina 1.

Het actieve tabblad (`tab`) blijft bewaard in de URL. De zoekterm en
paginanummers blijven behouden bij wisselen van tabblad.

De knop 'Uitvoeringsproject aanmaken' op dat tabblad opent
`/saneringsprojecten/:id/uitvoeringsprojecten/nieuw`. Het formulier heeft twee stappen:
een naam en minimaal één adres uit het saneringsproject. De stap staat in de URL
(`stap`). Pas na de tweede stap slaat het op met
`POST /api/v1/saneringsprojecten/{id}/uitvoeringsprojecten/`.

Klik op 'Projectdetails' bij een uitvoeringsproject om
`/saneringsprojecten/:id/uitvoeringsprojecten/:uitvoeringsprojectId` te openen.
Deze detailpagina toont alle uitvoeringsadressen, verdeeld over pagina's, uit
`GET /api/v1/uitvoeringsprojecten/{id}/adressen/`. De status per rij is de status
van het uitvoeringsadres, niet die van het bijbehorende saneringsadres.

De knop 'Wijzigen' op die pagina opent
`/saneringsprojecten/:id/uitvoeringsprojecten/:uitvoeringsprojectId/wijzigen`. Daar
wijzig je de naam en vink je adressen van het saneringsproject aan of uit. Opslaan gaat
met `PATCH /api/v1/uitvoeringsprojecten/{id}/`; adressen die blijven, houden hun status.

Start de frontend met `npm start`. De API-basis-URL komt uit `VITE_API_URL` in
`.env.development` (`http://localhost:8080/api/v1/`, inclusief afsluitende slash).
De browser benadert de backend rechtstreeks; de backend moet daarom CORS-verzoeken
vanaf de frontend toestaan. Stel voor een productiebuild `VITE_API_URL` in op de
API-basis-URL van die omgeving. `VITE_ENVIRONMENT_SHORT` (bijvoorbeeld `LOCAL` of
`ACC`) staat achter de naam in de header; laat hem weg in productie.
