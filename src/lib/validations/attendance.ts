import { z } from 'zod';

// Mark attendance validation
export const markAttendanceSchema = z.object({
    studentId: z.string().min(1, 'Student ID is required'),
    date: z.string().min(1, 'Date is required'),
    status: z.enum(['present', 'absent', 'excused']),
    programType: z.enum(['sunday_feast', 'weekly_class', 'special_event', 'other']),
    notes: z.string().max(500, 'Notes cannot exceed 500 characters').optional().or(z.literal('')),
});

export type MarkAttendanceInput = z.infer<typeof markAttendanceSchema>;

// Bulk attendance validation
export const bulkAttendanceSchema = z.object({
    date: z.string().min(1, 'Date is required'),
    programType: z.enum(['sunday_feast', 'weekly_class', 'special_event', 'other']),
    attendances: z.array(z.object({
        studentId: z.string(),
        status: z.enum(['present', 'absent', 'excused']),
        notes: z.string().optional(),
    })),
});

export type BulkAttendanceInput = z.infer<typeof bulkAttendanceSchema>;

// Attendance filter params
export const attendanceFilterSchema = z.object({
    studentId: z.string().optional(),
    startDate: z.string().optional(),
    endDate: z.string().optional(),
    programType: z.enum(['sunday_feast', 'weekly_class', 'special_event', 'other', 'all']).optional(),
    status: z.enum(['present', 'absent', 'excused', 'all']).optional(),
    page: z.coerce.number().min(1).default(1),
    limit: z.coerce.number().min(1).max(100).default(50),
});

export type AttendanceFilterInput = z.infer<typeof attendanceFilterSchema>;
