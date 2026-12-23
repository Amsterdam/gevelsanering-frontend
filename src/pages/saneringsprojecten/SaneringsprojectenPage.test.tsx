import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react"
import { createMemoryRouter, RouterProvider } from "react-router"
import { routes } from "@/router/routes"
import type { components } from "@/__generated__/apiSchema"

const fetchMock = vi.fn<typeof fetch>()
let client: QueryClient
let router: ReturnType<typeof createMemoryRouter>

const projectList = (
  results: components["schemas"]["SaneringsProject"][],
  count = results.length,
) => Response.json({ count, results, next: null, previous: null })

const projectDetails = {
  id: 1,
  naam: "Centrum",
  num_adressen: 42,
  num_uitvoeringsprojecten: 3,
  contactpersoon: {
    id: 10,
    voornaam: "Anna",
    achternaam: "de Vries",
    email: "anna@example.nl",
    telefoon: "0201234567",
    rol: "Projectleider",
  },
} satisfies components["schemas"]["SaneringsProject"]

const addressList = (
  results: components["schemas"]["SaneringsAdres"][],
  count = results.length,
) => Response.json({ count, results, next: null, previous: null })

const uitvoeringsProjectList = (
  results: components["schemas"]["UitvoeringsProject"][],
  count = results.length,
) => Response.json({ count, results, next: null, previous: null })

const projectAddress = (
  id: number,
  fullAddress: string,
  status: string,
): components["schemas"]["SaneringsAdres"] => ({
  id,
  sanerings_project: 1,
  status,
  adres: {
    id,
    full_address: fullAddress,
    bag_id: String(id),
    street_name: null,
    number: null,
    suffix_letter: null,
    suffix: null,
    postal_code: null,
    city: null,
    lat: null,
    lng: null,
  },
})

