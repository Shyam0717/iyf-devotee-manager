'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Image from 'next/image';
import {
    Plus,
    Search,
    MoreHorizontal,
    Pencil,
    Trash2,
    Eye,
    Loader2,
    Users,
    Filter,
    Download,
} from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { StudentForm } from '@/components/forms/student-form';
import type { StudentType, PaginatedResponse, ApiResponse } from '@/types';
import type { CreateStudentInput } from '@/lib/validations/student';

const statusColors: Record<string, string> = {
    active: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
    inactive: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400',
    graduated: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
    dropped: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
};

export function StudentsClient() {
    const router = useRouter();
    const searchParams = useSearchParams();

    const [students, setStudents] = useState<StudentType[]>([]);
    const [pagination, setPagination] = useState({
        total: 0,
        page: 1,
        limit: 20,
        totalPages: 0,
    });
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState(searchParams.get('search') || '');
    const [statusFilter, setStatusFilter] = useState(searchParams.get('status') || 'all');
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [editingStudent, setEditingStudent] = useState<StudentType | null>(null);
    const [deletingStudent, setDeletingStudent] = useState<StudentType | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const fetchStudents = useCallback(async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams();
            if (search) params.set('search', search);
            if (statusFilter && statusFilter !== 'all') params.set('status', statusFilter);
            params.set('page', pagination.page.toString());
            params.set('limit', pagination.limit.toString());

            const response = await fetch(`/api/students?${params.toString()}`);
            const data: ApiResponse<PaginatedResponse<StudentType>> = await response.json();

            if (data.success && data.data) {
                setStudents(data.data.data);
                setPagination(data.data.pagination);
            }
        } catch (error) {
            console.error('Failed to fetch students:', error);
            toast.error('Failed to load students');
        } finally {
            setLoading(false);
        }
    }, [search, statusFilter, pagination.page, pagination.limit]);

    useEffect(() => {
        const debounceTimer = setTimeout(() => {
            fetchStudents();
        }, 300);

        return () => clearTimeout(debounceTimer);
    }, [fetchStudents]);

    const handleCreateStudent = async (data: CreateStudentInput) => {
        setIsSubmitting(true);
        try {
            const response = await fetch('/api/students', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data),
            });

            const result: ApiResponse<StudentType> = await response.json();

            if (result.success) {
                toast.success('Student added successfully! 🙏');
                setIsAddModalOpen(false);
                fetchStudents();
            } else {
                toast.error(result.error || 'Failed to add student');
            }
        } catch (error) {
            console.error('Failed to create student:', error);
            toast.error('Failed to add student');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleUpdateStudent = async (data: CreateStudentInput) => {
        if (!editingStudent) return;

        setIsSubmitting(true);
        try {
            const response = await fetch(`/api/students/${editingStudent._id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data),
            });

            const result: ApiResponse<StudentType> = await response.json();

            if (result.success) {
                toast.success('Student updated successfully!');
                setEditingStudent(null);
                fetchStudents();
            } else {
                toast.error(result.error || 'Failed to update student');
            }
        } catch (error) {
            console.error('Failed to update student:', error);
            toast.error('Failed to update student');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDeleteStudent = async () => {
        if (!deletingStudent) return;

        try {
            const response = await fetch(`/api/students/${deletingStudent._id}`, {
                method: 'DELETE',
            });

            const result: ApiResponse = await response.json();

            if (result.success) {
                toast.success('Student deleted successfully');
                setDeletingStudent(null);
                fetchStudents();
            } else {
                toast.error(result.error || 'Failed to delete student');
            }
        } catch (error) {
            console.error('Failed to delete student:', error);
            toast.error('Failed to delete student');
        }
    };

    const formatDate = (date: Date | string) => {
        return new Date(date).toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
        });
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Students</h1>
                    <p className="text-muted-foreground">
                        Manage your devotees and their information
                    </p>
                </div>
                <div className="flex gap-2">
                    <Button
                        variant="outline"
                        onClick={() => {
                            const params = new URLSearchParams();
                            if (statusFilter && statusFilter !== 'all') {
                                params.set('status', statusFilter);
                            }
                            window.open(`/api/export/students?${params.toString()}`, '_blank');
                            toast.success('Export started!');
                        }}
                    >
                        <Download className="mr-2 h-4 w-4" />
                        Export CSV
                    </Button>
                    <Button
                        onClick={() => setIsAddModalOpen(true)}
                        className="bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600"
                    >
                        <Plus className="mr-2 h-4 w-4" />
                        Add Student
                    </Button>
                </div>
            </div>

            {/* Filters */}
            <Card>
                <CardContent className="pt-6">
                    <div className="flex flex-col gap-4 md:flex-row md:items-center">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                            <Input
                                placeholder="Search by name, phone, or email..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="pl-9"
                            />
                        </div>
                        <div className="flex items-center gap-2">
                            <Filter className="h-4 w-4 text-muted-foreground" />
                            <Select value={statusFilter} onValueChange={setStatusFilter}>
                                <SelectTrigger className="w-[150px]">
                                    <SelectValue placeholder="Status" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Status</SelectItem>
                                    <SelectItem value="active">Active</SelectItem>
                                    <SelectItem value="inactive">Inactive</SelectItem>
                                    <SelectItem value="graduated">Graduated</SelectItem>
                                    <SelectItem value="dropped">Dropped</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Students table */}
            <Card>
                <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                        <div>
                            <CardTitle className="flex items-center gap-2">
                                <Users className="h-5 w-5" />
                                All Students
                            </CardTitle>
                            <CardDescription>
                                {pagination.total} total students found
                            </CardDescription>
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    {loading ? (
                        <div className="flex items-center justify-center py-12">
                            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                        </div>
                    ) : students.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-12 text-center">
                            <Users className="h-12 w-12 text-muted-foreground/50 mb-4" />
                            <h3 className="text-lg font-medium">No students found</h3>
                            <p className="text-muted-foreground mt-1">
                                {search || statusFilter !== 'all'
                                    ? 'Try adjusting your filters'
                                    : 'Add your first student to get started'}
                            </p>
                            {!search && statusFilter === 'all' && (
                                <Button
                                    onClick={() => setIsAddModalOpen(true)}
                                    className="mt-4 bg-gradient-to-r from-amber-500 to-orange-500"
                                >
                                    <Plus className="mr-2 h-4 w-4" />
                                    Add Student
                                </Button>
                            )}
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Name</TableHead>
                                        <TableHead>Phone</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead>Join Date</TableHead>
                                        <TableHead className="w-[50px]"></TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {students.map((student) => (
                                        <TableRow key={student._id}>
                                            <TableCell>
                                                <div className="flex items-center gap-3">
                                                    {student.photo?.url ? (
                                                        <Image
                                                            src={student.photo.url}
                                                            alt={student.name}
                                                            width={40}
                                                            height={40}
                                                            className="rounded-full object-cover border-2 border-border"
                                                        />
                                                    ) : (
                                                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center text-white font-medium">
                                                            {student.name.charAt(0).toUpperCase()}
                                                        </div>
                                                    )}
                                                    <div>
                                                        <p className="font-medium">{student.name}</p>
                                                        {student.email && (
                                                            <p className="text-sm text-muted-foreground">
                                                                {student.email}
                                                            </p>
                                                        )}
                                                    </div>
                                                </div>
                                            </TableCell>
                                            <TableCell className="font-mono text-sm">
                                                {student.phone}
                                            </TableCell>
                                            <TableCell>
                                                <Badge
                                                    variant="secondary"
                                                    className={statusColors[student.status]}
                                                >
                                                    {student.status.charAt(0).toUpperCase() +
                                                        student.status.slice(1)}
                                                </Badge>
                                            </TableCell>
                                            <TableCell className="text-muted-foreground">
                                                {formatDate(student.joinDate)}
                                            </TableCell>
                                            <TableCell>
                                                <DropdownMenu>
                                                    <DropdownMenuTrigger asChild>
                                                        <Button variant="ghost" size="icon">
                                                            <MoreHorizontal className="h-4 w-4" />
                                                        </Button>
                                                    </DropdownMenuTrigger>
                                                    <DropdownMenuContent align="end">
                                                        <DropdownMenuItem
                                                            onClick={() =>
                                                                router.push(`/students/${student._id}`)
                                                            }
                                                        >
                                                            <Eye className="mr-2 h-4 w-4" />
                                                            View Details
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem
                                                            onClick={() => setEditingStudent(student)}
                                                        >
                                                            <Pencil className="mr-2 h-4 w-4" />
                                                            Edit
                                                        </DropdownMenuItem>
                                                        <DropdownMenuSeparator />
                                                        <DropdownMenuItem
                                                            onClick={() => setDeletingStudent(student)}
                                                            className="text-red-600 dark:text-red-400"
                                                        >
                                                            <Trash2 className="mr-2 h-4 w-4" />
                                                            Delete
                                                        </DropdownMenuItem>
                                                    </DropdownMenuContent>
                                                </DropdownMenu>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>
                    )}

                    {/* Pagination */}
                    {pagination.totalPages > 1 && (
                        <div className="flex items-center justify-between mt-4 pt-4 border-t">
                            <p className="text-sm text-muted-foreground">
                                Showing {(pagination.page - 1) * pagination.limit + 1} to{' '}
                                {Math.min(pagination.page * pagination.limit, pagination.total)} of{' '}
                                {pagination.total}
                            </p>
                            <div className="flex gap-2">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    disabled={pagination.page === 1}
                                    onClick={() =>
                                        setPagination((p) => ({ ...p, page: p.page - 1 }))
                                    }
                                >
                                    Previous
                                </Button>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    disabled={pagination.page === pagination.totalPages}
                                    onClick={() =>
                                        setPagination((p) => ({ ...p, page: p.page + 1 }))
                                    }
                                >
                                    Next
                                </Button>
                            </div>
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Add Student Modal */}
            <Dialog open={isAddModalOpen} onOpenChange={setIsAddModalOpen}>
                <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>Add New Student</DialogTitle>
                        <DialogDescription>
                            Register a new devotee in the system
                        </DialogDescription>
                    </DialogHeader>
                    <StudentForm
                        onSubmit={handleCreateStudent}
                        onCancel={() => setIsAddModalOpen(false)}
                        isSubmitting={isSubmitting}
                    />
                </DialogContent>
            </Dialog>

            {/* Edit Student Modal */}
            <Dialog
                open={!!editingStudent}
                onOpenChange={() => setEditingStudent(null)}
            >
                <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>Edit Student</DialogTitle>
                        <DialogDescription>
                            Update the student&apos;s information
                        </DialogDescription>
                    </DialogHeader>
                    {editingStudent && (
                        <StudentForm
                            student={editingStudent}
                            onSubmit={handleUpdateStudent}
                            onCancel={() => setEditingStudent(null)}
                            isSubmitting={isSubmitting}
                        />
                    )}
                </DialogContent>
            </Dialog>

            {/* Delete Confirmation */}
            <AlertDialog
                open={!!deletingStudent}
                onOpenChange={() => setDeletingStudent(null)}
            >
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                            This will permanently delete {deletingStudent?.name} from the
                            system. This action cannot be undone.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={handleDeleteStudent}
                            className="bg-red-600 hover:bg-red-700"
                        >
                            Delete
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
}
