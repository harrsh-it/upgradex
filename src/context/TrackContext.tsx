"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { LearningTrack, TrackerTask } from "@/types";
import { format, addDays } from "date-fns";

interface TrackContextType {
    tracks: LearningTrack[];
    addTrack: (track: LearningTrack) => void;
    updateTrack: (id: string, partialTrack: Partial<LearningTrack>) => void;
    deleteTrack: (id: string) => void;
    updateTaskStatus: (trackId: string, taskId: string, status: TrackerTask['status']) => void;
    updateTaskTitle: (trackId: string, taskId: string, newTitle: string) => void;
    redistributeTasks: (trackId: string, newDailyWorkload: number) => void;
}

const TrackContext = createContext<TrackContextType | undefined>(undefined);

export function TrackProvider({ children }: { children: React.ReactNode }) {
    const [tracks, setTracks] = useState<LearningTrack[]>([]);
    const [isLoaded, setIsLoaded] = useState(false);

    useEffect(() => {
        const stored = localStorage.getItem("career-tracks");
        if (stored) {
            try {
                setTracks(JSON.parse(stored));
            } catch (e) {
                console.error("Failed to parse tracks", e);
            }
        }
        setIsLoaded(true);
    }, []);

    useEffect(() => {
        if (isLoaded) {
            localStorage.setItem("career-tracks", JSON.stringify(tracks));
        }
    }, [tracks, isLoaded]);

    const addTrack = (track: LearningTrack) => setTracks((prev) => [...prev, track]);

    const updateTrack = (id: string, partialTrack: Partial<LearningTrack>) => {
        setTracks((prev) => prev.map((t) => (t.id === id ? { ...t, ...partialTrack } : t)));
    };

    const deleteTrack = (id: string) => {
        setTracks((prev) => prev.filter((t) => t.id !== id));
    };

    const updateTaskStatus = (trackId: string, taskId: string, status: TrackerTask['status']) => {
        setTracks((prev) =>
            prev.map((track) => {
                if (track.id !== trackId) return track;
                const updatedTasks = track.tasks.map((task) =>
                    task.id === taskId ? { ...task, status } : task
                );
                return { ...track, tasks: updatedTasks };
            })
        );
    };

    const updateTaskTitle = (trackId: string, taskId: string, newTitle: string) => {
        setTracks((prev) =>
            prev.map((track) => {
                if (track.id !== trackId) return track;
                const updatedTasks = track.tasks.map((task) =>
                    task.id === taskId ? { ...task, title: newTitle } : task
                );
                return { ...track, tasks: updatedTasks };
            })
        );
    };

    const redistributeTasks = (trackId: string, newDailyWorkload: number) => {
        setTracks((prev) =>
            prev.map((track) => {
                if (track.id !== trackId) return track;

                const now = new Date();
                const todayStr = format(now, "yyyy-MM-dd");

                const completedOrSkipped = track.tasks.filter(t => t.status === 'Completed' || t.status === 'Skipped' || t.date < todayStr);
                let remainingTasks = track.tasks.filter(t => t.status !== 'Completed' && t.status !== 'Skipped' && t.date >= todayStr);

                // rigidly sort
                remainingTasks = remainingTasks.sort((a, b) => a.date.localeCompare(b.date));

                const newTasks = [...completedOrSkipped];

                const trackStart = new Date(track.startDate);
                const startDate = now > trackStart ? now : trackStart;

                for (let i = 0; i < remainingTasks.length; i++) {
                    const dayOffset = Math.floor(i / newDailyWorkload);
                    const newDate = addDays(startDate, dayOffset);
                    newTasks.push({
                        ...remainingTasks[i],
                        date: format(newDate, "yyyy-MM-dd")
                    });
                }

                // Re-sort everything mathematically based on newly assigned dates
                newTasks.sort((a, b) => a.date.localeCompare(b.date));

                const daysNeeded = Math.ceil(remainingTasks.length / newDailyWorkload);
                const newEndDate = addDays(startDate, daysNeeded);

                return {
                    ...track,
                    tasks: newTasks,
                    dailyWorkload: newDailyWorkload,
                    totalDays: daysNeeded || track.totalDays,
                    endDate: format(newEndDate, "yyyy-MM-dd")
                };
            })
        );
    };

    return (
        <TrackContext.Provider value={{ tracks, addTrack, updateTrack, deleteTrack, updateTaskStatus, updateTaskTitle, redistributeTasks }}>
            {children}
        </TrackContext.Provider>
    );
}

export function useTracks() {
    const context = useContext(TrackContext);
    if (context === undefined) {
        throw new Error("useTracks must be used within a TrackProvider");
    }
    return context;
}
