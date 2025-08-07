import React, { useState } from 'react';
import Layout from '@/components/layout/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Search, Plus, Edit, Trash2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const TextManagement = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingText, setEditingText] = useState<any>(null);
  const { toast } = useToast();
  const itemsPerPage = 10;

  // Mock data
  const [texts, setTexts] = useState([
    { id: 1, position: 'Header', content: 'Welcome to LedgerAI Connect' },
    { id: 2, position: 'Footer', content: '© 2024 LedgerAI Connect. All rights reserved.' },
    { id: 3, position: 'Login Page', content: 'Secure access to your accounting management system' },
    { id: 4, position: 'Dashboard', content: 'Manage your documents efficiently' }
  ]);

  const filteredTexts = texts.filter(text =>
    text.position.toLowerCase().includes(searchTerm.toLowerCase()) ||
    text.content.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalPages = Math.ceil(filteredTexts.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedTexts = filteredTexts.slice(startIndex, startIndex + itemsPerPage);

  const handleAddText = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const newText = {
      id: texts.length + 1,
      position: formData.get('position') as string,
      content: formData.get('content') as string
    };
    setTexts([...texts, newText]);
    setIsAddModalOpen(false);
    toast({ title: 'Text added successfully' });
  };

  const handleEditText = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const updatedTexts = texts.map(text =>
      text.id === editingText.id
        ? { ...text, position: formData.get('position') as string, content: formData.get('content') as string }
        : text
    );
    setTexts(updatedTexts);
    setEditingText(null);
    toast({ title: 'Text updated successfully' });
  };

  const handleDeleteText = (id: number) => {
    setTexts(texts.filter(text => text.id !== id));
    toast({ title: 'Text deleted successfully' });
  };

  return (
    <Layout>
      <div className="space-y-6">
        {/* Breadcrumbs */}
        <nav className="flex" aria-label="Breadcrumb">
          <ol className="flex items-center space-x-2">
            <li><span className="text-muted-foreground">Admin</span></li>
            <li><span className="text-muted-foreground">/</span></li>
            <li><span className="text-foreground font-medium">Text Management</span></li>
          </ol>
        </nav>

        <Card>
          <CardHeader>
            <CardTitle>System Texts</CardTitle>
          </CardHeader>
          <CardContent>
            {/* Search and Add */}
            <div className="flex flex-col md:flex-row gap-4 mb-6">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search texts..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Dialog open={isAddModalOpen} onOpenChange={setIsAddModalOpen}>
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Text
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Add New Text</DialogTitle>
                  </DialogHeader>
                  <form onSubmit={handleAddText} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="position">Position</Label>
                      <Input id="position" name="position" required />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="content">Content</Label>
                      <Textarea id="content" name="content" required />
                    </div>
                    <Button type="submit" className="w-full">Add Text</Button>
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
                    <TableHead>Position</TableHead>
                    <TableHead>Content</TableHead>
                    <TableHead>Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paginatedTexts.map((text) => (
                    <TableRow key={text.id}>
                      <TableCell>{text.id}</TableCell>
                      <TableCell className="font-medium">{text.position}</TableCell>
                      <TableCell className="max-w-md truncate">{text.content}</TableCell>
                      <TableCell>
                        <div className="flex space-x-2">
                          <Dialog open={editingText?.id === text.id} onOpenChange={(open) => !open && setEditingText(null)}>
                            <DialogTrigger asChild>
                              <Button size="sm" variant="outline" onClick={() => setEditingText(text)}>
                                <Edit className="h-4 w-4" />
                              </Button>
                            </DialogTrigger>
                            <DialogContent>
                              <DialogHeader>
                                <DialogTitle>Edit Text</DialogTitle>
                              </DialogHeader>
                              <form onSubmit={handleEditText} className="space-y-4">
                                <div className="space-y-2">
                                  <Label htmlFor="edit-position">Position</Label>
                                  <Input id="edit-position" name="position" defaultValue={text.position} required />
                                </div>
                                <div className="space-y-2">
                                  <Label htmlFor="edit-content">Content</Label>
                                  <Textarea id="edit-content" name="content" defaultValue={text.content} required />
                                </div>
                                <Button type="submit" className="w-full">Update Text</Button>
                              </form>
                            </DialogContent>
                          </Dialog>
                          <Button size="sm" variant="outline" onClick={() => handleDeleteText(text.id)}>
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
                Showing {startIndex + 1} to {Math.min(startIndex + itemsPerPage, filteredTexts.length)} of {filteredTexts.length} texts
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

export default TextManagement;