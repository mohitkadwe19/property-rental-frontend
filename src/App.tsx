import { BrowserRouter, Routes, Route } from "react-router-dom";
import { MainLayout, AuthLayout } from "./layouts";
import { ProtectedRoute } from "./components";
import { LoginPage, RegisterPage } from "./pages/auth";
import { HomePage } from "./pages/HomePage";
import {
  OwnerDashboard,
  OwnerProperties,
  AddProperty,
  EditProperty,
  OwnerBookings,
} from "./pages/owner";
import { PropertyDetail, MyBookings } from "./pages/customer";
import {
  AdminDashboard,
  AdminProperties,
  AdminUsers,
  AdminBookings,
} from "./pages/admin";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Auth routes */}
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
        </Route>

        {/* Main app routes */}
        <Route element={<MainLayout />}>
          {/* Public routes */}
          <Route path="/" element={<HomePage />} />

          {/* Owner routes */}
          <Route
            path="/owner/dashboard"
            element={
              <ProtectedRoute allowedRoles={["owner"]}>
                <OwnerDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/owner/properties"
            element={
              <ProtectedRoute allowedRoles={["owner"]}>
                <OwnerProperties />
              </ProtectedRoute>
            }
          />
          <Route
            path="/owner/properties/new"
            element={
              <ProtectedRoute allowedRoles={["owner"]}>
                <AddProperty />
              </ProtectedRoute>
            }
          />
          <Route
            path="/owner/properties/:id/edit"
            element={
              <ProtectedRoute allowedRoles={["owner"]}>
                <EditProperty />
              </ProtectedRoute>
            }
          />
          <Route
            path="/owner/bookings"
            element={
              <ProtectedRoute allowedRoles={["owner"]}>
                <OwnerBookings />
              </ProtectedRoute>
            }
          />

          {/* Customer routes */}
          <Route
            path="/my-bookings"
            element={
              <ProtectedRoute allowedRoles={["customer"]}>
                <MyBookings />
              </ProtectedRoute>
            }
          />

          {/* Admin routes */}
          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/properties"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <AdminProperties />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/users"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <AdminUsers />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/bookings"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <AdminBookings />
              </ProtectedRoute>
            }
          />

          {/* Property detail (public) */}
          <Route path="/properties/:id" element={<PropertyDetail />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
