import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import {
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
let patchStatus: number
let chosenIds: number[]

const detailPath = "/saneringsprojecten/1/uitvoeringsprojecten/101"

const project = {
  id: 101,
  naam: "Blok A",
  num_adressen: 2,
  saneringsproject: 1,
  contactpersoon: null,
}

const address = (id: number) => ({
  id,
  sanerings_project: 1,
  status: "Nieuw",
  adres: { id, street_name: "Dam", number: id },
})

const calls = (method: string) =>
  fetchMock.mock.calls.filter(([, init]) => init?.method === method)

const renderPage = (path = `${detailPath}/wijzigen`) => {
  client = new QueryClient({
    defaultOptions: { queries: { retry: false, staleTime: 300_000 } },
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

const checkbox = (name: string) =>
  screen.findByRole<HTMLInputElement>("checkbox", { name })
const saveButton = () => screen.queryByRole("button", { name: "Opslaan" })

beforeEach(() => {
  patchStatus = 200
  // Address 26 is on another page of the list.
  chosenIds = [1, 26]
  vi.stubGlobal("fetch", fetchMock)
  vi.stubEnv("VITE_API_URL", "https://api.example.test/api/v1/")
  fetchMock.mockReset()
  fetchMock.mockImplementation(async (input, init) => {
    const { pathname } = new URL(String(input))
    if (init?.method === "PATCH") {
      return patchStatus === 200
        ? Response.json({ ...project, ...JSON.parse(String(init.body)) })
        : new Response(null, { status: patchStatus })
    }
    if (pathname.endsWith("/uitvoeringsprojecten/101/")) {
      return Response.json({ ...project, sanerings_adres_ids: chosenIds })
    }
    if (pathname.endsWith("/saneringsprojecten/1/adressen/")) {
      return Response.json({ count: 26, results: [address(1), address(2)] })
    }
    return Response.json({ count: 0, results: [] })
  })
})

afterEach(() => {
  cleanup()
  router.dispose()
  client.clear()
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
})

it("changes the name, and adds and removes addresses", async () => {
  renderPage(detailPath)
  fireEvent.click(await screen.findByRole("button", { name: "Wijzigen" }))

  expect((await checkbox("Dam 1")).checked).toBe(true)
  expect((await checkbox("Dam 2")).checked).toBe(false)
  expect(screen.getByText("2 adressen gekozen")).toBeTruthy()
  // A form in a form does not work in a browser.
  expect(document.querySelector("form form")).toBeNull()

  const name = screen.getByRole("textbox", { name: "Naam" })
  expect(name).toHaveProperty("value", "Blok A")
  fireEvent.change(name, { target: { value: " Blok B " } })
  fireEvent.click(await checkbox("Dam 1"))
  fireEvent.click(await checkbox("Dam 2"))
  expect(calls("PATCH")).toHaveLength(0)
  fireEvent.click(saveButton()!)

  expect(
    await screen.findByRole("heading", { name: "Uitvoeringsproject Blok B" }),
  ).toBeTruthy()
  expect(router.state.location.pathname).toBe(detailPath)
  expect(
    screen.getByRole("heading", { name: "Uitvoeringsproject gewijzigd" }),
  ).toBeTruthy()
  expect(calls("PATCH")).toHaveLength(1)
  expect(calls("PATCH")[0][0]).toBe(
    "https://api.example.test/api/v1/uitvoeringsprojecten/101/",
  )
  expect(JSON.parse(String(calls("PATCH")[0][1]?.body))).toEqual({
    naam: "Blok B",
    sanerings_adres_ids: [26, 2],
  })
  // The addresses on the detail page are requested again.
  await waitFor(() =>
    expect(
      fetchMock.mock.calls.filter(([input]) =>
        String(input).includes("/uitvoeringsprojecten/101/adressen/"),
      ),
    ).toHaveLength(2),
  )
})

it("does not save without a name", async () => {
  renderPage()
  fireEvent.change(await screen.findByRole("textbox", { name: "Naam" }), {
    target: { value: " " },
  })
  fireEvent.click(saveButton()!)
  expect(
    await screen.findByRole("link", { name: "Vul een naam in." }),
  ).toBeTruthy()

  expect(calls("PATCH")).toHaveLength(0)
})

it("hides the save button when no address is left", async () => {
  chosenIds = [1]
  renderPage()
  fireEvent.click(await checkbox("Dam 1"))
  expect(saveButton()).toBeNull()
})

it("keeps what was changed when saving fails, and cancels without saving", async () => {
  patchStatus = 500
  renderPage()
  const name = await screen.findByRole("textbox", { name: "Naam" })
  fireEvent.change(name, { target: { value: "Blok B" } })
  fireEvent.click(saveButton()!)
  await waitFor(() => expect(calls("PATCH")).toHaveLength(1))
  await waitFor(() => expect(saveButton()).toBeTruthy())
  expect(name).toHaveProperty("value", "Blok B")

  fireEvent.click(screen.getByRole("button", { name: "Annuleren" }))
  expect(
    await screen.findByRole("heading", { name: "Uitvoeringsproject Blok A" }),
  ).toBeTruthy()
  expect(calls("PATCH")).toHaveLength(1)
})

it("shows a 404 for a project of another saneringsproject", async () => {
  renderPage("/saneringsprojecten/2/uitvoeringsprojecten/101/wijzigen")
  expect(await screen.findByRole("heading", { name: /^404/ })).toBeTruthy()
})
