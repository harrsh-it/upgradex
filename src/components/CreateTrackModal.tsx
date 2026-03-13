"use client";

import { useState } from "react";
import { X, Plus, PlaySquare } from "lucide-react";
import { v4 as uuidv4 } from "uuid";
import { addDays, format } from "date-fns";
import { useTracks } from "@/context/TrackContext";
import { generateMockTasks } from "@/utils/taskGenerator";
import { motion, AnimatePresence } from "framer-motion";

interface Props {
    isOpen: boolean;
    onClose: () => void;
}

export default function CreateTrackModal({ isOpen, onClose }: Props) {
    const { addTrack } = useTracks();

    const [title, setTitle] = useState("");
    const [playlistUrl, setPlaylistUrl] = useState("");
    const [totalTasks, setTotalTasks] = useState(30);
    const [dailyWorkload, setDailyWorkload] = useState(3);
    const [startDate, setStartDate] = useState(format(new Date(), "yyyy-MM-dd"));

    if (!isOpen) return null;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        const start = new Date(startDate);
        const calcTotalDays = Math.ceil(totalTasks / dailyWorkload);
        const end = addDays(start, calcTotalDays);

        const tasks = generateMockTasks(start, totalTasks, dailyWorkload);

        addTrack({
            id: uuidv4(),
            title,
            category: "Track", // Defaulting to simple string since it's required by type but removed from UI
            playlistUrl,
            startDate: format(start, "yyyy-MM-dd"),
            endDate: format(end, "yyyy-MM-dd"),
            totalDays: calcTotalDays,
            dailyWorkload,
            tasks,
            createdAt: new Date().toISOString(),
            isPaused: false,
        });

        onClose();
        // Reset form
        setTitle("");
        setPlaylistUrl("");
    };

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="glass p-6 md:p-8 rounded-2xl w-full max-w-lg border shadow-2xl relative bg-white"
                    style={{ borderColor: '#E3DBBB' }}
                >
                    <button onClick={onClose} className="absolute top-4 right-4 hover:opacity-70 transition-colors" style={{ color: '#41431B' }}>
                        <X className="w-6 h-6" />
                    </button>

                    <div className="flex items-center gap-3 mb-6">
                        <div className="p-3 rounded-xl" style={{ backgroundColor: '#E3DBBB', color: '#41431B' }}>
                            <PlaySquare className="w-6 h-6" />
                        </div>
                        <h2 className="text-2xl font-bold" style={{ color: '#41431B' }}>New Learning Track</h2>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block text-sm font-bold mb-1" style={{ color: '#41431B' }}>Track Title</label>
                            <input
                                required
                                type="text"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                className="w-full bg-white border rounded-lg p-3 focus:outline-none focus:ring-1 transition-all"
                                style={{ color: '#41431B', borderColor: '#AEB784', '--tw-ring-color': '#AEB784' } as React.CSSProperties}
                                placeholder="e.g. Master Next.js 15"
                            />
                        </div>

                        <div className="grid grid-cols-1 gap-4">
                            <div>
                                <label className="block text-sm font-bold mb-1" style={{ color: '#41431B' }}>Start Date</label>
                                <input
                                    required
                                    type="date"
                                    value={startDate}
                                    onChange={(e) => setStartDate(e.target.value)}
                                    className="w-full bg-white border rounded-lg p-3 focus:outline-none transition-all"
                                    style={{ color: '#41431B', borderColor: '#AEB784' }}
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-bold mb-1" style={{ color: '#41431B' }}>YouTube Playlist URL (Optional)</label>
                            <input
                                type="url"
                                value={playlistUrl}
                                onChange={(e) => setPlaylistUrl(e.target.value)}
                                className="w-full bg-white border rounded-lg p-3 focus:outline-none focus:ring-1 transition-all"
                                style={{ color: '#41431B', borderColor: '#AEB784', '--tw-ring-color': '#AEB784' } as React.CSSProperties}
                                placeholder="https://youtube.com/playlist?list=..."
                            />
                            <p className="text-xs font-medium mt-1" style={{ color: '#AEB784' }}>If provided, we will map tasks to videos.</p>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-bold mb-1" style={{ color: '#41431B' }}>Total Tasks</label>
                                <input
                                    required
                                    type="number"
                                    min="1"
                                    value={totalTasks}
                                    onChange={(e) => setTotalTasks(parseInt(e.target.value) || 1)}
                                    className="w-full bg-white border rounded-lg p-3 focus:outline-none transition-all"
                                    style={{ color: '#41431B', borderColor: '#AEB784' }}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-bold mb-1" style={{ color: '#41431B' }}>Items per Day</label>
                                <input
                                    required
                                    type="number"
                                    min="1"
                                    value={dailyWorkload}
                                    onChange={(e) => setDailyWorkload(parseInt(e.target.value) || 1)}
                                    className="w-full bg-white border rounded-lg p-3 focus:outline-none transition-all"
                                    style={{ color: '#41431B', borderColor: '#AEB784' }}
                                />
                            </div>
                        </div>

                        <div className="pt-4">
                            <button
                                type="submit"
                                className="w-full neon-btn font-bold py-3 rounded-lg flex items-center justify-center gap-2"
                            >
                                <Plus className="w-5 h-5" />
                                Generate Track Plan
                            </button>
                        </div>
                    </form>
                </motion.div>
            </div>
        </AnimatePresence>
    );
}
