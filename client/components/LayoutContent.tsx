'use client';

/**
 * Layout Content Component
 * 
 * This component wraps the app content with Navbar and Footer.
 * It's a client component so it can access the Auth context.
 */

import { useAuth } from '@/contexts/AuthContext';
import Navbar from './Navbar';
import Footer from './Footer';

interface LayoutContentProps {
  children: React.ReactNode;
}

export default function LayoutContent({ children }: LayoutContentProps) {
  const { user, logout } = useAuth();

  return (
    <>
      <Navbar user={user} onLogout={logout} />
      <main className="flex-1">{children}</main>
      <Footer />
    </>
  );
}
