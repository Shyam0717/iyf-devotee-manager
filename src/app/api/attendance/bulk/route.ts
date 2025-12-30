import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import dbConnect from '@/lib/db';
import Attendance from '@/models/Attendance';
import Student from '@/models/Student';
import { bulkAttendanceSchema } from '@/lib/validations/attendance';
import type { ApiResponse } from '@/types';

// POST /api/attendance/bulk - Bulk mark attendance for multiple students
export async function POST(request: NextRequest) {
    try {
        const session = await auth();
        if (!session) {
            return NextResponse.json<ApiResponse>(
                { success: false, error: 'Unauthorized' },
                { status: 401 }
            );
        }

        await dbConnect();

        const body = await request.json();
        const validatedData = bulkAttendanceSchema.parse(body);

        const { date, programType, attendances } = validatedData;

        // Validate all students exist
        const studentIds = attendances.map((a) => a.studentId);
        const students = await Student.find({ _id: { $in: studentIds } });

        if (students.length !== studentIds.length) {
            return NextResponse.json<ApiResponse>(
                { success: false, error: 'One or more students not found' },
                { status: 404 }
            );
        }

        // Prepare attendance records
        const attendanceRecords = attendances.map((a) => ({
            student: a.studentId,
            date: new Date(date),
            status: a.status,
            programType,
            notes: a.notes || undefined,
            markedBy: session.user.id,
        }));

        // Bulk insert with ordered: false to continue on duplicates
        let successCount = 0;
        let duplicateCount = 0;
        const errors: string[] = [];

        try {
            const result = await Attendance.insertMany(attendanceRecords, {
                ordered: false,
            });
            successCount = result.length;
        } catch (error: unknown) {
            // Handle duplicate key errors
            if (error && typeof error === 'object' && 'writeErrors' in error) {
                const writeErrors = error.writeErrors as Array<{ code: number }>;
                successCount = attendanceRecords.length - writeErrors.length;
                duplicateCount = writeErrors.filter((e) => e.code === 11000).length;

                const otherErrors = writeErrors.filter((e) => e.code !== 11000);
                if (otherErrors.length > 0) {
                    errors.push(`${otherErrors.length} records failed to save`);
                }
            } else {
                throw error;
            }
        }

        return NextResponse.json<ApiResponse>(
            {
                success: true,
                message: `Attendance marked successfully for ${successCount} students${duplicateCount > 0 ? ` (${duplicateCount} duplicates skipped)` : ''
                    }`,
                data: {
                    total: attendanceRecords.length,
                    success: successCount,
                    duplicates: duplicateCount,
                    errors: errors.length > 0 ? errors : undefined,
                },
            },
            { status: 201 }
        );
    } catch (error) {
        console.error('POST /api/attendance/bulk error:', error);

        if (error instanceof Error && error.name === 'ZodError') {
            return NextResponse.json<ApiResponse>(
                { success: false, error: 'Invalid data provided' },
                { status: 400 }
            );
        }

        return NextResponse.json<ApiResponse>(
            { success: false, error: 'Failed to mark bulk attendance' },
            { status: 500 }
        );
    }
}
