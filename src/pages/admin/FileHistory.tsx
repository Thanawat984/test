import React, { useState } from 'react';
import Layout from '@/components/layout/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Search, ArrowUpDown, FileText } from 'lucide-react';

const FileHistory = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [sortConfig, setSortConfig] = useState<{ key: string; direction: 'asc' | 'desc' } | null>(null);
  const itemsPerPage = 10;

  // Mock data
  const files = [
    {
      id: 1,
      type: 'Invoice',
      period: '2024-01',
      size: '2.4 MB',
      linkedCompany: 'TechCorp Industries',
      amount: 1500.00,
      dueDate: '2024-01-15',
      accountant: 'Contabilidade Silva & Santos',
      state: 'approved',
      filePath: '/uploads/techcorp/invoice_jan_2024.pdf',
      createdAt: '2024-01-10 14:30:00'
    },
    {
      id: 2,
      type: 'Receipt',
      period: '2024-01',
      size: '1.2 MB',
      linkedCompany: 'Retail Chain Co',
      amount: 250.00,
      dueDate: '2024-01-20',
      accountant: 'Expert Accounting Solutions',
      state: 'pending',
      filePath: '/uploads/retail/receipt_jan_2024.pdf',
      createdAt: '2024-01-12 09:15:00'
    },
    {
      id: 3,
      type: 'Bank Statement',
      period: '2024-01',
      size: '845 KB',
      linkedCompany: 'Global Marketing Ltd',
      amount: 0,
      dueDate: '2024-01-31',
      accountant: 'Professional Tax Services',
      state: 'reviewed',
      filePath: '/uploads/marketing/statement_jan_2024.pdf',
      createdAt: '2024-01-15 11:45:00'
    },
    {
      id: 4,
      type: 'Tax Document',
      period: '2023-12',
      size: '3.1 MB',
      linkedCompany: 'Finance Solutions Inc',
      amount: 5200.00,
      dueDate: '2024-01-05',
      accountant: 'Contabilidade Silva & Santos',
      state: 'approved',
      filePath: '/uploads/finance/tax_dec_2023.xml',
      createdAt: '2024-01-02 16:20:00'
    },
    {
      id: 5,
      type: 'Contract',
      period: '2024-01',
      size: '1.8 MB',
      linkedCompany: 'Service Plus LLC',
      amount: 8900.00,
      dueDate: '2024-02-01',
      accountant: 'Expert Accounting Solutions',
      state: 'pending',
      filePath: '/uploads/service/contract_jan_2024.pdf',
      createdAt: '2024-01-18 13:10:00'
    }
  ];

  const handleSort = (key: string) => {
    let direction: 'asc' | 'desc' = 'asc';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const sortedFiles = React.useMemo(() => {
    let sortableFiles = [...files];
    if (sortConfig !== null) {
      sortableFiles.sort((a, b) => {
        let aValue = a[sortConfig.key as keyof typeof a];
        let bValue = b[sortConfig.key as keyof typeof b];
        
        // Handle numeric sorting for amount
        if (sortConfig.key === 'amount') {
          aValue = parseFloat(aValue as string) || 0;
          bValue = parseFloat(bValue as string) || 0;
        }
        
        if (aValue < bValue) {
          return sortConfig.direction === 'asc' ? -1 : 1;
        }
        if (aValue > bValue) {
          return sortConfig.direction === 'asc' ? 1 : -1;
        }
        return 0;
      });
    }
    return sortableFiles;
  }, [sortConfig]);

  const filteredFiles = sortedFiles.filter(file =>
    file.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
    file.linkedCompany.toLowerCase().includes(searchTerm.toLowerCase()) ||
    file.accountant.toLowerCase().includes(searchTerm.toLowerCase()) ||
    file.period.includes(searchTerm)
  );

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

  const formatFileSize = (size: string) => {
    return size;
  };

  return (
    <Layout>
      <div className="space-y-6">
        {/* Breadcrumbs */}
        <nav className="flex" aria-label="Breadcrumb">
          <ol className="flex items-center space-x-2">
            <li><span className="text-muted-foreground">Admin</span></li>
            <li><span className="text-muted-foreground">/</span></li>
            <li><span className="text-foreground font-medium">File History</span></li>
          </ol>
        </nav>

        <div>
          <h1 className="text-3xl font-bold text-foreground">File History</h1>
          <p className="text-muted-foreground">Complete history of all uploaded files</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <FileText className="h-5 w-5" />
              <span>All Files</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {/* Search */}
            <div className="flex flex-col md:flex-row gap-4 mb-6">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search files by type, company, accountant, or period..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            {/* Table */}
            <div className="border rounded-lg overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>No</TableHead>
                    <TableHead className="cursor-pointer" onClick={() => handleSort('type')}>
                      <div className="flex items-center">
                        Type <ArrowUpDown className="ml-2 h-4 w-4" />
                      </div>
                    </TableHead>
                    <TableHead className="cursor-pointer" onClick={() => handleSort('period')}>
                      <div className="flex items-center">
                        Period <ArrowUpDown className="ml-2 h-4 w-4" />
                      </div>
                    </TableHead>
                    <TableHead className="cursor-pointer" onClick={() => handleSort('size')}>
                      <div className="flex items-center">
                        Size <ArrowUpDown className="ml-2 h-4 w-4" />
                      </div>
                    </TableHead>
                    <TableHead>Linked Company</TableHead>
                    <TableHead className="cursor-pointer" onClick={() => handleSort('amount')}>
                      <div className="flex items-center">
                        Amount <ArrowUpDown className="ml-2 h-4 w-4" />
                      </div>
                    </TableHead>
                    <TableHead className="cursor-pointer" onClick={() => handleSort('dueDate')}>
                      <div className="flex items-center">
                        Due Date <ArrowUpDown className="ml-2 h-4 w-4" />
                      </div>
                    </TableHead>
                    <TableHead>Accountant</TableHead>
                    <TableHead>State</TableHead>
                    <TableHead>File Path</TableHead>
                    <TableHead className="cursor-pointer" onClick={() => handleSort('createdAt')}>
                      <div className="flex items-center">
                        Created At <ArrowUpDown className="ml-2 h-4 w-4" />
                      </div>
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paginatedFiles.map((file) => (
                    <TableRow key={file.id}>
                      <TableCell>{file.id}</TableCell>
                      <TableCell className="font-medium">{file.type}</TableCell>
                      <TableCell>{file.period}</TableCell>
                      <TableCell>{formatFileSize(file.size)}</TableCell>
                      <TableCell>{file.linkedCompany}</TableCell>
                      <TableCell>
                        {file.amount > 0 ? `R$ ${file.amount.toFixed(2)}` : '-'}
                      </TableCell>
                      <TableCell>{file.dueDate}</TableCell>
                      <TableCell className="max-w-[150px] truncate">{file.accountant}</TableCell>
                      <TableCell>
                        <Badge className={getStateColor(file.state)}>
                          {file.state}
                        </Badge>
                      </TableCell>
                      <TableCell className="max-w-[200px] truncate font-mono text-xs">
                        {file.filePath}
                      </TableCell>
                      <TableCell className="text-sm">{file.createdAt}</TableCell>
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
                <button
                  className="px-3 py-1 text-sm border border-border rounded hover:bg-secondary disabled:opacity-50"
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  disabled={currentPage === 1}
                >
                  Previous
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                  <button
                    key={page}
                    className={`px-3 py-1 text-sm border rounded ${
                      currentPage === page
                        ? 'bg-primary text-primary-foreground border-primary'
                        : 'border-border hover:bg-secondary'
                    }`}
                    onClick={() => setCurrentPage(page)}
                  >
                    {page}
                  </button>
                ))}
                <button
                  className="px-3 py-1 text-sm border border-border rounded hover:bg-secondary disabled:opacity-50"
                  onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                  disabled={currentPage === totalPages}
                >
                  Next
                </button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
};

export default FileHistory;