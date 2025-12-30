import { Metadata } from 'next';
import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { Users, Calendar, UserCheck, TrendingUp, Clock, AlertTriangle } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import dbConnect from '@/lib/db';
import Student from '@/models/Student';
import Attendance from '@/models/Attendance';
import CaretakerAssignment from '@/models/CaretakerAssignment';
import { Badge } from '@/components/ui/badge';

export const metadata: Metadata = {
    title: 'Dashboard | IYF Devotee Manager',
    description: 'Overview of your devotee management system',
};

async function getStats() {
    await dbConnect();

    // Get date 7 days ago for "this week" calculation
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);

    const [totalStudents, activeStudents, weekAttendance, activeAssignments] = await Promise.all([
        Student.countDocuments(),
        Student.countDocuments({ status: 'active' }),
        Attendance.countDocuments({ date: { $gte: weekAgo } }),
        CaretakerAssignment.countDocuments({ status: 'active' }),
    ]);

    return {
        totalStudents,
        activeStudents,
        weekAttendance,
        activeAssignments,
    };
}

async function getRecentActivity() {
    await dbConnect();

    const [recentStudents, recentAttendance] = await Promise.all([
        Student.find()
            .sort({ createdAt: -1 })
            .limit(3)
            .select('name status createdAt')
            .lean(),
        Attendance.find()
            .sort({ createdAt: -1 })
            .limit(3)
            .populate('student', 'name')
            .select('student programType date')
            .lean(),
    ]);

    return { recentStudents, recentAttendance };
}

