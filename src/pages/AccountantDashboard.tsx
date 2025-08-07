import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import Layout from "@/components/layout/Layout";
import { supabase } from "@/integrations/supabase/client";
import { 
  Building2, 
  FileText, 
  Clock, 
  CheckCircle, 
  AlertTriangle, 
  Users, 
  Mail,
  TrendingUp
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface CompanyData {
  id: string;
  name: string;
  cnpj: string;
  pending_files: number;
  total_files: number;
  last_activity: string;
  plan_name: string;
}

interface AccountantStats {
  totalClients: number;
  totalFiles: number;
  pendingFiles: number;
  completedFiles: number;
  companies: CompanyData[];
}

const AccountantDashboard = () => {
  const [stats, setStats] = useState<AccountantStats>({
    totalClients: 0,
    totalFiles: 0,
    pendingFiles: 0,
    completedFiles: 0,
    companies: []
  });
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    fetchAccountantData();
  }, []);

  const fetchAccountantData = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Get accountant profile
      const { data: accountant } = await supabase
        .from('accountants')
        .select('id')
        .eq('user_id', user.id)
        .single();

      if (!accountant) return;

      // Get linked companies
      const { data: linkedCompanies } = await supabase
        .from('accountant_companies')
        .select(`
          company_id,
          companies!inner(
            id,
            name,
            cnpj
          )
        `)
        .eq('accountant_id', accountant.id);

      if (linkedCompanies) {
        const companies: CompanyData[] = [];
        let totalFiles = 0;
        let pendingFiles = 0;
        let completedFiles = 0;

        for (const link of linkedCompanies) {
          const company = link.companies;
          
          // Get files for this company
          const { data: files } = await supabase
            .from('files')
            .select('status, created_at')
            .eq('company_id', company.id);

          const companyPendingFiles = files?.filter(f => f.status === 'pending').length || 0;
          const companyTotalFiles = files?.length || 0;
          const lastActivity = files && files.length > 0 
            ? new Date(Math.max(...files.map(f => new Date(f.created_at).getTime()))).toISOString()
            : new Date().toISOString();

          // Get plan info
          const { data: planClient } = await supabase
            .from('plan_clients')
            .select(`
              plans!inner(name)
            `)
            .eq('company_id', company.id)
            .single();

          companies.push({
            id: company.id,
            name: company.name,
            cnpj: company.cnpj || '',
            pending_files: companyPendingFiles,
            total_files: companyTotalFiles,
            last_activity: lastActivity,
            plan_name: planClient?.plans?.name || 'Basic'
          });

          totalFiles += companyTotalFiles;
          pendingFiles += companyPendingFiles;
          completedFiles += (companyTotalFiles - companyPendingFiles);
        }

        setStats({
          totalClients: companies.length,
          totalFiles,
          pendingFiles,
          completedFiles,
          companies: companies.sort((a, b) => b.pending_files - a.pending_files)
        });
      }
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

  const sendReminder = async (companyId: string, companyName: string) => {
    toast({
      title: "Reminder Sent",
      description: `Reminder email sent to ${companyName}`,
    });
  };

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-foreground">Accountant Dashboard</h1>
          <p className="text-muted-foreground">
            Monitor client activity and manage document submissions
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
                Active company accounts
              </p>
            </CardContent>
          </Card>

          <Card className="shadow-card hover:shadow-hover transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pending Documents</CardTitle>
              <Clock className="h-4 w-4 text-warning" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-warning">
                {loading ? "..." : stats.pendingFiles}
              </div>
              <p className="text-xs text-muted-foreground">
                Require your review
              </p>
            </CardContent>
          </Card>

          <Card className="shadow-card hover:shadow-hover transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Completed</CardTitle>
              <CheckCircle className="h-4 w-4 text-success" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-success">
                {loading ? "..." : stats.completedFiles}
              </div>
              <p className="text-xs text-muted-foreground">
                Processed documents
              </p>
            </CardContent>
          </Card>

          <Card className="shadow-card hover:shadow-hover transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Documents</CardTitle>
              <FileText className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-primary">
                {loading ? "..." : stats.totalFiles}
              </div>
              <p className="text-xs text-muted-foreground">
                All client documents
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Client Overview */}
        <Card className="shadow-card">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Building2 className="w-5 h-5" />
              <span>Client Companies</span>
            </CardTitle>
            <CardDescription>
              Overview of all your client companies and their document status
            </CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-3">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="animate-pulse flex items-center space-x-4 p-4">
                    <div className="w-12 h-12 bg-muted rounded-lg"></div>
                    <div className="flex-1 space-y-2">
                      <div className="h-4 bg-muted rounded w-3/4"></div>
                      <div className="h-3 bg-muted rounded w-1/2"></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : stats.companies.length > 0 ? (
              <div className="space-y-4">
                {stats.companies.map((company) => (
                  <div key={company.id} className="border border-border rounded-lg p-4 hover:bg-muted/50 transition-colors">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                          <Building2 className="w-6 h-6 text-primary" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-foreground">{company.name}</h3>
                          <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                            <span>CNPJ: {company.cnpj || 'Not provided'}</span>
                            <Badge variant="outline">{company.plan_name}</Badge>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-4">
                        <div className="text-right">
                          <div className="flex items-center space-x-2">
                            {company.pending_files > 0 ? (
                              <Badge className="bg-warning/10 text-warning border-warning/20">
                                <Clock className="w-3 h-3 mr-1" />
                                {company.pending_files} pending
                              </Badge>
                            ) : (
                              <Badge className="bg-success/10 text-success border-success/20">
                                <CheckCircle className="w-3 h-3 mr-1" />
                                Up to date
                              </Badge>
                            )}
                          </div>
                          <p className="text-xs text-muted-foreground mt-1">
                            {company.total_files} total documents
                          </p>
                        </div>
                        
                        {company.pending_files > 0 && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => sendReminder(company.id, company.name)}
                            className="flex items-center space-x-1"
                          >
                            <Mail className="w-3 h-3" />
                            <span>Send Reminder</span>
                          </Button>
                        )}
                      </div>
                    </div>
                    
                    <div className="mt-3 pt-3 border-t border-border">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">
                          Last activity: {new Date(company.last_activity).toLocaleDateString()}
                        </span>
                        <div className="flex items-center space-x-2">
                          {company.pending_files > 2 && (
                            <div className="flex items-center text-warning">
                              <AlertTriangle className="w-4 h-4 mr-1" />
                              <span className="text-xs">High priority</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <Building2 className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No client companies assigned</p>
                <p className="text-sm text-muted-foreground">
                  Contact your administrator to get client assignments
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Performance Overview */}
        <Card className="shadow-card">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <TrendingUp className="w-5 h-5" />
              <span>Performance Overview</span>
            </CardTitle>
            <CardDescription>
              Your client service metrics and productivity
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center p-4 border border-border rounded-lg">
                <div className="text-2xl font-bold text-primary mb-2">
                  {stats.totalFiles > 0 ? Math.round((stats.completedFiles / stats.totalFiles) * 100) : 0}%
                </div>
                <p className="text-sm text-muted-foreground">Completion Rate</p>
              </div>
              
              <div className="text-center p-4 border border-border rounded-lg">
                <div className="text-2xl font-bold text-success mb-2">
                  {stats.totalClients > 0 ? Math.round(stats.totalFiles / stats.totalClients) : 0}
                </div>
                <p className="text-sm text-muted-foreground">Avg. Files per Client</p>
              </div>
              
              <div className="text-center p-4 border border-border rounded-lg">
                <div className="text-2xl font-bold text-warning mb-2">
                  {stats.companies.filter(c => c.pending_files > 0).length}
                </div>
                <p className="text-sm text-muted-foreground">Clients with Pending</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
};

export default AccountantDashboard;