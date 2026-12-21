import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from '@/contexts/AuthContext';
import { ToastProvider } from '@/contexts/ToastContext';
import { ThemeProvider } from '@/contexts/ThemeContext';
import { AppShell } from '@/components/layout/AppShell';
import { HomePage } from '@/pages/HomePage';
import { PropertiesPage } from '@/pages/PropertiesPage';
import { PropertyDetailPage } from '@/pages/PropertyDetailPage';
import { BookingPage } from '@/pages/BookingPage';
import { MyBookingsPage } from '@/pages/MyBookingsPage';
import { AuthPage } from '@/pages/AuthPage';
import { ListPropertyPage } from '@/pages/ListPropertyPage';
import { AdminLayout } from '@/pages/admin/AdminLayout';
import {
  AdminDashboard,
  AdminProperties,
  AdminPropertyNew,
  AdminPropertyEdit,
  AdminBookings,
  AdminCalendar,
  AdminAnalytics,
  AdminUsers,
  AdminSettings,
} from '@/pages/admin/AdminPages';
import {
  DestinationsPage,
  RoomsPage,
  GalleryPage,
  AboutPage,
  ContactPage,
  PrivacyPolicyPage,
  TermsPage,
  CancellationRefundPage,
  NotFoundPage,
} from '@/pages/SecondaryPages';

export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <BrowserRouter>
            <AppShell>
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/properties" element={<PropertiesPage />} />
                <Route path="/destinations" element={<DestinationsPage />} />
                <Route path="/property/:slug" element={<PropertyDetailPage />} />
                <Route path="/rooms" element={<RoomsPage />} />
                <Route path="/gallery" element={<GalleryPage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/booking" element={<BookingPage />} />
                <Route path="/auth" element={<AuthPage />} />
                <Route path="/list-property" element={<ListPropertyPage />} />
                <Route path="/my-bookings" element={<MyBookingsPage />} />
                <Route path="/terms" element={<TermsPage />} />
                <Route path="/privacy" element={<PrivacyPolicyPage />} />
                <Route path="/cancellation-refund" element={<CancellationRefundPage />} />

                <Route path="/admin" element={<AdminLayout />}>
                  <Route index element={<AdminDashboard />} />
                  <Route path="properties" element={<AdminProperties />} />
                  <Route path="properties/new" element={<AdminPropertyNew />} />
                  <Route path="properties/:id" element={<AdminPropertyEdit />} />
                  <Route path="bookings" element={<AdminBookings />} />
                  <Route path="calendar" element={<AdminCalendar />} />
                  <Route path="analytics" element={<AdminAnalytics />} />
                  <Route path="users" element={<AdminUsers />} />
                  <Route path="settings" element={<AdminSettings />} />
                </Route>

                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </AppShell>
          </BrowserRouter>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}
