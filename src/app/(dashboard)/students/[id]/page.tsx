import { Metadata } from 'next';
import { auth } from '@/lib/auth';
import { redirect, notFound } from 'next/navigation';
import dbConnect from '@/lib/db';
import Student from '@/models/Student';
import Attendance from '@/models/Attendance';
import CaretakerAssignment from '@/models/CaretakerAssignment';
import { StudentDetailClient } from './student-detail-client'; // Import client component

export const metadata: Metadata = {
    title: 'Student Details | IYF Devotee Manager',
};

interface PageProps {
    params: Promise<{
        id: string;
    }>;
}

async function getStudentData(id: string) {
    try {
        await dbConnect();

        console.log('Fetching student data for ID:', id);

        const student = await Student.findById(id)
            .populate('caretaker', 'name email')
            .lean();

        if (!student) {
            console.log('Student not found for ID:', id);
            return null;
        }

        const [attendanceRecords, caretakerHistory] = await Promise.all([
            Attendance.find({ student: id })
                .sort({ date: -1 })
                .limit(20)
                .populate('markedBy', 'name')
                .lean(),
            CaretakerAssignment.find({ student: id })
                .sort({ assignedDate: -1 })
                .populate('caretaker', 'name')
                .populate('followUps.createdBy', 'name')
                .lean(),
        ]);

        return {
            student: JSON.parse(JSON.stringify(student)),
            attendanceRecords: JSON.parse(JSON.stringify(attendanceRecords)),
            caretakerHistory: JSON.parse(JSON.stringify(caretakerHistory)),
        };
    } catch (error) {
        console.error('Error fetching student data:', error);
        return null;
    }
}

export default async function StudentDetailPage(props: PageProps) {
    const params = await props.params;
    const session = await auth();

    if (!session) {
        redirect('/login');
    }

    const data = await getStudentData(params.id);

    if (!data) {
        notFound();
    }

    return <StudentDetailClient {...data} />;
}
