import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Trophy, Calendar, Users, BarChart, ChevronRight, CheckCircle, ShieldAlert, Download, Activity } from 'lucide-react';
import { competitionService } from '../services/competitionService';
import { useAuthStore } from '../store/authStore';
import { useToastStore } from '../store/toastStore';
import { SubmissionPanel } from '../components/Submission/SubmissionPanel';
import { LeaderboardTable } from '../components/Leaderboard/LeaderboardTable';
import { CompetitionModeration } from '../components/admin/CompetitionModeration';

export const CompetitionDetailPage: React.FC = () => {
    const { slug } = useParams<{ slug: string }>();
    const queryClient = useQueryClient();
    const { user } = useAuthStore();
    const [activeTab, setActiveTab] = useState<'overview' | 'participation' | 'leaderboard' | 'moderation'>('overview');
    const [showEnrollModal, setShowEnrollModal] = useState(false);
    const [enrollStep, setEnrollStep] = useState(1);

    const { data: competitionRes, isLoading } = useQuery({
        queryKey: ['competition', slug],
        queryFn: () => competitionService.getCompetition(slug!),
        enabled: !!slug,
    });

    const { addToast } = useToastStore();

    const enrollMutation = useMutation({
        mutationFn: (compId: string) => competitionService.enroll(compId),
        onSuccess: () => {
            addToast("Successfully enrolled in competition!", "success");
            setEnrollStep(3); // Success step
            queryClient.invalidateQueries({ queryKey: ['competition', slug] });
            queryClient.invalidateQueries({ queryKey: ['myCompetitions'] });
        },
        onError: (error: any) => {
            addToast(error.response?.data?.message || "Failed to enroll. Please try again.", "error");
        }
    });

    const competition = competitionRes?.data;

    const handleDownloadTrainData = async () => {
        if (!competition) return;
        try {
            const response = await competitionService.downloadTrainData(competition.id);
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `train_data_${competition.slug}.zip`);
            document.body.appendChild(link);
            link.click();
            link.remove();
            addToast("Training data download started", "success");
        } catch (error) {
            addToast("Failed to download training data.", "error");
        }
    };

    if (isLoading) {
        return (
            <div className="min-h-screen bg-black flex items-center justify-center">
                <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    if (!competition) {
        return (
            <div className="min-h-screen bg-black flex flex-col items-center justify-center p-8">
                <ShieldAlert size={64} className="text-zinc-800 mb-6" />
                <h1 className="text-4xl font-black text-white mb-4">Challenge Not Found</h1>
                <p className="text-zinc-500 mb-8">This competition may have been moved or archived.</p>
                <button 
                  onClick={() => window.history.back()}
                  className="px-8 py-3 bg-zinc-900 text-white rounded-2xl font-bold border border-zinc-800 hover:bg-zinc-800 transition-all"
                >
                  Go Back
                </button>
            </div>
        );
    }

    const isEnrolled = !!competition.is_participant; // We should make sure backend returns this

    return (
        <div className="min-h-screen bg-black">
            {/* Hero Section */}
            <div className="relative h-[60vh] overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent z-10" />
                {competition.banner_image ? (
                    <img src={competition.banner_image} alt={competition.title} className="w-full h-full object-cover" />
                ) : (
                    <div className="w-full h-full bg-zinc-900 flex items-center justify-center">
                        <Trophy size={120} className="text-zinc-800" />
                    </div>
                )}
                
                <div className="absolute inset-x-0 bottom-0 z-20 p-8 md:p-16">
                    <div className="max-w-7xl mx-auto">
                        <div className="flex flex-wrap gap-3 mb-6">
                            <span className="px-4 py-1 bg-blue-600 rounded-full text-[10px] font-black uppercase tracking-widest text-white">
                                {competition.category || 'CV'}
                            </span>
                            <span className="px-4 py-1 bg-white/10 backdrop-blur-md rounded-full text-[10px] font-black uppercase tracking-widest text-zinc-300 border border-white/10">
                                {competition.difficulty || 'Beginner'}
                            </span>
                        </div>
                        <h1 className="text-5xl md:text-7xl font-black text-white tracking-tighter mb-6 max-w-4xl">{competition.title}</h1>
                        
                        <div className="flex flex-wrap items-center gap-8 text-zinc-400 text-sm font-bold uppercase tracking-widest">
                            <div className="flex items-center gap-2">
                                <Calendar size={18} className="text-blue-500" />
                                Ends: {new Date(competition.end_date).toLocaleDateString()}
                            </div>
                            <div className="flex items-center gap-2">
                                <Users size={18} className="text-blue-500" />
                                {competition.participant_count || 0} Participants
                            </div>
                            <div className="flex items-center gap-2">
                                <Trophy size={18} className="text-blue-500" />
                                {competition.prize_type || 'Points'}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Content Section */}
            <div className="max-w-7xl mx-auto px-8 md:px-16 py-12">
                <div className="flex flex-col lg:flex-row gap-16">
                    {/* Left Column: Details */}
                    <div className="flex-1 space-y-12">
                        {/* Tabs */}
                        <div className="flex gap-8 border-b border-zinc-900 pb-0 shadow-[inset_0_-1px_0_0_#18181b]">
                            {['overview', 'participation', 'leaderboard', 'moderation'].map((tab) => {
                                if (tab === 'moderation') {
                                    const isOrganizer = user?.role === 'super_admin' || competition.organizer_id === user?.id;
                                    if (!isOrganizer) return null;
                                }
                                
                                return (
                                    <button
                                        key={tab}
                                        onClick={() => setActiveTab(tab as any)}
                                        className={`pb-4 text-xs font-black uppercase tracking-widest transition-all relative ${
                                            activeTab === tab ? 'text-blue-500' : 'text-zinc-500 hover:text-zinc-300'
                                        }`}
                                    >
                                        {tab}
                                        {activeTab === tab && (
                                            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-500 shadow-[0_0_12px_rgba(59,130,246,0.5)]" />
                                        )}
                                    </button>
                                );
                            })}
                        </div>

                        <div className="prose prose-invert max-w-none">
                            {activeTab === 'overview' && (
                                <div className="space-y-8 animate-in fade-in duration-500">
                                    <h2 className="text-2xl font-bold text-white">Challenge Overview</h2>
                                    <p className="text-zinc-400 text-lg leading-relaxed">
                                        {competition.description || "No description provided for this scientific challenge."}
                                    </p>
                                    
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-12">
                                        <div className="p-8 bg-zinc-950 border border-zinc-900 rounded-3xl">
                                            <h4 className="text-white font-bold mb-4">Rules</h4>
                                            <ul className="space-y-3 text-sm text-zinc-500 list-disc pl-4">
                                                <li>One account per participant.</li>
                                                <li>Private model sharing is forbidden.</li>
                                                <li>External data usage must be disclosed.</li>
                                            </ul>
                                        </div>
                                        <div className="p-8 bg-zinc-950 border border-zinc-900 rounded-3xl">
                                            <h4 className="text-white font-bold mb-4">Evaluation</h4>
                                            <p className="text-sm text-zinc-500 mb-4">Submissions are evaluated based on standard metrics.</p>
                                            <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-600/10 text-blue-500 rounded-lg text-[10px] font-black uppercase">
                                                <Activity size={12} /> Root Mean Squared Error
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {activeTab === 'participation' && (
                                <SubmissionPanel competitionId={competition.id} isEnrolled={isEnrolled} />
                            )}


                            {activeTab === 'leaderboard' && (
                                <div className="space-y-8 animate-in fade-in duration-500">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <h2 className="text-2xl font-bold text-white tracking-tighter">Live Arena Standings</h2>
                                            <p className="text-zinc-500 text-sm mt-1">Calculated using public test indicators.</p>
                                        </div>
                                    </div>
                                    
                                    <LeaderboardTable competitionId={competition.id} type="public" />
                                </div>
                            )}

                            {activeTab === 'moderation' && (
                                <CompetitionModeration competitionId={competition.id} />
                            )}
                        </div>
                    </div>

                    {/* Right Column: Actions */}
                    <div className="w-full lg:w-96 space-y-8">
                        {isEnrolled ? (
                            <div className="p-8 bg-zinc-950 border border-blue-600/20 rounded-[2.5rem] relative overflow-hidden group">
                                <div className="absolute inset-0 bg-blue-600/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                                <div className="relative z-10">
                                    <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center mb-6">
                                        <CheckCircle size={24} className="text-white" />
                                    </div>
                                    <h3 className="text-xl font-bold text-white mb-2">Already Entrant</h3>
                                    <p className="text-zinc-500 text-sm mb-6">You are actively participating in this scientific challenge.</p>
                                    <button 
                                        onClick={() => (window.location.href = '/dashboard')}
                                        className="w-full py-4 bg-zinc-900 text-white rounded-2xl font-black text-xs uppercase tracking-widest border border-zinc-800 hover:bg-zinc-800 transition-all flex items-center justify-center gap-2"
                                    >
                                        Go to Model Workspace <ChevronRight size={16} />
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <div className="p-8 bg-zinc-950 border border-zinc-900 rounded-[2.5rem]">
                                <h3 className="text-xl font-bold text-white mb-2">Ready to Enter?</h3>
                                <p className="text-zinc-500 text-sm mb-8">Join the elite arena and prove your state-of-the-art models.</p>
                                <button 
                                    onClick={() => { setShowEnrollModal(true); setEnrollStep(1); }}
                                    className="w-full py-5 bg-blue-600 text-white rounded-[1.5rem] font-black text-sm uppercase tracking-[0.2em] shadow-lg shadow-blue-500/20 hover:scale-[1.02] active:scale-95 transition-all"
                                >
                                    Participate Now
                                </button>
                                <p className="text-[10px] text-center text-zinc-600 mt-6 font-bold uppercase tracking-widest">
                                    Verification required
                                </p>
                            </div>
                        )}

                        {competition.has_train_data && (
                            <button 
                                onClick={handleDownloadTrainData}
                                className="w-full py-4 bg-zinc-900/50 text-blue-500 rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] border border-blue-500/20 hover:bg-blue-500/5 hover:border-blue-500/40 transition-all flex items-center justify-center gap-3"
                            >
                                <Download size={14} /> Download Training Data
                            </button>
                        )}
                        
                        <div className="p-8 bg-zinc-900/30 rounded-[2.5rem] border border-zinc-800/50">
                            <span className="text-[10px] font-black text-zinc-600 uppercase tracking-widest block mb-6">Contest Stats</span>
                            <div className="space-y-6">
                                <div className="flex justify-between items-center">
                                    <span className="text-xs text-zinc-500 font-bold uppercase">Prize Fund</span>
                                    <span className="text-sm text-white font-black">{competition.prize_type}</span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="text-xs text-zinc-500 font-bold uppercase">Difficulty</span>
                                    <span className="text-sm text-white font-black">{competition.difficulty}</span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="text-xs text-zinc-500 font-bold uppercase">Submissions</span>
                                    <span className="text-sm text-white font-black">0 / --</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Enrollment Wizard Modal */}
            {showEnrollModal && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 sm:p-12">
                    <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => enrollMutation.isPending ? null : setShowEnrollModal(false)} />
                    
                    <div className="relative z-10 w-full max-w-xl bg-zinc-950 border border-zinc-900 rounded-[3rem] p-10 shadow-2xl animate-in zoom-in-95 duration-300">
                        {enrollStep === 1 && (
                            <div className="space-y-8 py-4">
                                <div className="w-16 h-16 bg-blue-600/10 rounded-3xl flex items-center justify-center">
                                    <ShieldAlert size={32} className="text-blue-500" />
                                </div>
                                <div>
                                    <h2 className="text-3xl font-black text-white tracking-tighter mb-4">Terms of Entry</h2>
                                    <p className="text-zinc-500 leading-relaxed capitalize">By proceeding, you agree to the platform rules and specific contest guidelines for <span className="text-white font-bold">{competition.title}</span>.</p>
                                </div>
                                <div className="space-y-4">
                                    <div className="flex items-start gap-4 p-4 bg-zinc-900/50 rounded-2xl border border-zinc-900">
                                        <div className="mt-1 w-2 h-2 rounded-full bg-blue-600" />
                                        <p className="text-xs text-zinc-400 font-medium leading-relaxed">I will not create multiple accounts or collaborate privately.</p>
                                    </div>
                                    <div className="flex items-start gap-4 p-4 bg-zinc-900/50 rounded-2xl border border-zinc-900">
                                        <div className="mt-1 w-2 h-2 rounded-full bg-blue-600" />
                                        <p className="text-xs text-zinc-400 font-medium leading-relaxed">I understand that submissions must adhere to the formatting technical spec.</p>
                                    </div>
                                </div>
                                <div className="flex gap-4 pt-4">
                                    <button 
                                        onClick={() => setShowEnrollModal(false)}
                                        className="flex-1 py-4 bg-transparent text-zinc-500 font-black text-xs uppercase tracking-widest hover:text-white transition-colors"
                                    >
                                        Cancel
                                    </button>
                                    <button 
                                        onClick={() => setEnrollStep(2)}
                                        className="flex-1 py-4 bg-white text-black rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-zinc-200 active:scale-95 transition-all"
                                    >
                                        I Understand
                                    </button>
                                </div>
                            </div>
                        )}

                        {enrollStep === 2 && (
                            <div className="space-y-8 py-4 text-center">
                                <div className="w-20 h-20 bg-blue-600/10 rounded-full flex items-center justify-center mx-auto mb-8">
                                    <Trophy size={40} className="text-blue-500" />
                                </div>
                                <div>
                                    <h2 className="text-3xl font-black text-white tracking-tighter mb-4">Final Confirmation</h2>
                                    <p className="text-zinc-500">Ready to enter the arena?</p>
                                </div>
                                <div className="pt-8 space-y-4">
                                    <button 
                                        onClick={() => enrollMutation.mutate(competition.id)}
                                        disabled={enrollMutation.isPending}
                                        className="w-full py-5 bg-blue-600 text-white rounded-[1.5rem] font-black text-sm uppercase tracking-[0.2em] shadow-lg shadow-blue-500/20 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-3 disabled:opacity-50"
                                    >
                                        {enrollMutation.isPending ? (
                                            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                        ) : "Confirm & Enter Arena"}
                                    </button>
                                    <button 
                                        onClick={() => setEnrollStep(1)}
                                        className="text-xs font-black text-zinc-600 uppercase tracking-widest hover:text-white transition-colors"
                                    >
                                        Go Back
                                    </button>
                                </div>
                            </div>
                        )}

                        {enrollStep === 3 && (
                            <div className="space-y-8 py-8 text-center animate-in zoom-in-95 duration-500">
                                <div className="w-24 h-24 bg-green-500/10 rounded-full flex items-center justify-center mx-auto mb-8 shadow-[0_0_50px_rgba(34,197,94,0.1)]">
                                    <CheckCircle size={48} className="text-green-500" />
                                </div>
                                <div>
                                    <h2 className="text-4xl font-black text-white tracking-tighter mb-4">Registration Success!</h2>
                                    <p className="text-zinc-500 text-lg">You are now officially a participant in <br/><span className="text-white font-bold">{competition.title}</span>.</p>
                                </div>
                                <div className="pt-12">
                                    <button 
                                        onClick={() => setShowEnrollModal(false)}
                                        className="w-full py-5 bg-white text-black rounded-[1.5rem] font-black text-sm uppercase tracking-[0.2em] hover:bg-zinc-200 active:scale-95 transition-all shadow-xl"
                                    >
                                        Finish
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};


