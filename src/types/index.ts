export type TaskStatus = 'Pending' | 'In Progress' | 'Completed' | 'Skipped';

export interface TrackerTask {
    id: string;
    title: string;
    date: string; // YYYY-MM-DD
    status: TaskStatus;
    notes?: string;
}

export interface LearningTrack {
    id: string;
    title: string;
    category: string;
    startDate: string;
    endDate: string;
    totalDays: number;
    dailyWorkload: number;
    playlistUrl?: string;
    tasks: TrackerTask[];
    createdAt: string;
    isPaused: boolean;
}
