import React, { FC, ReactNode } from 'react'
import SiteNavbar from '@/components/layout/SiteNavbar'
import SiteFooter from '@/components/layout/SiteFooter'

interface Props {
  children: ReactNode
}

const MainLayout: FC<Props> = ({ children }) => {
  return (
    <main className="min-h-screen bg-white">
      <SiteNavbar />
      <div className="pt-20">
        {children}
      </div>
      <SiteFooter />
    </main>
  )
}

export default MainLayout
