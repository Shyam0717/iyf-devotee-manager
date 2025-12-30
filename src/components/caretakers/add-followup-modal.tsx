'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Loader2, Smile, Heart, AlertTriangle } from 'lucide-react';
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
import type { CaretakerAssignmentType, ApiResponse, FollowUpOutcome } from '@/types';

interface AddFollowUpModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    assignment: CaretakerAssignmentType;
    onSuccess: () => void;
}

const outcomes: { value: FollowUpOutcome; label: string; icon: typeof Smile; color: string }[] = [
    { value: 'positive', label: 'Positive', icon: Smile, color: 'bg-green-500' },
    { value: 'neutral', label: 'Neutral', icon: Heart, color: 'bg-blue-500' },
    { value: 'needs_attention', label: 'Needs Attention', icon: AlertTriangle, color: 'bg-red-500' },
];

export function AddFollowUpModal({
    open,
    onOpenChange,
    assignment,
    onSuccess,
}: AddFollowUpModalProps) {
    const [submitting, setSubmitting] = useState(false);
    const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
    const [notes, setNotes] = useState('');
    const [outcome, setOutcome] = useState<FollowUpOutcome>('neutral');

    const getStudentName = (student: CaretakerAssignmentType['student']): string => {
        if (typeof student === 'string') return student;
        return student.name;
    };

    const handleSubmit = async () => {
        if (!notes.trim()) {
            toast.error('Please add notes for this follow-up');
            return;
        }

        setSubmitting(true);
        try {
            const response = await fetch(`/api/caretakers/${assignment._id}/follow-ups`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    date,
                    notes,
                    outcome,
                }),
            });

            const result: ApiResponse = await response.json();

            if (result.success) {
                toast.success('Follow-up added successfully! 🙏');
                setNotes('');
                setDate(new Date().toISOString().split('T')[0]);
                setOutcome('neutral');
                onSuccess();
            } else {
                toast.error(result.error || 'Failed to add follow-up');
            }
        } catch (error) {
            console.error('Failed to add follow-up:', error);
            toast.error('Failed to add follow-up');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-md">
                <DialogHeader>
                    <DialogTitle>Add Follow-up</DialogTitle>
                    <DialogDescription>
                        Record a follow-up interaction with {getStudentName(assignment.student)}
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-4">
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
                        <Label>Outcome</Label>
                        <div className="grid grid-cols-3 gap-2">
                            {outcomes.map((item) => {
                                const Icon = item.icon;
                                const isSelected = outcome === item.value;
                                return (
                                    <button
                                        key={item.value}
                                        type="button"
                                        onClick={() => setOutcome(item.value)}
                                        className={`p-3 rounded-lg border-2 transition-all ${isSelected
                                                ? `${item.color} text-white border-transparent`
                                                : 'border-border hover:border-primary'
                                            }`}
                                    >
                                        <Icon
                                            className={`h-5 w-5 mx-auto mb-1 ${isSelected ? 'text-white' : 'text-muted-foreground'
                                                }`}
                                        />
                                        <p className="text-xs font-medium">{item.label}</p>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="notes">Notes</Label>
                        <Textarea
                            id="notes"
                            placeholder="What was discussed? How is the student progressing?"
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            rows={4}
                            required
                        />
                        <p className="text-xs text-muted-foreground">
                            {notes.length}/1000 characters
                        </p>
                    </div>

                    <div className="flex justify-end gap-3 pt-4">
                        <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                            Cancel
                        </Button>
                        <Button onClick={handleSubmit} disabled={submitting}>
                            {submitting ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Adding...
                                </>
                            ) : (
                                'Add Follow-up'
                            )}
                        </Button>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
