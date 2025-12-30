import { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { auth } from '@/lib/auth';
import { AdminsClient } from './admins-client';

export const metadata: Metadata = {
    title: 'Admin Management | IYF Devotee Manager',
    description: 'Manage administrators and access levels',
};

export default async function AdminsPage() {
    const session = await auth();

    if (!session) {
        redirect('/login');
    }

    if (session.user.role !== 'super_admin') {
        redirect('/dashboard');
    }

    return <AdminsClient currentUserId={session.user.id} />;
}
