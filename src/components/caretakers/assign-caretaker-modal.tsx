'use client';

import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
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
import type { StudentType, UserType, ApiResponse, PaginatedResponse } from '@/types';

interface AssignCaretakerModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSuccess: () => void;
}

export function AssignCaretakerModal({ open, onOpenChange, onSuccess }: AssignCaretakerModalProps) {
    const [students, setStudents] = useState<StudentType[]>([]);
    const [caretakers, setCaretakers] = useState<UserType[]>([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    const [selectedStudent, setSelectedStudent] = useState('');
    const [selectedCaretaker, setSelectedCaretaker] = useState('');
    const [notes, setNotes] = useState('');

    useEffect(() => {
        if (open) {
            fetchData();
        }
    }, [open]);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [studentsRes, caretakersRes] = await Promise.all([
                fetch('/api/students?status=active&limit=100'),
                fetch('/api/admins?limit=100'),
            ]);

            const studentsData: ApiResponse<PaginatedResponse<StudentType>> =
                await studentsRes.json();
            const caretakersData: ApiResponse<PaginatedResponse<UserType>> =
                await caretakersRes.json();

            if (studentsData.success && studentsData.data) {
                setStudents(studentsData.data.data);
            }

            if (caretakersData.success && caretakersData.data) {
                setCaretakers(caretakersData.data.data.filter((u) => u.isActive));
            }
        } catch (error) {
            console.error('Failed to fetch data:', error);
            toast.error('Failed to load data');
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async () => {
        if (!selectedStudent || !selectedCaretaker) {
            toast.error('Please select both student and caretaker');
            return;
        }

        setSubmitting(true);
        try {
            const response = await fetch('/api/caretakers', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    studentId: selectedStudent,
                    caretakerId: selectedCaretaker,
                    notes,
                }),
            });

            const result: ApiResponse = await response.json();

            if (result.success) {
                toast.success('Student assigned successfully! 🙏');
                setSelectedStudent('');
                setSelectedCaretaker('');
                setNotes('');
                onSuccess();
            } else {
                toast.error(result.error || 'Failed to assign student');
            }
        } catch (error) {
            console.error('Failed to assign student:', error);
            toast.error('Failed to assign student');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-md">
                <DialogHeader>
                    <DialogTitle>Assign Student to Caretaker</DialogTitle>
                    <DialogDescription>
                        Create a new caretaker assignment for personalized guidance
                    </DialogDescription>
                </DialogHeader>

                {loading ? (
                    <div className="flex items-center justify-center py-12">
                        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                    </div>
                ) : (
                    <div className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="student">Student</Label>
                            <Select value={selectedStudent} onValueChange={setSelectedStudent}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select student" />
                                </SelectTrigger>
                                <SelectContent>
                                    {students.map((student) => (
                                        <SelectItem key={student._id} value={student._id}>
                                            {student.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="caretaker">Caretaker</Label>
                            <Select value={selectedCaretaker} onValueChange={setSelectedCaretaker}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select caretaker" />
                                </SelectTrigger>
                                <SelectContent>
                                    {caretakers.map((caretaker) => (
                                        <SelectItem key={caretaker._id} value={caretaker._id}>
                                            {caretaker.name} ({caretaker.email})
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="notes">Initial Notes (Optional)</Label>
                            <Textarea
                                id="notes"
                                placeholder="Add initial notes about this assignment..."
                                value={notes}
                                onChange={(e) => setNotes(e.target.value)}
                                rows={3}
                            />
                        </div>

                        <div className="flex justify-end gap-3 pt-4">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => onOpenChange(false)}
                            >
                                Cancel
                            </Button>
                            <Button
                                onClick={handleSubmit}
                                disabled={submitting}
                                className="bg-gradient-to-r from-purple-500 to-pink-500"
                            >
                                {submitting ? (
                                    <>
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        Assigning...
                                    </>
                                ) : (
                                    'Assign Student'
                                )}
                            </Button>
                        </div>
                    </div>
                )}
            </DialogContent>
        </Dialog>
    );
}
