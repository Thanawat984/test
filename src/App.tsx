import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import ProtectedRoute from "./components/auth/ProtectedRoute";
import NotFound from "./pages/NotFound";
import LoginForm from "./components/auth//LoginForm";
import ClientDashboard from "./pages/client/Dashboard";
import FileList from "./pages/client/FileList";
import AccountantDashboard from "./pages/accountant//Dashboard";
import AdminDashboard from "./pages/admin/Dashboard";
import TextManagement from "./pages/admin/TextManagement";
import ClientManagement from "./pages/admin/ClientManagement";
import AccountantManagement from "./pages/admin/AccountantManagement";
import PlanManagement from "./pages/admin/PlanManagement";
import DepartmentManagement from "./pages/admin/DepartmentManagement";
import FileHistory from "./pages/admin/FileHistory";

const queryClient = new QueryClient();

const AppRoutes = () => {
  const { user } = useAuth();

  const getDefaultRoute = () => {
    if (!user) return "/login";
    
    switch (user.role) {
      case 'client':
        return '/dashboard';
      case 'accountant':
        return '/account/dashboard';
      case 'system_admin':
      case 'super_admin':
        return '/admin/dashboard';
      default:
        return '/dashboard';
    }
  };

  return (
    <Routes>
      <Route path="/login" element={<LoginForm />} />
      <Route path="/" element={<Navigate to={getDefaultRoute()} replace />} />
      
      {/* Client Routes */}
      <Route path="/dashboard" element={
        <ProtectedRoute allowedRoles={['client']}>
          <ClientDashboard />
        </ProtectedRoute>
      } />
      
      <Route path="/list_file" element={
        <ProtectedRoute allowedRoles={['client']}>
          <FileList />
        </ProtectedRoute>
      } />
      
      {/* Accountant Routes */}
      <Route path="/account/dashboard" element={
        <ProtectedRoute allowedRoles={['accountant']}>
          <AccountantDashboard />
        </ProtectedRoute>
      } />
      
      {/* Admin Routes */}
      <Route path="/admin/dashboard" element={
        <ProtectedRoute allowedRoles={['system_admin', 'super_admin']}>
          <AdminDashboard />
        </ProtectedRoute>
      } />
      <Route path="/admin/text_mng" element={
        <ProtectedRoute allowedRoles={['system_admin', 'super_admin']}>
          <TextManagement />
        </ProtectedRoute>
      } />
      <Route path="/admin/client_mng" element={
        <ProtectedRoute allowedRoles={['system_admin', 'super_admin']}>
          <ClientManagement />
        </ProtectedRoute>
      } />
      <Route path="/admin/accountant_mng" element={
        <ProtectedRoute allowedRoles={['system_admin', 'super_admin']}>
          <AccountantManagement />
        </ProtectedRoute>
      } />
      <Route path="/admin/plan_mng" element={
        <ProtectedRoute allowedRoles={['system_admin', 'super_admin']}>
          <PlanManagement />
        </ProtectedRoute>
      } />
      <Route path="/admin/department_mng" element={
        <ProtectedRoute allowedRoles={['system_admin', 'super_admin']}>
          <DepartmentManagement />
        </ProtectedRoute>
      } />
      <Route path="/admin/history_file" element={
        <ProtectedRoute allowedRoles={['system_admin', 'super_admin']}>
          <FileHistory />
        </ProtectedRoute>
      } />
      
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

const App = () => (

  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <AuthProvider>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </AuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
