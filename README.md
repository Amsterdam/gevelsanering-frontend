# Gevelsanering Frontend

## Saneringsprojecten

De pagina `/saneringsprojecten` toont projecten uit
`GET /api/v1/saneringsprojecten/`. Het naamfilter gebruikt de API-parameter `naam`;
de filterwaarde en pagina blijven bewaard in de URL (`naam` en `pagina`).

Start de frontend met `npm start`. De API-basis-URL komt uit `VITE_API_URL` in
`.env.development` (`http://localhost:8080/api/v1/`, inclusief afsluitende slash).
De browser benadert de backend rechtstreeks; de backend moet daarom CORS-verzoeken
vanaf de frontend toestaan. Stel voor een productiebuild `VITE_API_URL` in op de
API-basis-URL van die omgeving.
