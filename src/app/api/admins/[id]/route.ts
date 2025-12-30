import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import dbConnect from '@/lib/db';
import User from '@/models/User';
import { updateUserSchema } from '@/lib/validations/auth';
import type { ApiResponse, UserType } from '@/types';

// GET /api/admins/[id] - Get a single admin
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

        if (session.user.role !== 'super_admin') {
            return NextResponse.json<ApiResponse>(
                { success: false, error: 'Access denied' },
                { status: 403 }
            );
        }

        await dbConnect();
        const { id } = await params;

        const user = await User.findById(id)
            .select('-password')
            .populate('createdBy', 'name email')
            .lean();

        if (!user) {
            return NextResponse.json<ApiResponse>(
                { success: false, error: 'Admin not found' },
                { status: 404 }
            );
        }

        return NextResponse.json<ApiResponse<UserType>>({
            success: true,
            data: user as unknown as UserType,
        });
    } catch (error) {
        console.error('GET /api/admins/[id] error:', error);
        return NextResponse.json<ApiResponse>(
            { success: false, error: 'Failed to fetch admin' },
            { status: 500 }
        );
    }
}

// PATCH /api/admins/[id] - Update an admin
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

        if (session.user.role !== 'super_admin') {
            return NextResponse.json<ApiResponse>(
                { success: false, error: 'Access denied' },
                { status: 403 }
            );
        }

        await dbConnect();
        const { id } = await params;

        // Prevent self-demotion
        if (id === session.user.id) {
            const body = await request.json();
            if (body.role && body.role !== 'super_admin') {
                return NextResponse.json<ApiResponse>(
                    { success: false, error: 'Cannot change your own role' },
                    { status: 400 }
                );
            }
            if (body.isActive === false) {
                return NextResponse.json<ApiResponse>(
                    { success: false, error: 'Cannot deactivate yourself' },
                    { status: 400 }
                );
            }
        }

        const body = await request.json();
        const validatedData = updateUserSchema.parse(body);

        const user = await User.findByIdAndUpdate(
            id,
            { $set: validatedData },
            { new: true, runValidators: true }
        )
            .select('-password')
            .lean();

        if (!user) {
            return NextResponse.json<ApiResponse>(
                { success: false, error: 'Admin not found' },
                { status: 404 }
            );
        }

        return NextResponse.json<ApiResponse<UserType>>({
            success: true,
            data: user as unknown as UserType,
            message: 'Admin updated successfully',
        });
    } catch (error) {
        console.error('PATCH /api/admins/[id] error:', error);
        return NextResponse.json<ApiResponse>(
            { success: false, error: 'Failed to update admin' },
            { status: 500 }
        );
    }
}

// DELETE /api/admins/[id] - Delete an admin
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

        if (session.user.role !== 'super_admin') {
            return NextResponse.json<ApiResponse>(
                { success: false, error: 'Access denied' },
                { status: 403 }
            );
        }

        await dbConnect();
        const { id } = await params;

        // Prevent self-deletion
        if (id === session.user.id) {
            return NextResponse.json<ApiResponse>(
                { success: false, error: 'Cannot delete yourself' },
                { status: 400 }
            );
        }

        const user = await User.findByIdAndDelete(id);

        if (!user) {
            return NextResponse.json<ApiResponse>(
                { success: false, error: 'Admin not found' },
                { status: 404 }
            );
        }

        return NextResponse.json<ApiResponse>({
            success: true,
            message: 'Admin deleted successfully',
        });
    } catch (error) {
        console.error('DELETE /api/admins/[id] error:', error);
        return NextResponse.json<ApiResponse>(
            { success: false, error: 'Failed to delete admin' },
            { status: 500 }
        );
    }
}
