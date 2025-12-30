import { Metadata } from 'next';
import { Suspense } from 'react';
import { AttendanceClient } from './attendance-client';
import { Loader2 } from 'lucide-react';

export const metadata: Metadata = {
    title: 'Attendance | IYF Devotee Manager',
    description: 'Mark and track attendance for programs',
};

function AttendanceLoading() {
    return (
        <div className="flex items-center justify-center min-h-[400px]">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
    );
}

export default function AttendancePage() {
    return (
        <Suspense fallback={<AttendanceLoading />}>
            <AttendanceClient />
        </Suspense>
    );
}
