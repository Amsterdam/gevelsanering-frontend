import { render, screen } from "@testing-library/react"
import { ApiError } from "@/api/ApiError"
import { queryClient, showApiErrorToast } from "@/api/queryClient"
import { registerToastBridge } from "@/components/toasts/toastBridge"
import { ToastProvider } from "@/components/toasts/ToastProvider"

const showToast = vi.fn()
let time = Date.now()

beforeEach(() => {
  // Each test past the time in which the same error is not shown again.
  time += 10_000
  vi.useFakeTimers({ now: time })
  showToast.mockClear()
  registerToastBridge(showToast)
})

afterEach(() => {
  vi.useRealTimers()
  queryClient.clear()
})

const failingQuery = (meta?: { globalErrorToast: boolean }) =>
  queryClient
    .fetchQuery({
      queryKey: ["mislukt"],
      queryFn: () => Promise.reject(new ApiError(500)),
      meta,
    })
    .catch(() => undefined)

it("shows a toast when a query fails", async () => {
  await failingQuery()

  expect(showToast).toHaveBeenCalledExactlyOnceWith(
    expect.objectContaining({
      title: "Oeps, iets ging mis!",
      severity: "error",
    }),
  )
})

it("shows no toast for a query that shows its own error", async () => {
  await failingQuery({ globalErrorToast: false })

  expect(showToast).not.toHaveBeenCalled()
})

it("shows the same error once while its toast is there", () => {
  showApiErrorToast(new ApiError(500))
  showApiErrorToast(new TypeError("Failed to fetch"))
  expect(showToast).toHaveBeenCalledTimes(1)

  // Another error is another toast.
  showApiErrorToast(new ApiError(404))
  expect(showToast).toHaveBeenCalledTimes(2)

  vi.advanceTimersByTime(5000)
  showApiErrorToast(new ApiError(404))
  expect(showToast).toHaveBeenCalledTimes(3)
})

it("renders the toast on the page", async () => {
  render(<ToastProvider>Pagina</ToastProvider>)
  await failingQuery()
  vi.useRealTimers()

  expect(
    await screen.findByRole("heading", { name: "Oeps, iets ging mis!" }),
  ).toBeTruthy()
})
