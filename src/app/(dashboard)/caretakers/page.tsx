import { Metadata } from 'next';
import { Suspense } from 'react';
import { CaretakersClient } from './caretakers-client';
import { Loader2 } from 'lucide-react';

export const metadata: Metadata = {
    title: 'Caretakers | IYF Devotee Manager',
    description: 'Manage caretaker assignments and follow-ups',
};

function CaretakersLoading() {
    return (
        <div className="flex items-center justify-center min-h-[400px]">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
    );
}

export default function CaretakersPage() {
    return (
        <Suspense fallback={<CaretakersLoading />}>
            <CaretakersClient />
        </Suspense>
    );
}
