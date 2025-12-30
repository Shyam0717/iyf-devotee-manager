import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import dbConnect from '@/lib/db';
import Attendance from '@/models/Attendance';
import Student from '@/models/Student';
import { markAttendanceSchema, attendanceFilterSchema } from '@/lib/validations/attendance';
import type { ApiResponse, PaginatedResponse, AttendanceType } from '@/types';

// GET /api/attendance - Get attendance records with filters
export async function GET(request: NextRequest) {
    try {
        const session = await auth();
        if (!session) {
            return NextResponse.json<ApiResponse>(
                { success: false, error: 'Unauthorized' },
                { status: 401 }
            );
        }

        await dbConnect();

        const { searchParams } = new URL(request.url);
        const params = attendanceFilterSchema.parse({
            studentId: searchParams.get('studentId') || undefined,
            startDate: searchParams.get('startDate') || undefined,
            endDate: searchParams.get('endDate') || undefined,
            programType: searchParams.get('programType') || undefined,
            status: searchParams.get('status') || undefined,
            page: searchParams.get('page') || 1,
            limit: searchParams.get('limit') || 50,
        });

        // Build query
        const query: Record<string, unknown> = {};

        if (params.studentId) {
            query.student = params.studentId;
        }

        if (params.startDate || params.endDate) {
            query.date = {};
            if (params.startDate) {
                (query.date as Record<string, unknown>).$gte = new Date(params.startDate);
            }
            if (params.endDate) {
                (query.date as Record<string, unknown>).$lte = new Date(params.endDate);
            }
        }

        if (params.programType && params.programType !== 'all') {
            query.programType = params.programType;
        }

        if (params.status && params.status !== 'all') {
            query.status = params.status;
        }

        // Execute query with pagination
        const skip = (params.page - 1) * params.limit;

        const [attendance, total] = await Promise.all([
            Attendance.find(query)
                .populate('student', 'name phone email status')
                .populate('markedBy', 'name')
                .sort({ date: -1, createdAt: -1 })
                .skip(skip)
                .limit(params.limit)
                .lean(),
            Attendance.countDocuments(query),
        ]);

        const response: PaginatedResponse<AttendanceType> = {
            data: attendance as unknown as AttendanceType[],
            pagination: {
                total,
                page: params.page,
                limit: params.limit,
                totalPages: Math.ceil(total / params.limit),
            },
        };

        return NextResponse.json<ApiResponse<PaginatedResponse<AttendanceType>>>({
            success: true,
            data: response,
        });
    } catch (error) {
        console.error('GET /api/attendance error:', error);
        return NextResponse.json<ApiResponse>(
            { success: false, error: 'Failed to fetch attendance records' },
            { status: 500 }
        );
    }
}

// POST /api/attendance - Mark attendance for a single student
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
        const validatedData = markAttendanceSchema.parse(body);

        // Check if student exists
        const student = await Student.findById(validatedData.studentId);
        if (!student) {
            return NextResponse.json<ApiResponse>(
                { success: false, error: 'Student not found' },
                { status: 404 }
            );
        }

        // Create attendance record
        const attendanceData = {
            student: validatedData.studentId,
            date: new Date(validatedData.date),
            status: validatedData.status,
            programType: validatedData.programType,
            notes: validatedData.notes || undefined,
            markedBy: session.user.id,
        };

        const attendance = await Attendance.create(attendanceData);

        const populatedAttendance = await Attendance.findById(attendance._id)
            .populate('student', 'name phone email status')
            .populate('markedBy', 'name')
            .lean();

        return NextResponse.json<ApiResponse<AttendanceType>>(
            {
                success: true,
                data: populatedAttendance as unknown as AttendanceType,
                message: 'Attendance marked successfully',
            },
            { status: 201 }
        );
    } catch (error: unknown) {
        console.error('POST /api/attendance error:', error);

        // Check for duplicate entry error
        if (error && typeof error === 'object' && 'code' in error && error.code === 11000) {
            return NextResponse.json<ApiResponse>(
                { success: false, error: 'Attendance already marked for this student, date, and program' },
                { status: 400 }
            );
        }

        if (error instanceof Error && error.name === 'ZodError') {
            return NextResponse.json<ApiResponse>(
                { success: false, error: 'Invalid data provided' },
                { status: 400 }
            );
        }

        return NextResponse.json<ApiResponse>(
            { success: false, error: 'Failed to mark attendance' },
            { status: 500 }
        );
    }
}
