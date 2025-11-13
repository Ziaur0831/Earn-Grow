import React, { useState, useMemo } from 'react';
import { useForm, SubmitHandler } from 'react-hook-form';
import { useAppData } from '../hooks/useAppData';
import { TaskCategory, TaskStatus, Submission, SubmissionStatus, Task } from '../types';
import { CheckCircleIcon, ArrowLeftIcon, ClockIcon, XCircleIcon } from './Icons';

interface AdFormData {
  title: string;
  description: string;
  link: string;
  category: TaskCategory;
  reward: number;
  budget: number;
}

interface AdvertisingPageProps {
  onBack: () => void;
}

const statusIcons: Record<SubmissionStatus, React.FC<{className?: string}>> = {
    [SubmissionStatus.APPROVED]: CheckCircleIcon,
    [SubmissionStatus.PENDING]: ClockIcon,
    [SubmissionStatus.REJECTED]: XCircleIcon,
};
const statusColors: Record<SubmissionStatus, string> = {
    [SubmissionStatus.APPROVED]: 'text-green-500 dark:text-green-400',
    [SubmissionStatus.PENDING]: 'text-yellow-500 dark:text-yellow-400',
    [SubmissionStatus.REJECTED]: 'text-red-500 dark:text-red-400',
};

const CampaignAnalyticsModal: React.FC<{
  task: Task;
  submissions: Submission[];
  onClose: () => void;
  onApprove: (submissionId: string) => void;
  onReject: (submissionId: string) => void;
}> = ({ task, submissions, onClose, onApprove, onReject }) => {
    const stopPropagation = (e: React.MouseEvent) => e.stopPropagation();
    const [viewingScreenshot, setViewingScreenshot] = useState<string | null>(null);

    const spent = (task.completions ?? 0) * task.reward;
    const maxCompletions = task.reward > 0 ? Math.floor((task.budget ?? 0) / task.reward) : 0;

    return (
        <>
            <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50" onClick={onClose}>
                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl p-8 w-full max-w-3xl m-4 border border-gray-200 dark:border-white/10 max-h-[90vh] flex flex-col" onClick={stopPropagation}>
                    <div className="flex justify-between items-start mb-6">
                        <div>
                            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">{task.title}</h2>
                            <p className="text-gray-500 dark:text-gray-400">Campaign Analytics</p>
                        </div>
                        <button onClick={onClose} className="p-1.5 rounded-full text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors">
                            <XCircleIcon className="h-6 w-6" />
                        </button>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6 text-center">
                        <div className="bg-gray-100 dark:bg-gray-900/50 p-4 rounded-lg">
                            <p className="text-sm text-gray-500 dark:text-gray-400">Budget</p>
                            <p className="text-xl font-bold text-gray-800 dark:text-white">${spent.toFixed(2)} / <span className="text-gray-500">${(task.budget ?? 0).toFixed(2)}</span></p>
                        </div>
                        <div className="bg-gray-100 dark:bg-gray-900/50 p-4 rounded-lg">
                            <p className="text-sm text-gray-500 dark:text-gray-400">Completions</p>
                            <p className="text-xl font-bold text-gray-800 dark:text-white">{task.completions ?? 0} / <span className="text-gray-500">{maxCompletions}</span></p>
                        </div>
                        <div className="bg-gray-100 dark:bg-gray-900/50 p-4 rounded-lg">
                            <p className="text-sm text-gray-500 dark:text-gray-400">Reward</p>
                            <p className="text-xl font-bold text-gray-800 dark:text-white">${task.reward.toFixed(3)}</p>
                        </div>
                        <div className="bg-gray-100 dark:bg-gray-900/50 p-4 rounded-lg">
                            <p className="text-sm text-gray-500 dark:text-gray-400">Status</p>
                            <p className={`text-xl font-bold ${task.status === TaskStatus.ACTIVE ? 'text-green-500' : 'text-gray-500'}`}>{task.status.charAt(0).toUpperCase() + task.status.slice(1)}</p>
                        </div>
                    </div>

                    <h3 className="font-bold text-lg mb-4 text-gray-800 dark:text-white">Submissions ({submissions.length})</h3>
                    <div className="flex-grow overflow-y-auto pr-2 space-y-3">
                        {submissions.length > 0 ? submissions.map(sub => {
                        const StatusIcon = statusIcons[sub.status];
                        return (
                            <div key={sub.id} className="bg-gray-100 dark:bg-gray-900/50 p-3 rounded-lg flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                                <div className="flex items-center gap-3 flex-grow">
                                    <img 
                                        src={sub.screenshot} 
                                        alt="Proof thumbnail" 
                                        className="h-12 w-12 rounded-md object-cover cursor-pointer hover:scale-110 transition-transform"
                                        onClick={() => setViewingScreenshot(sub.screenshot)}
                                    />
                                    <div>
                                        <p className="text-sm font-semibold text-gray-700 dark:text-gray-300">User ID: {sub.userId}</p>
                                        <p className="text-xs text-gray-500 dark:text-gray-500">On: {sub.submittedAt.toLocaleString()}</p>
                                    </div>
                                </div>
                                
                                <div className={`flex items-center gap-2 text-sm font-semibold ${statusColors[sub.status]}`}>
                                    <StatusIcon className="h-5 w-5" />
                                    <span>{sub.status.charAt(0).toUpperCase() + sub.status.slice(1)}</span>
                                </div>

                                {sub.status === SubmissionStatus.PENDING && (
                                    <div className="flex gap-2 self-start sm:self-center">
                                        <button 
                                            title="Approve" 
                                            onClick={() => onApprove(sub.id)} 
                                            className="bg-green-500 hover:bg-green-600 text-white p-2 rounded-full transition-transform transform hover:scale-110">
                                            <CheckCircleIcon className="h-5 w-5" />
                                        </button>
                                        <button 
                                            title="Reject" 
                                            onClick={() => onReject(sub.id)} 
                                            className="bg-red-500 hover:bg-red-600 text-white p-2 rounded-full transition-transform transform hover:scale-110">
                                            <XCircleIcon className="h-5 w-5" />
                                        </button>
                                    </div>
                                )}
                            </div>
                        )
                        }) : (
                            <div className="text-center py-10">
                                <p className="text-gray-500 dark:text-gray-400">No submissions received yet.</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
            {viewingScreenshot && (
                <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-[60]" onClick={() => setViewingScreenshot(null)}>
                    <div className="relative max-w-4xl max-h-[90vh] p-4" onClick={e => e.stopPropagation()}>
                        <button 
                            onClick={() => setViewingScreenshot(null)} 
                            className="absolute -top-2 -right-2 bg-gray-800/80 text-white rounded-full p-1.5 hover:bg-gray-700 transition-colors"
                            aria-label="Close image viewer"
                        >
                            <XCircleIcon className="h-6 w-6" />
                        </button>
                        <img src={viewingScreenshot} alt="Submission Proof" className="max-w-full max-h-[85vh] object-contain rounded-lg"/>
                    </div>
                </div>
            )}
        </>
    );
};


const AdvertisingPage: React.FC<AdvertisingPageProps> = ({ onBack }) => {
  const { currentUser, tasks, submissions, createAdTask, approveSubmission, rejectSubmission } = useAppData();
  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm<AdFormData>({
      defaultValues: { category: TaskCategory.JOB, reward: 0.01, budget: 1 }
  });
  const [isSuccess, setIsSuccess] = useState(false);
  const [formError, setFormError] = useState('');
  const [viewingAnalyticsFor, setViewingAnalyticsFor] = useState<Task | null>(null);


  const watchBudget = watch("budget", 1);
  const watchReward = watch("reward", 0.01);
  const completions = watchReward > 0 ? Math.floor(watchBudget / watchReward) : 0;

  if (!currentUser) return null;

  const onSubmit: SubmitHandler<AdFormData> = async data => {
    setFormError('');
    const result = await createAdTask({
      ...data,
      budget: Number(data.budget),
      reward: Number(data.reward)
    });
    if (result.success) {
      setIsSuccess(true);
    } else {
      setFormError(result.message || 'An error occurred.');
    }
  };
  
  const userAds = useMemo(() => 
    tasks
      .filter(task => task.creatorId === currentUser.id)
      .sort((a, b) => (a.status === 'active' ? -1 : 1) - (b.status === 'active' ? -1 : 1) || a.title.localeCompare(b.title)),
    [tasks, currentUser.id]
  );

  if (isSuccess) {
    return (
      <div className="bg-white dark:bg-gray-800/50 border border-gray-200 dark:border-white/10 rounded-xl p-8 max-w-2xl mx-auto text-center">
        <CheckCircleIcon className="h-16 w-16 text-green-500 dark:text-green-400 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Campaign Created!</h2>
        <p className="text-gray-500 dark:text-gray-400 mb-6">
          Your new task is now live for other users to complete. You can monitor its progress on this page.
        </p>
        <button onClick={onBack} className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-2.5 px-4 rounded-lg transition-all duration-300">
            Back to Dashboard
        </button>
      </div>
    );
  }

  return (
    <>
        <div>
            <button onClick={onBack} className="flex items-center gap-2 text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-white font-semibold mb-6 transition-colors">
                <ArrowLeftIcon className="h-5 w-5" />
                Back to Dashboard
            </button>
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
            <div className="lg:col-span-2">
                <div className="bg-white dark:bg-gray-800/50 border border-gray-200 dark:border-white/10 rounded-xl p-8">
                    <h2 className="text-3xl font-bold mb-2 text-gray-900 dark:text-white">Create Ad Campaign</h2>
                    <p className="text-gray-500 dark:text-gray-400 mb-6">Use your balance to create tasks for others. Current Balance: <span className="font-bold text-green-500 dark:text-green-400">${currentUser.balance.toFixed(2)}</span></p>

                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    <div>
                        <label htmlFor="title" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Title</label>
                        <input {...register('title', { required: "Title is required" })} id="title" className="mt-1 block w-full bg-gray-100 dark:bg-gray-700 border-gray-300 dark:border-gray-600 rounded-md shadow-sm py-2 px-3 text-gray-900 dark:text-white focus:outline-none focus:ring-purple-500 focus:border-purple-500" />
                        {errors.title && <span className="text-red-500 dark:text-red-400 text-sm mt-1">{errors.title.message}</span>}
                    </div>
                    <div>
                        <label htmlFor="description" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Description</label>
                        <textarea {...register('description', { required: "Description is required" })} id="description" rows={3} className="mt-1 block w-full bg-gray-100 dark:bg-gray-700 border-gray-300 dark:border-gray-600 rounded-md shadow-sm py-2 px-3 text-gray-900 dark:text-white focus:outline-none focus:ring-purple-500 focus:border-purple-500"></textarea>
                        {errors.description && <span className="text-red-500 dark:text-red-400 text-sm mt-1">{errors.description.message}</span>}
                    </div>
                    <div>
                        <label htmlFor="link" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Link URL</label>
                        <input {...register('link', { required: "Link is required" })} id="link" className="mt-1 block w-full bg-gray-100 dark:bg-gray-700 border-gray-300 dark:border-gray-600 rounded-md shadow-sm py-2 px-3 text-gray-900 dark:text-white focus:outline-none focus:ring-purple-500 focus:border-purple-500" />
                        {errors.link && <span className="text-red-500 dark:text-red-400 text-sm mt-1">{errors.link.message}</span>}
                    </div>
                    <div>
                        <label htmlFor="category" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Category</label>
                        <select {...register('category', { required: true })} id="category" className="mt-1 block w-full bg-gray-100 dark:bg-gray-700 border-gray-300 dark:border-gray-600 rounded-md shadow-sm py-2 px-3 text-gray-900 dark:text-white focus:outline-none focus:ring-purple-500 focus:border-purple-500">
                        {Object.values(TaskCategory).map(cat => (
                            <option key={cat} value={cat}>{cat}</option>
                        ))}
                        </select>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label htmlFor="reward" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Reward / Task ($)</label>
                            <input {...register('reward', { required: "Reward is required", valueAsNumber: true, min: { value: 0.001, message: "Min reward is $0.001" } })} id="reward" type="number" step="0.001" className="mt-1 block w-full bg-gray-100 dark:bg-gray-700 border-gray-300 dark:border-gray-600 rounded-md shadow-sm py-2 px-3 text-gray-900 dark:text-white focus:outline-none focus:ring-purple-500 focus:border-purple-500" />
                            {errors.reward && <span className="text-red-500 dark:text-red-400 text-sm mt-1">{errors.reward.message}</span>}
                        </div>
                        <div>
                            <label htmlFor="budget" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Total Budget ($)</label>
                            <input {...register('budget', { required: "Budget is required", valueAsNumber: true, min: { value: 0.01, message: "Min budget is $0.01" }, max: { value: currentUser.balance, message: "Exceeds your balance" } })} id="budget" type="number" step="0.01" className="mt-1 block w-full bg-gray-100 dark:bg-gray-700 border-gray-300 dark:border-gray-600 rounded-md shadow-sm py-2 px-3 text-gray-900 dark:text-white focus:outline-none focus:ring-purple-500 focus:border-purple-500" />
                            {errors.budget && <span className="text-red-500 dark:text-red-400 text-sm mt-1">{errors.budget.message}</span>}
                        </div>
                    </div>

                    <div className="!mt-2 p-3 bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-200 dark:border-indigo-500/30 rounded-lg text-center">
                        <p className="text-sm text-indigo-800 dark:text-indigo-200">Estimated completions:</p>
                        <p className="font-bold text-2xl text-indigo-600 dark:text-indigo-300">{completions}</p>
                    </div>
                    
                    {formError && <p className="text-red-500 dark:text-red-400 text-sm text-center">{formError}</p>}
                    
                    <div className="pt-2">
                        <button type="submit" disabled={isSubmitting} className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-2.5 px-4 rounded-lg transition-all duration-300 transform hover:scale-105 disabled:bg-purple-400 disabled:scale-100">
                            {isSubmitting ? 'Publishing...' : 'Publish Campaign'}
                        </button>
                    </div>
                    </form>
                </div>
            </div>
            <div className="lg:col-span-3">
                <h2 className="text-3xl font-bold mb-6 text-gray-900 dark:text-white">My Campaigns</h2>
                <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-2">
                    {userAds.length > 0 ? (
                        userAds.map(ad => (
                            <div key={ad.id} className="bg-white dark:bg-gray-800/50 border border-gray-200 dark:border-white/10 rounded-xl p-4">
                                <div className="flex justify-between items-start">
                                    <div className="flex-grow">
                                        <h4 className="font-bold text-lg text-gray-800 dark:text-white">{ad.title}</h4>
                                        <p className="text-sm text-gray-500 dark:text-gray-400">{ad.category}</p>
                                    </div>
                                    <div className="flex items-center gap-2 flex-shrink-0">
                                        <span className={`inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold rounded-full ${
                                            ad.status === TaskStatus.ACTIVE ? 'text-green-800 dark:text-green-200 bg-green-200 dark:bg-green-600/50' : 
                                            ad.status === TaskStatus.PAUSED ? 'text-yellow-800 dark:text-yellow-200 bg-yellow-200 dark:bg-yellow-600/50' : 
                                            'text-gray-800 dark:text-gray-200 bg-gray-200 dark:bg-gray-600/50'
                                        }`}>
                                            {ad.status.charAt(0).toUpperCase() + ad.status.slice(1)}
                                        </span>
                                        <button 
                                            onClick={() => setViewingAnalyticsFor(ad)} 
                                            className="p-2 rounded-lg bg-indigo-500 hover:bg-indigo-600 text-white transition-colors text-xs font-semibold"
                                            title="View Analytics"
                                        >
                                            Analytics
                                        </button>
                                    </div>
                                </div>
                                <div className="mt-4">
                                    <div className="flex justify-between items-center text-sm mb-1">
                                        <p className="text-purple-600 dark:text-purple-300">Completions</p>
                                        <p className="font-semibold text-gray-800 dark:text-white">{ad.completions ?? 0} / {ad.reward > 0 ? Math.floor((ad.budget ?? 0) / ad.reward) : 0}</p>
                                    </div>
                                    <div className="w-full bg-gray-300 dark:bg-gray-700 rounded-full h-2.5">
                                        <div className="bg-gradient-to-r from-purple-500 to-indigo-500 h-2.5 rounded-full" style={{ width: `${((ad.completions ?? 0) / (ad.reward > 0 ? Math.floor((ad.budget ?? 0) / ad.reward) : 1)) * 100}%` }}></div>
                                    </div>
                                </div>
                                <div className="flex justify-between items-center text-sm mt-2 text-gray-500 dark:text-gray-400">
                                    <span>Spent: ${((ad.completions ?? 0) * ad.reward).toFixed(2)}</span>
                                    <span>Budget: ${(ad.budget ?? 0).toFixed(2)}</span>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="text-center py-16 bg-white dark:bg-gray-800/50 rounded-lg">
                            <h3 className="text-xl text-gray-500 dark:text-gray-400">No Active Campaigns</h3>
                            <p className="text-gray-600 dark:text-gray-500 mt-2">Create a new ad campaign to get started!</p>
                        </div>
                    )}
                </div>
            </div>
            </div>
        </div>
        {viewingAnalyticsFor && (
            <CampaignAnalyticsModal
                task={viewingAnalyticsFor}
                submissions={submissions.filter(s => s.taskId === viewingAnalyticsFor.id)}
                onClose={() => setViewingAnalyticsFor(null)}
                onApprove={approveSubmission}
                onReject={rejectSubmission}
            />
        )}
    </>
  );
};

export default AdvertisingPage;