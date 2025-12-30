import mongoose from 'mongoose';

// User types
export type UserRole = 'super_admin' | 'admin';

export interface UserType {
    _id: string;
    name: string;
    email: string;
    role: UserRole;
    isActive: boolean;
    createdBy?: string;
    createdAt: Date;
    updatedAt: Date;
}

// Student types
export type StudentStatus = 'active' | 'inactive' | 'graduated' | 'dropped';

export interface StudentType {
    _id: string;
    name: string;
    phone: string;
    email?: string;
    photo?: {
        url: string;
        publicId: string;
    };
    address?: string;
    dateOfBirth?: Date | string;
    joinDate: Date | string;
    status: StudentStatus;
    caretaker?: {
        _id: string;
        name: string;
    };
    notes?: string;
    createdBy?: {
        _id: string;
        name: string;
    };
    createdAt: Date | string;
    updatedAt: Date | string;
}

// Attendance types
export type AttendanceStatus = 'present' | 'absent' | 'excused';
export type ProgramType = 'sunday_feast' | 'weekly_class' | 'special_event' | 'other';

export interface AttendanceType {
    _id: string;
    student: string | StudentType;
    date: Date;
    status: AttendanceStatus;
    programType: ProgramType;
    markedBy: string | UserType;
    notes?: string;
    createdAt: Date;
}

// Caretaker Assignment types
export type AssignmentStatus = 'active' | 'completed' | 'transferred';
export type FollowUpOutcome = 'positive' | 'neutral' | 'needs_attention';

export interface FollowUpType {
    _id: string;
    date: Date;
    notes: string;
    outcome: FollowUpOutcome;
    createdBy: string | UserType;
}

export interface CaretakerAssignmentType {
    _id: string;
    student: string | StudentType;
    caretaker: string | UserType;
    assignedDate: Date;
    status: AssignmentStatus;
    followUps: FollowUpType[];
    lastFollowUp?: Date;
    createdAt: Date;
    updatedAt: Date;
}

// API Response types
export interface ApiResponse<T = unknown> {
    success: boolean;
    data?: T;
    error?: string;
    message?: string;
}

// Pagination types
export interface PaginationParams {
    page?: number;
    limit?: number;
    search?: string;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
}

export interface PaginatedResponse<T> {
    data: T[];
    pagination: {
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    };
}

// NextAuth session extension
declare module 'next-auth' {
    interface Session {
        user: {
            id: string;
            name: string;
            email: string;
            role: UserRole;
        };
    }

    interface User {
        id: string;
        name: string;
        email: string;
        role: UserRole;
    }
}

