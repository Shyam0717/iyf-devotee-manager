'use client';

import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { CheckCircle2, XCircle, AlertCircle, Loader2, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import type { StudentType, ApiResponse, PaginatedResponse, AttendanceStatus } from '@/types';

interface BulkAttendanceModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSuccess: () => void;
}

interface StudentAttendance {
    studentId: string;
    student: StudentType;
    status: AttendanceStatus;
    notes: string;
}

export function BulkAttendanceModal({ open, onOpenChange, onSuccess }: BulkAttendanceModalProps) {
    const [students, setStudents] = useState<StudentType[]>([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
    const [programType, setProgramType] = useState<string>('sunday_feast');
    const [search, setSearch] = useState('');

    const [studentAttendances, setStudentAttendances] = useState<Map<string, StudentAttendance>>(
        new Map()
    );

    useEffect(() => {
        if (open) {
            fetchStudents();
        }
    }, [open]);

    const fetchStudents = async () => {
        setLoading(true);
        try {
            const response = await fetch('/api/students?status=active&limit=100');
            const data: ApiResponse<PaginatedResponse<StudentType>> = await response.json();

            if (data.success && data.data) {
                setStudents(data.data.data);
                // Initialize all students as present by default
                const initialAttendances = new Map<string, StudentAttendance>();
                data.data.data.forEach((student) => {
                    initialAttendances.set(student._id, {
                        studentId: student._id,
                        student,
                        status: 'present',
                        notes: '',
                    });
                });
                setStudentAttendances(initialAttendances);
            }
        } catch (error) {
            console.error('Failed to fetch students:', error);
            toast.error('Failed to load students');
        } finally {
            setLoading(false);
        }
    };

    const handleStatusChange = (studentId: string, status: AttendanceStatus) => {
        setStudentAttendances((prev) => {
            const updated = new Map(prev);
            const existing = updated.get(studentId);
            if (existing) {
                updated.set(studentId, { ...existing, status });
            }
            return updated;
        });
    };

    const handleNotesChange = (studentId: string, notes: string) => {
        setStudentAttendances((prev) => {
            const updated = new Map(prev);
            const existing = updated.get(studentId);
            if (existing) {
                updated.set(studentId, { ...existing, notes });
            }
            return updated;
        });
    };

    const markAllAs = (status: AttendanceStatus) => {
        setStudentAttendances((prev) => {
            const updated = new Map(prev);
            updated.forEach((value, key) => {
                updated.set(key, { ...value, status });
            });
            return updated;
        });
    };

    const handleSubmit = async () => {
        if (!date || !programType) {
            toast.error('Please select date and program type');
            return;
        }

        setSubmitting(true);
        try {
            const attendances = Array.from(studentAttendances.values()).map((a) => ({
                studentId: a.studentId,
                status: a.status,
                notes: a.notes || undefined,
            }));

            const response = await fetch('/api/attendance/bulk', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    date,
                    programType,
                    attendances,
                }),
            });

            const result: ApiResponse = await response.json();

            if (result.success) {
                toast.success(result.message || 'Attendance marked successfully! 🙏');
                onSuccess();
            } else {
                toast.error(result.error || 'Failed to mark attendance');
            }
        } catch (error) {
            console.error('Failed to mark attendance:', error);
            toast.error('Failed to mark attendance');
        } finally {
            setSubmitting(false);
        }
    };

    const filteredStudents = students.filter((student) =>
        student.name.toLowerCase().includes(search.toLowerCase())
    );

    const statusCounts = {
        present: Array.from(studentAttendances.values()).filter((a) => a.status === 'present')
            .length,
        absent: Array.from(studentAttendances.values()).filter((a) => a.status === 'absent').length,
        excused: Array.from(studentAttendances.values()).filter((a) => a.status === 'excused')
            .length,
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-3xl max-h-[90vh] flex flex-col">
                <DialogHeader>
                    <DialogTitle>Mark Attendance</DialogTitle>
                    <DialogDescription>
                        Mark attendance for multiple students at once
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-4 flex-1 overflow-hidden flex flex-col">
                    {/* Program Details */}
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="date">Date</Label>
                            <Input
                                id="date"
                                type="date"
                                value={date}
                                onChange={(e) => setDate(e.target.value)}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="programType">Program Type</Label>
                            <Select value={programType} onValueChange={setProgramType}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select program" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="sunday_feast">Sunday Feast</SelectItem>
                                    <SelectItem value="weekly_class">Weekly Class</SelectItem>
                                    <SelectItem value="special_event">Special Event</SelectItem>
                                    <SelectItem value="other">Other</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    {/* Quick Actions */}
                    <div className="flex items-center gap-2 pb-2 border-b">
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => markAllAs('present')}
                            className="text-green-600"
                        >
                            <CheckCircle2 className="mr-2 h-4 w-4" />
                            Mark All Present
                        </Button>
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => markAllAs('absent')}
                            className="text-red-600"
                        >
                            <XCircle className="mr-2 h-4 w-4" />
                            Mark All Absent
                        </Button>
                    </div>

                    {/* Stats */}
                    <div className="flex gap-4 text-sm">
                        <div className="flex items-center gap-2">
                            <Badge variant="secondary" className="bg-green-100 text-green-700">
                                Present: {statusCounts.present}
                            </Badge>
                        </div>
                        <div className="flex items-center gap-2">
                            <Badge variant="secondary" className="bg-red-100 text-red-700">
                                Absent: {statusCounts.absent}
                            </Badge>
                        </div>
                        <div className="flex items-center gap-2">
                            <Badge variant="secondary" className="bg-yellow-100 text-yellow-700">
                                Excused: {statusCounts.excused}
                            </Badge>
                        </div>
                    </div>

                    {/* Search */}
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                            placeholder="Search students..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="pl-9"
                        />
                    </div>

                    {/* Students List */}
                    {loading ? (
                        <div className="flex items-center justify-center py-12">
                            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                        </div>
                    ) : (
                        <ScrollArea className="flex-1 -mx-6 px-6">
                            <div className="space-y-3">
                                {filteredStudents.map((student) => {
                                    const attendance = studentAttendances.get(student._id);
                                    if (!attendance) return null;

                                    return (
                                        <div
                                            key={student._id}
                                            className="flex items-center gap-4 p-3 rounded-lg border bg-card"
                                        >
                                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center text-white font-medium flex-shrink-0">
                                                {student.name.charAt(0).toUpperCase()}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="font-medium truncate">{student.name}</p>
                                                <p className="text-sm text-muted-foreground">
                                                    {student.phone}
                                                </p>
                                            </div>
                                            <div className="flex gap-1">
                                                <Button
                                                    type="button"
                                                    variant={
                                                        attendance.status === 'present'
                                                            ? 'default'
                                                            : 'outline'
                                                    }
                                                    size="sm"
                                                    onClick={() =>
                                                        handleStatusChange(student._id, 'present')
                                                    }
                                                    className={
                                                        attendance.status === 'present'
                                                            ? 'bg-green-600 hover:bg-green-700'
                                                            : ''
                                                    }
                                                >
                                                    <CheckCircle2 className="h-4 w-4" />
                                                </Button>
                                                <Button
                                                    type="button"
                                                    variant={
                                                        attendance.status === 'absent'
                                                            ? 'default'
                                                            : 'outline'
                                                    }
                                                    size="sm"
                                                    onClick={() =>
                                                        handleStatusChange(student._id, 'absent')
                                                    }
                                                    className={
                                                        attendance.status === 'absent'
                                                            ? 'bg-red-600 hover:bg-red-700'
                                                            : ''
                                                    }
                                                >
                                                    <XCircle className="h-4 w-4" />
                                                </Button>
                                                <Button
                                                    type="button"
                                                    variant={
                                                        attendance.status === 'excused'
                                                            ? 'default'
                                                            : 'outline'
                                                    }
                                                    size="sm"
                                                    onClick={() =>
                                                        handleStatusChange(student._id, 'excused')
                                                    }
                                                    className={
                                                        attendance.status === 'excused'
                                                            ? 'bg-yellow-600 hover:bg-yellow-700'
                                                            : ''
                                                    }
                                                >
                                                    <AlertCircle className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </ScrollArea>
                    )}
                </div>

                {/* Actions */}
                <div className="flex justify-end gap-3 pt-4 border-t">
                    <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                        Cancel
                    </Button>
                    <Button
                        onClick={handleSubmit}
                        disabled={submitting || loading}
                        className="bg-gradient-to-r from-green-500 to-emerald-500"
                    >
                        {submitting ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Marking...
                            </>
                        ) : (
                            <>
                                <CheckCircle2 className="mr-2 h-4 w-4" />
                                Mark Attendance
                            </>
                        )}
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}
