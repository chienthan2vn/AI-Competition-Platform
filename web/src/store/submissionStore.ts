import { create } from 'zustand';

export type SubmissionStatus = 'queued' | 'running' | 'scoring' | 'completed' | 'failed';

export interface Submission {
  id: string;
  competition_id: string;
  user_id: string;
  status: SubmissionStatus;
  current_score: number | null;
  zip_path: string;
  created_at: string;
  updated_at: string;
}

interface SubmissionState {
  submissions: Record<string, Submission>;
  updateSubmission: (id: string, data: Partial<Submission>) => void;
  setSubmissions: (list: Submission[]) => void;
  getSubmission: (id: string) => Submission | undefined;
}

export const useSubmissionStore = create<SubmissionState>((set, get) => ({
  submissions: {},
  updateSubmission: (id, data) => 
    set((state) => ({
      submissions: {
        ...state.submissions,
        [id]: { ...state.submissions[id], ...data } as Submission
      }
    })),
  setSubmissions: (list) => {
    const subs: Record<string, Submission> = {};
    list.forEach((s) => {
        subs[s.id] = s;
    });
    set({ submissions: subs });
  },
  getSubmission: (id) => get().submissions[id]
}));
