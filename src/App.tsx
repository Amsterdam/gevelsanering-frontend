import { QueryClientProvider } from "@tanstack/react-query"
import { RouterProvider } from "react-router/dom"
import { queryClient } from "@/api/queryClient"
import { ToastProvider } from "@/components/toasts/ToastProvider"
import { router } from "@/router"

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ToastProvider>
      <RouterProvider router={router} />
    </ToastProvider>
  </QueryClientProvider>
)

export default App
