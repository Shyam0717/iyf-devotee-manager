import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import dbConnect from '@/lib/db';
import Student from '@/models/Student';
import { createStudentSchema, studentFilterSchema } from '@/lib/validations/student';
import type { ApiResponse, PaginatedResponse, StudentType } from '@/types';

// GET /api/students - Get all students with pagination and filters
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
        const params = studentFilterSchema.parse({
            search: searchParams.get('search') || undefined,
            status: searchParams.get('status') || undefined,
            caretaker: searchParams.get('caretaker') || undefined,
            page: searchParams.get('page') || 1,
            limit: searchParams.get('limit') || 20,
            sortBy: searchParams.get('sortBy') || 'createdAt',
            sortOrder: searchParams.get('sortOrder') || 'desc',
        });

        // Build query
        const query: Record<string, unknown> = {};

        if (params.search) {
            query.$or = [
                { name: { $regex: params.search, $options: 'i' } },
                { phone: { $regex: params.search, $options: 'i' } },
                { email: { $regex: params.search, $options: 'i' } },
            ];
        }

        if (params.status && params.status !== 'all') {
            query.status = params.status;
        }

        if (params.caretaker) {
            query.caretaker = params.caretaker;
        }

        // Execute query with pagination
        const skip = (params.page - 1) * params.limit;
        const sortOrder = params.sortOrder === 'asc' ? 1 : -1;

        const [students, total] = await Promise.all([
            Student.find(query)
                .populate('caretaker', 'name email')
                .populate('createdBy', 'name')
                .sort({ [params.sortBy]: sortOrder })
                .skip(skip)
                .limit(params.limit)
                .lean(),
            Student.countDocuments(query),
        ]);

        const response: PaginatedResponse<StudentType> = {
            data: students as unknown as StudentType[],
            pagination: {
                total,
                page: params.page,
                limit: params.limit,
                totalPages: Math.ceil(total / params.limit),
            },
        };

        return NextResponse.json<ApiResponse<PaginatedResponse<StudentType>>>({
            success: true,
            data: response,
        });
    } catch (error) {
        console.error('GET /api/students error:', error);
        return NextResponse.json<ApiResponse>(
            { success: false, error: 'Failed to fetch students' },
            { status: 500 }
        );
    }
}

// POST /api/students - Create a new student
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
        const validatedData = createStudentSchema.parse(body);

        // Transform empty strings to undefined
        const studentData = {
            ...validatedData,
            email: validatedData.email || undefined,
            address: validatedData.address || undefined,
            dateOfBirth: validatedData.dateOfBirth ? new Date(validatedData.dateOfBirth) : undefined,
            joinDate: validatedData.joinDate ? new Date(validatedData.joinDate) : new Date(),
            caretaker: validatedData.caretaker || undefined,
            notes: validatedData.notes || undefined,
            createdBy: session.user.id,
        };

        const student = await Student.create(studentData);

        return NextResponse.json<ApiResponse<StudentType>>(
            { success: true, data: student.toObject() as unknown as StudentType, message: 'Student created successfully' },
            { status: 201 }
        );
    } catch (error) {
        console.error('POST /api/students error:', error);

        if (error instanceof Error && error.name === 'ZodError') {
            return NextResponse.json<ApiResponse>(
                { success: false, error: 'Invalid data provided' },
                { status: 400 }
            );
        }

        return NextResponse.json<ApiResponse>(
            { success: false, error: 'Failed to create student' },
            { status: 500 }
        );
    }
}
