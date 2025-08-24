'use client'

import { useState, useEffect } from 'react'
import { useAuthStore } from '@/lib/auth-store'
import { Tabs, TabsContent } from '@/components/ui/tabs'
import CustomersTab from '@/components/dashboard/CustomersTab'
import UsersTab from '@/components/dashboard/UsersTab'
import PlansTab from '@/components/dashboard/PlansTab'
import AreasTab from '@/components/dashboard/AreasTab'
import ProvidersTab from '@/components/dashboard/ProvidersTab'
import ReportsTab from '@/components/dashboard/ReportsTab'

export default function DashboardPage() {
  const { userRole } = useAuthStore()
  const isAdmin = userRole === 'admin'

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">
            Welcome to IMS Pro
          </h2>
          <p className="text-gray-600">
            Manage your internet services and customers efficiently
          </p>
        </div>
      </div>

      <Tabs defaultValue="customers" className="w-full">
        <TabsContent value="customers" className="space-y-4">
          <CustomersTab />
        </TabsContent>
        
        {isAdmin && (
          <>
            <TabsContent value="users" className="space-y-4">
              <UsersTab />
            </TabsContent>
            
            <TabsContent value="plans" className="space-y-4">
              <PlansTab />
            </TabsContent>
            
            <TabsContent value="areas" className="space-y-4">
              <AreasTab />
            </TabsContent>
            
            <TabsContent value="providers" className="space-y-4">
              <ProvidersTab />
            </TabsContent>
          </>
        )}
        
        <TabsContent value="reports" className="space-y-4">
          <ReportsTab />
        </TabsContent>
      </Tabs>
    </div>
  )
}