export default async function DashboardPage() {
    const session = await auth();

    if (!session) {
        redirect('/login');
    }

    const stats = await getStats();
    const activity = await getRecentActivity();

    const statCards = [
        {
            title: 'Total Students',
            value: stats.totalStudents.toString(),
            description: 'Registered devotees',
            icon: Users,
            gradient: 'from-blue-500 to-cyan-500',
        },
        {
            title: 'Active Students',
            value: stats.activeStudents.toString(),
            description: 'Currently active',
            icon: TrendingUp,
            gradient: 'from-green-500 to-emerald-500',
        },
        {
            title: 'This Week',
            value: stats.weekAttendance.toString(),
            description: 'Attendance marked',
            icon: Calendar,
            gradient: 'from-amber-500 to-orange-500',
        },
        {
            title: 'Caretakers',
            value: stats.activeAssignments.toString(),
            description: 'Active assignments',
            icon: UserCheck,
            gradient: 'from-purple-500 to-pink-500',
        },
    ];

    const getStudentName = (student: unknown): string => {
        if (typeof student === 'string') return student;
        if (student && typeof student === 'object' && 'name' in student) {
            return (student as { name: string }).name;
        }
        return 'Unknown';
    };

    const programTypeLabels: Record<string, string> = {
        sunday_feast: 'Sunday Feast',
        weekly_class: 'Weekly Class',
        special_event: 'Special Event',
        other: 'Other',
    };

    return (
        <div className="space-y-8">
            {/* Welcome section */}
            <div className="space-y-2">
                <h1 className="text-3xl font-bold tracking-tight">
                    Hare Krishna, {session.user.name?.split(' ')[0]}! 🙏
                </h1>
                <p className="text-muted-foreground">
                    Welcome to IYF Devotee Manager. Here&apos;s an overview of your seva.
                </p>
            </div>

            {/* Stats grid */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                {statCards.map((stat) => (
                    <Card key={stat.title} className="relative overflow-hidden">
                        <div className={`absolute inset-0 bg-gradient-to-br ${stat.gradient} opacity-5`} />
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium text-muted-foreground">
                                {stat.title}
                            </CardTitle>
                            <div className={`p-2 rounded-lg bg-gradient-to-br ${stat.gradient}`}>
                                <stat.icon className="h-4 w-4 text-white" />
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="text-3xl font-bold">{stat.value}</div>
                            <p className="text-xs text-muted-foreground mt-1">
                                {stat.description}
                            </p>
                        </CardContent>
                    </Card>
                ))}
            </div>

            {/* Recent Activity & Quick Actions */}
            <div className="grid gap-4 md:grid-cols-2">
                {/* Recent Activity */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Clock className="h-5 w-5" />
                            Recent Activity
                        </CardTitle>
                        <CardDescription>Latest updates in the system</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {/* Recent Students */}
                        {activity.recentStudents.length > 0 && (
                            <div>
                                <h4 className="text-sm font-medium mb-2">New Students</h4>
                                <div className="space-y-2">
                                    {activity.recentStudents.map((student) => (
                                        <div
                                            key={student._id.toString()}
                                            className="flex items-center gap-3 p-2 rounded-lg border"
                                        >
                                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center text-white text-sm font-medium">
                                                {student.name.charAt(0).toUpperCase()}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="text-sm font-medium truncate">
                                                    {student.name}
                                                </p>
                                                <p className="text-xs text-muted-foreground">
                                                    Added{' '}
                                                    {new Date(student.createdAt).toLocaleDateString()}
                                                </p>
                                            </div>
                                            <Badge variant="secondary" className="capitalize">
                                                {student.status}
                                            </Badge>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Recent Attendance */}
                        {activity.recentAttendance.length > 0 && (
                            <div>
                                <h4 className="text-sm font-medium mb-2">Recent Attendance</h4>
                                <div className="space-y-2">
                                    {activity.recentAttendance.map((record, idx) => (
                                        <div
                                            key={idx}
                                            className="flex items-center gap-3 p-2 rounded-lg border"
                                        >
                                            <Calendar className="h-4 w-4 text-muted-foreground" />
                                            <div className="flex-1 min-w-0">
                                                <p className="text-sm font-medium truncate">
                                                    {getStudentName(record.student)}
                                                </p>
                                                <p className="text-xs text-muted-foreground">
                                                    {programTypeLabels[record.programType]} •{' '}
                                                    {new Date(record.date).toLocaleDateString()}
                                                </p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {activity.recentStudents.length === 0 &&
                            activity.recentAttendance.length === 0 && (
                                <div className="text-center py-6">
                                    <AlertTriangle className="h-8 w-8 text-muted-foreground/50 mx-auto mb-2" />
                                    <p className="text-sm text-muted-foreground">
                                        No recent activity
                                    </p>
                                </div>
                            )}
                    </CardContent>
                </Card>

                {/* Quick Actions */}
                <Card>
                    <CardHeader>
                        <CardTitle>Quick Actions</CardTitle>
                        <CardDescription>Common tasks you might want to do</CardDescription>
                    </CardHeader>
                    <CardContent className="grid gap-2">
                        <a
                            href="/students"
                            className="flex items-center gap-3 p-3 rounded-lg border bg-card hover:bg-muted transition-colors"
                        >
                            <div className="p-2 rounded-lg bg-gradient-to-br from-blue-500 to-cyan-500">
                                <Users className="h-4 w-4 text-white" />
                            </div>
                            <div>
                                <p className="font-medium">Manage Students</p>
                                <p className="text-sm text-muted-foreground">
                                    View and manage devotees
                                </p>
                            </div>
                        </a>
                        <a
                            href="/attendance"
                            className="flex items-center gap-3 p-3 rounded-lg border bg-card hover:bg-muted transition-colors"
                        >
                            <div className="p-2 rounded-lg bg-gradient-to-br from-green-500 to-emerald-500">
                                <Calendar className="h-4 w-4 text-white" />
                            </div>
                            <div>
                                <p className="font-medium">Mark Attendance</p>
                                <p className="text-sm text-muted-foreground">
                                    Record today&apos;s attendance
                                </p>
                            </div>
                        </a>
                        <a
                            href="/caretakers"
                            className="flex items-center gap-3 p-3 rounded-lg border bg-card hover:bg-muted transition-colors"
                        >
                            <div className="p-2 rounded-lg bg-gradient-to-br from-purple-500 to-pink-500">
                                <UserCheck className="h-4 w-4 text-white" />
                            </div>
                            <div>
                                <p className="font-medium">Caretaker Assignments</p>
                                <p className="text-sm text-muted-foreground">
                                    Manage spiritual guidance
                                </p>
                            </div>
                        </a>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
