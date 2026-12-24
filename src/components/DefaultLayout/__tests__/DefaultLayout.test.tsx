import { render, screen, within } from "@testing-library/react"
import { MemoryRouter } from "react-router"
import NotFoundPage from "@/pages/errors/NotFoundPage"

// The layout renders the menu twice: in the header (narrow) and on the side (wide).
const sideMenu = () =>
  within(document.querySelector(".ams-page__area--menu") as HTMLElement)

describe("DefaultLayout (via the 404 page)", () => {
  afterEach(() => vi.unstubAllEnvs())

  it("renders the page with the menu", () => {
    render(
      <MemoryRouter initialEntries={["/bestaat-niet"]}>
        <NotFoundPage />
      </MemoryRouter>,
    )

    expect(screen.getByRole("heading", { name: /^404/ })).toBeTruthy()
    const labels = sideMenu()
      .getAllByRole("link")
      .map((link) => link.textContent)
    expect(labels).toEqual(["Home", "Sanerings-projecten"])
  })

  it.each([
    ["ACC", "Gevelsanering ACC"],
    [undefined, "Gevelsanering"],
  ])("shows the environment %s in the header", (environment, brandName) => {
    vi.stubEnv("VITE_ENVIRONMENT_SHORT", environment)
    render(
      <MemoryRouter>
        <NotFoundPage />
      </MemoryRouter>,
    )

    // PageHeader renders the name more than once.
    expect(screen.getAllByText(brandName).length).toBeGreaterThan(0)
  })
})
