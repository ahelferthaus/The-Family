import { Outlet } from 'react-router';
import Navbar from './Navbar';
import Footer from './Footer';

export default function Layout() {
  return (
    <div className="flex min-h-[100dvh]">
      <Navbar />
      <div className="flex-1 flex flex-col min-w-0 lg:ml-sidebar">
        <main className="flex-1 p-4 sm:p-6 lg:p-8 pt-[4.5rem] sm:pt-[4.5rem] lg:pt-8">
          <Outlet />
        </main>
        <Footer />
      </div>
    </div>
  );
}
