import { render, screen, within } from "@testing-library/react"
import { MemoryRouter } from "react-router"
import NotFoundPage from "@/pages/errors/NotFoundPage"

// The layout renders the menu twice: in the header (narrow) and on the side (wide).
const sideMenu = () =>
  within(document.querySelector(".ams-page__area--menu") as HTMLElement)

describe("DefaultLayout (via the 404 page)", () => {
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
})
