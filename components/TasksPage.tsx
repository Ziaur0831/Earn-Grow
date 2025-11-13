import React, { useMemo, useState } from 'react';
import { useAppData } from '../hooks/useAppData';
import TaskItem from './TaskItem';
import { Task, SubmissionStatus, TaskStatus, DAILY_TASK_LIMITS, TASK_LIMIT_RESET_HOURS, TaskCategory } from '../types';
import { CheckCircleIcon, ClockIcon, UsdtIcon, PayeerIcon, PayPalIcon, VideoCameraIcon, LinkIcon, DevicePhoneMobileIcon, BriefcaseIcon, Squares2X2Icon } from './Icons';
import StatsBar from './StatsBar';

const categoryIcons: Record<TaskCategory, React.FC<{ className?: string }>> = {
  [TaskCategory.WATCH_VIDEO]: VideoCameraIcon,
  [TaskCategory.SHORTLINK]: LinkIcon,
  [TaskCategory.APPS_INSTALL]: DevicePhoneMobileIcon,
  [TaskCategory.JOB]: BriefcaseIcon,
};

const TasksPage: React.FC = () => {
    const { currentUser, tasks, submissions, withdrawalRequests } = useAppData();
    const [selectedCategory, setSelectedCategory] = useState<TaskCategory | 'all'>('all');

    if (!currentUser) return null;

    const completedTaskIds = useMemo(() => 
        new Set(submissions.filter(s => s.userId === currentUser.id && s.status !== SubmissionStatus.REJECTED).map(s => s.taskId)),
        [submissions, currentUser.id]
    );
    
    const availableTasks = tasks.filter(task => 
        !completedTaskIds.has(task.id) && 
        task.status === TaskStatus.ACTIVE &&
        task.creatorId !== currentUser.id
    );

    const groupedTasks = useMemo(() => {
        return availableTasks.reduce((acc, task) => {
        const category = task.category || TaskCategory.JOB;
        if (!acc[category]) {
            acc[category] = [];
        }
        acc[category].push(task);
        return acc;
        }, {} as Record<TaskCategory, Task[]>);
    }, [availableTasks]);

    const availableCategories = useMemo(() => 
        Object.keys(groupedTasks).sort() as TaskCategory[],
        [groupedTasks]
    );

    const userWithdrawalRequests = useMemo(() => 
        withdrawalRequests
        .filter(req => req.userId === currentUser.id)
        .sort((a, b) => b.requestedAt.getTime() - a.requestedAt.getTime()),
        [withdrawalRequests, currentUser.id]
    );
    
    const taskIdToCategoryMap = useMemo(() => new Map(tasks.map(t => [t.id, t.category])), [tasks]);

    return (
        <div>
            <StatsBar />
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-6">Available Tasks</h2>
            
            <div className="flex flex-wrap items-center gap-3 mb-6 border-b border-gray-200 dark:border-white/10 pb-4">
                <button 
                    onClick={() => setSelectedCategory('all')} 
                    className={`flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg transition-colors ${selectedCategory === 'all' ? 'bg-purple-600 text-white shadow-md' : 'bg-gray-200 dark:bg-gray-700/60 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-700'}`}
                >
                    <Squares2X2Icon className="h-5 w-5" />
                    <span>All</span>
                </button>
                {availableCategories.map(cat => {
                    const CategoryIcon = categoryIcons[cat];
                    return (
                        <button 
                            key={cat} 
                            onClick={() => setSelectedCategory(cat)} 
                            className={`flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg transition-colors ${selectedCategory === cat ? 'bg-purple-600 text-white shadow-md' : 'bg-gray-200 dark:bg-gray-700/60 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-700'}`}
                        >
                            <CategoryIcon className="h-5 w-5" />
                            <span>{cat}</span>
                        </button>
                    );
                })}
            </div>

            {availableTasks.length > 0 ? (
            <div className="space-y-10">
                {Object.entries(groupedTasks)
                 .filter(([category]) => selectedCategory === 'all' || category === selectedCategory)
                 .map(([category, tasksInCategory]) => {
                const CategoryIcon = categoryIcons[category as TaskCategory];
                const typedCategory = category as TaskCategory;

                const limitPeriod = new Date(Date.now() - TASK_LIMIT_RESET_HOURS * 60 * 60 * 1000);
                const completedInCategory = submissions.filter(s =>
                    s.userId === currentUser.id &&
                    s.submittedAt > limitPeriod &&
                    taskIdToCategoryMap.get(s.taskId) === typedCategory
                ).length;
                
                const categoryLimit = DAILY_TASK_LIMITS[typedCategory];
                const isCategoryLimitReached = completedInCategory >= categoryLimit;
                const progressPercentage = (completedInCategory / categoryLimit) * 100;

                return (
                    <div key={category}>
                    <div className="mb-4">
                        <div className="flex items-center gap-3 mb-2">
                        {CategoryIcon && <CategoryIcon className="h-7 w-7 text-purple-500 dark:text-purple-400" />}
                        <h3 className="text-2xl font-bold text-gray-800 dark:text-white">{category}</h3>
                        </div>
                        <div className="p-3 bg-gray-200/50 dark:bg-gray-800/50 border border-indigo-500/30 rounded-lg">
                            <div className="flex justify-between items-center text-sm mb-1">
                                <p className="text-indigo-600 dark:text-indigo-300">Tasks Completed (Resets every {TASK_LIMIT_RESET_HOURS} hours)</p>
                                <p className="font-semibold text-gray-800 dark:text-white">{completedInCategory} / {categoryLimit}</p>
                            </div>
                            <div className="w-full bg-gray-300 dark:bg-gray-700 rounded-full h-2.5">
                                <div className="bg-gradient-to-r from-purple-500 to-indigo-500 h-2.5 rounded-full" style={{ width: `${progressPercentage}%` }}></div>
                            </div>
                        </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {(tasksInCategory as Task[]).map(task => (
                        <TaskItem key={task.id} task={task} isLocked={isCategoryLimitReached} />
                        ))}
                    </div>
                    </div>
                );
                })}
            </div>
            ) : (
            <div className="text-center py-16 bg-white dark:bg-gray-800/50 rounded-lg">
                <h3 className="text-xl text-gray-500 dark:text-gray-400">No new tasks available.</h3>
                <p className="text-gray-600 dark:text-gray-500 mt-2">Check back later for more opportunities to earn!</p>
            </div>
            )}

            <div className="mt-12">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-6">Payment Methods</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                <div className="bg-white dark:bg-gray-800/50 border border-gray-200 dark:border-white/10 rounded-xl p-6 flex flex-col items-center justify-center transform hover:scale-105 transition-transform duration-300">
                    <UsdtIcon className="h-12 w-12 text-green-500 dark:text-green-400 mb-3" />
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white">USDT</h3>
                    <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">TRC-20 Network</p>
                </div>
                <div className="bg-white dark:bg-gray-800/50 border border-gray-200 dark:border-white/10 rounded-xl p-6 flex flex-col items-center justify-center transform hover:scale-105 transition-transform duration-300">
                    <PayPalIcon className="h-12 w-12 text-sky-500 dark:text-sky-400 mb-3" />
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white">PayPal</h3>
                    <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">To your email address</p>
                </div>
                <div className="bg-white dark:bg-gray-800/50 border border-gray-200 dark:border-white/10 rounded-xl p-6 flex flex-col items-center justify-center transform hover:scale-105 transition-transform duration-300">
                    <PayeerIcon className="h-12 w-12 text-blue-500 dark:text-blue-400 mb-3" />
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white">Payeer</h3>
                    <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">Direct to your account</p>
                </div>
            </div>
            </div>

            <div className="mt-12">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-6">Withdrawal History</h2>
            {userWithdrawalRequests.length > 0 ? (
                <div className="bg-white dark:bg-gray-800/50 border border-gray-200 dark:border-white/10 rounded-xl shadow-lg">
                <ul className="divide-y divide-gray-200 dark:divide-white/10">
                    {userWithdrawalRequests.map((request) => (
                    <li key={request.id} className="p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                        <div className="flex-grow">
                        <div className="flex items-center gap-3">
                            <span className="font-bold text-gray-900 dark:text-white text-lg">${request.amount.toFixed(2)}</span>
                            <span className="text-gray-500 dark:text-gray-400">to {request.method}</span>
                        </div>
                        <p className="text-sm text-gray-500 dark:text-gray-500 mt-1">Account: {request.accountDetails} &bull; Requested: {request.requestedAt.toLocaleDateString()}</p>
                        {request.status === 'pending' && <p className="text-xs text-yellow-600 dark:text-yellow-400/80 mt-1">Estimated processing time: 24-72 hours.</p>}
                        </div>
                        <div className="flex-shrink-0">
                        {request.status === 'pending' ? (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold text-yellow-800 dark:text-yellow-200 bg-yellow-200 dark:bg-yellow-600/50 rounded-full">
                            <ClockIcon className="h-4 w-4" />
                            Pending
                            </span>
                        ) : (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold text-green-800 dark:text-green-200 bg-green-200 dark:bg-green-600/50 rounded-full">
                            <CheckCircleIcon className="h-4 w-4" />
                            Completed
                            </span>
                        )}
                        </div>
                    </li>
                    ))}
                </ul>
                </div>
            ) : (
                <div className="text-center py-16 bg-white dark:bg-gray-800/50 rounded-lg">
                <h3 className="text-xl text-gray-500 dark:text-gray-400">No Withdrawal History</h3>
                <p className="text-gray-600 dark:text-gray-500 mt-2">You haven't made any withdrawal requests yet.</p>
                </div>
            )}
            </div>
        </div>
    );
};

export default TasksPage;