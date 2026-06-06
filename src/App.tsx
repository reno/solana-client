import React from 'react'
import { Routes, Route } from 'react-router-dom'
import { Header } from '@/components/Header'
import { NotificationToast } from '@/components/NotificationToast'
import { MintPage } from '@/pages/MintPage'
import { CollectionPage } from '@/pages/CollectionPage'

function Layout({ children }: { children: React.ReactNode }): JSX.Element {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <Header />
      <main className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        {children}
      </main>
      <NotificationToast />
    </div>
  )
}

export function App(): JSX.Element {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<MintPage />} />
        <Route path="/collection" element={<CollectionPage />} />
      </Routes>
    </Layout>
  )
}
