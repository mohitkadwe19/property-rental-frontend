import { Outlet, Link, useNavigate } from "react-router-dom";
import { useAuthStore } from "../stores";

export function MainLayout() {
  const { user, isAuthenticated, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const getDashboardLink = () => {
    if (!user) return "/";
    switch (user.role) {
      case "owner":
        return "/owner/dashboard";
      case "admin":
        return "/admin/dashboard";
      default:
        return "/";
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center gap-8">
              <Link to="/" className="text-xl font-bold text-blue-600">
                PropertyRental
              </Link>
              <div className="hidden md:flex items-center gap-6">
                <Link
                  to="/"
                  className="text-gray-600 hover:text-gray-900 transition-colors"
                >
                  Browse
                </Link>
                {isAuthenticated && user?.role === "customer" && (
                  <Link
                    to="/my-bookings"
                    className="text-gray-600 hover:text-gray-900 transition-colors"
                  >
                    My Bookings
                  </Link>
                )}
                {isAuthenticated && user?.role === "owner" && (
                  <>
                    <Link
                      to="/owner/dashboard"
                      className="text-gray-600 hover:text-gray-900 transition-colors"
                    >
                      Dashboard
                    </Link>
                    <Link
                      to="/owner/properties"
                      className="text-gray-600 hover:text-gray-900 transition-colors"
                    >
                      My Properties
                    </Link>
                    <Link
                      to="/owner/bookings"
                      className="text-gray-600 hover:text-gray-900 transition-colors"
                    >
                      Booking Requests
                    </Link>
                  </>
                )}
                {isAuthenticated && user?.role === "admin" && (
                  <>
                    <Link
                      to="/admin/dashboard"
                      className="text-gray-600 hover:text-gray-900 transition-colors"
                    >
                      Dashboard
                    </Link>
                    <Link
                      to="/admin/properties"
                      className="text-gray-600 hover:text-gray-900 transition-colors"
                    >
                      Properties
                    </Link>
                    <Link
                      to="/admin/users"
                      className="text-gray-600 hover:text-gray-900 transition-colors"
                    >
                      Users
                    </Link>
                    <Link
                      to="/admin/bookings"
                      className="text-gray-600 hover:text-gray-900 transition-colors"
                    >
                      Bookings
                    </Link>
                  </>
                )}
              </div>
            </div>
            <div className="flex items-center gap-4">
              {isAuthenticated ? (
                <div className="flex items-center gap-4">
                  <Link
                    to={getDashboardLink()}
                    className="flex items-center gap-2"
                  >
                    <span className="text-sm text-gray-600">{user?.name}</span>
                    <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full capitalize">
                      {user?.role}
                    </span>
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="text-sm text-gray-600 hover:text-gray-900 transition-colors"
                  >
                    Logout
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-4">
                  <Link
                    to="/login"
                    className="text-sm text-gray-600 hover:text-gray-900 transition-colors"
                  >
                    Login
                  </Link>
                  <Link
                    to="/register"
                    className="text-sm bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    Register
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </nav>
      <main>
        <Outlet />
      </main>
    </div>
  );
}
