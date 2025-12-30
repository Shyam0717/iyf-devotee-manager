'use client';

import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'next/navigation';
import {
    Calendar,
    CheckCircle2,
    XCircle,
    AlertCircle,
    Loader2,
    Filter,
    Search,
    Plus,
    CheckCheck,
    X as XIcon,
    MoreHorizontal,
    Pencil,
    Trash2,
    Download,
} from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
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
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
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
import { BulkAttendanceModal } from '@/components/attendance/bulk-attendance-modal';
import type { AttendanceType, PaginatedResponse, ApiResponse, AttendanceStatus } from '@/types';

const statusColors: Record<AttendanceStatus, string> = {
    present: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
    absent: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
    excused: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
};

const statusIcons = {
    present: CheckCircle2,
    absent: XCircle,
    excused: AlertCircle,
};

const programTypeLabels: Record<string, string> = {
    sunday_feast: 'Sunday Feast',
    weekly_class: 'Weekly Class',
    special_event: 'Special Event',
    other: 'Other',
};

export function AttendanceClient() {
    const searchParams = useSearchParams();
    const [activeTab, setActiveTab] = useState('history');

    const [attendance, setAttendance] = useState<AttendanceType[]>([]);
    const [pagination, setPagination] = useState({
        total: 0,
        page: 1,
        limit: 50,
        totalPages: 0,
    });
    const [loading, setLoading] = useState(true);

    // Filters
    const [search, setSearch] = useState('');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [programTypeFilter, setProgramTypeFilter] = useState('all');
    const [statusFilter, setStatusFilter] = useState('all');

    // Modals
    const [isBulkModalOpen, setIsBulkModalOpen] = useState(false);
    const [deletingAttendance, setDeletingAttendance] = useState<AttendanceType | null>(null);

    const fetchAttendance = useCallback(async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams();
            if (search) params.set('search', search);
            if (startDate) params.set('startDate', startDate);
            if (endDate) params.set('endDate', endDate);
            if (programTypeFilter && programTypeFilter !== 'all')
                params.set('programType', programTypeFilter);
            if (statusFilter && statusFilter !== 'all') params.set('status', statusFilter);
            params.set('page', pagination.page.toString());
            params.set('limit', pagination.limit.toString());

            const response = await fetch(`/api/attendance?${params.toString()}`);
            const data: ApiResponse<PaginatedResponse<AttendanceType>> = await response.json();

            if (data.success && data.data) {
                setAttendance(data.data.data);
                setPagination(data.data.pagination);
            }
        } catch (error) {
            console.error('Failed to fetch attendance:', error);
            toast.error('Failed to load attendance records');
        } finally {
            setLoading(false);
        }
    }, [search, startDate, endDate, programTypeFilter, statusFilter, pagination.page, pagination.limit]);

    useEffect(() => {
        const debounceTimer = setTimeout(() => {
            fetchAttendance();
        }, 300);

        return () => clearTimeout(debounceTimer);
    }, [fetchAttendance]);

    const handleDeleteAttendance = async () => {
        if (!deletingAttendance) return;

        try {
            const response = await fetch(`/api/attendance/${deletingAttendance._id}`, {
                method: 'DELETE',
            });

            const result: ApiResponse = await response.json();

            if (result.success) {
                toast.success('Attendance record deleted');
                setDeletingAttendance(null);
                fetchAttendance();
            } else {
                toast.error(result.error || 'Failed to delete record');
            }
        } catch (error) {
            console.error('Failed to delete attendance:', error);
            toast.error('Failed to delete record');
        }
    };

    const formatDate = (date: Date | string) => {
        return format(new Date(date), 'MMM dd, yyyy');
    };

    const getStudentName = (student: AttendanceType['student']): string => {
        if (typeof student === 'string') return student;
        return student.name;
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Attendance</h1>
                    <p className="text-muted-foreground">
                        Mark and track attendance for programs
                    </p>
                </div>
                <div className="flex gap-2">
                    <Button
                        variant="outline"
                        onClick={() => {
                            const params = new URLSearchParams();
                            if (startDate) params.set('startDate', startDate);
                            if (endDate) params.set('endDate', endDate);
                            if (programTypeFilter && programTypeFilter !== 'all') {
                                params.set('programType', programTypeFilter);
                            }
                            window.open(`/api/export/attendance?${params.toString()}`, '_blank');
                            toast.success('Export started!');
                        }}
                    >
                        <Download className="mr-2 h-4 w-4" />
                        Export CSV
                    </Button>
                    <Button
                        onClick={() => setIsBulkModalOpen(true)}
                        className="bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600"
                    >
                        <CheckCheck className="mr-2 h-4 w-4" />
                        Mark Attendance
                    </Button>
                </div>
            </div>

            {/* Tabs */}
            <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList className="grid w-full max-w-md grid-cols-2">
                    <TabsTrigger value="history">
                        <Calendar className="mr-2 h-4 w-4" />
                        History
                    </TabsTrigger>
                    <TabsTrigger value="stats">
                        <Filter className="mr-2 h-4 w-4" />
                        Statistics
                    </TabsTrigger>
                </TabsList>

                {/* History Tab */}
                <TabsContent value="history" className="space-y-4">
                    {/* Filters */}
                    <Card>
                        <CardContent className="pt-6">
                            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
                                <div className="lg:col-span-2">
                                    <Input
                                        placeholder="Search by student name..."
                                        value={search}
                                        onChange={(e) => setSearch(e.target.value)}
                                    />
                                </div>
                                <div>
                                    <Input
                                        type="date"
                                        value={startDate}
                                        onChange={(e) => setStartDate(e.target.value)}
                                        placeholder="Start date"
                                    />
                                </div>
                                <div>
                                    <Input
                                        type="date"
                                        value={endDate}
                                        onChange={(e) => setEndDate(e.target.value)}
                                        placeholder="End date"
                                    />
                                </div>
                                <div>
                                    <Select value={programTypeFilter} onValueChange={setProgramTypeFilter}>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Program" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="all">All Programs</SelectItem>
                                            <SelectItem value="sunday_feast">Sunday Feast</SelectItem>
                                            <SelectItem value="weekly_class">Weekly Class</SelectItem>
                                            <SelectItem value="special_event">Special Event</SelectItem>
                                            <SelectItem value="other">Other</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>
                            <div className="mt-4 flex gap-2">
                                <Select value={statusFilter} onValueChange={setStatusFilter}>
                                    <SelectTrigger className="w-[150px]">
                                        <SelectValue placeholder="Status" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Status</SelectItem>
                                        <SelectItem value="present">Present</SelectItem>
                                        <SelectItem value="absent">Absent</SelectItem>
                                        <SelectItem value="excused">Excused</SelectItem>
                                    </SelectContent>
                                </Select>
                                {(search || startDate || endDate || programTypeFilter !== 'all' || statusFilter !== 'all') && (
                                    <Button
                                        variant="outline"
                                        onClick={() => {
                                            setSearch('');
                                            setStartDate('');
                                            setEndDate('');
                                            setProgramTypeFilter('all');
                                            setStatusFilter('all');
                                        }}
                                    >
                                        <XIcon className="mr-2 h-4 w-4" />
                                        Clear Filters
                                    </Button>
                                )}
                            </div>
                        </CardContent>
                    </Card>

                    {/* Attendance Table */}
                    <Card>
                        <CardHeader className="pb-3">
                            <CardTitle className="flex items-center gap-2">
                                <Calendar className="h-5 w-5" />
                                Attendance Records
                            </CardTitle>
                            <CardDescription>
                                {pagination.total} total records found
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            {loading ? (
                                <div className="flex items-center justify-center py-12">
                                    <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                                </div>
                            ) : attendance.length === 0 ? (
                                <div className="flex flex-col items-center justify-center py-12 text-center">
                                    <Calendar className="h-12 w-12 text-muted-foreground/50 mb-4" />
                                    <h3 className="text-lg font-medium">No attendance records</h3>
                                    <p className="text-muted-foreground mt-1">
                                        {search || startDate || endDate || programTypeFilter !== 'all' || statusFilter !== 'all'
                                            ? 'Try adjusting your filters'
                                            : 'Start marking attendance for programs'}
                                    </p>
                                    <Button
                                        onClick={() => setIsBulkModalOpen(true)}
                                        className="mt-4 bg-gradient-to-r from-green-500 to-emerald-500"
                                    >
                                        <CheckCheck className="mr-2 h-4 w-4" />
                                        Mark Attendance
                                    </Button>
                                </div>
                            ) : (
                                <div className="overflow-x-auto">
                                    <Table>
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead>Student</TableHead>
                                                <TableHead>Date</TableHead>
                                                <TableHead>Program</TableHead>
                                                <TableHead>Status</TableHead>
                                                <TableHead>Notes</TableHead>
                                                <TableHead className="w-[50px]"></TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {attendance.map((record) => {
                                                const StatusIcon = statusIcons[record.status];
                                                return (
                                                    <TableRow key={record._id}>
                                                        <TableCell className="font-medium">
                                                            {getStudentName(record.student)}
                                                        </TableCell>
                                                        <TableCell className="text-muted-foreground">
                                                            {formatDate(record.date)}
                                                        </TableCell>
                                                        <TableCell>
                                                            <Badge variant="outline">
                                                                {programTypeLabels[record.programType]}
                                                            </Badge>
                                                        </TableCell>
                                                        <TableCell>
                                                            <Badge
                                                                variant="secondary"
                                                                className={statusColors[record.status]}
                                                            >
                                                                <StatusIcon className="mr-1 h-3 w-3" />
                                                                {record.status.charAt(0).toUpperCase() +
                                                                    record.status.slice(1)}
                                                            </Badge>
                                                        </TableCell>
                                                        <TableCell className="text-sm text-muted-foreground max-w-[200px] truncate">
                                                            {record.notes || '-'}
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
                                                                        onClick={() => setDeletingAttendance(record)}
                                                                        className="text-red-600 dark:text-red-400"
                                                                    >
                                                                        <Trash2 className="mr-2 h-4 w-4" />
                                                                        Delete
                                                                    </DropdownMenuItem>
                                                                </DropdownMenuContent>
                                                            </DropdownMenu>
                                                        </TableCell>
                                                    </TableRow>
                                                );
                                            })}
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
                </TabsContent>

                {/* Statistics Tab */}
                <TabsContent value="stats">
                    <Card>
                        <CardContent className="pt-6">
                            <div className="text-center py-12">
                                <Filter className="h-12 w-12 text-muted-foreground/50 mx-auto mb-4" />
                                <h3 className="text-lg font-medium">Coming Soon</h3>
                                <p className="text-muted-foreground mt-1">
                                    Attendance statistics and reports will be available here
                                </p>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>

            {/* Bulk Attendance Modal */}
            <BulkAttendanceModal
                open={isBulkModalOpen}
                onOpenChange={setIsBulkModalOpen}
                onSuccess={() => {
                    setIsBulkModalOpen(false);
                    fetchAttendance();
                }}
            />

            {/* Delete Confirmation */}
            <AlertDialog
                open={!!deletingAttendance}
                onOpenChange={() => setDeletingAttendance(null)}
            >
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Delete Attendance Record?</AlertDialogTitle>
                        <AlertDialogDescription>
                            This will permanently delete this attendance record. This action cannot be
                            undone.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={handleDeleteAttendance}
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
