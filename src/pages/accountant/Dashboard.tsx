import React from 'react';
import Layout from '@/components/layout/Layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, FileCheck, AlertTriangle, Building } from 'lucide-react';

const AccountantDashboard = () => {
  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Accountant Dashboard</h1>
          <p className="text-muted-foreground">Monitor client activities and document submissions</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Linked Clients</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">12</div>
              <p className="text-xs text-muted-foreground">Active companies</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Documents Sent</CardTitle>
              <FileCheck className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">89</div>
              <p className="text-xs text-muted-foreground">This month</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pending Items</CardTitle>
              <AlertTriangle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">5</div>
              <p className="text-xs text-muted-foreground">Require attention</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Plans</CardTitle>
              <Building className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">8</div>
              <p className="text-xs text-muted-foreground">Premium clients</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Linked Client List</CardTitle>
              <CardDescription>Companies under your management</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {[
                  { name: 'Tech Solutions Ltd', cnpj: '12.345.678/0001-90', plan: 'Premium' },
                  { name: 'Marketing Pro Inc', cnpj: '98.765.432/0001-10', plan: 'Standard' },
                  { name: 'Retail Store Co', cnpj: '55.666.777/0001-88', plan: 'Basic' }
                ].map((client, index) => (
                  <div key={index} className="flex justify-between items-center p-3 border border-border rounded-lg">
                    <div>
                      <h4 className="font-medium">{client.name}</h4>
                      <p className="text-sm text-muted-foreground">CNPJ: {client.cnpj}</p>
                    </div>
                    <span className="text-xs bg-primary-light text-primary px-2 py-1 rounded">
                      {client.plan}
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Pending Items</CardTitle>
              <CardDescription>Companies requiring attention</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {[
                  { company: 'Tech Solutions Ltd', issue: 'Monthly report overdue', days: 3 },
                  { company: 'Retail Store Co', issue: 'Tax documents missing', days: 1 },
                  { company: 'Service Plus LLC', issue: 'Account verification needed', days: 7 }
                ].map((item, index) => (
                  <div key={index} className="flex justify-between items-center p-3 border border-border rounded-lg">
                    <div>
                      <h4 className="font-medium">{item.company}</h4>
                      <p className="text-sm text-muted-foreground">{item.issue}</p>
                    </div>
                    <span className="text-xs bg-warning-light text-warning px-2 py-1 rounded">
                      {item.days}d ago
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
};

export default AccountantDashboard;