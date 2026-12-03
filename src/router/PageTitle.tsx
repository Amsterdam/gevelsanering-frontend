import { useEffect } from "react"
import { useLocation } from "react-router"
import { APP_TITLE } from "@/config/app"
import { getPageTitle } from "./routeTitles"

/** Sets the title of the browser tab to the title of the current route. */
export default function PageTitle() {
  const { pathname } = useLocation()
  const routeTitle = getPageTitle(pathname)

  useEffect(() => {
    document.title = routeTitle ? `${routeTitle} | ${APP_TITLE}` : APP_TITLE
  }, [routeTitle])

  return null
}
