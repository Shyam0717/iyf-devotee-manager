import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import dbConnect from '@/lib/db';
import CaretakerAssignment from '@/models/CaretakerAssignment';
import type { ApiResponse, CaretakerAssignmentType } from '@/types';

// GET /api/caretakers/[id] - Get a single caretaker assignment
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

        const assignment = await CaretakerAssignment.findById(id)
            .populate('student', 'name phone email status')
            .populate('caretaker', 'name email')
            .populate('followUps.createdBy', 'name')
            .lean();

        if (!assignment) {
            return NextResponse.json<ApiResponse>(
                { success: false, error: 'Assignment not found' },
                { status: 404 }
            );
        }

        return NextResponse.json<ApiResponse<CaretakerAssignmentType>>({
            success: true,
            data: assignment as unknown as CaretakerAssignmentType,
        });
    } catch (error) {
        console.error('GET /api/caretakers/[id] error:', error);
        return NextResponse.json<ApiResponse>(
            { success: false, error: 'Failed to fetch assignment' },
            { status: 500 }
        );
    }
}

// PATCH /api/caretakers/[id] - Update a caretaker assignment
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
        const updateData: Record<string, unknown> = {};

        if (body.status) updateData.status = body.status;

        const assignment = await CaretakerAssignment.findByIdAndUpdate(
            id,
            { $set: updateData },
            { new: true, runValidators: true }
        )
            .populate('student', 'name phone email status')
            .populate('caretaker', 'name email')
            .populate('followUps.createdBy', 'name')
            .lean();

        if (!assignment) {
            return NextResponse.json<ApiResponse>(
                { success: false, error: 'Assignment not found' },
                { status: 404 }
            );
        }

        return NextResponse.json<ApiResponse<CaretakerAssignmentType>>({
            success: true,
            data: assignment as unknown as CaretakerAssignmentType,
            message: 'Assignment updated successfully',
        });
    } catch (error) {
        console.error('PATCH /api/caretakers/[id] error:', error);
        return NextResponse.json<ApiResponse>(
            { success: false, error: 'Failed to update assignment' },
            { status: 500 }
        );
    }
}

// DELETE /api/caretakers/[id] - Delete a caretaker assignment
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

        const assignment = await CaretakerAssignment.findByIdAndDelete(id);

        if (!assignment) {
            return NextResponse.json<ApiResponse>(
                { success: false, error: 'Assignment not found' },
                { status: 404 }
            );
        }

        return NextResponse.json<ApiResponse>({
            success: true,
            message: 'Assignment deleted successfully',
        });
    } catch (error) {
        console.error('DELETE /api/caretakers/[id] error:', error);
        return NextResponse.json<ApiResponse>(
            { success: false, error: 'Failed to delete assignment' },
            { status: 500 }
        );
    }
}
