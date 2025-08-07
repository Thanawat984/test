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

const AccountantManagement = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterState, setFilterState] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingAccountant, setEditingAccountant] = useState<any>(null);
  const [sortConfig, setSortConfig] = useState<{ key: string; direction: 'asc' | 'desc' } | null>(null);
  const { toast } = useToast();
  const itemsPerPage = 10;

  // Mock data
  const [accountants, setAccountants] = useState([
    {
      id: 1,
      name: 'Contabilidade Silva & Santos',
      linkedCompanies: ['TechCorp Industries', 'Retail Chain Co', 'Marketing Pro Inc'],
      state: 'approve'
    },
    {
      id: 2,
      name: 'Expert Accounting Solutions',
      linkedCompanies: ['Finance Solutions Inc', 'Global Trade Ltd'],
      state: 'accept'
    },
    {
      id: 3,
      name: 'Professional Tax Services',
      linkedCompanies: ['Service Plus LLC'],
      state: 'request'
    }
  ]);

  const handleSort = (key: string) => {
    let direction: 'asc' | 'desc' = 'asc';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const sortedAccountants = React.useMemo(() => {
    let sortableAccountants = [...accountants];
    if (sortConfig !== null) {
      sortableAccountants.sort((a, b) => {
        if (a[sortConfig.key as keyof typeof a] < b[sortConfig.key as keyof typeof b]) {
          return sortConfig.direction === 'asc' ? -1 : 1;
        }
        if (a[sortConfig.key as keyof typeof a] > b[sortConfig.key as keyof typeof b]) {
          return sortConfig.direction === 'asc' ? 1 : -1;
        }
        return 0;
      });
    }
    return sortableAccountants;
  }, [accountants, sortConfig]);

  const filteredAccountants = sortedAccountants.filter(accountant => {
    const matchesSearch = accountant.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesState = filterState === 'all' || accountant.state === filterState;
    return matchesSearch && matchesState;
  });

  const totalPages = Math.ceil(filteredAccountants.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedAccountants = filteredAccountants.slice(startIndex, startIndex + itemsPerPage);

  const handleAddAccountant = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const newAccountant = {
      id: accountants.length + 1,
      name: formData.get('name') as string,
      linkedCompanies: (formData.get('linkedCompanies') as string).split(',').map(c => c.trim()),
      state: formData.get('state') as string
    };
    setAccountants([...accountants, newAccountant]);
    setIsAddModalOpen(false);
    toast({ title: 'Accountant added successfully' });
  };

  const handleEditAccountant = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const updatedAccountants = accountants.map(accountant =>
      accountant.id === editingAccountant.id
        ? {
            ...accountant,
            name: formData.get('name') as string,
            linkedCompanies: (formData.get('linkedCompanies') as string).split(',').map(c => c.trim()),
            state: formData.get('state') as string
          }
        : accountant
    );
    setAccountants(updatedAccountants);
    setEditingAccountant(null);
    toast({ title: 'Accountant updated successfully' });
  };

  const handleDeleteAccountant = (id: number) => {
    setAccountants(accountants.filter(accountant => accountant.id !== id));
    toast({ title: 'Accountant deleted successfully' });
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
            <li><span className="text-foreground font-medium">Accountant Management</span></li>
          </ol>
        </nav>

        <Card>
          <CardHeader>
            <CardTitle>Accounting Companies</CardTitle>
          </CardHeader>
          <CardContent>
            {/* Search, Filter and Add */}
            <div className="flex flex-col md:flex-row gap-4 mb-6">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search accountants..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Select value={filterState} onValueChange={setFilterState}>
                <SelectTrigger className="w-full md:w-48">
                  <SelectValue placeholder="Filter by state" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All States</SelectItem>
                  <SelectItem value="request">Request</SelectItem>
                  <SelectItem value="accept">Accept</SelectItem>
                  <SelectItem value="approve">Approve</SelectItem>
                  <SelectItem value="reject">Reject</SelectItem>
                </SelectContent>
              </Select>
              <Dialog open={isAddModalOpen} onOpenChange={setIsAddModalOpen}>
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Accountant
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Add New Accountant</DialogTitle>
                  </DialogHeader>
                  <form onSubmit={handleAddAccountant} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="name">Name</Label>
                      <Input id="name" name="name" required />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="linkedCompanies">Linked Companies (comma separated)</Label>
                      <Input id="linkedCompanies" name="linkedCompanies" placeholder="Company 1, Company 2, Company 3" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="state">State</Label>
                      <Select name="state" defaultValue="request">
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
                    <Button type="submit" className="w-full">Add Accountant</Button>
                  </form>
                </DialogContent>
              </Dialog>
            </div>

            {/* Table */}
            <div className="border rounded-lg">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>No</TableHead>
                    <TableHead className="cursor-pointer" onClick={() => handleSort('name')}>
                      <div className="flex items-center">
                        Name <ArrowUpDown className="ml-2 h-4 w-4" />
                      </div>
                    </TableHead>
                    <TableHead>Linked Companies</TableHead>
                    <TableHead className="cursor-pointer" onClick={() => handleSort('state')}>
                      <div className="flex items-center">
                        State <ArrowUpDown className="ml-2 h-4 w-4" />
                      </div>
                    </TableHead>
                    <TableHead>Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paginatedAccountants.map((accountant) => (
                    <TableRow key={accountant.id}>
                      <TableCell>{accountant.id}</TableCell>
                      <TableCell className="font-medium">{accountant.name}</TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {accountant.linkedCompanies.map((company, index) => (
                            <Badge key={index} variant="outline" className="text-xs">
                              {company}
                            </Badge>
                          ))}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className={getStateColor(accountant.state)}>
                          {accountant.state}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex space-x-2">
                          <Dialog open={editingAccountant?.id === accountant.id} onOpenChange={(open) => !open && setEditingAccountant(null)}>
                            <DialogTrigger asChild>
                              <Button size="sm" variant="outline" onClick={() => setEditingAccountant(accountant)}>
                                <Edit className="h-4 w-4" />
                              </Button>
                            </DialogTrigger>
                            <DialogContent>
                              <DialogHeader>
                                <DialogTitle>Edit Accountant</DialogTitle>
                              </DialogHeader>
                              <form onSubmit={handleEditAccountant} className="space-y-4">
                                <div className="space-y-2">
                                  <Label htmlFor="edit-name">Name</Label>
                                  <Input id="edit-name" name="name" defaultValue={accountant.name} required />
                                </div>
                                <div className="space-y-2">
                                  <Label htmlFor="edit-linkedCompanies">Linked Companies (comma separated)</Label>
                                  <Input 
                                    id="edit-linkedCompanies" 
                                    name="linkedCompanies" 
                                    defaultValue={accountant.linkedCompanies.join(', ')} 
                                  />
                                </div>
                                <div className="space-y-2">
                                  <Label htmlFor="edit-state">State</Label>
                                  <Select name="state" defaultValue={accountant.state}>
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
                                <Button type="submit" className="w-full">Update Accountant</Button>
                              </form>
                            </DialogContent>
                          </Dialog>
                          <Button size="sm" variant="outline" onClick={() => handleDeleteAccountant(accountant.id)}>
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
                Showing {startIndex + 1} to {Math.min(startIndex + itemsPerPage, filteredAccountants.length)} of {filteredAccountants.length} accountants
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

export default AccountantManagement;