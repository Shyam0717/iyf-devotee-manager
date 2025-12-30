import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IAttendance extends Document {
    _id: mongoose.Types.ObjectId;
    student: mongoose.Types.ObjectId;
    date: Date;
    status: 'present' | 'absent' | 'excused';
    programType: 'sunday_feast' | 'weekly_class' | 'special_event' | 'other';
    markedBy: mongoose.Types.ObjectId;
    notes?: string;
    createdAt: Date;
}

const AttendanceSchema = new Schema<IAttendance>(
    {
        student: {
            type: Schema.Types.ObjectId,
            ref: 'Student',
            required: true,
        },
        date: {
            type: Date,
            required: true,
        },
        status: {
            type: String,
            enum: ['present', 'absent', 'excused'],
            required: true,
        },
        programType: {
            type: String,
            enum: ['sunday_feast', 'weekly_class', 'special_event', 'other'],
            required: true,
        },
        markedBy: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        notes: {
            type: String,
            maxlength: [500, 'Notes cannot be more than 500 characters'],
        },
    },
    {
        timestamps: { createdAt: true, updatedAt: false },
    }
);

AttendanceSchema.index({ student: 1, date: 1, programType: 1 }, { unique: true });

const Attendance: Model<IAttendance> = mongoose.models.Attendance || mongoose.model<IAttendance>('Attendance', AttendanceSchema);

export default Attendance;