function renderPage(path = "/saneringsprojecten") {
  client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  router = createMemoryRouter(routes, { initialEntries: [path] })

  render(
    <QueryClientProvider client={client}>
      <RouterProvider router={router} />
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

it("shows project names and address counts, including zero, without contact persons", async () => {
  let resolveResponse!: (response: Response) => void
  fetchMock.mockReturnValueOnce(
    new Promise((resolve) => {
      resolveResponse = resolve
    }),
  )
  renderPage()

  expect(screen.getByRole("status").textContent).toContain("laden")
  expect(
    screen.getByRole("heading", { name: "Saneringsprojecten", level: 1 }),
  ).toBeTruthy()
  expect(fetchMock).toHaveBeenCalledWith(
    "https://api.example.test/api/v1/saneringsprojecten/?limit=25&offset=0",
    expect.objectContaining({ signal: expect.any(AbortSignal) }),
  )

  resolveResponse(
    projectList([
      projectDetails,
      { id: 2, naam: "Noord", num_adressen: 0, num_uitvoeringsprojecten: 0 },
    ]),
  )

  const table = await screen.findByRole("table", {
    name: "Saneringsprojecten",
  })
  expect(
    await within(table).findByRole("row", {
      name: "Centrum 3 42 Projectdetails van Centrum (project 1)",
    }),
  ).toBeTruthy()
  expect(
    within(table).getByRole("row", {
      name: "Noord 0 0 Projectdetails van Noord (project 2)",
    }),
  ).toBeTruthy()
  expect(
    screen.getByRole("heading", { name: "Saneringsprojecten (2)", level: 1 }),
  ).toBeTruthy()
  expect(within(table).queryByText("Anna de Vries")).toBeNull()
  expect(within(table).queryByText("Niet opgegeven")).toBeNull()
  expect(
    within(table)
      .getAllByRole("columnheader")
      .map((cell) => cell.textContent),
  ).toEqual([
    "Naam",
    "Aantal uitvoeringsprojecten",
    "Aantal adressen",
    "Details",
  ])
  expect(
    within(table)
      .getByRole("link", { name: "Projectdetails van Centrum (project 1)" })
      .getAttribute("href"),
  ).toBe("/saneringsprojecten/1")
  expect(screen.queryByRole("status")).toBeNull()
})

const searchField = () =>
  screen.getByRole<HTMLInputElement>("searchbox", { name: /Zoek/ })

const mockProjectPages = () =>
  fetchMock.mockImplementation(async (input) => {
    const url = new URL(String(input), "http://localhost")
    const naam = url.searchParams.get("naam") ?? "Alle projecten"
    const offset = Number(url.searchParams.get("offset"))
    return projectList(
      [
        {
          id: offset + 1,
          naam: `${naam} ${offset}`,
          num_adressen: 5,
          num_uitvoeringsprojecten: 1,
        },
      ],
      60,
    )
  })

it("keeps the search in the pagination and goes back to page 1 on a new search", async () => {
  mockProjectPages()
  renderPage("/saneringsprojecten?zoekterm=Oost&pagina=2")

  expect(await screen.findByText("Oost 25")).toBeTruthy()
  expect(searchField().value).toBe("Oost")
  const pageThree = within(
    screen.getByRole("navigation", { name: "Saneringsprojecten" }),
  ).getByRole("link", { name: /Ga naar pagina\s*3/ })
  expect(pageThree.getAttribute("href")).toBe(
    "/saneringsprojecten?zoekterm=Oost&pagina=3",
  )
  fireEvent.click(pageThree)
  expect(await screen.findByText("Oost 50")).toBeTruthy()

  fireEvent.change(searchField(), { target: { value: "  Zuid & West  " } })
  fireEvent.click(screen.getByRole("button", { name: "Zoeken" }))

  expect(await screen.findByText("Zuid & West 0")).toBeTruthy()
  expect(router.state.location.search).toBe("?zoekterm=Zuid+%26+West")
  expect(fetchMock).toHaveBeenLastCalledWith(
    "https://api.example.test/api/v1/saneringsprojecten/?limit=25&offset=0&naam=Zuid+%26+West",
    expect.anything(),
  )

  // The search replaced page 3 in the history.
  await act(() => router.navigate(-1))
  expect(await screen.findByText("Oost 25")).toBeTruthy()
  expect(searchField().value).toBe("Oost")
})

it("searches while typing, without losing a page size chosen in the meantime", async () => {
  mockProjectPages()
  renderPage()
  await screen.findByText("Alle projecten 0")

  fireEvent.change(searchField(), { target: { value: "Noord" } })
  expect(router.state.location.search).toBe("")
  fireEvent.change(screen.getByRole("combobox", { name: "Items per pagina" }), {
    target: { value: "10" },
  })

  expect(
    await screen.findByText("Noord 0", undefined, { timeout: 2000 }),
  ).toBeTruthy()
  expect(router.state.location.search).toBe("?perPagina=10&zoekterm=Noord")
  expect(fetchMock).toHaveBeenLastCalledWith(
    "https://api.example.test/api/v1/saneringsprojecten/?limit=10&offset=0&naam=Noord",
    expect.anything(),
  )
})

it("clears the search and keeps the page size", async () => {
  mockProjectPages()
  renderPage("/saneringsprojecten?zoekterm=Oost&perPagina=10&pagina=2")
  await screen.findByText("Oost 10")

  fireEvent.click(screen.getByRole("button", { name: "Wis alle filters" }))

  expect(await screen.findByText("Alle projecten 0")).toBeTruthy()
  expect(searchField().value).toBe("")
  expect(router.state.location.search).toBe("?perPagina=10")
  expect(screen.queryByRole("button", { name: "Wis alle filters" })).toBeNull()
})

it("shows an empty state when no projects match the name", async () => {
  fetchMock.mockResolvedValue(projectList([]))
  renderPage("/saneringsprojecten?zoekterm=Onbekend")

  expect(
    await screen.findByText(
      "Er zijn geen saneringsprojecten gevonden voor de gekozen filters.",
    ),
  ).toBeTruthy()
  expect(
    screen.queryByRole("navigation", { name: "Saneringsprojecten" }),
  ).toBeNull()
})

it.each(["http", "network"])(
  "shows a single error and allows retrying after a %s failure",
  async (failure) => {
    if (failure === "http") {
      fetchMock.mockResolvedValueOnce(new Response(null, { status: 500 }))
    } else {
      fetchMock.mockRejectedValueOnce(new TypeError("Failed to fetch"))
    }
    fetchMock.mockResolvedValue(projectList([projectDetails]))
    renderPage()

    await screen.findByRole("alert")
    expect(screen.getAllByRole("alert")).toHaveLength(1)
    expect(screen.queryByText(/geen saneringsprojecten/)).toBeNull()
    fireEvent.click(screen.getByRole("button", { name: "Opnieuw proberen" }))

    expect(await screen.findByText("Centrum")).toBeTruthy()
    await waitFor(() => expect(screen.queryByRole("alert")).toBeNull())
  },
)

it("opens project details with contact information and paginated address statuses", async () => {
  fetchMock.mockImplementation(async (input) => {
    const url = new URL(String(input))
    switch (url.pathname) {
      case "/api/v1/saneringsprojecten/":
        return projectList([
          projectDetails,
          {
            id: 2,
            naam: "Centrum",
            num_adressen: 0,
            num_uitvoeringsprojecten: 0,
          },
        ])
      case "/api/v1/saneringsprojecten/1/":
        return Response.json(projectDetails)
      case "/api/v1/saneringsprojecten/1/uitvoeringsprojecten/":
        return uitvoeringsProjectList([])
      case "/api/v1/saneringsprojecten/1/adressen/":
        return url.searchParams.get("offset") === "0"
          ? addressList(
              [
                projectAddress(1, "Dam 1, 1012JS Amsterdam", "In behandeling"),
                projectAddress(2, "Dam 2, 1012JS Amsterdam", "Nieuw"),
              ],
              26,
            )
          : addressList(
              [projectAddress(26, "Dam 26, 1012JS Amsterdam", "Afgerond")],
              26,
            )
      default:
        throw new Error(`Unexpected request: ${url}`)
    }
  })
  renderPage("/saneringsprojecten?zoekterm=Centrum")

  const detailsLink = await screen.findByRole("link", {
    name: "Projectdetails van Centrum (project 1)",
  })
  expect(
    screen.getByRole("link", {
      name: "Projectdetails van Centrum (project 2)",
    }),
  ).toBeTruthy()
  fireEvent.click(detailsLink)
  expect(screen.getByText("Project laden...")).toBeTruthy()

  expect(
    await screen.findByRole("heading", { name: "Centrum", level: 1 }),
  ).toBeTruthy()
  expect(screen.getByText("Anna de Vries")).toBeTruthy()
  expect(screen.getByText("Projectleider")).toBeTruthy()
  expect(screen.getByText("anna@example.nl")).toBeTruthy()
  expect(screen.getByText("0201234567")).toBeTruthy()

  fireEvent.click(screen.getByRole("link", { name: "Adressen" }))
  const table = await screen.findByRole("table", { name: "Adressen" })
  expect(
    await within(table).findByRole("row", {
      name: "Dam 1, 1012JS Amsterdam In behandeling",
    }),
  ).toBeTruthy()
  expect(
    within(table).getByRole("row", {
      name: "Dam 2, 1012JS Amsterdam Nieuw",
    }),
  ).toBeTruthy()
  const pagination = screen.getByRole("navigation", { name: "Adressen" })
  fireEvent.click(
    within(pagination).getByRole("link", { name: "Volgende pagina" }),
  )

  expect(await screen.findByText("Dam 26, 1012JS Amsterdam")).toBeTruthy()
  expect(screen.getByText("Afgerond")).toBeTruthy()
  expect(screen.queryByText("Anna de Vries")).toBeNull()
  expect(screen.queryByText("Dam 1, 1012JS Amsterdam")).toBeNull()
  expect(router.state.location.pathname).toBe("/saneringsprojecten/1")
  expect(router.state.location.search).toBe("?tab=adressen&pagina=2")
  expect(fetchMock).toHaveBeenLastCalledWith(
    "https://api.example.test/api/v1/saneringsprojecten/1/adressen/?limit=25&offset=25",
    expect.objectContaining({ signal: expect.any(AbortSignal) }),
  )

  await act(() => router.navigate(-1))
  await screen.findByText("Dam 1, 1012JS Amsterdam")
  await act(() => router.navigate(-1))
  await screen.findByText("Anna de Vries")
  await act(() => router.navigate(-1))
  await screen.findByRole("heading", { name: "Saneringsprojecten (2)" })
  expect(router.state.location.search).toBe("?zoekterm=Centrum")
})

it("supports a direct detail URL without a contact person or addresses", async () => {
  fetchMock
    .mockResolvedValueOnce(
      Response.json({
        id: 9,
        naam: "Noord",
        num_adressen: 0,
        num_uitvoeringsprojecten: 0,
      }),
    )
    .mockResolvedValueOnce(addressList([]))
  renderPage("/saneringsprojecten/9")

  expect(await screen.findByText("Geen contactpersoon opgegeven.")).toBeTruthy()
  fireEvent.click(screen.getByRole("link", { name: "Adressen" }))
  expect(
    await screen.findByText("Geen adressen gevonden in dit project."),
  ).toBeTruthy()
  expect(screen.queryByRole("navigation", { name: "Adressen" })).toBeNull()
  expect(fetchMock).toHaveBeenNthCalledWith(
    1,
    "https://api.example.test/api/v1/saneringsprojecten/9/",
    expect.anything(),
  )
  expect(fetchMock).toHaveBeenNthCalledWith(
    2,
    "https://api.example.test/api/v1/saneringsprojecten/9/adressen/?limit=25&offset=0",
    expect.anything(),
  )
})

it("keeps the project heading visible when loading addresses fails and allows retrying", async () => {
  fetchMock
    .mockResolvedValueOnce(Response.json(projectDetails))
    .mockRejectedValueOnce(new TypeError("Failed to fetch"))
    .mockResolvedValueOnce(
      addressList([projectAddress(1, "Dam 1, 1012JS Amsterdam", "Nieuw")]),
    )
  renderPage("/saneringsprojecten/1?tab=adressen")

  await screen.findByRole("alert")
  expect(
    screen.getByRole("heading", { name: "Centrum", level: 1 }),
  ).toBeTruthy()
  expect(
    screen.getByRole("heading", { name: "Adressen ophalen mislukt" }),
  ).toBeTruthy()
  expect(screen.getAllByRole("alert")).toHaveLength(1)
  expect(
    screen.queryByText("Geen adressen gevonden in dit project."),
  ).toBeNull()
  fireEvent.click(screen.getByRole("button", { name: "Opnieuw proberen" }))

  expect(await screen.findByText("Dam 1, 1012JS Amsterdam")).toBeTruthy()
  expect(screen.queryByRole("alert")).toBeNull()
})

it("reports project loading errors and only requests uitvoeringsprojecten after a successful retry", async () => {
  fetchMock
    .mockResolvedValueOnce(new Response(null, { status: 500 }))
    .mockResolvedValueOnce(Response.json(projectDetails))
    .mockResolvedValueOnce(uitvoeringsProjectList([]))
  renderPage("/saneringsprojecten/1?tab=uitvoeringsprojecten")

  await screen.findByRole("alert")
  expect(
    screen.getByRole("heading", { name: "Project ophalen mislukt" }),
  ).toBeTruthy()
  expect(fetchMock).toHaveBeenCalledTimes(1)
  fireEvent.click(screen.getByRole("button", { name: "Opnieuw proberen" }))

  expect(
    await screen.findByRole("heading", { name: "Centrum", level: 1 }),
  ).toBeTruthy()
  await screen.findByText(
    "Geen uitvoeringsprojecten gevonden in dit saneringsproject.",
  )
  expect(screen.queryByRole("alert")).toBeNull()
})

it.each(["ongeldig", "0"])(
  "shows a not-found page for invalid project id %s without requesting the API",
  (id) => {
    renderPage(`/saneringsprojecten/${id}`)

    expect(screen.getByRole("heading", { name: /^404/ })).toBeTruthy()
    expect(fetchMock).not.toHaveBeenCalled()
  },
)

const addressSearchField = () =>
  screen.getByRole<HTMLInputElement>("searchbox", {
    name: /straatnaam of postcode/,
  })
const statusField = () =>
  screen.getByRole<HTMLInputElement>("searchbox", { name: /status/i })

/** Searches at once, like Enter in the field. */
const searchFor = (field: HTMLInputElement, value: string) => {
  fireEvent.change(field, { target: { value } })
  fireEvent.submit(field.form!)
}

it("loads address filters from the URL and preserves them when changing pages", async () => {
  fetchMock.mockImplementation(async (input) => {
    const url = new URL(String(input))
    if (url.pathname === "/api/v1/saneringsprojecten/1/") {
      return Response.json(projectDetails)
    }
    if (url.pathname === "/api/v1/saneringsprojecten/1/adressen/") {
      const offset = Number(url.searchParams.get("offset"))
      return addressList(
        [projectAddress(offset + 1, `Adres ${offset}`, "In behandeling")],
        60,
      )
    }
    throw new Error(`Unexpected request: ${url}`)
  })
  renderPage(
    "/saneringsprojecten/1?tab=adressen&zoekterm=1012+JS&status=In+behandeling&pagina=2",
  )

  await screen.findByText("Adres 25")
  expect(addressSearchField()).toHaveProperty("value", "1012 JS")
  expect(statusField()).toHaveProperty("value", "In behandeling")
  expect(fetchMock).toHaveBeenLastCalledWith(
    "https://api.example.test/api/v1/saneringsprojecten/1/adressen/?limit=25&offset=25&zoek=1012+JS&status=In+behandeling",
    expect.anything(),
  )
  fireEvent.click(
    within(screen.getByRole("navigation", { name: "Adressen" })).getByRole(
      "link",
      { name: "Volgende pagina" },
    ),
  )

  await screen.findByText("Adres 50")
  expect(router.state.location.search).toBe(
    "?tab=adressen&zoekterm=1012+JS&status=In+behandeling&pagina=3",
  )
  expect(fetchMock).toHaveBeenLastCalledWith(
    "https://api.example.test/api/v1/saneringsprojecten/1/adressen/?limit=25&offset=50&zoek=1012+JS&status=In+behandeling",
    expect.anything(),
  )
})

it("combines and clears address filters and goes back to page 1", async () => {
  fetchMock.mockImplementation(async (input) => {
    const url = new URL(String(input))
    if (url.pathname === "/api/v1/saneringsprojecten/1/") {
      return Response.json(projectDetails)
    }
    if (url.pathname === "/api/v1/saneringsprojecten/1/adressen/") {
      const zoek = url.searchParams.get("zoek") ?? "Alles"
      const status = url.searchParams.get("status") ?? "Alle statussen"
      const offset = Number(url.searchParams.get("offset"))
      return addressList(
        [projectAddress(offset + 1, `${zoek} / ${status} / ${offset}`, status)],
        60,
      )
    }
    throw new Error(`Unexpected request: ${url}`)
  })
  renderPage("/saneringsprojecten/1?tab=adressen&perPagina=10&pagina=3")
  await screen.findByText("Alles / Alle statussen / 20")

  searchFor(addressSearchField(), "  Bos & Lommer  ")
  await screen.findByText("Bos & Lommer / Alle statussen / 0")
  searchFor(statusField(), "  In behandeling  ")
  await screen.findByText("Bos & Lommer / In behandeling / 0")
  expect(router.state.location.search).toBe(
    "?tab=adressen&perPagina=10&zoekterm=Bos+%26+Lommer&status=In+behandeling",
  )
  expect(fetchMock).toHaveBeenLastCalledWith(
    "https://api.example.test/api/v1/saneringsprojecten/1/adressen/?limit=10&offset=0&zoek=Bos+%26+Lommer&status=In+behandeling",
    expect.anything(),
  )

  searchFor(addressSearchField(), "")
  await screen.findByText("Alles / In behandeling / 0")
  expect(statusField().value.trim()).toBe("In behandeling")

  searchFor(addressSearchField(), "Dam")
  await screen.findByText("Dam / In behandeling / 0")
  fireEvent.click(screen.getByRole("button", { name: "Wis alle filters" }))
  await screen.findByText("Alles / Alle statussen / 0")
  expect(addressSearchField().value).toBe("")
  expect(statusField().value).toBe("")
  expect(router.state.location.search).toBe("?tab=adressen&perPagina=10")
})

it("keeps the address filters available when no addresses match", async () => {
  fetchMock
    .mockResolvedValueOnce(Response.json(projectDetails))
    .mockResolvedValueOnce(addressList([]))
  renderPage("/saneringsprojecten/1?tab=adressen&zoekterm=Onbekend")

  expect(
    await screen.findByText("Geen adressen gevonden met deze filters."),
  ).toBeTruthy()
  expect(addressSearchField()).toHaveProperty("value", "Onbekend")
  expect(statusField()).toHaveProperty("value", "")
})

it("shows contact information in General and loads each list only on its own tab", async () => {
  fetchMock.mockImplementation(async (input) => {
    const url = new URL(String(input))
    switch (url.pathname) {
      case "/api/v1/saneringsprojecten/1/":
        return Response.json(projectDetails)
      case "/api/v1/saneringsprojecten/1/adressen/":
        return addressList([])
      case "/api/v1/saneringsprojecten/1/uitvoeringsprojecten/":
        return url.searchParams.get("offset") === "0"
          ? uitvoeringsProjectList(
              [
                {
                  id: 101,
                  naam: "Uitvoering Centrum",
                  num_adressen: 12,
                  saneringsproject: 1,
                  contactpersoon: {
                    ...projectDetails.contactpersoon,
                    voornaam: "Bram",
                  },
                },
                {
                  id: 102,
                  naam: "Uitvoering Noord",
                  num_adressen: 0,
                  saneringsproject: 1,
                },
              ],
              21,
            )
          : uitvoeringsProjectList(
              [
                {
                  id: 121,
                  naam: "Uitvoering West",
                  num_adressen: 4,
                  saneringsproject: 1,
                },
              ],
              21,
            )
      default:
        throw new Error(`Unexpected request: ${url}`)
    }
  })
  renderPage("/saneringsprojecten/1?zoekterm=Dam&status=Nieuw&pagina=3")

  await screen.findByText("Anna de Vries")
  expect(
    screen.getByRole("link", { name: "Algemeen" }).getAttribute("aria-current"),
  ).toBe("page")
  expect(
    within(
      screen.getByRole("navigation", { name: "Onderdelen van dit project" }),
    ).getAllByRole("link"),
  ).toHaveLength(3)
  expect(screen.getByRole("link", { name: "Adressen" })).toBeTruthy()
  expect(
    fetchMock.mock.calls.some(([input]) =>
      /\/(adressen|uitvoeringsprojecten)\//.test(String(input)),
    ),
  ).toBe(false)

  fireEvent.click(screen.getByRole("link", { name: "Uitvoeringsprojecten" }))
  const table = await screen.findByRole("table", {
    name: "Uitvoeringsprojecten",
  })
  expect(
    await within(table).findByRole("row", {
      name: "Uitvoering Centrum 12 Projectdetails van Uitvoering Centrum (uitvoeringsproject 101)",
    }),
  ).toBeTruthy()
  expect(
    within(table).getByRole("row", {
      name: "Uitvoering Noord 0 Projectdetails van Uitvoering Noord (uitvoeringsproject 102)",
    }),
  ).toBeTruthy()
  expect(
    within(table)
      .getAllByRole("columnheader")
      .map((cell) => cell.textContent),
  ).toEqual(["Naam", "Aantal adressen", "Details"])
  expect(within(table).queryByText(/Bram/)).toBeNull()
  expect(within(table).queryByText("Niet opgegeven")).toBeNull()
  expect(
    within(table).getByRole("link", {
      name: "Projectdetails van Uitvoering Centrum (uitvoeringsproject 101)",
    }).textContent,
  ).toBe("Projectdetails")
  expect(
    screen.queryByRole("searchbox", { name: /straatnaam of postcode/ }),
  ).toBeNull()
  expect(fetchMock).toHaveBeenLastCalledWith(
    "https://api.example.test/api/v1/saneringsprojecten/1/uitvoeringsprojecten/?limit=20&offset=0",
    expect.anything(),
  )

  fireEvent.click(
    within(
      screen.getByRole("navigation", { name: "Uitvoeringsprojecten" }),
    ).getByRole("link", { name: "Volgende pagina" }),
  )
  await screen.findByRole("link", {
    name: "Projectdetails van Uitvoering West (uitvoeringsproject 121)",
  })
  expect(fetchMock).toHaveBeenLastCalledWith(
    "https://api.example.test/api/v1/saneringsprojecten/1/uitvoeringsprojecten/?limit=20&offset=20",
    expect.anything(),
  )
  expect(router.state.location.search).toBe(
    "?zoekterm=Dam&status=Nieuw&pagina=3&tab=uitvoeringsprojecten&uitvoeringspagina=2",
  )

  fireEvent.click(screen.getByRole("link", { name: "Adressen" }))
  await screen.findByText("Geen adressen gevonden met deze filters.")
  expect(screen.queryByText("Anna de Vries")).toBeNull()
  expect(addressSearchField()).toHaveProperty("value", "Dam")
  expect(statusField()).toHaveProperty("value", "Nieuw")
  expect(new URLSearchParams(router.state.location.search).get("pagina")).toBe(
    "3",
  )
  expect(
    screen.queryByRole("table", { name: "Uitvoeringsprojecten" }),
  ).toBeNull()

  await act(() => router.navigate(-1))
  await screen.findByRole("link", {
    name: "Projectdetails van Uitvoering West (uitvoeringsproject 121)",
  })
  expect(screen.queryByText("Anna de Vries")).toBeNull()
  expect(
    screen
      .getByRole("link", { name: "Uitvoeringsprojecten" })
      .getAttribute("aria-current"),
  ).toBe("page")
})

it("opens the uitvoeringsprojecten tab from its URL with pagination and shows an empty state", async () => {
  fetchMock
    .mockResolvedValueOnce(Response.json(projectDetails))
    .mockResolvedValueOnce(uitvoeringsProjectList([]))
  renderPage(
    "/saneringsprojecten/1?tab=uitvoeringsprojecten&uitvoeringspagina=2",
  )

  expect(
    await screen.findByText(
      "Geen uitvoeringsprojecten gevonden in dit saneringsproject.",
    ),
  ).toBeTruthy()
  expect(screen.queryByRole("heading", { name: "Contactpersoon" })).toBeNull()
  expect(
    screen.getByRole("heading", { name: "Uitvoeringsprojecten (0)", level: 2 }),
  ).toBeTruthy()
  expect(screen.queryByRole("heading", { name: /^Adressen/ })).toBeNull()
  expect(fetchMock).toHaveBeenCalledTimes(2)
  expect(fetchMock).toHaveBeenLastCalledWith(
    "https://api.example.test/api/v1/saneringsprojecten/1/uitvoeringsprojecten/?limit=20&offset=20",
    expect.anything(),
  )
})

it("shows an uitvoeringsproject loading error and allows retrying within the tab", async () => {
  fetchMock
    .mockResolvedValueOnce(Response.json(projectDetails))
    .mockResolvedValueOnce(new Response(null, { status: 500 }))
    .mockResolvedValueOnce(
      uitvoeringsProjectList([
        {
          id: 101,
          naam: "Uitvoering Centrum",
          num_adressen: 12,
          saneringsproject: 1,
        },
      ]),
    )
  renderPage("/saneringsprojecten/1?tab=uitvoeringsprojecten")

  await screen.findByRole("alert")
  expect(
    screen.getByRole("heading", {
      name: "Uitvoeringsprojecten ophalen mislukt",
    }),
  ).toBeTruthy()
  expect(screen.getAllByRole("alert")).toHaveLength(1)
  expect(
    screen.getByRole("heading", { name: "Centrum", level: 1 }),
  ).toBeTruthy()
  fireEvent.click(screen.getByRole("button", { name: "Opnieuw proberen" }))

  expect(
    await screen.findByRole("table", { name: "Uitvoeringsprojecten" }),
  ).toBeTruthy()
  expect(screen.queryByRole("alert")).toBeNull()
})
