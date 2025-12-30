'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2 } from 'lucide-react';
import { createStudentSchema, type CreateStudentInput } from '@/lib/validations/student';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { PhotoUpload } from '@/components/forms/photo-upload';
import type { StudentType } from '@/types';

interface StudentFormProps {
    student?: StudentType;
    onSubmit: (data: CreateStudentInput) => Promise<void>;
    onCancel: () => void;
    isSubmitting?: boolean;
}

const statusOptions = [
    { value: 'active', label: 'Active' },
    { value: 'inactive', label: 'Inactive' },
    { value: 'graduated', label: 'Graduated' },
    { value: 'dropped', label: 'Dropped' },
];

export function StudentForm({ student, onSubmit, onCancel, isSubmitting }: StudentFormProps) {
    const [photoUrl, setPhotoUrl] = useState(student?.photo?.url || '');
    const [photoPublicId, setPhotoPublicId] = useState(student?.photo?.publicId || '');

    const {
        register,
        handleSubmit,
        setValue,
        watch,
        formState: { errors },
    } = useForm<CreateStudentInput>({
        resolver: zodResolver(createStudentSchema),
        defaultValues: {
            name: student?.name || '',
            phone: student?.phone || '',
            email: student?.email || '',
            address: student?.address || '',
            dateOfBirth: student?.dateOfBirth
                ? new Date(student.dateOfBirth).toISOString().split('T')[0]
                : '',
            joinDate: student?.joinDate
                ? new Date(student.joinDate).toISOString().split('T')[0]
                : new Date().toISOString().split('T')[0],
            status: student?.status || 'active',
            notes: student?.notes || '',
        },
    });

    const status = watch('status');

    // Auto-format phone number
    const formatPhone = (value: string) => {
        const numbers = value.replace(/\D/g, '');
        if (numbers.length <= 10) {
            return numbers.replace(/(\d{3})(\d{3})(\d{4})/, '$1-$2-$3').replace(/-+$/, '');
        }
        return numbers.slice(0, 10).replace(/(\d{3})(\d{3})(\d{4})/, '$1-$2-$3');
    };

    const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const formatted = formatPhone(e.target.value);
        setValue('phone', formatted);
    };

    const handlePhotoChange = (url: string, publicId: string) => {
        setPhotoUrl(url);
        setPhotoPublicId(publicId);
    };

    const handlePhotoRemove = () => {
        setPhotoUrl('');
        setPhotoPublicId('');
    };

    const onSubmitForm = async (data: CreateStudentInput) => {
        const formData = {
            ...data,
            photo: photoUrl ? { url: photoUrl, publicId: photoPublicId } : undefined,
        };
        await onSubmit(formData as CreateStudentInput);
    };

    return (
        <form onSubmit={handleSubmit(onSubmitForm)} className="space-y-6">
            {/* Photo Upload */}
            <PhotoUpload
                photoUrl={photoUrl}
                photoPublicId={photoPublicId}
                onPhotoChange={handlePhotoChange}
                onPhotoRemove={handlePhotoRemove}
            />

            <div className="grid gap-4 md:grid-cols-2">
                {/* Name */}
                <div className="space-y-2">
                    <Label htmlFor="name">
                        Name <span className="text-red-500">*</span>
                    </Label>
                    <Input
                        id="name"
                        placeholder="Enter full name"
                        {...register('name')}
                        className={errors.name ? 'border-red-500' : ''}
                    />
                    {errors.name && (
                        <p className="text-sm text-red-500">{errors.name.message}</p>
                    )}
                </div>

                {/* Phone */}
                <div className="space-y-2">
                    <Label htmlFor="phone">
                        Phone <span className="text-red-500">*</span>
                    </Label>
                    <Input
                        id="phone"
                        placeholder="123-456-7890"
                        {...register('phone')}
                        onChange={handlePhoneChange}
                        className={errors.phone ? 'border-red-500' : ''}
                    />
                    {errors.phone && (
                        <p className="text-sm text-red-500">{errors.phone.message}</p>
                    )}
                </div>

                {/* Email */}
                <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                        id="email"
                        type="email"
                        placeholder="email@example.com"
                        {...register('email')}
                        className={errors.email ? 'border-red-500' : ''}
                    />
                    {errors.email && (
                        <p className="text-sm text-red-500">{errors.email.message}</p>
                    )}
                </div>

                {/* Status */}
                <div className="space-y-2">
                    <Label htmlFor="status">Status</Label>
                    <Select
                        value={status}
                        onValueChange={(value) => setValue('status', value as CreateStudentInput['status'])}
                    >
                        <SelectTrigger className={errors.status ? 'border-red-500' : ''}>
                            <SelectValue placeholder="Select status" />
                        </SelectTrigger>
                        <SelectContent>
                            {statusOptions.map((option) => (
                                <SelectItem key={option.value} value={option.value}>
                                    {option.label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    {errors.status && (
                        <p className="text-sm text-red-500">{errors.status.message}</p>
                    )}
                </div>

                {/* Date of Birth */}
                <div className="space-y-2">
                    <Label htmlFor="dateOfBirth">Date of Birth</Label>
                    <Input
                        id="dateOfBirth"
                        type="date"
                        {...register('dateOfBirth')}
                        className={errors.dateOfBirth ? 'border-red-500' : ''}
                    />
                    {errors.dateOfBirth && (
                        <p className="text-sm text-red-500">{errors.dateOfBirth.message}</p>
                    )}
                </div>

                {/* Join Date */}
                <div className="space-y-2">
                    <Label htmlFor="joinDate">Join Date</Label>
                    <Input
                        id="joinDate"
                        type="date"
                        {...register('joinDate')}
                        className={errors.joinDate ? 'border-red-500' : ''}
                    />
                    {errors.joinDate && (
                        <p className="text-sm text-red-500">{errors.joinDate.message}</p>
                    )}
                </div>
            </div>

            {/* Address */}
            <div className="space-y-2">
                <Label htmlFor="address">Address</Label>
                <Textarea
                    id="address"
                    placeholder="Enter address"
                    rows={2}
                    {...register('address')}
                    className={errors.address ? 'border-red-500' : ''}
                />
                {errors.address && (
                    <p className="text-sm text-red-500">{errors.address.message}</p>
                )}
            </div>

            {/* Notes */}
            <div className="space-y-2">
                <Label htmlFor="notes">Notes</Label>
                <Textarea
                    id="notes"
                    placeholder="Any additional notes about this devotee..."
                    rows={3}
                    {...register('notes')}
                    className={errors.notes ? 'border-red-500' : ''}
                />
                {errors.notes && (
                    <p className="text-sm text-red-500">{errors.notes.message}</p>
                )}
            </div>

            {/* Actions */}
            <div className="flex justify-end gap-3 pt-4 border-t">
                <Button type="button" variant="outline" onClick={onCancel}>
                    Cancel
                </Button>
                <Button
                    type="submit"
                    disabled={isSubmitting}
                    className="bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600"
                >
                    {isSubmitting ? (
                        <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            {student ? 'Updating...' : 'Creating...'}
                        </>
                    ) : (
                        <>{student ? 'Update Student' : 'Add Student'}</>
                    )}
                </Button>
            </div>
        </form>
    );
}
