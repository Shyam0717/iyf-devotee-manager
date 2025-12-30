'use client';

import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { format } from 'date-fns';
import {
    ArrowLeft,
    Mail,
    Phone,
    MapPin,
    Calendar,
    User,
    CheckCircle2,
    XCircle,
    AlertCircle,
    Heart,
    Smile,
    AlertTriangle,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type { StudentType, AttendanceType, CaretakerAssignmentType } from '@/types';

interface StudentDetailClientProps {
    student: StudentType;
    attendanceRecords: AttendanceType[];
    caretakerHistory: CaretakerAssignmentType[];
}

const statusColors = {
    active: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
    inactive: 'bg-gray-100 text-gray-700 dark:bg-gray-900/30 dark:text-gray-400',
    graduated: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
    dropped: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
};

const attendanceStatusColors = {
    present: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
    absent: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
    excused: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
};

const attendanceIcons = {
    present: CheckCircle2,
    absent: XCircle,
    excused: AlertCircle,
};

const outcomeColors = {
    positive: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
    neutral: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
    needs_attention: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
};

const outcomeIcons = {
    positive: Smile,
    neutral: Heart,
    needs_attention: AlertTriangle,
};

const programTypeLabels: Record<string, string> = {
    sunday_feast: 'Sunday Feast',
    weekly_class: 'Weekly Class',
    special_event: 'Special Event',
    other: 'Other',
};

export function StudentDetailClient({
    student,
    attendanceRecords,
    caretakerHistory,
}: StudentDetailClientProps) {
    const router = useRouter();

    const formatDate = (date: Date | string) => {
        return format(new Date(date), 'MMM dd, yyyy');
    };

    const getCaretakerName = (caretaker: any): string => {
        if (!caretaker) return 'Not assigned';
        if (typeof caretaker === 'string') return caretaker;
        return caretaker.name || 'Unknown';
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center gap-4">
                <Button variant="outline" size="icon" onClick={() => router.back()}>
                    <ArrowLeft className="h-4 w-4" />
                </Button>
                <div className="flex-1">
                    <h1 className="text-3xl font-bold tracking-tight">Student Details</h1>
                    <p className="text-muted-foreground">Complete profile and history</p>
                </div>
            </div>

            {/* Profile Card */}
            <Card>
                <CardHeader>
                    <div className="flex items-start gap-6">
                        {student.photo?.url ? (
                            <Image
                                src={student.photo.url}
                                alt={student.name}
                                width={120}
                                height={120}
                                className="rounded-full object-cover border-4 border-border"
                            />
                        ) : (
                            <div className="w-30 h-30 rounded-full bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center text-white text-4xl font-bold">
                                {student.name.charAt(0).toUpperCase()}
                            </div>
                        )}
                        <div className="flex-1">
                            <div className="flex items-start justify-between">
                                <div>
                                    <CardTitle className="text-2xl">{student.name}</CardTitle>
                                    <CardDescription className="mt-1">
                                        Joined {formatDate(student.joinDate)}
                                    </CardDescription>
                                </div>
                                <Badge variant="secondary" className={statusColors[student.status]}>
                                    {student.status.charAt(0).toUpperCase() + student.status.slice(1)}
                                </Badge>
                            </div>

                            <div className="grid gap-3 mt-4 md:grid-cols-2">
                                {student.phone && (
                                    <div className="flex items-center gap-2 text-sm">
                                        <Phone className="h-4 w-4 text-muted-foreground" />
                                        <span className="font-mono">{student.phone}</span>
                                    </div>
                                )}
                                {student.email && (
                                    <div className="flex items-center gap-2 text-sm">
                                        <Mail className="h-4 w-4 text-muted-foreground" />
                                        <span>{student.email}</span>
                                    </div>
                                )}
                                {student.address && (
                                    <div className="flex items-center gap-2 text-sm">
                                        <MapPin className="h-4 w-4 text-muted-foreground" />
                                        <span>{student.address}</span>
                                    </div>
                                )}
                                {student.dateOfBirth && (
                                    <div className="flex items-center gap-2 text-sm">
                                        <Calendar className="h-4 w-4 text-muted-foreground" />
                                        <span>Born {formatDate(student.dateOfBirth)}</span>
                                    </div>
                                )}
                                <div className="flex items-center gap-2 text-sm">
                                    <User className="h-4 w-4 text-muted-foreground" />
                                    <span>Caretaker: {getCaretakerName(student.caretaker)}</span>
                                </div>
                            </div>

                            {student.notes && (
                                <div className="mt-4 p-3 rounded-lg bg-muted">
                                    <p className="text-sm font-medium mb-1">Notes:</p>
                                    <p className="text-sm text-muted-foreground">{student.notes}</p>
                                </div>
                            )}
                        </div>
                    </div>
                </CardHeader>
            </Card>

            {/* Tabs */}
            <Tabs defaultValue="attendance">
                <TabsList className="grid w-full max-w-md grid-cols-2">
                    <TabsTrigger value="attendance">Attendance History</TabsTrigger>
                    <TabsTrigger value="caretaker">Caretaker History</TabsTrigger>
                </TabsList>

                {/* Attendance Tab */}
                <TabsContent value="attendance" className="space-y-4">
                    <Card>
                        <CardHeader>
                            <CardTitle>Attendance Records</CardTitle>
                            <CardDescription>
                                {attendanceRecords.length} total records
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            {attendanceRecords.length === 0 ? (
                                <div className="text-center py-8">
                                    <Calendar className="h-12 w-12 text-muted-foreground/50 mx-auto mb-2" />
                                    <p className="text-muted-foreground">No attendance records yet</p>
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    {attendanceRecords.map((record) => {
                                        const StatusIcon = attendanceIcons[record.status];
                                        return (
                                            <div
                                                key={record._id}
                                                className="flex items-center justify-between p-4 rounded-lg border"
                                            >
                                                <div className="flex items-center gap-4">
                                                    <Badge
                                                        variant="secondary"
                                                        className={attendanceStatusColors[record.status]}
                                                    >
                                                        <StatusIcon className="mr-1 h-3 w-3" />
                                                        {record.status.charAt(0).toUpperCase() +
                                                            record.status.slice(1)}
                                                    </Badge>
                                                    <div>
                                                        <p className="font-medium">
                                                            {programTypeLabels[record.programType]}
                                                        </p>
                                                        <p className="text-sm text-muted-foreground">
                                                            {formatDate(record.date)}
                                                        </p>
                                                    </div>
                                                </div>
                                                {record.notes && (
                                                    <p className="text-sm text-muted-foreground max-w-xs truncate">
                                                        {record.notes}
                                                    </p>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Caretaker Tab */}
                <TabsContent value="caretaker" className="space-y-4">
                    <Card>
                        <CardHeader>
                            <CardTitle>Caretaker Assignments</CardTitle>
                            <CardDescription>
                                {caretakerHistory.length} total assignments
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            {caretakerHistory.length === 0 ? (
                                <div className="text-center py-8">
                                    <User className="h-12 w-12 text-muted-foreground/50 mx-auto mb-2" />
                                    <p className="text-muted-foreground">No caretaker assignments yet</p>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {caretakerHistory.map((assignment) => (
                                        <div key={assignment._id} className="p-4 rounded-lg border">
                                            <div className="flex items-start justify-between mb-3">
                                                <div>
                                                    <p className="font-medium">
                                                        {getCaretakerName(assignment.caretaker)}
                                                    </p>
                                                    <p className="text-sm text-muted-foreground">
                                                        Assigned {formatDate(assignment.assignedDate)}
                                                    </p>
                                                </div>
                                                <Badge
                                                    variant="secondary"
                                                    className={
                                                        assignment.status === 'active'
                                                            ? 'bg-green-100 text-green-700'
                                                            : 'bg-gray-100 text-gray-700'
                                                    }
                                                >
                                                    {assignment.status}
                                                </Badge>
                                            </div>

                                            {assignment.followUps.length > 0 && (
                                                <div className="space-y-2 mt-3 pt-3 border-t">
                                                    <p className="text-sm font-medium">
                                                        Follow-ups ({assignment.followUps.length})
                                                    </p>
                                                    {assignment.followUps.map((followUp, idx) => {
                                                        const OutcomeIcon = outcomeIcons[followUp.outcome];
                                                        return (
                                                            <div
                                                                key={idx}
                                                                className="p-3 rounded-lg bg-muted/50"
                                                            >
                                                                <div className="flex items-center gap-2 mb-1">
                                                                    <Badge
                                                                        variant="secondary"
                                                                        className={outcomeColors[followUp.outcome]}
                                                                    >
                                                                        <OutcomeIcon className="mr-1 h-3 w-3" />
                                                                        {followUp.outcome.replace('_', ' ')}
                                                                    </Badge>
                                                                    <span className="text-xs text-muted-foreground">
                                                                        {formatDate(followUp.date)}
                                                                    </span>
                                                                </div>
                                                                <p className="text-sm">{followUp.notes}</p>
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    );
}
