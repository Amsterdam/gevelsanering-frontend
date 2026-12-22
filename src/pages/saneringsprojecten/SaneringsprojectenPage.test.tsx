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

it("loads projects from the API and shows their names and contact persons", async () => {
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
    "https://api.example.test/api/v1/saneringsprojecten/?limit=20&offset=0",
    expect.objectContaining({ signal: expect.any(AbortSignal) }),
  )

  resolveResponse(
    projectList([
      {
        id: 1,
        naam: "Centrum",
        contactpersoon: {
          id: 10,
          naam: "Anna",
          email: "anna@example.nl",
          telefoon: "0201234567",
          rol: "Projectleider",
        },
      },
      { id: 2, naam: "Noord" },
    ]),
  )

  const table = await screen.findByRole("table", {
    name: "Saneringsprojecten (2)",
  })
  expect(within(table).getByText("Centrum")).toBeTruthy()
  expect(within(table).getByText("Anna")).toBeTruthy()
  expect(within(table).getByText("Noord")).toBeTruthy()
  expect(within(table).getByText("Niet opgegeven")).toBeTruthy()
  expect(screen.queryByRole("status")).toBeNull()
})

it("preserves the name in pagination, resets the page when filtering and restores filters on back", async () => {
  fetchMock.mockImplementation(async (input) => {
    const url = new URL(String(input), "http://localhost")
    const naam = url.searchParams.get("naam") ?? "Alle projecten"
    const offset = Number(url.searchParams.get("offset"))
    return projectList([{ id: offset + 1, naam: `${naam} ${offset}` }], 45)
  })
  renderPage("/saneringsprojecten?naam=Oost&pagina=2")

  expect(await screen.findByText("Oost 20")).toBeTruthy()
  expect(screen.getByRole("searchbox", { name: "Naam" })).toHaveProperty(
    "value",
    "Oost",
  )
  const pagination = screen.getByRole("navigation", {
    name: "Saneringsprojecten",
  })
  const pageThree = within(pagination).getByRole("link", {
    name: /Ga naar pagina\s*3/,
  })
  expect(pageThree.getAttribute("href")).toBe(
    "/saneringsprojecten?naam=Oost&pagina=3",
  )
  fireEvent.click(pageThree)
  expect(await screen.findByText("Oost 40")).toBeTruthy()

  fireEvent.change(screen.getByRole("searchbox", { name: "Naam" }), {
    target: { value: "  Zuid & West  " },
  })
  fireEvent.click(screen.getByRole("button", { name: "Filteren" }))

  expect(await screen.findByText("Zuid & West 0")).toBeTruthy()
  expect(router.state.location.search).toBe("?naam=Zuid+%26+West")
  expect(fetchMock).toHaveBeenLastCalledWith(
    "https://api.example.test/api/v1/saneringsprojecten/?limit=20&offset=0&naam=Zuid+%26+West",
    expect.anything(),
  )

  fireEvent.change(screen.getByRole("searchbox", { name: "Naam" }), {
    target: { value: "" },
  })
  fireEvent.click(screen.getByRole("button", { name: "Filteren" }))
  expect(await screen.findByText("Alle projecten 0")).toBeTruthy()
  expect(router.state.location.search).toBe("")

  await act(() => router.navigate(-1))
  expect(await screen.findByText("Zuid & West 0")).toBeTruthy()
  expect(screen.getByRole("searchbox", { name: "Naam" })).toHaveProperty(
    "value",
    "Zuid & West",
  )
})

it("shows an empty state when no projects match the name", async () => {
  fetchMock.mockResolvedValue(projectList([]))
  renderPage("/saneringsprojecten?naam=Onbekend")

  expect(
    await screen.findByText("Geen saneringsprojecten gevonden."),
  ).toBeTruthy()
  expect(screen.queryByRole("table")).toBeNull()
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
    fetchMock.mockResolvedValue(projectList([{ id: 1, naam: "Centrum" }]))
    renderPage()

    await screen.findByRole("alert")
    expect(screen.getAllByRole("alert")).toHaveLength(1)
    expect(screen.queryByText("Geen saneringsprojecten gevonden.")).toBeNull()
    fireEvent.click(screen.getByRole("button", { name: "Opnieuw proberen" }))

    expect(await screen.findByText("Centrum")).toBeTruthy()
    await waitFor(() => expect(screen.queryByRole("alert")).toBeNull())
  },
)
