import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { LogOut, User } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();
  const location = useLocation();

  if (!user) return null;

  const getNavItems = () => {
    switch (user.role) {
      case 'client':
        return [
          { label: 'Dashboard', path: '/dashboard' },
          { label: 'File List', path: '/list_file' }
        ];
      case 'accountant':
        return [
          { label: 'Dashboard', path: '/account/dashboard' }
        ];
      case 'system_admin':
      case 'super_admin':
        return [
          { label: 'Dashboard', path: '/admin/dashboard' },
          { label: 'Text Management', path: '/admin/text_mng' },
          { label: 'Client Management', path: '/admin/client_mng' },
          { label: 'Accountant Management', path: '/admin/accountant_mng' },
          { label: 'Plan Management', path: '/admin/plan_mng' },
          { label: 'Department Management', path: '/admin/department_mng' },
          { label: 'File History', path: '/admin/history_file' }
        ];
      default:
        return [];
    }
  };

  const navItems = getNavItems();

  return (
    <nav className="bg-card border-b border-border">
      <div className="w-full mx-auto px-4 py-3">
        <div className="flex justify-between items-center">
          <div className="flex items-center space-x-6">
            <Link to="/" className="text-xl font-bold text-primary">
              <img
                src="/mark.png"
                alt="Convrt.ai Logo"
                className="h-8 md:h-10"
              />
            </Link>
            <div className="flex space-x-4">
              {navItems.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${location.pathname === item.path
                      ? 'bg-primary text-primary-foreground'
                      : 'text-muted-foreground hover:text-foreground hover:bg-secondary'
                    }`}
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2 text-sm">
              <User className="h-4 w-4" />
              <span className="text-foreground">{user.fullName}</span>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={logout}
              className="flex items-center space-x-2"
            >
              <LogOut className="h-4 w-4" />
              <span>Logout</span>
            </Button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;