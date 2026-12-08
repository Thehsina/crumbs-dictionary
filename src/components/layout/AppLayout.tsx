import { Outlet, useLocation } from 'react-router-dom'
import { Footer } from './Footer'
import { Navbar } from './Navbar'
import { PageContainer } from './PageContainer'

export function AppLayout() {
  const { pathname } = useLocation()
  const isHome = pathname === '/'
  const isWordSpread = pathname.startsWith('/word/')

  return (
    <div className="book-desk-bg flex h-[100dvh] w-full flex-col overflow-hidden px-3 pt-2 pb-1 text-[#2C221E] md:px-0 md:pt-0 md:pb-0">
      <Navbar />
      <div
        className={[
          'min-h-0 w-full flex-1 no-scrollbar',
          isWordSpread
            ? 'overflow-hidden md:overflow-x-hidden md:overflow-y-auto'
            : 'overflow-x-hidden overflow-y-auto',
        ].join(' ')}
      >
        {isHome || isWordSpread ? (
          <main
            className={[
              'mx-auto flex w-full min-w-0 max-w-7xl flex-col px-0',
              isWordSpread
                ? 'h-full min-h-0 py-1 md:h-auto md:min-h-full md:px-6 md:py-3'
                : 'min-h-full py-1 md:px-6 md:py-3',
            ].join(' ')}
          >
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
