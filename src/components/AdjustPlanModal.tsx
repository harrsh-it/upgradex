"use client";

import { useState } from "react";
import { X, Settings2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useTracks } from "@/context/TrackContext";

interface Props {
    isOpen: boolean;
    onClose: () => void;
    trackId: string;
}

export default function AdjustPlanModal({ isOpen, onClose, trackId }: Props) {
    const { tracks, redistributeTasks } = useTracks();
    const track = tracks.find(t => t.id === trackId);
    const [newWorkload, setNewWorkload] = useState(track?.dailyWorkload || 3);

    if (!isOpen || !track) return null;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        redistributeTasks(trackId, newWorkload);
        onClose();
    };

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="glass p-6 md:p-8 rounded-2xl w-full max-w-sm border shadow-2xl relative bg-white"
                    style={{ borderColor: '#E3DBBB' }}
                >
                    <button onClick={onClose} className="absolute top-4 right-4 hover:opacity-70 transition-colors" style={{ color: '#41431B' }}>
                        <X className="w-6 h-6" />
                    </button>

                    <div className="flex items-center gap-3 mb-6">
                        <div className="p-3 rounded-xl" style={{ backgroundColor: '#E3DBBB', color: '#41431B' }}>
                            <Settings2 className="w-6 h-6" />
                        </div>
                        <h2 className="text-xl font-bold" style={{ color: '#41431B' }}>Adjust Plan</h2>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block text-sm font-bold mb-2" style={{ color: '#41431B' }}>
                                New Daily Workload (Items / Day)
                            </label>
                            <input
                                required
                                type="number"
                                min="1"
                                value={newWorkload}
                                onChange={(e) => setNewWorkload(parseInt(e.target.value) || 1)}
                                className="w-full bg-white border rounded-lg p-3 focus:outline-none focus:ring-1 transition-all"
                                style={{ color: '#41431B', borderColor: '#AEB784', '--tw-ring-color': '#AEB784' } as React.CSSProperties}
                            />
                            <p className="text-xs mt-2 leading-relaxed font-medium" style={{ color: '#AEB784' }}>
                                This will redistribute all pending and in-progress tasks starting from today. Completed tasks will remain untouched. Your end date may shift.
                            </p>
                        </div>

                        <div className="pt-4 flex justify-end gap-3">
                            <button
                                type="button"
                                onClick={onClose}
                                className="px-4 py-2 rounded-lg border hover:bg-[#E3DBBB]/20 transition-colors font-bold text-sm"
                                style={{ borderColor: '#E3DBBB', color: '#41431B' }}
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                className="neon-btn px-4 py-2 rounded-lg font-bold text-sm"
                            >
                                Redistribute
                            </button>
                        </div>
                    </form>
                </motion.div>
            </div>
        </AnimatePresence>
    );
}
