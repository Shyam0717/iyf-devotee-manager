import { z } from 'zod';

// Status enum for reuse
export const studentStatusEnum = z.enum(['active', 'inactive', 'graduated', 'dropped']);
export type StudentStatusEnum = z.infer<typeof studentStatusEnum>;

// Create student validation
export const createStudentSchema = z.object({
    name: z.string().min(1, 'Name is required').max(100, 'Name must be less than 100 characters'),
    phone: z.string().min(1, 'Phone is required').max(15, 'Phone must be less than 15 characters'),
    email: z.string().email('Invalid email').optional().or(z.literal('')),
    photo: z
        .object({
            url: z.string(),
            publicId: z.string(),
        })
        .optional(),
    address: z.string().max(500, 'Address must be less than 500 characters').optional().or(z.literal('')),
    dateOfBirth: z.string().optional().or(z.literal('')),
    joinDate: z.string().min(1, 'Join date is required'),
    status: z.enum(['active', 'inactive', 'graduated', 'dropped']),
    caretaker: z.string().optional().or(z.literal('')),
    notes: z.string().max(2000, 'Notes must be less than 2000 characters').optional().or(z.literal('')),
});

export type CreateStudentInput = z.infer<typeof createStudentSchema>;

// Update student validation
export const updateStudentSchema = createStudentSchema.partial();

export type UpdateStudentInput = z.infer<typeof updateStudentSchema>;

// Student search/filter params
export const studentFilterSchema = z.object({
    search: z.string().optional(),
    status: z.enum(['active', 'inactive', 'graduated', 'dropped', 'all']).optional(),
    caretaker: z.string().optional(),
    page: z.coerce.number().min(1).default(1),
    limit: z.coerce.number().min(1).max(100).default(20),
    sortBy: z.enum(['name', 'joinDate', 'createdAt', 'status']).default('createdAt'),
    sortOrder: z.enum(['asc', 'desc']).default('desc'),
});

export type StudentFilterInput = z.infer<typeof studentFilterSchema>;
