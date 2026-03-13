"use client";

import { useState } from "react";
import Link from "next/link";
import { FolderGit2, Plus, Clock, Activity, CalendarDays, Rocket, Search } from "lucide-react";
import { useTracks } from "@/context/TrackContext";
import CreateTrackModal from "@/components/CreateTrackModal";
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer
} from "recharts";
import { format, subDays } from "date-fns";

export default function DashboardPage() {
    const { tracks } = useTracks();
    const [isModalOpen, setIsModalOpen] = useState(false);

    // Generate some aggregate stats
    const totalCompletedTasks = tracks.reduce((acc, track) => acc + track.tasks.filter(t => t.status === "Completed").length, 0);
    const totalTasks = tracks.reduce((acc, track) => acc + track.tasks.length, 0);
    const completionPercentage = totalTasks > 0 ? Math.round((totalCompletedTasks / totalTasks) * 100) : 0;

    // Mock activity data for chart (Last 7 days consistency)
    const activityData = Array.from({ length: 7 }).map((_, i) => {
        const d = subDays(new Date(), 6 - i);
        // Rough mock logic to show a graph
        const count = tracks.reduce((acc, track) => {
            return acc + track.tasks.filter(t => t.status === "Completed" && t.date === format(d, "yyyy-MM-dd")).length;
        }, 0);
        return {
            name: format(d, "EEE"),
            tasks: count + Math.floor(Math.random() * 3), // Add randomness if they are new just to make graph look alive (for prototyping)
        };
    });

    return (
        <>
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="text-3xl font-bold mb-1" style={{ color: '#41431B' }}>Dashboard</h1>
                    <p className="text-lg font-semibold" style={{ color: '#AEB784' }}>Your central hub for learning progression.</p>
                </div>
                <button
                    onClick={() => setIsModalOpen(true)}
                    className="neon-btn flex items-center gap-2 px-5 py-2.5 rounded-lg font-bold"
                >
                    <Plus className="w-5 h-5" />
                    <span className="hidden sm:inline">New Track</span>
                </button>
            </div>

            {/* Overview Analytics Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="glass p-6 rounded-2xl border-l-[4px] relative overflow-hidden bg-[#E3DBBB]/20 shadow-sm" style={{ borderLeftColor: '#41431B' }}>
                    <div className="flex justify-between items-start z-10 relative">
                        <div>
                            <p className="text-sm font-bold mb-1" style={{ color: '#41431B' }}>Total Tracks</p>
                            <h3 className="text-3xl font-extrabold" style={{ color: '#41431B' }}>{tracks.length}</h3>
                        </div>
                        <div className="p-3 bg-[#E3DBBB] rounded-xl" style={{ color: '#41431B' }}>
                            <FolderGit2 className="w-6 h-6" />
                        </div>
                    </div>
                </div>

                <div className="glass p-6 rounded-2xl border-l-[4px] relative overflow-hidden bg-[#E3DBBB]/20 shadow-sm" style={{ borderLeftColor: '#AEB784' }}>
                    <div className="flex justify-between items-start z-10 relative">
                        <div>
                            <p className="text-sm font-bold mb-1" style={{ color: '#41431B' }}>Global Completion</p>
                            <h3 className="text-3xl font-extrabold" style={{ color: '#41431B' }}>{completionPercentage}%</h3>
                        </div>
                        <div className="p-3 bg-[#E3DBBB] rounded-xl" style={{ color: '#AEB784' }}>
                            <Activity className="w-6 h-6" />
                        </div>
                    </div>
                    <div className="mt-4 h-2 w-full bg-[#E3DBBB] rounded-full overflow-hidden">
                        <div className="h-full transition-all duration-500" style={{ width: `${completionPercentage}%`, backgroundColor: '#AEB784' }}></div>
                    </div>
                </div>

                <div className="glass p-6 rounded-2xl border-l-[4px] relative overflow-hidden bg-[#E3DBBB]/20 shadow-sm" style={{ borderLeftColor: '#41431B' }}>
                    <div className="flex justify-between items-start z-10 relative">
                        <div>
                            <p className="text-sm font-bold mb-1" style={{ color: '#41431B' }}>Tasks Completed</p>
                            <h3 className="text-3xl font-extrabold" style={{ color: '#41431B' }}>{totalCompletedTasks}</h3>
                        </div>
                        <div className="p-3 bg-[#E3DBBB] rounded-xl" style={{ color: '#41431B' }}>
                            <Rocket className="w-6 h-6" />
                        </div>
                    </div>
                </div>
            </div>

            {/* Charts and Active Tracks */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-6">
                    <h2 className="text-xl font-bold flex items-center gap-2" style={{ color: '#41431B' }}>
                        <CalendarDays className="w-5 h-5" style={{ color: '#AEB784' }} />
                        Active Learning Tracks
                    </h2>

                    {tracks.length === 0 ? (
                        <div className="glass p-12 rounded-2xl text-center flex flex-col items-center shadow-sm bg-[#E3DBBB]/20">
                            <FolderGit2 className="w-16 h-16 mb-4" style={{ color: '#AEB784' }} />
                            <h3 className="text-xl font-bold mb-2" style={{ color: '#41431B' }}>No Tracks Found</h3>
                            <p className="max-w-sm mb-6 text-lg font-semibold" style={{ color: '#AEB784' }}>Start your journey by creating a highly-focused 6-month learning track.</p>
                            <button
                                onClick={() => setIsModalOpen(true)}
                                className="neon-btn font-bold px-6 py-3 rounded-lg transition-colors"
                            >
                                Create First Track
                            </button>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 gap-6">
                            {tracks.map(track => {
                                const trackCompleted = track.tasks.filter(t => t.status === "Completed").length;
                                const trackPercent = track.tasks.length > 0 ? Math.round((trackCompleted / track.tasks.length) * 100) : 0;

                                const today = new Date();
                                const todayStr = format(today, "yyyy-MM-dd");
                                const tasksToday = track.tasks.filter(t => t.date === todayStr);
                                const remainingToday = tasksToday.filter(t => t.status !== 'Completed' && t.status !== 'Skipped').length;
                                
                                const startDate = new Date(track.startDate);
                                // Set hours to 0 to properly compare dates regardless of current time of day
                                startDate.setHours(0, 0, 0, 0);
                                const todayNormalized = new Date(today);
                                todayNormalized.setHours(0, 0, 0, 0);
                                
                                const timeDiff = startDate.getTime() - todayNormalized.getTime();
                                const daysUntilStart = Math.ceil(timeDiff / (1000 * 3600 * 24));
                                const isUpcoming = daysUntilStart > 0;

                                return (
                                    <Link
                                        key={track.id}
                                        href={`/dashboard/track/${track.id}`}
                                        className="glass p-5 rounded-2xl hover:shadow-lg transition-all group block relative overflow-hidden bg-white"
                                        style={{ borderColor: '#E3DBBB' }}
                                    >
                                        <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity" style={{ backgroundColor: '#E3DBBB', opacity: 0.1 }} />

                                        <div className="flex justify-between items-start mb-4 relative z-10">
                                            <div>
                                                <h3 className="font-bold text-xl leading-tight transition-colors" style={{ color: '#41431B' }}>
                                                    {track.title}
                                                </h3>
                                            </div>
                                            <div className="flex gap-2">
                                                {isUpcoming ? (
                                                     <span className="text-xs font-bold px-2 py-1 rounded border bg-blue-50 text-blue-600 border-blue-200">
                                                         Starts in {daysUntilStart} day{daysUntilStart > 1 ? 's' : ''}
                                                     </span>
                                                ) : (
                                                    <>
                                                        {tasksToday.length > 0 && remainingToday > 0 && (
                                                            <span className="text-xs font-bold px-2 py-1 rounded border" style={{ backgroundColor: '#F8F3E1', color: '#41431B', borderColor: '#AEB784' }}>
                                                                {remainingToday} task{remainingToday > 1 ? 's' : ''} left
                                                            </span>
                                                        )}
                                                        {tasksToday.length > 0 && remainingToday === 0 && (
                                                            <span className="text-xs font-bold px-2 py-1 rounded border bg-emerald-100 text-emerald-700 border-emerald-200">
                                                                Done
                                                            </span>
                                                        )}
                                                    </>
                                                )}
                                                {track.isPaused && (
                                                    <span className="text-xs font-bold px-2 py-1 rounded" style={{ backgroundColor: '#E3DBBB', color: '#41431B' }}>Paused</span>
                                                )}
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-2 text-sm font-semibold mb-4 relative z-10" style={{ color: '#AEB784' }}>
                                            <Clock className="w-4 h-4" />
                                            {track.totalDays} Days • {track.dailyWorkload} items/day
                                        </div>

                                        <div className="relative z-10">
                                            <div className="flex justify-between text-sm font-bold mb-1" style={{ color: '#41431B' }}>
                                                <span>Progress</span>
                                                <span style={{ color: '#AEB784' }}>{trackPercent}%</span>
                                            </div>
                                            <div className="h-2 w-full rounded-full overflow-hidden" style={{ backgroundColor: '#E3DBBB' }}>
                                                <div className="h-full transition-all duration-500" style={{ width: `${trackPercent}%`, backgroundColor: '#AEB784' }}></div>
                                            </div>
                                        </div>
                                    </Link>
                                );
                            })}
                        </div>
                    )}
                </div>

                {/* Analytics Chart */}
                <div>
                    <h2 className="text-xl font-bold mb-6 flex items-center gap-2" style={{ color: '#41431B' }}>
                        <Activity className="w-5 h-5" style={{ color: '#AEB784' }} />
                        7-Day Consistency
                    </h2>
                    <div className="glass p-6 rounded-2xl h-[300px] bg-white shadow-sm" style={{ borderColor: '#E3DBBB' }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={activityData}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#E3DBBB" vertical={false} />
                                <XAxis dataKey="name" stroke="#AEB784" fontSize={14} tickLine={false} axisLine={false} />
                                <YAxis stroke="#AEB784" fontSize={14} tickLine={false} axisLine={false} />
                                <Tooltip
                                    contentStyle={{ backgroundColor: '#ffffff', border: '1px solid #E3DBBB', borderRadius: '8px', color: '#41431B', fontWeight: 'bold' }}
                                    itemStyle={{ color: '#AEB784' }}
                                />
                                <Line
                                    type="monotone"
                                    dataKey="tasks"
                                    stroke="#AEB784"
                                    strokeWidth={4}
                                    dot={{ fill: '#ffffff', stroke: '#AEB784', strokeWidth: 2, r: 5 }}
                                    activeDot={{ r: 7, fill: '#41431B', stroke: '#41431B' }}
                                />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            <CreateTrackModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
        </>
    );
}
