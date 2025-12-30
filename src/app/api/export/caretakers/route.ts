import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import dbConnect from '@/lib/db';
import CaretakerAssignment from '@/models/CaretakerAssignment';

// GET /api/export/caretakers - Export caretaker assignments to CSV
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
        const status = searchParams.get('status');

        // Build query
        const query: Record<string, unknown> = {};
        if (status && status !== 'all') {
            query.status = status;
        } else {
            query.status = 'active'; // Default to active only
        }

        // Fetch assignments
        const assignments = await CaretakerAssignment.find(query)
            .populate('student', 'name')
            .populate('caretaker', 'name')
            .sort({ assignedDate: -1 })
            .lean();

        // Convert to CSV
        const headers = [
            'Student',
            'Caretaker',
            'Assigned Date',
            'Status',
            'Follow-ups',
            'Last Follow-up',
        ];
        const csvRows = [headers.join(',')];

        assignments.forEach((assignment) => {
            const studentName =
                assignment.student && typeof assignment.student === 'object' && 'name' in assignment.student
                    ? (assignment.student as { name: string }).name
                    : '';

            const caretakerName =
                assignment.caretaker && typeof assignment.caretaker === 'object' && 'name' in assignment.caretaker
                    ? (assignment.caretaker as { name: string }).name
                    : '';

            const row = [
                `"${studentName}"`,
                `"${caretakerName}"`,
                new Date(assignment.assignedDate).toLocaleDateString(),
                assignment.status,
                assignment.followUps.length.toString(),
                assignment.lastFollowUp
                    ? new Date(assignment.lastFollowUp).toLocaleDateString()
                    : '',
            ];
            csvRows.push(row.join(','));
        });

        const csv = csvRows.join('\n');

        return new NextResponse(csv, {
            status: 200,
            headers: {
                'Content-Type': 'text/csv',
                'Content-Disposition': `attachment; filename="caretaker-assignments-${new Date().toISOString().split('T')[0]}.csv"`,
            },
        });
    } catch (error) {
        console.error('GET /api/export/caretakers error:', error);
        return NextResponse.json(
            { success: false, error: 'Failed to export caretaker assignments' },
            { status: 500 }
        );
    }
}
