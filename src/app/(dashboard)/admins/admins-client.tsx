'use client';

import { useState, useEffect, useCallback } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
    Plus,
    Search,
    MoreHorizontal,
    Trash2,
    Loader2,
    Shield,
    ShieldCheck,
    UserX,
    UserCheck,
} from 'lucide-react';
import { toast } from 'sonner';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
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
import type { UserType, PaginatedResponse, ApiResponse, UserRole } from '@/types';

const createAdminSchema = z.object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    email: z.string().email('Please enter a valid email'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
    confirmPassword: z.string(),
    role: z.enum(['super_admin', 'admin']),
}).refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
});

type CreateAdminInput = z.infer<typeof createAdminSchema>;

const roleColors: Record<UserRole, string> = {
    super_admin: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
    admin: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
};

export function AdminsClient({ currentUserId }: { currentUserId: string }) {
    const [admins, setAdmins] = useState<UserType[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [deletingAdmin, setDeletingAdmin] = useState<UserType | null>(null);
    const [togglingAdmin, setTogglingAdmin] = useState<UserType | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const {
        register,
        handleSubmit,
        reset,
        setValue,
        watch,
        formState: { errors },
    } = useForm<CreateAdminInput>({
        resolver: zodResolver(createAdminSchema),
        defaultValues: {
            role: 'admin',
        },
    });

    const role = watch('role');

    const fetchAdmins = useCallback(async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams();
            if (search) params.set('search', search);

            const response = await fetch(`/api/admins?${params.toString()}`);
            const data: ApiResponse<PaginatedResponse<UserType>> = await response.json();

            if (data.success && data.data) {
                setAdmins(data.data.data);
            }
        } catch (error) {
            console.error('Failed to fetch admins:', error);
            toast.error('Failed to load admins');
        } finally {
            setLoading(false);
        }
    }, [search]);

    useEffect(() => {
        const debounceTimer = setTimeout(() => {
            fetchAdmins();
        }, 300);

        return () => clearTimeout(debounceTimer);
    }, [fetchAdmins]);

    const handleCreateAdmin = async (data: CreateAdminInput) => {
        setIsSubmitting(true);
        try {
            const response = await fetch('/api/admins', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data),
            });

            const result: ApiResponse<UserType> = await response.json();

            if (result.success) {
                toast.success('Admin created successfully! 🙏');
                setIsAddModalOpen(false);
                reset();
                fetchAdmins();
            } else {
                toast.error(result.error || 'Failed to create admin');
            }
        } catch (error) {
            console.error('Failed to create admin:', error);
            toast.error('Failed to create admin');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleToggleActive = async () => {
        if (!togglingAdmin) return;

        try {
            const response = await fetch(`/api/admins/${togglingAdmin._id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ isActive: !togglingAdmin.isActive }),
            });

            const result: ApiResponse = await response.json();

            if (result.success) {
                toast.success(
                    togglingAdmin.isActive
                        ? 'Admin deactivated successfully'
                        : 'Admin activated successfully'
                );
                setTogglingAdmin(null);
                fetchAdmins();
            } else {
                toast.error(result.error || 'Failed to update admin');
            }
        } catch (error) {
            console.error('Failed to toggle admin:', error);
            toast.error('Failed to update admin');
        }
    };

    const handleDeleteAdmin = async () => {
        if (!deletingAdmin) return;

        try {
            const response = await fetch(`/api/admins/${deletingAdmin._id}`, {
                method: 'DELETE',
            });

            const result: ApiResponse = await response.json();

            if (result.success) {
                toast.success('Admin deleted successfully');
                setDeletingAdmin(null);
                fetchAdmins();
            } else {
                toast.error(result.error || 'Failed to delete admin');
            }
        } catch (error) {
            console.error('Failed to delete admin:', error);
            toast.error('Failed to delete admin');
        }
    };

    const handleChangeRole = async (admin: UserType, newRole: UserRole) => {
        try {
            const response = await fetch(`/api/admins/${admin._id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ role: newRole }),
            });

            const result: ApiResponse = await response.json();

            if (result.success) {
                toast.success('Role updated successfully');
                fetchAdmins();
            } else {
                toast.error(result.error || 'Failed to update role');
            }
        } catch (error) {
            console.error('Failed to change role:', error);
            toast.error('Failed to update role');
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
                    <h1 className="text-3xl font-bold tracking-tight">Admin Management</h1>
                    <p className="text-muted-foreground">
                        Manage administrators and their access levels
                    </p>
                </div>
                <Button
                    onClick={() => setIsAddModalOpen(true)}
                    className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
                >
                    <Plus className="mr-2 h-4 w-4" />
                    Add Admin
                </Button>
            </div>

            {/* Search */}
            <Card>
                <CardContent className="pt-6">
                    <div className="relative max-w-md">
                        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                            placeholder="Search by name or email..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="pl-9"
                        />
                    </div>
                </CardContent>
            </Card>

            {/* Admins table */}
            <Card>
                <CardHeader className="pb-3">
                    <CardTitle className="flex items-center gap-2">
                        <Shield className="h-5 w-5" />
                        All Administrators
                    </CardTitle>
                    <CardDescription>
                        {admins.length} admin{admins.length !== 1 ? 's' : ''} in the system
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {loading ? (
                        <div className="flex items-center justify-center py-12">
                            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                        </div>
                    ) : admins.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-12 text-center">
                            <Shield className="h-12 w-12 text-muted-foreground/50 mb-4" />
                            <h3 className="text-lg font-medium">No admins found</h3>
                            <p className="text-muted-foreground mt-1">
                                {search ? 'Try adjusting your search' : 'Add your first admin'}
                            </p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Name</TableHead>
                                        <TableHead>Email</TableHead>
                                        <TableHead>Role</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead>Created</TableHead>
                                        <TableHead className="w-[50px]"></TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {admins.map((admin) => (
                                        <TableRow key={admin._id}>
                                            <TableCell>
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-medium">
                                                        {admin.name.charAt(0).toUpperCase()}
                                                    </div>
                                                    <div>
                                                        <p className="font-medium">{admin.name}</p>
                                                        {admin._id === currentUserId && (
                                                            <p className="text-xs text-muted-foreground">(You)</p>
                                                        )}
                                                    </div>
                                                </div>
                                            </TableCell>
                                            <TableCell className="text-muted-foreground">
                                                {admin.email}
                                            </TableCell>
                                            <TableCell>
                                                <Badge variant="secondary" className={roleColors[admin.role]}>
                                                    {admin.role === 'super_admin' ? (
                                                        <ShieldCheck className="mr-1 h-3 w-3" />
                                                    ) : (
                                                        <Shield className="mr-1 h-3 w-3" />
                                                    )}
                                                    {admin.role === 'super_admin' ? 'Super Admin' : 'Admin'}
                                                </Badge>
                                            </TableCell>
                                            <TableCell>
                                                <Badge
                                                    variant="secondary"
                                                    className={
                                                        admin.isActive
                                                            ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                                                            : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                                                    }
                                                >
                                                    {admin.isActive ? 'Active' : 'Inactive'}
                                                </Badge>
                                            </TableCell>
                                            <TableCell className="text-muted-foreground">
                                                {formatDate(admin.createdAt)}
                                            </TableCell>
                                            <TableCell>
                                                {admin._id !== currentUserId && (
                                                    <DropdownMenu>
                                                        <DropdownMenuTrigger asChild>
                                                            <Button variant="ghost" size="icon">
                                                                <MoreHorizontal className="h-4 w-4" />
                                                            </Button>
                                                        </DropdownMenuTrigger>
                                                        <DropdownMenuContent align="end">
                                                            <DropdownMenuItem
                                                                onClick={() =>
                                                                    handleChangeRole(
                                                                        admin,
                                                                        admin.role === 'super_admin' ? 'admin' : 'super_admin'
                                                                    )
                                                                }
                                                            >
                                                                <ShieldCheck className="mr-2 h-4 w-4" />
                                                                {admin.role === 'super_admin'
                                                                    ? 'Demote to Admin'
                                                                    : 'Promote to Super Admin'}
                                                            </DropdownMenuItem>
                                                            <DropdownMenuItem
                                                                onClick={() => setTogglingAdmin(admin)}
                                                            >
                                                                {admin.isActive ? (
                                                                    <>
                                                                        <UserX className="mr-2 h-4 w-4" />
                                                                        Deactivate
                                                                    </>
                                                                ) : (
                                                                    <>
                                                                        <UserCheck className="mr-2 h-4 w-4" />
                                                                        Activate
                                                                    </>
                                                                )}
                                                            </DropdownMenuItem>
                                                            <DropdownMenuSeparator />
                                                            <DropdownMenuItem
                                                                onClick={() => setDeletingAdmin(admin)}
                                                                className="text-red-600 dark:text-red-400"
                                                            >
                                                                <Trash2 className="mr-2 h-4 w-4" />
                                                                Delete
                                                            </DropdownMenuItem>
                                                        </DropdownMenuContent>
                                                    </DropdownMenu>
                                                )}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Add Admin Modal */}
            <Dialog open={isAddModalOpen} onOpenChange={setIsAddModalOpen}>
                <DialogContent className="max-w-md">
                    <DialogHeader>
                        <DialogTitle>Add New Admin</DialogTitle>
                        <DialogDescription>
                            Create a new administrator account
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleSubmit(handleCreateAdmin)} className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="name">Name</Label>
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

                        <div className="space-y-2">
                            <Label htmlFor="email">Email</Label>
                            <Input
                                id="email"
                                type="email"
                                placeholder="admin@example.com"
                                {...register('email')}
                                className={errors.email ? 'border-red-500' : ''}
                            />
                            {errors.email && (
                                <p className="text-sm text-red-500">{errors.email.message}</p>
                            )}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="password">Password</Label>
                            <Input
                                id="password"
                                type="password"
                                placeholder="••••••••"
                                {...register('password')}
                                className={errors.password ? 'border-red-500' : ''}
                            />
                            {errors.password && (
                                <p className="text-sm text-red-500">{errors.password.message}</p>
                            )}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="confirmPassword">Confirm Password</Label>
                            <Input
                                id="confirmPassword"
                                type="password"
                                placeholder="••••••••"
                                {...register('confirmPassword')}
                                className={errors.confirmPassword ? 'border-red-500' : ''}
                            />
                            {errors.confirmPassword && (
                                <p className="text-sm text-red-500">
                                    {errors.confirmPassword.message}
                                </p>
                            )}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="role">Role</Label>
                            <Select
                                value={role}
                                onValueChange={(value) =>
                                    setValue('role', value as 'super_admin' | 'admin')
                                }
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Select role" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="admin">Admin</SelectItem>
                                    <SelectItem value="super_admin">Super Admin</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="flex justify-end gap-3 pt-4">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => {
                                    setIsAddModalOpen(false);
                                    reset();
                                }}
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                disabled={isSubmitting}
                                className="bg-gradient-to-r from-purple-500 to-pink-500"
                            >
                                {isSubmitting ? (
                                    <>
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        Creating...
                                    </>
                                ) : (
                                    'Create Admin'
                                )}
                            </Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Toggle Active Confirmation */}
            <AlertDialog
                open={!!togglingAdmin}
                onOpenChange={() => setTogglingAdmin(null)}
            >
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>
                            {togglingAdmin?.isActive ? 'Deactivate Admin?' : 'Activate Admin?'}
                        </AlertDialogTitle>
                        <AlertDialogDescription>
                            {togglingAdmin?.isActive
                                ? `${togglingAdmin?.name} will no longer be able to log in.`
                                : `${togglingAdmin?.name} will be able to log in again.`}
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={handleToggleActive}
                            className={
                                togglingAdmin?.isActive
                                    ? 'bg-red-600 hover:bg-red-700'
                                    : 'bg-green-600 hover:bg-green-700'
                            }
                        >
                            {togglingAdmin?.isActive ? 'Deactivate' : 'Activate'}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

            {/* Delete Confirmation */}
            <AlertDialog
                open={!!deletingAdmin}
                onOpenChange={() => setDeletingAdmin(null)}
            >
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Delete Admin?</AlertDialogTitle>
                        <AlertDialogDescription>
                            This will permanently delete {deletingAdmin?.name} from the system.
                            This action cannot be undone.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={handleDeleteAdmin}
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
