import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Layout from "@/components/layout/Layout";
import { supabase } from "@/integrations/supabase/client";
import { 
  Users, 
  Building2, 
  FileText, 
  Briefcase, 
  TrendingUp, 
  HardDrive,
  AlertTriangle,
  CheckCircle,
  Clock
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface AdminStats {
  totalClients: number;
  totalAccountants: number;
  totalFiles: number;
  totalPlans: number;
  storageUsed: number;
  storageLimit: number;
  recentActivities: Array<{
    id: string;
    action: string;
    user: string;
    timestamp: string;
  }>;
  topClients: Array<{
    name: string;
    files: number;
    storage: number;
  }>;
}

const AdminDashboard = () => {
  const [stats, setStats] = useState<AdminStats>({
    totalClients: 0,
    totalAccountants: 0,
    totalFiles: 0,
    totalPlans: 0,
    storageUsed: 0,
    storageLimit: 0,
    recentActivities: [],
    topClients: []
  });
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    fetchAdminData();
  }, []);

  const fetchAdminData = async () => {
    try {
      // Fetch all data in parallel
      const [
        { data: profiles },
        { data: accountants },
        { data: files },
        { data: plans },
        { data: companies }
      ] = await Promise.all([
        supabase.from('profiles').select('role, full_name'),
        supabase.from('accountants').select('*'),
        supabase.from('files').select('size_mb, company_id, created_at'),
        supabase.from('plans').select('*'),
        supabase.from('companies').select('name')
      ]);

      const totalClients = profiles?.filter(p => p.role === 'client').length || 0;
      const totalAccountants = accountants?.length || 0;
      const totalFiles = files?.length || 0;
      const totalPlans = plans?.length || 0;
      
      const storageUsed = files?.reduce((sum, file) => sum + (file.size_mb || 0), 0) || 0;
      const storageLimit = plans?.reduce((sum, plan) => sum + (plan.space_limit_mb || 0), 0) || 0;

      // Calculate top clients by file count
      const clientFileCount = new Map();
      files?.forEach(file => {
        if (file.company_id) {
          clientFileCount.set(file.company_id, (clientFileCount.get(file.company_id) || 0) + 1);
        }
      });

      const topClients = Array.from(clientFileCount.entries())
        .sort(([,a], [,b]) => b - a)
        .slice(0, 5)
        .map(([companyId, fileCount]) => ({
          name: `Company ${companyId.slice(0, 8)}...`,
          files: fileCount,
          storage: files?.filter(f => f.company_id === companyId)
            .reduce((sum, f) => sum + (f.size_mb || 0), 0) || 0
        }));

      // Mock recent activities (in real app, this would come from access_logs)
      const recentActivities = [
        { id: '1', action: 'File uploaded', user: 'Client A', timestamp: new Date().toISOString() },
        { id: '2', action: 'Account created', user: 'New User', timestamp: new Date(Date.now() - 3600000).toISOString() },
        { id: '3', action: 'File approved', user: 'Accountant B', timestamp: new Date(Date.now() - 7200000).toISOString() }
      ];

      setStats({
        totalClients,
        totalAccountants,
        totalFiles,
        totalPlans,
        storageUsed,
        storageLimit,
        recentActivities,
        topClients
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to load dashboard data",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const formatBytes = (mb: number) => {
    if (mb < 1024) return `${mb.toFixed(1)} MB`;
    return `${(mb / 1024).toFixed(1)} GB`;
  };

  const getStoragePercentage = () => {
    if (stats.storageLimit === 0) return 0;
    return Math.round((stats.storageUsed / stats.storageLimit) * 100);
  };

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-foreground">Admin Dashboard</h1>
          <p className="text-muted-foreground">
            System overview and management controls
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="shadow-card hover:shadow-hover transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Clients</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-foreground">
                {loading ? "..." : stats.totalClients}
              </div>
              <p className="text-xs text-muted-foreground">
                Active client accounts
              </p>
            </CardContent>
          </Card>

          <Card className="shadow-card hover:shadow-hover transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Accountants</CardTitle>
              <Briefcase className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-foreground">
                {loading ? "..." : stats.totalAccountants}
              </div>
              <p className="text-xs text-muted-foreground">
                Registered accountants
              </p>
            </CardContent>
          </Card>

          <Card className="shadow-card hover:shadow-hover transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Files</CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-foreground">
                {loading ? "..." : stats.totalFiles}
              </div>
              <p className="text-xs text-muted-foreground">
                Documents in system
              </p>
            </CardContent>
          </Card>

          <Card className="shadow-card hover:shadow-hover transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Storage Used</CardTitle>
              <HardDrive className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-foreground">
                {loading ? "..." : formatBytes(stats.storageUsed)}
              </div>
              <p className="text-xs text-muted-foreground">
                {getStoragePercentage()}% of total capacity
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Storage Overview */}
          <Card className="shadow-card">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <HardDrive className="w-5 h-5" />
                <span>Storage Overview</span>
              </CardTitle>
              <CardDescription>
                System storage usage and capacity planning
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Used Storage</span>
                  <span className="font-medium">{formatBytes(stats.storageUsed)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Total Capacity</span>
                  <span className="font-medium">{formatBytes(stats.storageLimit)}</span>
                </div>
                <div className="w-full bg-muted rounded-full h-2">
                  <div 
                    className={`h-2 rounded-full transition-all ${
                      getStoragePercentage() > 80 ? 'bg-destructive' : 
                      getStoragePercentage() > 60 ? 'bg-warning' : 'bg-success'
                    }`}
                    style={{ width: `${Math.min(getStoragePercentage(), 100)}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">{getStoragePercentage()}% utilized</span>
                  {getStoragePercentage() > 80 && (
                    <div className="flex items-center text-destructive">
                      <AlertTriangle className="w-4 h-4 mr-1" />
                      <span>High usage</span>
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Top Clients */}
          <Card className="shadow-card">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <TrendingUp className="w-5 h-5" />
                <span>Most Active Clients</span>
              </CardTitle>
              <CardDescription>
                Clients with highest document activity
              </CardDescription>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="space-y-3">
                  {[...Array(3)].map((_, i) => (
                    <div key={i} className="animate-pulse flex items-center justify-between">
                      <div className="h-4 bg-muted rounded w-1/2"></div>
                      <div className="h-4 bg-muted rounded w-1/4"></div>
                    </div>
                  ))}
                </div>
              ) : stats.topClients.length > 0 ? (
                <div className="space-y-3">
                  {stats.topClients.map((client, index) => (
                    <div key={index} className="flex items-center justify-between p-3 border border-border rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${
                          index === 0 ? 'bg-yellow-500 text-white' :
                          index === 1 ? 'bg-gray-400 text-white' :
                          index === 2 ? 'bg-amber-600 text-white' :
                          'bg-muted text-muted-foreground'
                        }`}>
                          {index + 1}
                        </div>
                        <span className="font-medium text-foreground">{client.name}</span>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium">{client.files} files</p>
                        <p className="text-xs text-muted-foreground">{formatBytes(client.storage)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-center text-muted-foreground py-4">No client data available</p>
              )}
            </CardContent>
          </Card>
        </div>

        {/* System Health */}
        <Card className="shadow-card">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <CheckCircle className="w-5 h-5" />
              <span>System Health</span>
            </CardTitle>
            <CardDescription>
              Key system metrics and status indicators
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center p-4 border border-border rounded-lg">
                <div className="w-12 h-12 bg-success/10 rounded-full flex items-center justify-center mx-auto mb-3">
                  <CheckCircle className="w-6 h-6 text-success" />
                </div>
                <h3 className="font-medium text-foreground mb-1">System Status</h3>
                <p className="text-sm text-success">All services online</p>
              </div>
              
              <div className="text-center p-4 border border-border rounded-lg">
                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Users className="w-6 h-6 text-primary" />
                </div>
                <h3 className="font-medium text-foreground mb-1">User Activity</h3>
                <p className="text-sm text-primary">
                  {stats.totalClients + stats.totalAccountants} active users
                </p>
              </div>
              
              <div className="text-center p-4 border border-border rounded-lg">
                <div className="w-12 h-12 bg-warning/10 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Clock className="w-6 h-6 text-warning" />
                </div>
                <h3 className="font-medium text-foreground mb-1">Pending Tasks</h3>
                <p className="text-sm text-warning">Review required</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
};

export default AdminDashboard;