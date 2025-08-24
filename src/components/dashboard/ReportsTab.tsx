'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { supabase } from '@/lib/supabase'
import { useAuthStore } from '@/lib/auth-store'
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line
} from 'recharts'
import { Download, TrendingUp, Users, Wifi, MapPin, Building2 } from 'lucide-react'
import { formatCurrency } from '@/lib/utils'

interface CustomerStats {
  total: number
  active: number
  inactive: number
}

interface AreaStats {
  area: string
  customers: number
}

interface ProviderStats {
  provider: string
  customers: number
}

interface PlanStats {
  plan: string
  customers: number
  revenue: number
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D']

export default function ReportsTab() {
  const { userRole } = useAuthStore()
  const [customerStats, setCustomerStats] = useState<CustomerStats>({ total: 0, active: 0, inactive: 0 })
  const [areaStats, setAreaStats] = useState<AreaStats[]>([])
  const [providerStats, setProviderStats] = useState<ProviderStats[]>([])
  const [planStats, setPlanStats] = useState<PlanStats[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [exportFormat, setExportFormat] = useState<'csv' | 'excel' | 'pdf'>('csv')

  useEffect(() => {
    fetchReportData()
  }, [])

  const fetchReportData = async () => {
    try {
      // Fetch customer statistics
      const { data: customers, error: customersError } = await supabase
        .from('customers')
        .select('status')
      
      if (customersError) throw customersError
      
      const total = customers?.length || 0
      const active = customers?.filter(c => c.status === 'active').length || 0
      const inactive = total - active
      
      setCustomerStats({ total, active, inactive })

      // Fetch area statistics
      const { data: areaData, error: areaError } = await supabase
        .from('customers')
        .select(`
          areas(name)
        `)
      
      if (areaError) throw areaError
      
      const areaCounts: { [key: string]: number } = {}
      areaData?.forEach(customer => {
        const areaName = customer.areas?.name || 'Unknown'
        areaCounts[areaName] = (areaCounts[areaName] || 0) + 1
      })
      
      const areaStatsData = Object.entries(areaCounts).map(([area, customers]) => ({
        area,
        customers
      }))
      setAreaStats(areaStatsData)

      // Fetch provider statistics
      const { data: providerData, error: providerError } = await supabase
        .from('customers')
        .select(`
          providers(name)
        `)
      
      if (providerError) throw providerError
      
      const providerCounts: { [key: string]: number } = {}
      providerData?.forEach(customer => {
        const providerName = customer.providers?.name || 'Unknown'
        providerCounts[providerName] = (providerCounts[providerName] || 0) + 1
      })
      
      const providerStatsData = Object.entries(providerCounts).map(([provider, customers]) => ({
        provider,
        customers
      }))
      setProviderStats(providerStatsData)

      // Fetch plan statistics
      const { data: planData, error: planError } = await supabase
        .from('customers')
        .select(`
          plans(name, price)
        `)
      
      if (planError) throw planError
      
      const planCounts: { [key: string]: { customers: number; revenue: number } } = {}
      planData?.forEach(customer => {
        const planName = customer.plans?.name || 'Unknown'
        const price = customer.plans?.price || 0
        
        if (!planCounts[planName]) {
          planCounts[planName] = { customers: 0, revenue: 0 }
        }
        planCounts[planName].customers += 1
        planCounts[planName].revenue += price
      })
      
      const planStatsData = Object.entries(planCounts).map(([plan, data]) => ({
        plan,
        customers: data.customers,
        revenue: data.revenue
      }))
      setPlanStats(planStatsData)

    } catch (error) {
      console.error('Error fetching report data:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const exportReport = (type: 'csv' | 'excel' | 'pdf') => {
    // This is a simplified export - in a real app you'd use proper libraries
    let content = ''
    let filename = ''
    
    if (type === 'csv') {
      content = generateCSV()
      filename = 'ims_report.csv'
    } else if (type === 'excel') {
      content = generateCSV() // Simplified - same as CSV for now
      filename = 'ims_report.xlsx'
    } else {
      content = generateCSV() // Simplified - same as CSV for now
      filename = 'ims_report.pdf'
    }
    
    const blob = new Blob([content], { type: 'text/plain' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    a.click()
    window.URL.revokeObjectURL(url)
  }

  const generateCSV = () => {
    const headers = ['Metric', 'Value']
    const rows = [
      ['Total Customers', customerStats.total],
      ['Active Customers', customerStats.active],
      ['Inactive Customers', customerStats.inactive],
      ['', ''],
      ['Area', 'Customer Count'],
      ...areaStats.map(stat => [stat.area, stat.customers]),
      ['', ''],
      ['Provider', 'Customer Count'],
      ...providerStats.map(stat => [stat.provider, stat.customers]),
      ['', ''],
      ['Plan', 'Customer Count', 'Monthly Revenue'],
      ...planStats.map(stat => [stat.plan, stat.customers, formatCurrency(stat.revenue)])
    ]
    
    return [headers, ...rows].map(row => row.join(',')).join('\n')
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header with Export Options */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Reports & Analytics</h2>
          <p className="text-gray-600">
            {userRole === 'admin' 
              ? 'Comprehensive system analytics and reports' 
              : 'Customer and service analytics'
            }
          </p>
        </div>
        
        <div className="flex items-center space-x-2">
          <Select value={exportFormat} onValueChange={(value: 'csv' | 'excel' | 'pdf') => setExportFormat(value)}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="csv">CSV</SelectItem>
              <SelectItem value="excel">Excel</SelectItem>
              <SelectItem value="pdf">PDF</SelectItem>
            </SelectContent>
          </Select>
          
          <Button onClick={() => exportReport(exportFormat)}>
            <Download className="w-4 h-4 mr-2" />
            Export {exportFormat.toUpperCase()}
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Customers</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{customerStats.total}</div>
            <p className="text-xs text-muted-foreground">
              {customerStats.active} active, {customerStats.inactive} inactive
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Customers</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{customerStats.active}</div>
            <p className="text-xs text-muted-foreground">
              {customerStats.total > 0 ? Math.round((customerStats.active / customerStats.total) * 100) : 0}% of total
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Service Areas</CardTitle>
            <MapPin className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{areaStats.length}</div>
            <p className="text-xs text-muted-foreground">
              Coverage areas
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Providers</CardTitle>
            <Building2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{providerStats.length}</div>
            <p className="text-xs text-muted-foreground">
              Service providers
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Customer Status Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Customer Status Distribution</CardTitle>
            <CardDescription>Active vs Inactive customers</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={[
                    { name: 'Active', value: customerStats.active },
                    { name: 'Inactive', value: customerStats.inactive }
                  ]}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {[
                    { name: 'Active', value: customerStats.active },
                    { name: 'Inactive', value: customerStats.inactive }
                  ].map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Customers by Area */}
        <Card>
          <CardHeader>
            <CardTitle>Customers by Area</CardTitle>
            <CardDescription>Customer distribution across service areas</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={areaStats}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="area" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="customers" fill="#8884d8" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Customers by Provider */}
        <Card>
          <CardHeader>
            <CardTitle>Customers by Provider</CardTitle>
            <CardDescription>Provider-wise customer distribution</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={providerStats}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="provider" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="customers" fill="#82ca9d" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Plan Adoption and Revenue */}
        <Card>
          <CardHeader>
            <CardTitle>Plan Adoption & Revenue</CardTitle>
            <CardDescription>Customer count and monthly revenue by plan</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={planStats}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="plan" />
                <YAxis yAxisId="left" />
                <YAxis yAxisId="right" orientation="right" />
                <Tooltip />
                <Legend />
                <Bar yAxisId="left" dataKey="customers" fill="#8884d8" name="Customers" />
                <Bar yAxisId="right" dataKey="revenue" fill="#82ca9d" name="Revenue" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Tables */}
      {userRole === 'admin' && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Detailed Plan Statistics</CardTitle>
              <CardDescription>Comprehensive plan performance metrics</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-2">Plan</th>
                      <th className="text-left py-2">Customers</th>
                      <th className="text-left py-2">Monthly Revenue</th>
                      <th className="text-left py-2">Market Share</th>
                    </tr>
                  </thead>
                  <tbody>
                    {planStats.map((plan, index) => (
                      <tr key={index} className="border-b">
                        <td className="py-2 font-medium">{plan.plan}</td>
                        <td className="py-2">{plan.customers}</td>
                        <td className="py-2">{formatCurrency(plan.revenue)}</td>
                        <td className="py-2">
                          {customerStats.total > 0 
                            ? Math.round((plan.customers / customerStats.total) * 100) 
                            : 0}%
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}
