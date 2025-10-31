import { useState, Suspense, lazy } from "react";
import { Toaster } from "./components/ui/sonner";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import { AuthUser } from "./types/auth";
import { hasPermission } from "./types/auth";

// Lazy load components
const HomePage = lazy(() => import("./components/HomePage").then(module => ({ default: module.HomePage })));
const LoginPage = lazy(() => import("./components/LoginPage").then(module => ({ default: module.LoginPage })));
const ForgotPasswordPage = lazy(() => import("./components/ForgotPasswordPage").then(module => ({ default: module.ForgotPasswordPage })));
const RegisterPage = lazy(() => import("./components/RegisterPage").then(module => ({ default: module.RegisterPage })));
const AppLayout = lazy(() => import("./components/AppLayout").then(module => ({ default: module.AppLayout })));
const PatientDashboard = lazy(() => import("./components/PatientDashboard").then(module => ({ default: module.PatientDashboard })));
const AdminDashboardComplete = lazy(() => import("./components/AdminDashboardComplete").then(module => ({ default: module.AdminDashboardComplete })));
const LabUserDashboard = lazy(() => import("./components/LabUserDashboard").then(module => ({ default: module.LabUserDashboard })));
const ManagerDashboardComplete = lazy(() => import("./components/ManagerDashboardComplete").then(module => ({ default: module.ManagerDashboardComplete })));
const ServiceDashboard = lazy(() => import("./components/ServiceDashboard").then(module => ({ default: module.ServiceDashboard })));
const ChangePasswordPage = lazy(() => import("./components/ChangePasswordPage").then(module => ({ default: module.ChangePasswordPage })));

// Loading component
const LoadingSpinner = () => (
  <div className="flex items-center justify-center min-h-screen">
    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
  </div>
);

type PageView = "home" | "login" | "forgot-password" | "register" | "app" | "change-password";

function AppContent() {
  const { user, login, logout } = useAuth();
  const [currentPage, setCurrentPage] = useState<PageView>("home");

  const handleLogin = (userData: AuthUser) => {
    login(userData);
    setCurrentPage("app");
  };

  const handleLogout = () => {
    logout();
    setCurrentPage("home");
  };

  const handleChangePassword = () => {
    setCurrentPage("change-password");
  };

  const handleChangePasswordSuccess = () => {
    setCurrentPage("app");
  };

  const handleNavigateToLogin = () => {
    setCurrentPage("login");
  };

  const handleNavigateToForgotPassword = () => {
    // Check if user has permission to use forgot password
    if (user && !hasPermission(user.role, "FORGOT_PASSWORD")) {
      return;
    }
    setCurrentPage("forgot-password");
  };

  const handleNavigateToRegister = () => {
    setCurrentPage("register");
  };

  const handleBackToLogin = () => {
    setCurrentPage("login");
  };

  const handleRegisterSuccess = () => {
    setCurrentPage("login");
  };

  if (currentPage === "home") {
    return (
      <>
        <Suspense fallback={<LoadingSpinner />}>
          <HomePage onNavigateToLogin={handleNavigateToLogin} />
        </Suspense>
        <Toaster />
      </>
    );
  }

  if (currentPage === "login" && !user) {
    return (
      <>
        <Suspense fallback={<LoadingSpinner />}>
          <LoginPage
            onLogin={handleLogin}
            onNavigateToForgotPassword={handleNavigateToForgotPassword}
            onNavigateToRegister={handleNavigateToRegister}
          />
        </Suspense>
        <Toaster />
      </>
    );
  }

  if (currentPage === "forgot-password") {
    return (
      <>
        <Suspense fallback={<LoadingSpinner />}>
          <ForgotPasswordPage onBackToLogin={handleBackToLogin} />
        </Suspense>
        <Toaster />
      </>
    );
  }

  if (currentPage === "register") {
    return (
      <>
        <Suspense fallback={<LoadingSpinner />}>
          <RegisterPage
            onRegisterSuccess={handleRegisterSuccess}
            onNavigateToLogin={handleBackToLogin}
          />
        </Suspense>
        <Toaster />
      </>
    );
  }

  if (currentPage === "change-password") {
    return (
      <>
        <Suspense fallback={<LoadingSpinner />}>
          <ChangePasswordPage
            onSuccess={handleChangePasswordSuccess}
            onCancel={() => setCurrentPage("app")}
          />
        </Suspense>
        <Toaster />
      </>
    );
  }

  if (user) {
    // Check if user is a patient
    if (user.role === "patient") {
      return (
        <>
          <Suspense fallback={<LoadingSpinner />}>
            <PatientDashboard 
              onLogout={handleLogout}
              patientName={user.fullName}
            />
          </Suspense>
          <Toaster />
        </>
      );
    }
    
    // Check if user is an admin - show new AdminDashboard
    if (user.role === "admin") {
      return (
        <>
          <Suspense fallback={<LoadingSpinner />}>
            <AdminDashboardComplete 
              onLogout={handleLogout}
              adminName={user.fullName}
            />
          </Suspense>
          <Toaster />
        </>
      );
    }
    
    // Check if user is a manager - show Manager Dashboard
    if (user.role === "manager") {
      return (
        <>
          <Suspense fallback={<LoadingSpinner />}>
            <ManagerDashboardComplete 
              onLogout={handleLogout}
              managerName={user.fullName}
            />
          </Suspense>
          <Toaster />
        </>
      );
    }
    
    // Check if user is a lab user - show Lab User Dashboard
    if (user.role === "lab_user") {
      return (
        <>
          <Suspense fallback={<LoadingSpinner />}>
            <LabUserDashboard 
              onLogout={handleLogout}
              labUserName={user.fullName}
            />
          </Suspense>
          <Toaster />
        </>
      );
    }
    
    // Check if user is a service user - show Service Dashboard
    if (user.role === "service_user") {
      return (
        <>
          <Suspense fallback={<LoadingSpinner />}>
            <ServiceDashboard 
              onLogout={handleLogout}
              serviceTechName={user.fullName}
            />
          </Suspense>
          <Toaster />
        </>
      );
    }
    
    // Otherwise show the regular app layout for other roles
    return (
      <>
        <Suspense fallback={<LoadingSpinner />}>
          <AppLayout 
            onLogout={handleLogout}
            onChangePassword={handleChangePassword}
          />
        </Suspense>
        <Toaster />
      </>
    );
  }

  return (
    <>
      <Suspense fallback={<LoadingSpinner />}>
        <HomePage onNavigateToLogin={handleNavigateToLogin} />
      </Suspense>
      <Toaster />
    </>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
