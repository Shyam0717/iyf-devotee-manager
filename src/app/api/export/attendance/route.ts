import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import dbConnect from '@/lib/db';
import Attendance from '@/models/Attendance';

// GET /api/export/attendance - Export attendance to CSV
export async function GET(request: NextRequest) {
    try {
        const session = await auth();
        if (!session) {
            return NextResponse.json(
                { success: false, error: 'Unauthorized' },
                { status: 401 }
            );
        }

        await dbConnect();

        const { searchParams } = new URL(request.url);
        const startDate = searchParams.get('startDate');
        const endDate = searchParams.get('endDate');
        const programType = searchParams.get('programType');

        // Build query
        const query: Record<string, unknown> = {};

        if (startDate || endDate) {
            query.date = {};
            if (startDate) {
                (query.date as Record<string, unknown>).$gte = new Date(startDate);
            }
            if (endDate) {
                (query.date as Record<string, unknown>).$lte = new Date(endDate);
            }
        }

        if (programType && programType !== 'all') {
            query.programType = programType;
        }

        // Fetch attendance
        const attendance = await Attendance.find(query)
            .populate('student', 'name')
            .populate('markedBy', 'name')
            .sort({ date: -1 })
            .lean();

        // Convert to CSV
        const headers = ['Student', 'Date', 'Program Type', 'Status', 'Notes', 'Marked By'];
        const csvRows = [headers.join(',')];

        const programTypeLabels: Record<string, string> = {
            sunday_feast: 'Sunday Feast',
            weekly_class: 'Weekly Class',
            special_event: 'Special Event',
            other: 'Other',
        };

        attendance.forEach((record) => {
            const studentName =
                record.student && typeof record.student === 'object' && 'name' in record.student
                    ? (record.student as { name: string }).name
                    : '';

            const markedByName =
                record.markedBy && typeof record.markedBy === 'object' && 'name' in record.markedBy
                    ? (record.markedBy as { name: string }).name
                    : '';

            const row = [
                `"${studentName}"`,
                new Date(record.date).toLocaleDateString(),
                programTypeLabels[record.programType] || record.programType,
                record.status,
                `"${record.notes || ''}"`,
                `"${markedByName}"`,
            ];
            csvRows.push(row.join(','));
        });

        const csv = csvRows.join('\n');

        return new NextResponse(csv, {
            status: 200,
            headers: {
                'Content-Type': 'text/csv',
                'Content-Disposition': `attachment; filename="attendance-${new Date().toISOString().split('T')[0]}.csv"`,
            },
        });
    } catch (error) {
        console.error('GET /api/export/attendance error:', error);
        return NextResponse.json(
            { success: false, error: 'Failed to export attendance' },
            { status: 500 }
        );
    }
}
