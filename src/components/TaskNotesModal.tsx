"use client";

import { useState, useEffect } from "react";
import { X, Save, FileText } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { TrackerTask } from "@/types";
import { useTracks } from "@/context/TrackContext";

interface Props {
    isOpen: boolean;
    onClose: () => void;
    task: TrackerTask | null;
    trackId: string;
}

export default function TaskNotesModal({ isOpen, onClose, task, trackId }: Props) {
    const { updateTrack, tracks } = useTracks();
    const [notes, setNotes] = useState("");

    useEffect(() => {
        if (task) {
            setNotes(task.notes || "");
        }
    }, [task]);

    if (!isOpen || !task) return null;

    const handleSave = () => {
        const track = tracks.find(t => t.id === trackId);
        if (track) {
            const updatedTasks = track.tasks.map(t =>
                t.id === task.id ? { ...t, notes } : t
            );
            updateTrack(trackId, { tasks: updatedTasks });
        }
        onClose();
    };

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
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
                            <FileText className="w-6 h-6" />
                        </div>
                        <h2 className="text-xl font-bold truncate pr-8" style={{ color: '#41431B' }}>{task.title}</h2>
                    </div>

                    <div className="mb-6">
                        <label className="block text-sm font-bold mb-2" style={{ color: '#41431B' }}>My Notes & Resources</label>
                        <textarea
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            className="w-full bg-white border rounded-lg p-3 focus:outline-none focus:ring-1 transition-all min-h-[200px] resize-y"
                            style={{ color: '#41431B', borderColor: '#AEB784', '--tw-ring-color': '#AEB784' } as React.CSSProperties}
                            placeholder="Add your study notes, useful links, or code snippets here..."
                        />
                    </div>

                    <div className="flex justify-end gap-3">
                        <button
                            onClick={onClose}
                            className="px-5 py-2.5 rounded-lg border hover:bg-[#E3DBBB]/20 transition-colors font-bold text-sm"
                            style={{ borderColor: '#E3DBBB', color: '#41431B' }}
                        >
                            Cancel
                        </button>
                        <button
                            onClick={handleSave}
                            className="neon-btn flex items-center gap-2 px-5 py-2.5 rounded-lg font-bold text-sm"
                        >
                            <Save className="w-4 h-4" />
                            Save Notes
                        </button>
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    );
}
