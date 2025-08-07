import React, { useState } from 'react';
import Layout from '@/components/layout/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Search, Download, Eye } from 'lucide-react';

const FileList = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Mock data
  const files = [
    {
      id: 1,
      type: 'Invoice',
      period: '2024-01',
      linkedCompany: 'Test Company',
      amount: 1500.00,
      dueDate: '2024-01-15',
      state: 'approved',
      createdAt: '2024-01-10'
    },
    {
      id: 2,
      type: 'Receipt',
      period: '2024-01',
      linkedCompany: 'Test Company',
      amount: 250.00,
      dueDate: '2024-01-20',
      state: 'pending',
      createdAt: '2024-01-12'
    },
    {
      id: 3,
      type: 'Bank Statement',
      period: '2024-01',
      linkedCompany: 'Test Company',
      amount: 0,
      dueDate: '2024-01-31',
      state: 'reviewed',
      createdAt: '2024-01-15'
    }
  ];

  const filteredFiles = files.filter(file => {
    const matchesSearch = file.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         file.linkedCompany.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterType === 'all' || file.type.toLowerCase() === filterType.toLowerCase();
    return matchesSearch && matchesFilter;
  });

  const totalPages = Math.ceil(filteredFiles.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedFiles = filteredFiles.slice(startIndex, startIndex + itemsPerPage);

  const getStateColor = (state: string) => {
    switch (state) {
      case 'approved':
        return 'bg-success-light text-success';
      case 'pending':
        return 'bg-warning-light text-warning';
      case 'reviewed':
        return 'bg-primary-light text-primary';
      default:
        return 'bg-secondary text-secondary-foreground';
    }
  };

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground">File List</h1>
          <p className="text-muted-foreground">View and manage your uploaded documents</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Document Files</CardTitle>
          </CardHeader>
          <CardContent>
            {/* Search and Filter */}
            <div className="flex flex-col md:flex-row gap-4 mb-6">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search files..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Select value={filterType} onValueChange={setFilterType}>
                <SelectTrigger className="w-full md:w-48">
                  <SelectValue placeholder="Filter by type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="invoice">Invoice</SelectItem>
                  <SelectItem value="receipt">Receipt</SelectItem>
                  <SelectItem value="bank statement">Bank Statement</SelectItem>
                  <SelectItem value="tax document">Tax Document</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Table */}
            <div className="border rounded-lg">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>No</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Period</TableHead>
                    <TableHead>Linked Company</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Due Date</TableHead>
                    <TableHead>State</TableHead>
                    <TableHead>Created At</TableHead>
                    <TableHead>Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paginatedFiles.map((file) => (
                    <TableRow key={file.id}>
                      <TableCell>{file.id}</TableCell>
                      <TableCell className="font-medium">{file.type}</TableCell>
                      <TableCell>{file.period}</TableCell>
                      <TableCell>{file.linkedCompany}</TableCell>
                      <TableCell>
                        {file.amount > 0 ? `R$ ${file.amount.toFixed(2)}` : '-'}
                      </TableCell>
                      <TableCell>{file.dueDate}</TableCell>
                      <TableCell>
                        <Badge className={getStateColor(file.state)}>
                          {file.state}
                        </Badge>
                      </TableCell>
                      <TableCell>{file.createdAt}</TableCell>
                      <TableCell>
                        <div className="flex space-x-2">
                          <Button size="sm" variant="outline">
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button size="sm" variant="outline">
                            <Download className="h-4 w-4" />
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
                Showing {startIndex + 1} to {Math.min(startIndex + itemsPerPage, filteredFiles.length)} of {filteredFiles.length} files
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

export default FileList;