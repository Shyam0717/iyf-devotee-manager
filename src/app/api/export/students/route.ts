import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import dbConnect from '@/lib/db';
import Student from '@/models/Student';

// GET /api/export/students - Export students to CSV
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
        }

        // Fetch students
        const students = await Student.find(query)
            .populate('caretaker', 'name')
            .sort({ name: 1 })
            .lean();

        // Convert to CSV
        const headers = ['Name', 'Phone', 'Email', 'Status', 'Join Date', 'Caretaker', 'Address'];
        const csvRows = [headers.join(',')];

        students.forEach((student) => {
            const caretakerName =
                student.caretaker && typeof student.caretaker === 'object' && 'name' in student.caretaker
                    ? (student.caretaker as { name: string }).name
                    : '';

            const row = [
                `"${student.name}"`,
                `"${student.phone}"`,
                `"${student.email || ''}"`,
                student.status,
                new Date(student.joinDate).toLocaleDateString(),
                `"${caretakerName}"`,
                `"${student.address || ''}"`,
            ];
            csvRows.push(row.join(','));
        });

        const csv = csvRows.join('\n');

        return new NextResponse(csv, {
            status: 200,
            headers: {
                'Content-Type': 'text/csv',
                'Content-Disposition': `attachment; filename="students-${new Date().toISOString().split('T')[0]}.csv"`,
            },
        });
    } catch (error) {
        console.error('GET /api/export/students error:', error);
        return NextResponse.json(
            { success: false, error: 'Failed to export students' },
            { status: 500 }
        );
    }
}
