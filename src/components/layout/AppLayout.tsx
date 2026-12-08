import { Outlet, useLocation } from 'react-router-dom'
import { Footer } from './Footer'
import { Navbar } from './Navbar'
import { PageContainer } from './PageContainer'

export function AppLayout() {
  const { pathname } = useLocation()
  const isHome = pathname === '/'
  const isWordSpread = pathname.startsWith('/word/')

  return (
    <div className="book-desk-bg flex h-dvh w-full flex-col overflow-hidden text-[#2C221E]">
      <Navbar />
      <div className="flex-1 min-h-0 w-full overflow-y-auto overflow-x-hidden no-scrollbar">
        {isHome || isWordSpread ? (
          <main className="mx-auto flex min-h-full w-full min-w-0 max-w-7xl flex-col px-3 py-2 sm:px-6 sm:py-3">
            <Outlet />
          </main>
        ) : (
          <PageContainer>
            <Outlet />
          </PageContainer>
        )}
      </div>
      <Footer />
    </div>
  )
}
