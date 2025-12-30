'use client';

import { SessionProvider } from 'next-auth/react';
import { SidebarContent, Header } from '@/components/layout/sidebar';
import { Toaster } from '@/components/ui/sonner';

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <SessionProvider>
            <div className="min-h-screen bg-muted/30">
                {/* Desktop sidebar */}
                <aside className="fixed inset-y-0 left-0 z-50 hidden w-72 border-r bg-background lg:block">
                    <SidebarContent />
                </aside>

                {/* Main content area */}
                <div className="lg:pl-72">
                    <Header />
                    <main className="p-4 md:p-6 lg:p-8">
                        {children}
                    </main>
                </div>

                <Toaster position="top-right" richColors />
            </div>
        </SessionProvider>
    );
}
