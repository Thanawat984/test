import React, { useState } from 'react';
import Layout from '@/components/layout/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Search, Plus, Edit, Trash2, ArrowUpDown } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const ClientManagement = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRole, setFilterRole] = useState('all');
  const [filterPermission, setFilterPermission] = useState('all');
  const [filterDepartment, setFilterDepartment] = useState('all');
  const [filterState, setFilterState] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [editingClient, setEditingClient] = useState<any>(null);
  const [sortConfig, setSortConfig] = useState<{ key: string; direction: 'asc' | 'desc' } | null>(null);
  const { toast } = useToast();
  const itemsPerPage = 10;

  // Mock data
  const [clients, setClients] = useState([
    {
      id: 1,
      fullName: 'João Silva',
      corporateEmail: 'joao@techcorp.com',
      role: 'accounting department',
      permission: 'view files',
      linkedCompany: 'TechCorp Industries',
      department: 'Finance',
      phone: '+55 11 99999-9999',
      cnpj: '12.345.678/0001-90',
      state: 'approve'
    },
    {
      id: 2,
      fullName: 'Maria Santos',
      corporateEmail: 'maria@retailco.com',
      role: 'Business Owner',
      permission: 'send documents',
      linkedCompany: 'Retail Chain Co',
      department: 'Management',
      phone: '+55 11 88888-8888',
      cnpj: '98.765.432/0001-10',
      state: 'accept'
    }
  ]);

  const handleSort = (key: string) => {
    let direction: 'asc' | 'desc' = 'asc';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const sortedClients = React.useMemo(() => {
    let sortableClients = [...clients];
    if (sortConfig !== null) {
      sortableClients.sort((a, b) => {
        if (a[sortConfig.key as keyof typeof a] < b[sortConfig.key as keyof typeof b]) {
          return sortConfig.direction === 'asc' ? -1 : 1;
        }
        if (a[sortConfig.key as keyof typeof a] > b[sortConfig.key as keyof typeof b]) {
          return sortConfig.direction === 'asc' ? 1 : -1;
        }
        return 0;
      });
    }
    return sortableClients;
  }, [clients, sortConfig]);

  const filteredClients = sortedClients.filter(client => {
    const matchesSearch = client.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         client.corporateEmail.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = filterRole === 'all' || client.role === filterRole;
    const matchesPermission = filterPermission === 'all' || client.permission === filterPermission;
    const matchesDepartment = filterDepartment === 'all' || client.department === filterDepartment;
    const matchesState = filterState === 'all' || client.state === filterState;
    
    return matchesSearch && matchesRole && matchesPermission && matchesDepartment && matchesState;
  });

  const totalPages = Math.ceil(filteredClients.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedClients = filteredClients.slice(startIndex, startIndex + itemsPerPage);

  const handleEditClient = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const updatedClients = clients.map(client =>
      client.id === editingClient.id
        ? {
            ...client,
            fullName: formData.get('fullName') as string,
            corporateEmail: formData.get('corporateEmail') as string,
            role: formData.get('role') as string,
            permission: formData.get('permission') as string,
            linkedCompany: formData.get('linkedCompany') as string,
            department: formData.get('department') as string,
            phone: formData.get('phone') as string,
            cnpj: formData.get('cnpj') as string,
            state: formData.get('state') as string
          }
        : client
    );
    setClients(updatedClients);
    setEditingClient(null);
    toast({ title: 'Client updated successfully' });
  };

  const handleDeleteClient = (id: number) => {
    setClients(clients.filter(client => client.id !== id));
    toast({ title: 'Client deleted successfully' });
  };

  const getStateColor = (state: string) => {
    switch (state) {
      case 'approve':
        return 'bg-success-light text-success';
      case 'accept':
        return 'bg-primary-light text-primary';
      case 'request':
        return 'bg-warning-light text-warning';
      case 'reject':
        return 'bg-destructive-light text-destructive';
      default:
        return 'bg-secondary text-secondary-foreground';
    }
  };

  return (
    <Layout>
      <div className="space-y-6">
        {/* Breadcrumbs */}
        <nav className="flex" aria-label="Breadcrumb">
          <ol className="flex items-center space-x-2">
            <li><span className="text-muted-foreground">Admin</span></li>
            <li><span className="text-muted-foreground">/</span></li>
            <li><span className="text-foreground font-medium">Client Management</span></li>
          </ol>
        </nav>
        <Card>
          <CardHeader>
            <CardTitle>Client Accounts</CardTitle>
          </CardHeader>
          <CardContent>
            {/* Search and Filters */}
            <div className="grid grid-cols-1 md:grid-cols-6 gap-4 mb-6">
              <div className="relative col-span-2">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search clients..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Select value={filterRole} onValueChange={setFilterRole}>
                <SelectTrigger>
                  <SelectValue placeholder="Role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Roles</SelectItem>
                  <SelectItem value="accounting department">Accounting Department</SelectItem>
                  <SelectItem value="Business Owner">Business Owner</SelectItem>
                  <SelectItem value="Accountants">Accountants</SelectItem>
                </SelectContent>
              </Select>
              <Select value={filterPermission} onValueChange={setFilterPermission}>
                <SelectTrigger>
                  <SelectValue placeholder="Permission" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Permissions</SelectItem>
                  <SelectItem value="view files">View Files</SelectItem>
                  <SelectItem value="send documents">Send Documents</SelectItem>
                  <SelectItem value="access financial dashboard">Financial Dashboard</SelectItem>
                  <SelectItem value="respond to AI">Respond to AI</SelectItem>
                </SelectContent>
              </Select>
              <Select value={filterDepartment} onValueChange={setFilterDepartment}>
                <SelectTrigger>
                  <SelectValue placeholder="Department" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Departments</SelectItem>
                  <SelectItem value="Finance">Finance</SelectItem>
                  <SelectItem value="Management">Management</SelectItem>
                  <SelectItem value="Operations">Operations</SelectItem>
                </SelectContent>
              </Select>
              <Select value={filterState} onValueChange={setFilterState}>
                <SelectTrigger>
                  <SelectValue placeholder="State" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All States</SelectItem>
                  <SelectItem value="request">Request</SelectItem>
                  <SelectItem value="accept">Accept</SelectItem>
                  <SelectItem value="approve">Approve</SelectItem>
                  <SelectItem value="reject">Reject</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Table */}
            <div className="border rounded-lg">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>No</TableHead>
                    <TableHead className="cursor-pointer" onClick={() => handleSort('fullName')}>
                      <div className="flex items-center">
                        Full Name <ArrowUpDown className="ml-2 h-4 w-4" />
                      </div>
                    </TableHead>
                    <TableHead className="cursor-pointer" onClick={() => handleSort('corporateEmail')}>
                      <div className="flex items-center">
                        Corporate Email <ArrowUpDown className="ml-2 h-4 w-4" />
                      </div>
                    </TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Permission</TableHead>
                    <TableHead>Linked Company</TableHead>
                    <TableHead className="cursor-pointer" onClick={() => handleSort('department')}>
                      <div className="flex items-center">
                        Department <ArrowUpDown className="ml-2 h-4 w-4" />
                      </div>
                    </TableHead>
                    <TableHead>Phone/WhatsApp</TableHead>
                    <TableHead>CNPJ</TableHead>
                    <TableHead>State</TableHead>
                    <TableHead>Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paginatedClients.map((client) => (
                    <TableRow key={client.id}>
                      <TableCell>{client.id}</TableCell>
                      <TableCell className="font-medium">{client.fullName}</TableCell>
                      <TableCell>{client.corporateEmail}</TableCell>
                      <TableCell>{client.role}</TableCell>
                      <TableCell>{client.permission}</TableCell>
                      <TableCell>{client.linkedCompany}</TableCell>
                      <TableCell>{client.department}</TableCell>
                      <TableCell>{client.phone}</TableCell>
                      <TableCell>{client.cnpj}</TableCell>
                      <TableCell>
                        <Badge className={getStateColor(client.state)}>
                          {client.state}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex space-x-2">
                          <Dialog open={editingClient?.id === client.id} onOpenChange={(open) => !open && setEditingClient(null)}>
                            <DialogTrigger asChild>
                              <Button size="sm" variant="outline" onClick={() => setEditingClient(client)}>
                                <Edit className="h-4 w-4" />
                              </Button>
                            </DialogTrigger>
                            <DialogContent className="max-w-2xl">
                              <DialogHeader>
                                <DialogTitle>Edit Client</DialogTitle>
                              </DialogHeader>
                              <form onSubmit={handleEditClient} className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                  <div className="space-y-2">
                                    <Label htmlFor="fullName">Full Name</Label>
                                    <Input id="fullName" name="fullName" defaultValue={client.fullName} required />
                                  </div>
                                  <div className="space-y-2">
                                    <Label htmlFor="corporateEmail">Corporate Email</Label>
                                    <Input id="corporateEmail" name="corporateEmail" type="email" defaultValue={client.corporateEmail} required />
                                  </div>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                  <div className="space-y-2">
                                    <Label htmlFor="role">Role</Label>
                                    <Select name="role" defaultValue={client.role}>
                                      <SelectTrigger>
                                        <SelectValue />
                                      </SelectTrigger>
                                      <SelectContent>
                                        <SelectItem value="accounting department">Accounting Department</SelectItem>
                                        <SelectItem value="Business Owner">Business Owner</SelectItem>
                                        <SelectItem value="Accountants">Accountants</SelectItem>
                                      </SelectContent>
                                    </Select>
                                  </div>
                                  <div className="space-y-2">
                                    <Label htmlFor="permission">Permission</Label>
                                    <Select name="permission" defaultValue={client.permission}>
                                      <SelectTrigger>
                                        <SelectValue />
                                      </SelectTrigger>
                                      <SelectContent>
                                        <SelectItem value="view files">View Files</SelectItem>
                                        <SelectItem value="send documents">Send Documents</SelectItem>
                                        <SelectItem value="access financial dashboard">Financial Dashboard</SelectItem>
                                        <SelectItem value="respond to AI">Respond to AI</SelectItem>
                                      </SelectContent>
                                    </Select>
                                  </div>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                  <div className="space-y-2">
                                    <Label htmlFor="linkedCompany">Linked Company</Label>
                                    <Input id="linkedCompany" name="linkedCompany" defaultValue={client.linkedCompany} required />
                                  </div>
                                  <div className="space-y-2">
                                    <Label htmlFor="department">Department</Label>
                                    <Input id="department" name="department" defaultValue={client.department} required />
                                  </div>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                  <div className="space-y-2">
                                    <Label htmlFor="phone">Phone/WhatsApp</Label>
                                    <Input id="phone" name="phone" defaultValue={client.phone} required />
                                  </div>
                                  <div className="space-y-2">
                                    <Label htmlFor="cnpj">CNPJ</Label>
                                    <Input id="cnpj" name="cnpj" defaultValue={client.cnpj} required />
                                  </div>
                                </div>
                                <div className="space-y-2">
                                  <Label htmlFor="state">State</Label>
                                  <Select name="state" defaultValue={client.state}>
                                    <SelectTrigger>
                                      <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                      <SelectItem value="request">Request</SelectItem>
                                      <SelectItem value="accept">Accept</SelectItem>
                                      <SelectItem value="approve">Approve</SelectItem>
                                      <SelectItem value="reject">Reject</SelectItem>
                                    </SelectContent>
                                  </Select>
                                </div>
                                <Button type="submit" className="w-full">Update Client</Button>
                              </form>
                            </DialogContent>
                          </Dialog>
                          <Button size="sm" variant="outline" onClick={() => handleDeleteClient(client.id)}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            {/* Pagination */}
            <div className="flex items-center justify-between mt-6">
              <div className="text-sm text-muted-foreground">
                Showing {startIndex + 1} to {Math.min(startIndex + itemsPerPage, filteredClients.length)} of {filteredClients.length} clients
              </div>
              <div className="flex space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  disabled={currentPage === 1}
                >
                  Previous
                </Button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                  <Button
                    key={page}
                    variant={currentPage === page ? "default" : "outline"}
                    size="sm"
                    onClick={() => setCurrentPage(page)}
                  >
                    {page}
                  </Button>
                ))}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                  disabled={currentPage === totalPages}
                >
                  Next
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
};

export default ClientManagement;