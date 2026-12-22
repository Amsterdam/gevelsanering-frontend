import { type RouteObject } from "react-router"
import NotFoundPage from "@/pages/errors/NotFoundPage"
import HomePage from "@/pages/home/HomePage"
import SaneringsprojectDetailPage from "@/pages/saneringsprojecten/SaneringsprojectDetailPage"
import SaneringsprojectenPage from "@/pages/saneringsprojecten/SaneringsprojectenPage"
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
      {
        path: "saneringsprojecten",
        ...titled("Saneringsprojecten"),
        children: [
          { index: true, element: <SaneringsprojectenPage /> },
          {
            path: ":id",
            element: <SaneringsprojectDetailPage />,
            ...titled("Projectdetails"),
          },
        ],
      },
      { path: "*", element: <NotFoundPage /> },
    ],
  },
]

setRoutes(routes)
