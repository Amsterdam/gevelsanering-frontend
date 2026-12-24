import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react"
import { createMemoryRouter, RouterProvider } from "react-router"
import { ToastProvider } from "@/components/toasts/ToastProvider"
import { routes } from "@/router/routes"

const fetchMock = vi.fn<typeof fetch>()
let client: QueryClient
let router: ReturnType<typeof createMemoryRouter>

const createdProject = {
  id: 101,
  naam: "Blok A",
  num_adressen: 2,
  saneringsproject: 1,
  contactpersoon: null,
  sanerings_adres_ids: [1, 26],
}

const address = (id: number) => ({
  id,
  sanerings_project: 1,
  status: "Nieuw",
  adres: {
    id,
    street_name: "Dam",
    number: id,
    suffix_letter: null,
    suffix: null,
    postal_code: "1012JS",
    city: "Amsterdam",
  },
})

const posts = () =>
  fetchMock.mock.calls.filter(([, init]) => init?.method === "POST")

const button = () =>
  screen.getByRole("button", { name: "Uitvoeringsproject aanmaken" })

const nameField = () => screen.getByRole("textbox", { name: "Naam" })

const nextStep = () =>
  fireEvent.click(screen.getByRole("button", { name: "Volgende stap" }))

/** Fills in the first step and goes to the addresses. */
const goToAddresses = async (name = "Blok A") => {
  fireEvent.change(nameField(), { target: { value: name } })
  nextStep()
  await screen.findByRole("heading", { name: "Stap 2 van 2: Adressen kiezen" })
}

const renderPage = (
  path = "/saneringsprojecten/1/uitvoeringsprojecten/nieuw",
) => {
  client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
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
  vi.stubGlobal("fetch", fetchMock)
  vi.stubEnv("VITE_API_URL", "https://api.example.test/api/v1/")
  fetchMock.mockReset()
  fetchMock.mockImplementation(async (input, init) => {
    const url = new URL(String(input))
    if (init?.method === "POST") {
      return Response.json(createdProject, { status: 201 })
    }
    if (url.pathname.endsWith("/saneringsprojecten/1/adressen/")) {
      if (url.searchParams.get("zoek") === "Dam 7") {
        return Response.json({ count: 1, results: [address(7)] })
      }
      return url.searchParams.get("offset") === "0"
        ? Response.json({ count: 26, results: [address(1), address(2)] })
        : Response.json({ count: 26, results: [address(26)] })
    }
    return Response.json({ count: 0, results: [] })
  })
})

afterEach(() => {
  cleanup()
  client.clear()
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
})

it("creates an uitvoeringsproject with addresses of more than one page", async () => {
  renderPage()

  await goToAddresses(" Blok A ")
  fireEvent.click(await screen.findByRole("checkbox", { name: "Dam 1" }))
  fireEvent.click(screen.getByRole("link", { name: "Volgende pagina" }))
  fireEvent.click(await screen.findByRole("checkbox", { name: "Dam 26" }))
  expect(screen.getByText("2 adressen gekozen")).toBeTruthy()
  fireEvent.click(button())

  expect(
    await screen.findByRole("heading", {
      name: "Uitvoeringsproject aangemaakt",
    }),
  ).toBeTruthy()
  expect(screen.getByText(/is aangemaakt met 2 adressen\./)).toBeTruthy()
  expect(posts()).toHaveLength(1)
  expect(posts()[0][0]).toBe(
    "https://api.example.test/api/v1/saneringsprojecten/1/uitvoeringsprojecten/",
  )
  expect(JSON.parse(String(posts()[0][1]?.body))).toEqual({
    naam: "Blok A",
    sanerings_adres_ids: [1, 26],
  })
  await waitFor(() =>
    expect(router.state.location.pathname).toBe(
      "/saneringsprojecten/1/uitvoeringsprojecten/101",
    ),
  )
})

it("selects and clears all addresses on the page", async () => {
  renderPage()
  await goToAddresses()
  await screen.findByRole("checkbox", { name: "Dam 1" })
  const all = screen.getByRole("checkbox", {
    name: "Alle adressen op deze pagina",
  })

  fireEvent.click(all)
  expect(screen.getByText("2 adressen gekozen")).toBeTruthy()
  fireEvent.click(screen.getByRole("checkbox", { name: "Dam 2" }))
  expect(screen.getByText("1 adres gekozen")).toBeTruthy()
  expect(all).toHaveProperty("indeterminate", true)
  fireEvent.click(all)
  fireEvent.click(all)
  expect(screen.getByText("0 adressen gekozen")).toBeTruthy()
})

