import { type RouteObject } from "react-router"
import NotFoundPage from "@/pages/errors/NotFoundPage"
import HomePage from "@/pages/home/HomePage"
import Root from "./Root"
import RouteErrorPage from "./RouteErrorPage"
import { type RouteHandle, setRoutes } from "./routeTitles"

const titled = (title: string): { handle: RouteHandle } => ({
  handle: { title },
})

export const routes: RouteObject[] = [
  {
    path: "/",
    element: <Root />,
    errorElement: <RouteErrorPage />,
    ...titled("Home"),
    children: [
      { index: true, element: <HomePage /> },
      { path: "*", element: <NotFoundPage /> },
    ],
  },
]

setRoutes(routes)
