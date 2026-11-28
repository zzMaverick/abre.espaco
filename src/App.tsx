import { Navigate, Route, Routes } from 'react-router-dom'
import { AppShell } from '@/components/AppShell'
import { ExplorePage } from '@/pages/ExplorePage'
import { SpaceDetailPage } from '@/pages/SpaceDetailPage'
import { MyBookingsPage } from '@/pages/MyBookingsPage'
import { ManagerPanelPage } from '@/pages/ManagerPanelPage'

export default function App() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route index element={<ExplorePage />} />
        <Route path="espaco/:id" element={<SpaceDetailPage />} />
        <Route path="reservas" element={<MyBookingsPage />} />
        <Route path="gestor" element={<ManagerPanelPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