it("searches the addresses and keeps what was already chosen", async () => {
  renderPage()
  await goToAddresses()
  fireEvent.click(await screen.findByRole("checkbox", { name: "Dam 1" }))

  const search = screen.getByRole<HTMLInputElement>("searchbox")
  // A form in a form does not work in a browser.
  expect(document.querySelector("form form")).toBeNull()
  fireEvent.change(search, { target: { value: "Dam 7" } })
  fireEvent.submit(search.form!)

  fireEvent.click(await screen.findByRole("checkbox", { name: "Dam 7" }))
  expect(screen.queryByRole("checkbox", { name: "Dam 1" })).toBeNull()
  expect(screen.getByText("2 adressen gekozen")).toBeTruthy()
  expect(posts()).toHaveLength(0)

  fireEvent.click(screen.getByRole("button", { name: "Wis alle filters" }))
  expect(await screen.findByRole("checkbox", { name: "Dam 1" })).toHaveProperty(
    "checked",
    true,
  )
})

it("asks for a name and then for an address", async () => {
  renderPage()
  nextStep()

  const link = await screen.findByRole("link", { name: "Vul een naam in." })
  const id = link.getAttribute("href")!.slice(1)
  expect(id && document.getElementById(id)).toBeTruthy()
  expect(router.state.location.search).toBe("")

  await goToAddresses()
  expect(screen.queryByText(/Vul een naam in/)).toBeNull()
  const createButton = () =>
    screen.queryByRole("button", { name: "Uitvoeringsproject aanmaken" })
  const checkbox = await screen.findByRole("checkbox", { name: "Dam 1" })
  expect(createButton()).toBeNull()
  // Enter in a checkbox submits the form.
  fireEvent.submit(checkbox.closest("form")!)
  fireEvent.click(checkbox)
  expect(createButton()).toBeTruthy()
  fireEvent.click(checkbox)
  expect(createButton()).toBeNull()
  expect(posts()).toHaveLength(0)

  // That there is no address yet does not block the first step.
  fireEvent.click(screen.getByRole("link", { name: "Vorige stap" }))
  await screen.findByRole("heading", { name: "Stap 1 van 2: Naam" })
  await goToAddresses("Blok B")
  expect(screen.getByText("Blok B")).toBeTruthy()
})

it.each(["link", "browser"])(
  "keeps the name and the addresses when going back with the %s",
  async (way) => {
    renderPage()
    await goToAddresses()
    fireEvent.click(await screen.findByRole("checkbox", { name: "Dam 1" }))

    if (way === "browser") await act(() => router.navigate(-1))
    else fireEvent.click(screen.getByRole("link", { name: "Vorige stap" }))

    expect(
      await screen.findByRole("heading", { name: "Stap 1 van 2: Naam" }),
    ).toBeTruthy()
    expect(nameField()).toHaveProperty("value", "Blok A")
    nextStep()
    expect(await screen.findByText("1 adres gekozen")).toBeTruthy()
    expect(posts()).toHaveLength(0)
  },
)

it("starts at the first step when the name is gone, e.g. after a refresh", () => {
  renderPage("/saneringsprojecten/1/uitvoeringsprojecten/nieuw?stap=adressen")

  fireEvent.change(nameField(), { target: { value: "B" } })
  expect(
    screen.getByRole("heading", { name: "Stap 1 van 2: Naam" }),
  ).toBeTruthy()
})

it("keeps what was filled in when saving fails", async () => {
  renderPage()
  await goToAddresses()
  fireEvent.click(await screen.findByRole("checkbox", { name: "Dam 1" }))
  fetchMock.mockResolvedValueOnce(new Response(null, { status: 500 }))
  fireEvent.click(button())

  await waitFor(() => expect(posts()).toHaveLength(1))
  await waitFor(() => expect(button()).toHaveProperty("disabled", false))
  expect(screen.getByText("Blok A")).toBeTruthy()
  expect(screen.getByText("1 adres gekozen")).toBeTruthy()
})

it("goes back to the uitvoeringsprojecten of the project on cancel", async () => {
  renderPage()
  fireEvent.click(screen.getByRole("button", { name: "Annuleren" }))

  expect(router.state.location.pathname).toBe("/saneringsprojecten/1")
  expect(router.state.location.search).toBe("?tab=uitvoeringsprojecten")
})
