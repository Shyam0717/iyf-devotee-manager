import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { auth } from '@/lib/auth';
import dbConnect from '@/lib/db';
import User from '@/models/User';
import { registerSchema } from '@/lib/validations/auth';
import type { ApiResponse, UserType, PaginatedResponse } from '@/types';

// GET /api/admins - Get all admins (super_admin only)
export async function GET(request: NextRequest) {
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
                { success: false, error: 'Access denied. Super admin only.' },
                { status: 403 }
            );
        }

        await dbConnect();

        const { searchParams } = new URL(request.url);
        const page = parseInt(searchParams.get('page') || '1');
        const limit = parseInt(searchParams.get('limit') || '20');
        const search = searchParams.get('search') || '';

        const query: Record<string, unknown> = {};
        if (search) {
            query.$or = [
                { name: { $regex: search, $options: 'i' } },
                { email: { $regex: search, $options: 'i' } },
            ];
        }

        const skip = (page - 1) * limit;

        const [admins, total] = await Promise.all([
            User.find(query)
                .select('-password')
                .populate('createdBy', 'name email')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit)
                .lean(),
            User.countDocuments(query),
        ]);

        const response: PaginatedResponse<UserType> = {
            data: admins as unknown as UserType[],
            pagination: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit),
            },
        };

        return NextResponse.json<ApiResponse<PaginatedResponse<UserType>>>({
            success: true,
            data: response,
        });
    } catch (error) {
        console.error('GET /api/admins error:', error);
        return NextResponse.json<ApiResponse>(
            { success: false, error: 'Failed to fetch admins' },
            { status: 500 }
        );
    }
}

// POST /api/admins - Create a new admin (super_admin only)
export async function POST(request: NextRequest) {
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
                { success: false, error: 'Access denied. Super admin only.' },
                { status: 403 }
            );
        }

        await dbConnect();

        const body = await request.json();
        const validatedData = registerSchema.parse(body);

        // Check if email already exists
        const existingUser = await User.findOne({ email: validatedData.email });
        if (existingUser) {
            return NextResponse.json<ApiResponse>(
                { success: false, error: 'Email already registered' },
                { status: 400 }
            );
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(validatedData.password, 12);

        // Create user
        const user = await User.create({
            name: validatedData.name,
            email: validatedData.email,
            password: hashedPassword,
            role: validatedData.role,
            createdBy: session.user.id,
        });

        const userWithoutPassword = {
            _id: user._id.toString(),
            name: user.name,
            email: user.email,
            role: user.role,
            isActive: user.isActive,
            createdAt: user.createdAt,
            updatedAt: user.updatedAt,
        };

        return NextResponse.json<ApiResponse<UserType>>(
            { success: true, data: userWithoutPassword as UserType, message: 'Admin created successfully' },
            { status: 201 }
        );
    } catch (error) {
        console.error('POST /api/admins error:', error);

        if (error instanceof Error && error.name === 'ZodError') {
            return NextResponse.json<ApiResponse>(
                { success: false, error: 'Invalid data provided' },
                { status: 400 }
            );
        }

        return NextResponse.json<ApiResponse>(
            { success: false, error: 'Failed to create admin' },
            { status: 500 }
        );
    }
}
