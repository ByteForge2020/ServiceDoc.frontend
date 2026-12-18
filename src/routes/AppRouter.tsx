import { Navigate, Route, Routes } from 'react-router-dom'
import { AppLayout } from '../components/layout/AppLayout'
import { LoginPage } from '../features/auth/LoginPage'
import { DirectoriesPage } from '../features/directories/DirectoriesPage'
import { SettingsPage } from '../features/settings/SettingsPage'
import { CreateTeamMemberPage } from '../features/settings/teamMembers/CreateTeamMemberPage'
import { EditTeamMemberPage } from '../features/settings/teamMembers/EditTeamMemberPage'
import { CreateWorkOrderPage } from '../features/workOrders/CreateWorkOrderPage'
import { EditWorkOrderPage } from '../features/workOrders/EditWorkOrderPage'
import { WorkOrdersPage } from '../features/workOrders/WorkOrdersPage'
import { VehicleDetailsPage } from '../features/vehicles/VehicleDetailsPage'
import { VehiclesPage } from '../features/vehicles/VehiclesPage'
import { JobsPage } from '../features/jobs/JobsPage'
import { AppointmentsPage } from '../features/appointments/AppointmentsPage'
import { CreateAppointmentPage } from '../features/appointments/CreateAppointmentPage'
import { EditAppointmentPage } from '../features/appointments/EditAppointmentPage'
import { ProtectedRoute } from './ProtectedRoute'

export function AppRouter() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/orders" element={<WorkOrdersPage />} />
          <Route path="/orders/new" element={<CreateWorkOrderPage />} />
          <Route path="/orders/:id" element={<EditWorkOrderPage />} />
          <Route path="/calendar" element={<JobsPage />} />
          <Route path="/planner" element={<Navigate to="/calendar" replace />} />
          <Route path="/jobs" element={<Navigate to="/calendar" replace />} />
          <Route path="/appointments" element={<AppointmentsPage />} />
          <Route path="/appointments/new" element={<CreateAppointmentPage />} />
          <Route path="/appointments/:id" element={<EditAppointmentPage />} />
          <Route path="/vehicles" element={<VehiclesPage />} />
          <Route path="/vehicles/:id" element={<VehicleDetailsPage />} />
          <Route path="/directories" element={<DirectoriesPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/directories/team-members/new" element={<CreateTeamMemberPage />} />
          <Route path="/directories/team-members/:id" element={<EditTeamMemberPage />} />
          <Route path="/" element={<Navigate to="/orders" replace />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/orders" replace />} />
    </Routes>
  )
}
