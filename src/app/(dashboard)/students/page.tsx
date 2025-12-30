import { Metadata } from 'next';
import { Suspense } from 'react';
import { StudentsClient } from './students-client';
import { Loader2 } from 'lucide-react';

export const metadata: Metadata = {
    title: 'Students | IYF Devotee Manager',
    description: 'Manage your devotees and students',
};

function StudentsLoading() {
    return (
        <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
    );
}

export default function StudentsPage() {
    return (
        <Suspense fallback={<StudentsLoading />}>
            <StudentsClient />
        </Suspense>
    );
}
