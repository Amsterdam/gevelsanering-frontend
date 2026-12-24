import { type MouseEvent, type ReactNode } from "react"
import { useNavigate } from "react-router"
import {
  Grid,
  Menu,
  Page,
  PageHeader,
  SkipLink,
} from "@amsterdam/design-system-react"
// ADS asks for the filled variant in a menu, where one exists.
import {
  FolderFillIcon,
  HouseFillIcon,
} from "@amsterdam/design-system-react-icons"
import { APP_TITLE } from "@/config/app"
import { RouterLink } from "./RouterLink"

type MenuItem = {
  href: string
  icon: typeof HouseFillIcon
  label: string
}

// The menu is narrow: keep the labels short.
const menuItems: MenuItem[] = [
  { href: "/", icon: HouseFillIcon, label: "Home" },
  {
    href: "/saneringsprojecten",
    icon: FolderFillIcon,
    label: "Sanerings-projecten",
  },
]

type Props = {
  children: ReactNode
}

/**
 * Page layout with the Amsterdam Design System, like zaken-frontend.
 * The children are Grid.Cell's: the layout puts them in a Grid.
 */
export function DefaultLayout({ children }: Props) {
  const navigate = useNavigate()

  const onClickItem = (href: string) => (event: MouseEvent) => {
    event.preventDefault()
    navigate(href)
  }

  const renderMenuLinks = () =>
    menuItems.map(({ href, icon, label }) => (
      <Menu.Link key={href} href={href} icon={icon} onClick={onClickItem(href)}>
        {label}
      </Menu.Link>
    ))

  return (
    <>
      <SkipLink href="#main">Direct naar: inhoud</SkipLink>
      <Page withMenu>
        <PageHeader
          brandName={`${APP_TITLE} ${import.meta.env.VITE_ENVIRONMENT_SHORT ?? ""}`.trim()}
          logoLink="/"
          logoLinkComponent={RouterLink}
          noMenuButtonOnWideWindow
          className="ams-page__area--header"
        >
          <Menu>{renderMenuLinks()}</Menu>
        </PageHeader>

        <Menu className="ams-page__area--menu" inWideWindow>
          {renderMenuLinks()}
        </Menu>

        <main className="ams-page__area--body" id="main">
          {/* Pages render one or more Grid.Cell's (white areas in compact mode). */}
          <Grid paddingVertical="large" gapVertical="large">
            {children}
          </Grid>
        </main>
      </Page>
    </>
  )
}
