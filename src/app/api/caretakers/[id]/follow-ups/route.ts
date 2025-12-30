import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { auth } from '@/lib/auth';
import dbConnect from '@/lib/db';
import CaretakerAssignment from '@/models/CaretakerAssignment';
import type { ApiResponse, CaretakerAssignmentType } from '@/types';
import { z } from 'zod';

const followUpSchema = z.object({
    date: z.string().min(1, 'Date is required'),
    notes: z.string().min(1, 'Notes are required').max(1000, 'Notes cannot exceed 1000 characters'),
    outcome: z.enum(['positive', 'neutral', 'needs_attention']),
});

// POST /api/caretakers/[id]/follow-ups - Add a follow-up to an assignment
export async function POST(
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
        const validatedData = followUpSchema.parse(body);

        // Find the assignment
        const assignment = await CaretakerAssignment.findById(id);

        if (!assignment) {
            return NextResponse.json<ApiResponse>(
                { success: false, error: 'Assignment not found' },
                { status: 404 }
            );
        }

        // Add the follow-up
        const followUp = {
            date: new Date(validatedData.date),
            notes: validatedData.notes,
            outcome: validatedData.outcome,
            createdBy: new mongoose.Types.ObjectId(session.user.id),
        };

        assignment.followUps.push(followUp);
        assignment.lastFollowUp = new Date(validatedData.date);

        await assignment.save();

        // Populate and return
        const populatedAssignment = await CaretakerAssignment.findById(id)
            .populate('student', 'name phone email status')
            .populate('caretaker', 'name email')
            .populate('followUps.createdBy', 'name')
            .lean();

        return NextResponse.json<ApiResponse<CaretakerAssignmentType>>(
            {
                success: true,
                data: populatedAssignment as unknown as CaretakerAssignmentType,
                message: 'Follow-up added successfully',
            },
            { status: 201 }
        );
    } catch (error) {
        console.error('POST /api/caretakers/[id]/follow-ups error:', error);

        if (error instanceof Error && error.name === 'ZodError') {
            return NextResponse.json<ApiResponse>(
                { success: false, error: 'Invalid data provided' },
                { status: 400 }
            );
        }

        return NextResponse.json<ApiResponse>(
            { success: false, error: 'Failed to add follow-up' },
            { status: 500 }
        );
    }
}
