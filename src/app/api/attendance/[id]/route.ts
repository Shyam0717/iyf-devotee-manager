import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import dbConnect from '@/lib/db';
import Attendance from '@/models/Attendance';
import { markAttendanceSchema } from '@/lib/validations/attendance';
import type { ApiResponse, AttendanceType } from '@/types';

// GET /api/attendance/[id] - Get a single attendance record
export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await auth();
        if (!session) {
            return NextResponse.json<ApiResponse>(
                { success: false, error: 'Unauthorized' },
                { status: 401 }
            );
        }

        await dbConnect();
        const { id } = await params;

        const attendance = await Attendance.findById(id)
            .populate('student', 'name phone email status')
            .populate('markedBy', 'name')
            .lean();

        if (!attendance) {
            return NextResponse.json<ApiResponse>(
                { success: false, error: 'Attendance record not found' },
                { status: 404 }
            );
        }

        return NextResponse.json<ApiResponse<AttendanceType>>({
            success: true,
            data: attendance as unknown as AttendanceType,
        });
    } catch (error) {
        console.error('GET /api/attendance/[id] error:', error);
        return NextResponse.json<ApiResponse>(
            { success: false, error: 'Failed to fetch attendance record' },
            { status: 500 }
        );
    }
}

// PATCH /api/attendance/[id] - Update an attendance record
export async function PATCH(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await auth();
        if (!session) {
            return NextResponse.json<ApiResponse>(
                { success: false, error: 'Unauthorized' },
                { status: 401 }
            );
        }

        await dbConnect();
        const { id } = await params;

        const body = await request.json();

        // Allow partial updates (status and notes)
        const updateData: Record<string, unknown> = {};
        if (body.status) updateData.status = body.status;
        if (body.notes !== undefined) updateData.notes = body.notes || undefined;

        const attendance = await Attendance.findByIdAndUpdate(
            id,
            { $set: updateData },
            { new: true, runValidators: true }
        )
            .populate('student', 'name phone email status')
            .populate('markedBy', 'name')
            .lean();

        if (!attendance) {
            return NextResponse.json<ApiResponse>(
                { success: false, error: 'Attendance record not found' },
                { status: 404 }
            );
        }

        return NextResponse.json<ApiResponse<AttendanceType>>({
            success: true,
            data: attendance as unknown as AttendanceType,
            message: 'Attendance updated successfully',
        });
    } catch (error) {
        console.error('PATCH /api/attendance/[id] error:', error);
        return NextResponse.json<ApiResponse>(
            { success: false, error: 'Failed to update attendance record' },
            { status: 500 }
        );
    }
}

// DELETE /api/attendance/[id] - Delete an attendance record
export async function DELETE(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await auth();
        if (!session) {
            return NextResponse.json<ApiResponse>(
                { success: false, error: 'Unauthorized' },
                { status: 401 }
            );
        }

        await dbConnect();
        const { id } = await params;

        const attendance = await Attendance.findByIdAndDelete(id);

        if (!attendance) {
            return NextResponse.json<ApiResponse>(
                { success: false, error: 'Attendance record not found' },
                { status: 404 }
            );
        }

        return NextResponse.json<ApiResponse>({
            success: true,
            message: 'Attendance record deleted successfully',
        });
    } catch (error) {
        console.error('DELETE /api/attendance/[id] error:', error);
        return NextResponse.json<ApiResponse>(
            { success: false, error: 'Failed to delete attendance record' },
            { status: 500 }
        );
    }
}
