import React, { useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { GanaarProvider } from '@/context/GanaarContext';
import { LoadingScreen } from '@/components/LoadingScreen';
import { ToastContainer } from '@/components/ui/Primitives';
import { AppLayout } from '@/layouts/AppLayout';
import { LandingPage } from '@/pages/landing/LandingPage';
import { AuthPage } from '@/pages/auth/AuthPage';
import { FarmerDashboard } from '@/pages/farmer/FarmerDashboard';
import { FarmerBatches } from '@/pages/farmer/FarmerBatches';
import { AddBatchPage } from '@/pages/farmer/AddBatchPage';
import { FarmerWeighing } from '@/pages/farmer/FarmerWeighing';
import { FarmerOffers } from '@/pages/farmer/FarmerOffers';
import { FarmerOrders } from '@/pages/farmer/FarmerOrders';
import { BuyerDashboard } from '@/pages/buyer/BuyerDashboard';
import { MarketplacePage } from '@/pages/buyer/MarketplacePage';
import { BatchDetailsPage } from '@/pages/buyer/BatchDetailsPage';
import { BuyerOrders } from '@/pages/buyer/BuyerOrders';
import { BuyerNegotiations } from '@/pages/buyer/BuyerNegotiations';
import { BuyerSuppliers } from '@/pages/buyer/BuyerSuppliers';
import { BuyerPayments } from '@/pages/buyer/BuyerPayments';
import { SlaughterhouseDashboard } from '@/pages/slaughterhouse/SlaughterhouseDashboard';
import { SlaughterhouseOpsPage } from '@/pages/slaughterhouse/SlaughterhouseOpsPage';
import { NotificationsPage, ProfilePage, SettingsPage } from '@/pages/shared/SharedPages';

export const App: React.FC = () => {
  const [showLoader, setShowLoader] = useState(() => {
    try {
      return !sessionStorage.getItem('ganaar_loaded');
    } catch {
      return true;
    }
  });

  const handleLoaderDone = () => {
    try {
      sessionStorage.setItem('ganaar_loaded', '1');
    } catch {
      // ignore
    }
    setShowLoader(false);
  };

  return (
    <GanaarProvider>
      {showLoader && <LoadingScreen onDone={handleLoaderDone} />}
      <BrowserRouter>
        <Routes>
          {/* Public */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<AuthPage />} />
          <Route path="/onboarding" element={<AuthPage />} />

          {/* Application Shell */}
          <Route element={<AppLayout />}>
            <Route path="/marketplace" element={<MarketplacePage />} />
            <Route path="/marketplace/:id" element={<BatchDetailsPage />} />

            {/* Farmer */}
            <Route path="/farmer/dashboard" element={<FarmerDashboard />} />
            <Route path="/farmer/batches" element={<FarmerBatches />} />
            <Route path="/farmer/batches/new" element={<AddBatchPage />} />
            <Route path="/farmer/offers" element={<FarmerOffers />} />
            <Route path="/farmer/orders" element={<FarmerOrders />} />
            <Route path="/farmer/weighing" element={<FarmerWeighing />} />
            <Route path="/farmer/profile" element={<ProfilePage />} />

            {/* Buyer */}
            <Route path="/buyer/dashboard" element={<BuyerDashboard />} />
            <Route path="/buyer/marketplace" element={<MarketplacePage />} />
            <Route path="/buyer/suppliers" element={<BuyerSuppliers />} />
            <Route path="/buyer/orders" element={<BuyerOrders />} />
            <Route path="/buyer/negotiations" element={<BuyerNegotiations />} />
            <Route path="/buyer/payments" element={<BuyerPayments />} />
            <Route path="/buyer/profile" element={<ProfilePage />} />

            {/* Slaughterhouse */}
            <Route path="/slaughterhouse/dashboard" element={<SlaughterhouseDashboard />} />
            <Route path="/slaughterhouse/orders" element={<SlaughterhouseOpsPage mode="orders" />} />
            <Route path="/slaughterhouse/receiving" element={<SlaughterhouseOpsPage mode="receiving" />} />
            <Route path="/slaughterhouse/weighing" element={<SlaughterhouseOpsPage mode="weighing" />} />
            <Route path="/slaughterhouse/processing" element={<SlaughterhouseOpsPage mode="processing" />} />
            <Route path="/slaughterhouse/reports" element={<SlaughterhouseOpsPage mode="reports" />} />

            {/* Shared */}
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/notifications" element={<NotificationsPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <ToastContainer />
      </BrowserRouter>
    </GanaarProvider>
  );
};

export default App;
