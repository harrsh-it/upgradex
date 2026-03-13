"use client";

import { use, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, CheckCircle2, Circle, Clock, MoreVertical, PlayCircle, PauseCircle, Trash2, Calendar, Edit3, GripVertical, Settings2 } from "lucide-react";
import { DragDropContext, Droppable, Draggable, DropResult } from "@hello-pangea/dnd";
import { useTracks } from "@/context/TrackContext";
import { TrackerTask, TaskStatus } from "@/types";
import { format, parseISO } from "date-fns";
import TaskNotesModal from "@/components/TaskNotesModal";
import AdjustPlanModal from "@/components/AdjustPlanModal";

export default function TrackDetailPage({ params }: { params: Promise<{ id: string }> }) {
    const resolvedParams = use(params);
    const router = useRouter();
    const { tracks, updateTrack, deleteTrack, updateTaskStatus, updateTaskTitle } = useTracks();
    const [selectedTask, setSelectedTask] = useState<TrackerTask | null>(null);
    const [isNotesOpen, setIsNotesOpen] = useState(false);
    const [isAdjustOpen, setIsAdjustOpen] = useState(false);

    const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
    const [editingTitle, setEditingTitle] = useState("");

    const track = tracks.find(t => t.id === resolvedParams.id);

    if (!track) {
        return (
            <div className="flex flex-col items-center justify-center h-[60vh]">
                <h2 className="text-2xl font-bold mb-4" style={{ color: '#41431B' }}>Track not found</h2>
                <button onClick={() => router.push('/dashboard')} className="hover:underline font-bold" style={{ color: '#AEB784' }}>
                    Return to Dashboard
                </button>
            </div>
        );
    }

    const completedCount = track.tasks.filter(t => t.status === "Completed").length;
    const progressPercent = track.tasks.length > 0 ? Math.round((completedCount / track.tasks.length) * 100) : 0;

    // Group tasks by date string
    const groupedTasks = track.tasks.reduce((acc, task) => {
        if (!acc[task.date]) acc[task.date] = [];
        acc[task.date].push(task);
        return acc;
    }, {} as Record<string, TrackerTask[]>);

    const days = Object.keys(groupedTasks).sort();

    const handleDragEnd = (result: DropResult) => {
        if (!result.destination) return;

        // Simplistic reorder within flat list for the sake of presentation
        const items = Array.from(track.tasks);
        const [reorderedItem] = items.splice(result.source.index, 1);
        items.splice(result.destination.index, 0, reorderedItem);

        // If implementing strict day-to-day DND, logic would be more complex
        updateTrack(track.id, { tasks: items });
    };

    const cycleStatus = (taskId: string, currentStatus: TaskStatus) => {
        const sequence: TaskStatus[] = ["Pending", "In Progress", "Completed", "Skipped"];
        const nextIdx = (sequence.indexOf(currentStatus) + 1) % sequence.length;
        updateTaskStatus(track.id, taskId, sequence[nextIdx]);
    };

    const handleEditSubmit = (taskId: string) => {
        if (editingTitle.trim()) {
            updateTaskTitle(track.id, taskId, editingTitle.trim());
        }
        setEditingTaskId(null);
    };

    const getStatusColor = (status: TaskStatus) => {
        switch (status) {
            case "Completed": return "text-emerald-600";
            case "In Progress": return "text-amber-500";
            case "Skipped": return "text-slate-400";
            default: return "text-slate-500";
        }
    };

    return (
        <div className="max-w-5xl mx-auto pb-24">
            {/* Header */}
            <div className="mb-8">
                <button
                    onClick={() => router.push('/dashboard')}
                    className="flex items-center gap-2 hover:opacity-80 transition-colors mb-6 text-sm font-semibold"
                    style={{ color: '#AEB784' }}
                >
                    <ArrowLeft className="w-4 h-4" /> Back to Dashboard
                </button>

                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                    <div>
                        <div className="flex items-center gap-3 mb-2">
                            <span className="text-xs font-bold px-2 py-1 rounded border" style={{ backgroundColor: '#E3DBBB', color: '#41431B', borderColor: '#AEB784' }}>
                                {track.category}
                            </span>
                            {track.isPaused && (
                                <span className="text-xs font-bold px-2 py-1 rounded bg-amber-100 text-amber-600 border border-amber-200">
                                    PAUSED
                                </span>
                            )}
                        </div>
                        <h1 className="text-4xl font-extrabold tracking-tight mb-2" style={{ color: '#41431B' }}>{track.title}</h1>
                        <p className="flex items-center gap-4 text-sm font-semibold" style={{ color: '#AEB784' }}>
                            <span className="flex items-center gap-1.5"><Calendar className="w-4 h-4" /> {format(parseISO(track.startDate), "MMM d, yyyy")} - {format(parseISO(track.endDate), "MMM d, yyyy")}</span>
                            <span className="flex items-center gap-1.5"><Clock className="w-4 h-4" /> {track.totalDays} Days Target</span>
                        </p>
                    </div>

                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => updateTrack(track.id, { isPaused: !track.isPaused })}
                            className="glass p-2.5 rounded-lg transition-colors hover:shadow-md bg-white border border-[#E3DBBB]"
                            title={track.isPaused ? "Resume Track" : "Pause Track"}
                        >
                            {track.isPaused ? <PlayCircle className="w-5 h-5" style={{ color: '#AEB784' }} /> : <PauseCircle className="w-5 h-5" style={{ color: '#41431B' }} />}
                        </button>
                        <button
                            onClick={() => setIsAdjustOpen(true)}
                            className="glass p-2.5 rounded-lg transition-colors hover:shadow-md bg-white border border-[#E3DBBB] hover:bg-[#E3DBBB]/20"
                            title="Redistribute Workload"
                        >
                            <Settings2 className="w-5 h-5" style={{ color: '#41431B' }} />
                        </button>
                        <button
                            onClick={() => {
                                deleteTrack(track.id);
                                router.push('/dashboard');
                            }}
                            className="glass p-2.5 rounded-lg transition-colors hover:shadow-md bg-white border border-[#E3DBBB] hover:bg-red-50 text-red-400 hover:text-red-500"
                            title="Delete Track"
                        >
                            <Trash2 className="w-5 h-5" />
                        </button>
                    </div>
                </div>
            </div>

            {/* Progress Overview Section */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-10">
                <div className="md:col-span-3 glass p-6 rounded-2xl bg-white border border-[#E3DBBB] shadow-sm">
                    <div className="flex justify-between items-end mb-4">
                        <div>
                            <p className="text-sm font-bold mb-1" style={{ color: '#41431B' }}>Track Progress</p>
                            <h3 className="text-3xl font-extrabold flex items-baseline gap-2" style={{ color: '#41431B' }}>
                                {progressPercent}%
                                <span className="text-sm font-bold" style={{ color: '#AEB784' }}>{completedCount} of {track.tasks.length} tasks</span>
                            </h3>
                        </div>
                        <div className="text-right">
                            <span className="font-mono font-bold" style={{ color: '#AEB784' }}>{(track.tasks.length - completedCount)} Remaining</span>
                        </div>
                    </div>
                    <div className="h-3 w-full rounded-full overflow-hidden" style={{ backgroundColor: '#E3DBBB' }}>
                        <div className="h-full transition-all duration-1000" style={{ width: `${progressPercent}%`, backgroundColor: '#AEB784' }}></div>
                    </div>
                </div>

                <div className="glass p-6 rounded-2xl flex flex-col items-center justify-center text-center bg-white border border-[#E3DBBB] shadow-sm">
                    <p className="text-sm font-bold mb-2" style={{ color: '#41431B' }}>Current Streak</p>
                    <div className="flex items-center gap-2">
                        <span className="text-4xl font-extrabold" style={{ color: '#AEB784' }}>
                            {Math.floor(completedCount / track.dailyWorkload)}
                        </span>
                        <span className="font-bold" style={{ color: '#41431B' }}>days</span>
                    </div>
                </div>
            </div>

            {/* DND Timeline List */}
            <div className="space-y-12">
                <DragDropContext onDragEnd={handleDragEnd}>
                    <Droppable droppableId="flat-list">
                        {(provided) => (
                            <div {...provided.droppableProps} ref={provided.innerRef} className="space-y-8">
                                {days.map((dayLabel, dayIndex) => (
                                    <div key={dayLabel} className="relative pl-6 md:pl-8 border-l-[3px]" style={{ borderColor: '#E3DBBB' }}>
                                        <div className="absolute w-4 h-4 rounded-full -left-[9.5px] top-1.5" style={{ backgroundColor: '#F8F3E1', border: `3px solid #AEB784` }} />
                                        <h3 className="text-lg font-bold mb-4 flex items-center gap-3" style={{ color: '#41431B' }}>
                                            {format(parseISO(dayLabel), "EEEE, MMM d")}
                                            <span className="text-xs font-bold px-2 py-0.5 rounded" style={{ backgroundColor: '#E3DBBB', color: '#41431B' }}>Day {dayIndex + 1}</span>
                                            {dayLabel === format(new Date(), "yyyy-MM-dd") && (
                                                <span className="text-xs font-bold px-2 py-0.5 rounded bg-amber-100 text-amber-600 border border-amber-200">Today</span>
                                            )}
                                        </h3>

                                        <div className="space-y-3">
                                            {groupedTasks[dayLabel].map((task, index) => {
                                                // find absolute index for Flat list drag and drop
                                                const globalIndex = track.tasks.findIndex(t => t.id === task.id);

                                                return (
                                                    <Draggable key={task.id} draggableId={task.id} index={globalIndex}>
                                                        {(provided) => (
                                                            <div
                                                                ref={provided.innerRef}
                                                                {...provided.draggableProps}
                                                                className={`glass p-4 rounded-xl flex items-center justify-between group bg-white border shadow-sm transition-all hover:shadow-md ${task.status === 'Completed' ? 'opacity-60 bg-slate-50' : ''}`}
                                                                style={{ borderColor: '#E3DBBB' }}
                                                            >
                                                                <div className="flex items-center gap-4 flex-1">
                                                                    <div {...provided.dragHandleProps} className="cursor-grab" style={{ color: '#AEB784' }}>
                                                                        <GripVertical className="w-5 h-5" />
                                                                    </div>

                                                                    <button
                                                                        onClick={() => cycleStatus(task.id, task.status)}
                                                                        className={`flex-shrink-0 transition-colors ${getStatusColor(task.status)}`}
                                                                    >
                                                                        {task.status === "Completed" ? (
                                                                            <CheckCircle2 className="w-6 h-6" />
                                                                        ) : (
                                                                            <Circle className="w-6 h-6 border-current" />
                                                                        )}
                                                                    </button>

                                                                    <div className="flex-1">
                                                                        {editingTaskId === task.id ? (
                                                                            <form
                                                                                onSubmit={(e) => { e.preventDefault(); handleEditSubmit(task.id); }}
                                                                            >
                                                                                <input
                                                                                    autoFocus
                                                                                    type="text"
                                                                                    value={editingTitle}
                                                                                    onChange={(e) => setEditingTitle(e.target.value)}
                                                                                    onBlur={() => handleEditSubmit(task.id)}
                                                                                    className="bg-white border rounded px-2 py-0.5 text-sm font-bold focus:outline-none focus:ring-2 w-full max-w-sm"
                                                                                    style={{ color: '#41431B', borderColor: '#AEB784', '--tw-ring-color': '#AEB784' } as React.CSSProperties}
                                                                                />
                                                                            </form>
                                                                        ) : (
                                                                            <p
                                                                                onClick={() => {
                                                                                    setEditingTaskId(task.id);
                                                                                    setEditingTitle(task.title);
                                                                                }}
                                                                                title="Click to rename"
                                                                                className={`font-bold cursor-text transition-colors ${task.status === 'Completed' ? 'line-through opacity-70' : 'hover:opacity-80'}`}
                                                                                style={{ color: '#41431B' }}
                                                                            >
                                                                                {task.title}
                                                                            </p>
                                                                        )}
                                                                        <div className="flex items-center gap-3 mt-1">
                                                                            <span className={`text-[10px] uppercase tracking-wider font-extrabold ${getStatusColor(task.status)}`}>
                                                                                {task.status}
                                                                            </span>
                                                                            {task.notes && (
                                                                                <span className="text-[10px] flex items-center gap-1 font-bold" style={{ color: '#AEB784' }}>
                                                                                    <Edit3 className="w-3 h-3" /> Note added
                                                                                </span>
                                                                            )}
                                                                        </div>
                                                                    </div>
                                                                </div>

                                                                <button
                                                                    onClick={() => {
                                                                        setSelectedTask(task);
                                                                        setIsNotesOpen(true);
                                                                    }}
                                                                    className="p-2 rounded-lg transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100 hover:bg-[#E3DBBB]/30"
                                                                    style={{ color: '#41431B' }}
                                                                >
                                                                    <MoreVertical className="w-5 h-5" />
                                                                </button>
                                                            </div>
                                                        )}
                                                    </Draggable>
                                                );
                                            })}
                                        </div>
                                    </div>
                                ))}
                                {provided.placeholder}
                            </div>
                        )}
                    </Droppable>
                </DragDropContext>
            </div>

            <TaskNotesModal
                isOpen={isNotesOpen}
                onClose={() => setIsNotesOpen(false)}
                task={selectedTask}
                trackId={resolvedParams.id}
            />

            <AdjustPlanModal
                isOpen={isAdjustOpen}
                onClose={() => setIsAdjustOpen(false)}
                trackId={resolvedParams.id}
            />
        </div>
    );
}
