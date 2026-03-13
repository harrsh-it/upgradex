import { v4 as uuidv4 } from "uuid";
import { addDays, format } from "date-fns";
import { TrackerTask } from "@/types";

export function generateMockTasks(
    startDate: Date,
    totalTasks: number,
    dailyWorkload: number
): TrackerTask[] {
    const tasks: TrackerTask[] = [];

    for (let i = 0; i < totalTasks; i++) {
        const dayOffset = Math.floor(i / dailyWorkload);
        const taskDate = addDays(startDate, dayOffset);

        const title = `Video ${i + 1}`;

        tasks.push({
            id: uuidv4(),
            title,
            date: format(taskDate, "yyyy-MM-dd"),
            status: "Pending",
        });
    }

    return tasks;
}
