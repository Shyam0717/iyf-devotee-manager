'use client';

import { useState, useEffect, useCallback } from 'react';
import { useSession } from 'next-auth/react';
import {
    UserCheck,
    Plus,
    Loader2,
    Heart,
    AlertTriangle,
    Smile,
    Calendar,
    Users,
    Download,
} from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AssignCaretakerModal } from '@/components/caretakers/assign-caretaker-modal';
import { AddFollowUpModal } from '@/components/caretakers/add-followup-modal';
import type {
    CaretakerAssignmentType,
    PaginatedResponse,
    ApiResponse,
    FollowUpOutcome,
} from '@/types';

const outcomeColors: Record<FollowUpOutcome, string> = {
    positive: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
    neutral: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
    needs_attention: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
};

const outcomeIcons = {
    positive: Smile,
    neutral: Heart,
    needs_attention: AlertTriangle,
};

export function CaretakersClient() {
    const { data: session } = useSession();
    const [activeTab, setActiveTab] = useState('my-students');

    const [assignments, setAssignments] = useState<CaretakerAssignmentType[]>([]);
    const [loading, setLoading] = useState(true);

    const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
    const [followUpAssignment, setFollowUpAssignment] = useState<CaretakerAssignmentType | null>(
        null
    );

    const fetchAssignments = useCallback(
        async (caretakerId?: string) => {
            setLoading(true);
            try {
                const params = new URLSearchParams();
                if (caretakerId) params.set('caretaker', caretakerId);
                params.set('status', 'active');

                const response = await fetch(`/api/caretakers?${params.toString()}`);
                const data: ApiResponse<PaginatedResponse<CaretakerAssignmentType>> =
                    await response.json();

                if (data.success && data.data) {
                    setAssignments(data.data.data);
                }
            } catch (error) {
                console.error('Failed to fetch assignments:', error);
                toast.error('Failed to load assignments');
            } finally {
                setLoading(false);
            }
        },
        []
    );

    useEffect(() => {
        if (activeTab === 'my-students' && session?.user?.id) {
            fetchAssignments(session.user.id);
        } else if (activeTab === 'all-assignments') {
            fetchAssignments();
        }
    }, [activeTab, session, fetchAssignments]);

    const formatDate = (date: Date | string) => {
        return format(new Date(date), 'MMM dd, yyyy');
    };

    const getStudentName = (student: CaretakerAssignmentType['student']): string => {
        if (typeof student === 'string') return student;
        return student.name;
    };

    const getCaretakerName = (caretaker: CaretakerAssignmentType['caretaker']): string => {
        if (typeof caretaker === 'string') return caretaker;
        return caretaker.name;
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Caretakers</h1>
                    <p className="text-muted-foreground">
                        Manage student assignments and follow-ups
                    </p>
                </div>
                <div className="flex gap-2">
                    <Button
                        variant="outline"
                        onClick={() => {
                            window.open('/api/export/caretakers?status=active', '_blank');
                            toast.success('Export started!');
                        }}
                    >
                        <Download className="mr-2 h-4 w-4" />
                        Export CSV
                    </Button>
                    <Button
                        onClick={() => setIsAssignModalOpen(true)}
                        className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
                    >
                        <Plus className="mr-2 h-4 w-4" />
                        Assign Student
                    </Button>
                </div>
            </div>

            {/* Tabs */}
            <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList className="grid w-full max-w-md grid-cols-2">
                    <TabsTrigger value="my-students">
                        <UserCheck className="mr-2 h-4 w-4" />
                        My Students
                    </TabsTrigger>
                    <TabsTrigger value="all-assignments">
                        <Users className="mr-2 h-4 w-4" />
                        All Assignments
                    </TabsTrigger>
                </TabsList>

                {/* My Students Tab */}
                <TabsContent value="my-students" className="space-y-4">
                    {loading ? (
                        <div className="flex items-center justify-center py-12">
                            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                        </div>
                    ) : assignments.length === 0 ? (
                        <Card>
                            <CardContent className="pt-6">
                                <div className="flex flex-col items-center justify-center py-12 text-center">
                                    <UserCheck className="h-12 w-12 text-muted-foreground/50 mb-4" />
                                    <h3 className="text-lg font-medium">No students assigned</h3>
                                    <p className="text-muted-foreground mt-1">
                                        You don't have any students assigned to you yet
                                    </p>
                                </div>
                            </CardContent>
                        </Card>
                    ) : (
                        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                            {assignments.map((assignment) => {
                                const lastFollowUp =
                                    assignment.followUps.length > 0
                                        ? assignment.followUps[assignment.followUps.length - 1]
                                        : null;

                                const OutcomeIcon = lastFollowUp
                                    ? outcomeIcons[lastFollowUp.outcome]
                                    : Heart;

                                return (
                                    <Card
                                        key={assignment._id}
                                        className="hover:shadow-md transition-shadow"
                                    >
                                        <CardHeader className="pb-3">
                                            <div className="flex items-start justify-between">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-medium text-lg">
                                                        {getStudentName(assignment.student)
                                                            .charAt(0)
                                                            .toUpperCase()}
                                                    </div>
                                                    <div>
                                                        <CardTitle className="text-base">
                                                            {getStudentName(assignment.student)}
                                                        </CardTitle>
                                                        <CardDescription className="text-xs">
                                                            Since{' '}
                                                            {formatDate(assignment.assignedDate)}
                                                        </CardDescription>
                                                    </div>
                                                </div>
                                            </div>
                                        </CardHeader>
                                        <CardContent className="space-y-3">
                                            {lastFollowUp ? (
                                                <div className="p-3 rounded-lg border bg-muted/50">
                                                    <div className="flex items-center gap-2 mb-2">
                                                        <Calendar className="h-3 w-3 text-muted-foreground" />
                                                        <span className="text-xs text-muted-foreground">
                                                            {formatDate(lastFollowUp.date)}
                                                        </span>
                                                        <Badge
                                                            variant="secondary"
                                                            className={outcomeColors[lastFollowUp.outcome]}
                                                        >
                                                            <OutcomeIcon className="mr-1 h-3 w-3" />
                                                            {lastFollowUp.outcome
                                                                .replace('_', ' ')
                                                                .charAt(0)
                                                                .toUpperCase() +
                                                                lastFollowUp.outcome
                                                                    .replace('_', ' ')
                                                                    .slice(1)}
                                                        </Badge>
                                                    </div>
                                                    <p className="text-sm line-clamp-2">
                                                        {lastFollowUp.notes}
                                                    </p>
                                                </div>
                                            ) : (
                                                <div className="p-3 rounded-lg border bg-muted/50 text-center">
                                                    <p className="text-sm text-muted-foreground">
                                                        No follow-ups yet
                                                    </p>
                                                </div>
                                            )}

                                            <div className="flex gap-2">
                                                <Button
                                                    size="sm"
                                                    className="flex-1"
                                                    onClick={() => setFollowUpAssignment(assignment)}
                                                >
                                                    <Plus className="mr-2 h-4 w-4" />
                                                    Add Follow-up
                                                </Button>
                                            </div>

                                            {assignment.followUps.length > 0 && (
                                                <p className="text-xs text-muted-foreground text-center">
                                                    {assignment.followUps.length} follow-up
                                                    {assignment.followUps.length !== 1 ? 's' : ''}{' '}
                                                    recorded
                                                </p>
                                            )}
                                        </CardContent>
                                    </Card>
                                );
                            })}
                        </div>
                    )}
                </TabsContent>

                {/* All Assignments Tab */}
                <TabsContent value="all-assignments">
                    {loading ? (
                        <div className="flex items-center justify-center py-12">
                            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                        </div>
                    ) : (
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Users className="h-5 w-5" />
                                    All Active Assignments
                                </CardTitle>
                                <CardDescription>
                                    {assignments.length} active assignment
                                    {assignments.length !== 1 ? 's' : ''}
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                {assignments.length === 0 ? (
                                    <div className="flex flex-col items-center justify-center py-12 text-center">
                                        <Users className="h-12 w-12 text-muted-foreground/50 mb-4" />
                                        <h3 className="text-lg font-medium">No assignments yet</h3>
                                        <p className="text-muted-foreground mt-1">
                                            Start by assigning students to caretakers
                                        </p>
                                        <Button
                                            onClick={() => setIsAssignModalOpen(true)}
                                            className="mt-4 bg-gradient-to-r from-purple-500 to-pink-500"
                                        >
                                            <Plus className="mr-2 h-4 w-4" />
                                            Assign Student
                                        </Button>
                                    </div>
                                ) : (
                                    <div className="space-y-3">
                                        {assignments.map((assignment) => (
                                            <div
                                                key={assignment._id}
                                                className="flex items-center justify-between p-4 rounded-lg border bg-card"
                                            >
                                                <div className="flex items-center gap-4">
                                                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-medium">
                                                        {getStudentName(assignment.student)
                                                            .charAt(0)
                                                            .toUpperCase()}
                                                    </div>
                                                    <div>
                                                        <p className="font-medium">
                                                            {getStudentName(assignment.student)}
                                                        </p>
                                                        <p className="text-sm text-muted-foreground">
                                                            Caretaker:{' '}
                                                            {getCaretakerName(assignment.caretaker)}
                                                        </p>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-4">
                                                    <div className="text-right">
                                                        <p className="text-sm font-medium">
                                                            {assignment.followUps.length} follow-ups
                                                        </p>
                                                        {assignment.lastFollowUp && (
                                                            <p className="text-xs text-muted-foreground">
                                                                Last: {formatDate(assignment.lastFollowUp)}
                                                            </p>
                                                        )}
                                                    </div>
                                                    <Button
                                                        size="sm"
                                                        variant="outline"
                                                        onClick={() =>
                                                            setFollowUpAssignment(assignment)
                                                        }
                                                    >
                                                        <Plus className="h-4 w-4" />
                                                    </Button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    )}
                </TabsContent>
            </Tabs>

            {/* Assign Caretaker Modal */}
            <AssignCaretakerModal
                open={isAssignModalOpen}
                onOpenChange={setIsAssignModalOpen}
                onSuccess={() => {
                    setIsAssignModalOpen(false);
                    fetchAssignments(
                        activeTab === 'my-students' ? session?.user?.id : undefined
                    );
                }}
            />

            {/* Add Follow-up Modal */}
            {followUpAssignment && (
                <AddFollowUpModal
                    open={!!followUpAssignment}
                    onOpenChange={() => setFollowUpAssignment(null)}
                    assignment={followUpAssignment}
                    onSuccess={() => {
                        setFollowUpAssignment(null);
                        fetchAssignments(
                            activeTab === 'my-students' ? session?.user?.id : undefined
                        );
                    }}
                />
            )}
        </div>
    );
}
