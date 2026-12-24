import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react"
import { createMemoryRouter, RouterProvider } from "react-router"
import type { components } from "@/__generated__/apiSchema"
import { ToastProvider } from "@/components/toasts/ToastProvider"
import { routes } from "@/router/routes"

const fetchMock = vi.fn<typeof fetch>()
let client: QueryClient
let router: ReturnType<typeof createMemoryRouter>

const uitvoeringsProject = {
  id: 101,
  naam: "Uitvoering Centrum",
  num_adressen: 21,
  saneringsproject: 1,
  sanerings_adres_ids: [1, 2],
} satisfies components["schemas"]["UitvoeringsProjectDetail"]

const uitvoeringsAdres = (
  id: number,
  number: number,
  status: string,
  address: Partial<components["schemas"]["ProjectAddress"]> = {},
): components["schemas"]["UitvoeringsAdres"] => ({
  id,
  uitvoerings_project: 101,
  status,
  sanerings_adres: {
    id,
    sanerings_project: 1,
    status: "Saneringsstatus",
    adres: {
      id,
      full_address: `Dam ${number}, 1012JS Amsterdam`,
      bag_id: String(id),
      street_name: "Dam",
      number,
      suffix_letter: null,
      suffix: null,
      postal_code: "1012JS",
      city: "Amsterdam",
      lat: null,
      lng: null,
      ...address,
    },
  },
})

const adresList = (
  results: components["schemas"]["UitvoeringsAdres"][],
  count = results.length,
) => Response.json({ count, results, next: null, previous: null })

function renderPage(path = "/saneringsprojecten/1/uitvoeringsprojecten/101") {
  client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  router = createMemoryRouter(routes, { initialEntries: [path] })

  render(
    <QueryClientProvider client={client}>
      <ToastProvider>
        <RouterProvider router={router} />
      </ToastProvider>
    </QueryClientProvider>,
  )
}

beforeEach(() => {
  fetchMock.mockReset()
  vi.stubGlobal("fetch", fetchMock)
  vi.stubEnv("VITE_API_URL", "https://api.example.test/api/v1/")
})

afterEach(() => {
  cleanup()
  router.dispose()
  client.clear()
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
})

it("opens an uitvoeringsproject from its list and paginates its addresses with their own statuses", async () => {
  fetchMock.mockImplementation(async (input) => {
    const url = new URL(String(input))
    switch (url.pathname) {
      case "/api/v1/saneringsprojecten/1/":
        return Response.json({ id: 1, naam: "Centrum", num_adressen: 42 })
      case "/api/v1/saneringsprojecten/1/uitvoeringsprojecten/":
        return Response.json({ count: 21, results: [uitvoeringsProject] })
      case "/api/v1/uitvoeringsprojecten/101/":
        return Response.json(uitvoeringsProject)
      case "/api/v1/uitvoeringsprojecten/101/adressen/":
        return url.searchParams.get("offset") === "0"
          ? adresList(
              [
                uitvoeringsAdres(1, 1, "In uitvoering"),
                uitvoeringsAdres(2, 2, "Gepland", {
                  suffix_letter: "A",
                  suffix: "1",
                }),
              ],
              21,
            )
          : adresList([uitvoeringsAdres(21, 21, "Afgerond")], 21)
      default:
        throw new Error(`Unexpected request: ${url}`)
    }
  })
  const parentSearch =
    "?tab=uitvoeringsprojecten&uitvoeringspagina=2&zoekterm=Dam&status=Nieuw&pagina=3"
  renderPage(`/saneringsprojecten/1${parentSearch}`)

  fireEvent.click(
    await screen.findByRole("link", {
      name: "Projectdetails van Uitvoering Centrum (uitvoeringsproject 101)",
    }),
  )
  expect(screen.getByText("Uitvoeringsproject laden...")).toBeTruthy()
  expect(router.state.location.pathname).toBe(
    "/saneringsprojecten/1/uitvoeringsprojecten/101",
  )
  expect(router.state.location.search).toBe("")
  const table = await screen.findByRole("table", {
    name: "Uitvoeringsadressen",
  })
  expect(
    screen.getByRole("heading", {
      name: "Uitvoeringsproject Uitvoering Centrum",
      level: 1,
    }),
  ).toBeTruthy()
  expect(
    await within(table).findByRole("row", {
      name: "Dam 1 1012JS Amsterdam In uitvoering",
    }),
  ).toBeTruthy()
  expect(
    within(table).getByRole("row", {
      name: "Dam 2A-1 1012JS Amsterdam Gepland",
    }),
  ).toBeTruthy()
  expect(
    within(table)
      .getAllByRole("columnheader")
      .map((cell) => cell.textContent),
  ).toEqual(["Straat", "Postcode", "Stad", "Status"])
  expect(
    screen.getByRole("heading", { name: "Uitvoeringsadressen (21)", level: 2 }),
  ).toBeTruthy()
  expect(screen.queryByText("Saneringsstatus")).toBeNull()
  expect(fetchMock).toHaveBeenLastCalledWith(
    "https://api.example.test/api/v1/uitvoeringsprojecten/101/adressen/?limit=20&offset=0",
    expect.not.objectContaining({ signal: expect.anything() }),
  )

  fireEvent.click(
    within(
      screen.getByRole("navigation", { name: "Uitvoeringsadressen" }),
    ).getByRole("link", { name: "Volgende pagina" }),
  )
  expect(await screen.findByText("Dam 21")).toBeTruthy()
  expect(screen.getByText("Afgerond")).toBeTruthy()
  expect(screen.queryByText("Dam 1")).toBeNull()
  expect(router.state.location.search).toBe("?pagina=2")
  expect(fetchMock).toHaveBeenLastCalledWith(
    "https://api.example.test/api/v1/uitvoeringsprojecten/101/adressen/?limit=20&offset=20",
    expect.anything(),
  )

  await act(() => router.navigate(-1))
  await screen.findByText("Dam 1")
  await act(() => router.navigate(-1))
  await screen.findByRole("link", {
    name: "Projectdetails van Uitvoering Centrum (uitvoeringsproject 101)",
  })
  expect(router.state.location.search).toBe(parentSearch)
  expect(
    screen
      .getByRole("link", { name: "Uitvoeringsprojecten" })
      .getAttribute("aria-current"),
  ).toBe("page")
})

