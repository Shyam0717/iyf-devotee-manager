import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import dbConnect from '@/lib/db';
import Student from '@/models/Student';
import { updateStudentSchema } from '@/lib/validations/student';
import type { ApiResponse, StudentType } from '@/types';

// GET /api/students/[id] - Get a single student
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

        const student = await Student.findById(id)
            .populate('caretaker', 'name email')
            .populate('createdBy', 'name')
            .lean();

        if (!student) {
            return NextResponse.json<ApiResponse>(
                { success: false, error: 'Student not found' },
                { status: 404 }
            );
        }

        return NextResponse.json<ApiResponse<StudentType>>({
            success: true,
            data: student as unknown as StudentType,
        });
    } catch (error) {
        console.error('GET /api/students/[id] error:', error);
        return NextResponse.json<ApiResponse>(
            { success: false, error: 'Failed to fetch student' },
            { status: 500 }
        );
    }
}

// PATCH /api/students/[id] - Update a student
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
        const validatedData = updateStudentSchema.parse(body);

        // Transform empty strings to undefined for optional fields
        const updateData: Record<string, unknown> = {};

        Object.entries(validatedData).forEach(([key, value]) => {
            if (value === '' || value === undefined) {
                if (['email', 'address', 'caretaker', 'notes', 'dateOfBirth'].includes(key)) {
                    updateData[key] = undefined;
                }
            } else if (key === 'dateOfBirth' && value) {
                updateData[key] = new Date(value as string);
            } else if (key === 'joinDate' && value) {
                updateData[key] = new Date(value as string);
            } else {
                updateData[key] = value;
            }
        });

        const student = await Student.findByIdAndUpdate(
            id,
            { $set: updateData },
            { new: true, runValidators: true }
        )
            .populate('caretaker', 'name email')
            .populate('createdBy', 'name')
            .lean();

        if (!student) {
            return NextResponse.json<ApiResponse>(
                { success: false, error: 'Student not found' },
                { status: 404 }
            );
        }

        return NextResponse.json<ApiResponse<StudentType>>({
            success: true,
            data: student as unknown as StudentType,
            message: 'Student updated successfully',
        });
    } catch (error) {
        console.error('PATCH /api/students/[id] error:', error);
        return NextResponse.json<ApiResponse>(
            { success: false, error: 'Failed to update student' },
            { status: 500 }
        );
    }
}

// DELETE /api/students/[id] - Delete a student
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

        const student = await Student.findByIdAndDelete(id);

        if (!student) {
            return NextResponse.json<ApiResponse>(
                { success: false, error: 'Student not found' },
                { status: 404 }
            );
        }

        return NextResponse.json<ApiResponse>({
            success: true,
            message: 'Student deleted successfully',
        });
    } catch (error) {
        console.error('DELETE /api/students/[id] error:', error);
        return NextResponse.json<ApiResponse>(
            { success: false, error: 'Failed to delete student' },
            { status: 500 }
        );
    }
}
