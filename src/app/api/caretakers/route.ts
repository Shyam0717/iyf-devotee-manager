import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { auth } from '@/lib/auth';
import dbConnect from '@/lib/db';
import CaretakerAssignment from '@/models/CaretakerAssignment';
import Student from '@/models/Student';
import User from '@/models/User';
import type { ApiResponse, PaginatedResponse, CaretakerAssignmentType } from '@/types';
import { z } from 'zod';

const assignmentFilterSchema = z.object({
    caretaker: z.string().optional(),
    student: z.string().optional(),
    status: z.enum(['active', 'completed', 'transferred', 'all']).optional(),
    page: z.coerce.number().min(1).default(1),
    limit: z.coerce.number().min(1).max(100).default(20),
});

// GET /api/caretakers - Get all caretaker assignments with filters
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
        const params = assignmentFilterSchema.parse({
            caretaker: searchParams.get('caretaker') || undefined,
            student: searchParams.get('student') || undefined,
            status: searchParams.get('status') || undefined,
            page: searchParams.get('page') || 1,
            limit: searchParams.get('limit') || 20,
        });

        // Build query
        const query: Record<string, unknown> = {};

        if (params.caretaker) {
            query.caretaker = params.caretaker;
        }

        if (params.student) {
            query.student = params.student;
        }

        if (params.status && params.status !== 'all') {
            query.status = params.status;
        }

        // Execute query with pagination
        const skip = (params.page - 1) * params.limit;

        const [assignments, total] = await Promise.all([
            CaretakerAssignment.find(query)
                .populate('student', 'name phone email status')
                .populate('caretaker', 'name email')
                .populate('followUps.createdBy', 'name')
                .sort({ assignedDate: -1 })
                .skip(skip)
                .limit(params.limit)
                .lean(),
            CaretakerAssignment.countDocuments(query),
        ]);

        const response: PaginatedResponse<CaretakerAssignmentType> = {
            data: assignments as unknown as CaretakerAssignmentType[],
            pagination: {
                total,
                page: params.page,
                limit: params.limit,
                totalPages: Math.ceil(total / params.limit),
            },
        };

        return NextResponse.json<ApiResponse<PaginatedResponse<CaretakerAssignmentType>>>({
            success: true,
            data: response,
        });
    } catch (error) {
        console.error('GET /api/caretakers error:', error);
        return NextResponse.json<ApiResponse>(
            { success: false, error: 'Failed to fetch caretaker assignments' },
            { status: 500 }
        );
    }
}

// POST /api/caretakers - Create new caretaker assignment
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
        const { studentId, caretakerId, notes } = body;

        if (!studentId || !caretakerId) {
            return NextResponse.json<ApiResponse>(
                { success: false, error: 'Student ID and Caretaker ID are required' },
                { status: 400 }
            );
        }

        // Validate student exists
        const student = await Student.findById(studentId);
        if (!student) {
            return NextResponse.json<ApiResponse>(
                { success: false, error: 'Student not found' },
                { status: 404 }
            );
        }

        // Validate caretaker exists and is an admin
        const caretaker = await User.findById(caretakerId);
        if (!caretaker || !caretaker.isActive) {
            return NextResponse.json<ApiResponse>(
                { success: false, error: 'Caretaker not found or inactive' },
                { status: 404 }
            );
        }

        // Mark any existing active assignments for this student as 'transferred'
        await CaretakerAssignment.updateMany(
            { student: studentId, status: 'active' },
            { $set: { status: 'transferred' } }
        );

        // Create new assignment
        const assignment = await CaretakerAssignment.create({
            student: studentId,
            caretaker: caretakerId,
            assignedDate: new Date(),
            status: 'active',
            followUps: notes
                ? [
                    {
                        date: new Date(),
                        notes,
                        outcome: 'neutral' as const,
                        createdBy: new mongoose.Types.ObjectId(session.user.id),
                    },
                ]
                : [],
            lastFollowUp: notes ? new Date() : undefined,
        });

        // Update student's caretaker field
        await Student.findByIdAndUpdate(studentId, {
            $set: { caretaker: caretakerId },
        });

        const populatedAssignment = await CaretakerAssignment.findById(assignment._id)
            .populate('student', 'name phone email status')
            .populate('caretaker', 'name email')
            .populate('followUps.createdBy', 'name')
            .lean();

        return NextResponse.json<ApiResponse<CaretakerAssignmentType>>(
            {
                success: true,
                data: populatedAssignment as unknown as CaretakerAssignmentType,
                message: 'Student assigned successfully',
            },
            { status: 201 }
        );
    } catch (error) {
        console.error('POST /api/caretakers error:', error);
        return NextResponse.json<ApiResponse>(
            { success: false, error: 'Failed to create assignment' },
            { status: 500 }
        );
    }
}