it("supports a direct detail URL and shows an empty state when there are no uitvoeringsadressen", async () => {
  fetchMock
    .mockResolvedValueOnce(Response.json(uitvoeringsProject))
    .mockResolvedValueOnce(adresList([]))
  renderPage()

  expect(
    await screen.findByText(
      "Geen uitvoeringsadressen gevonden in dit uitvoeringsproject.",
    ),
  ).toBeTruthy()
  expect(
    screen.queryByRole("navigation", { name: "Uitvoeringsadressen" }),
  ).toBeNull()
  expect(fetchMock).toHaveBeenNthCalledWith(
    1,
    "https://api.example.test/api/v1/uitvoeringsprojecten/101/",
    expect.anything(),
  )
})

it("says that the uitvoeringsproject could not load, without requesting its addresses", async () => {
  fetchMock.mockResolvedValueOnce(new Response(null, { status: 500 }))
  renderPage()

  expect(
    await screen.findByText("Het uitvoeringsproject kon niet worden geladen."),
  ).toBeTruthy()
  expect(screen.queryByRole("alert")).toBeNull()
  expect(fetchMock).toHaveBeenCalledTimes(1)
})

it("keeps the project heading visible when loading addresses fails", async () => {
  fetchMock
    .mockResolvedValueOnce(Response.json(uitvoeringsProject))
    .mockRejectedValueOnce(new TypeError("Failed to fetch"))
  renderPage()

  expect(
    await screen.findByText(
      "De uitvoeringsadressen konden niet worden geladen.",
    ),
  ).toBeTruthy()
  expect(
    screen.getByRole("heading", {
      name: "Uitvoeringsproject Uitvoering Centrum",
      level: 1,
    }),
  ).toBeTruthy()
  expect(screen.queryByRole("alert")).toBeNull()
})

it.each([
  "/saneringsprojecten/ongeldig/uitvoeringsprojecten/101",
  "/saneringsprojecten/1/uitvoeringsprojecten/0",
])("does not request the API for invalid route %s", (path) => {
  renderPage(path)

  expect(screen.getByRole("heading", { name: /^404/ })).toBeTruthy()
  expect(fetchMock).not.toHaveBeenCalled()
})

it("does not show addresses for an uitvoeringsproject belonging to another saneringsproject", async () => {
  fetchMock.mockResolvedValueOnce(
    Response.json({ ...uitvoeringsProject, saneringsproject: 2 }),
  )
  renderPage()

  expect(await screen.findByRole("heading", { name: /^404/ })).toBeTruthy()
  expect(fetchMock).toHaveBeenCalledTimes(1)
})
