import React, { useState, useMemo, useEffect } from 'react';
import { useForm, SubmitHandler } from 'react-hook-form';
import { useAppData } from '../hooks/useAppData';
import { Submission, SubmissionStatus, Task, WithdrawalRequest, TaskStatus, TaskCategory } from '../types';
import { CheckCircleIcon, XCircleIcon, ClockIcon, PauseIcon, PlayIcon, ArchiveBoxXMarkIcon, PencilIcon, InfoIcon, ClipboardDocumentIcon } from './Icons';

interface TaskFormData {
  title: string;
  description: string;
  link: string;
  reward: number;
  category: TaskCategory;
}

const SubmissionReviewItem: React.FC<{
  submission: Submission;
  task?: Task;
  onApprove: (id: string) => void;
  onReject: (id: string) => void;
}> = ({ submission, task, onApprove, onReject }) => {
  return (
    <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-lg flex flex-col md:flex-row gap-4 items-start">
      <img src={submission.screenshot} alt="Submission Screenshot" className="w-full md:w-48 h-auto rounded-md object-cover" />
      <div className="flex-grow">
        <h4 className="font-bold text-lg text-purple-600 dark:text-purple-300">{task?.title || 'Unknown Task'}</h4>
        <p className="text-sm text-gray-500 dark:text-gray-400">User ID: {submission.userId}</p>
        <p className="text-sm text-gray-500 dark:text-gray-400">Submitted: {submission.submittedAt.toLocaleString()}</p>
        <p className="font-semibold text-green-600 dark:text-green-400 mt-1">Reward: ${task?.reward.toFixed(3)}</p>
      </div>
      <div className="flex gap-2 self-start md:self-center">
        <button title="Approve Submission" onClick={() => onApprove(submission.id)} className="bg-green-500 hover:bg-green-600 text-white p-2 rounded-full transition-transform transform hover:scale-110"><CheckCircleIcon className="h-6 w-6" /></button>
        <button title="Reject Submission" onClick={() => onReject(submission.id)} className="bg-red-500 hover:bg-red-600 text-white p-2 rounded-full transition-transform transform hover:scale-110"><XCircleIcon className="h-6 w-6" /></button>
      </div>
    </div>
  );
};


const AdminDashboard: React.FC = () => {
  const { register, handleSubmit, reset, formState: { errors } } = useForm<TaskFormData>({
    defaultValues: {
      title: '',
      description: '',
      link: '',
      reward: 10,
      category: TaskCategory.JOB,
    },
  });
  const { register: registerEdit, handleSubmit: handleSubmitEdit, reset: resetEdit, formState: { errors: errorsEdit } } = useForm<TaskFormData>();

  const { tasks, submissions, createTask, approveSubmission, rejectSubmission, withdrawalRequests, processWithdrawal, updateTaskStatus, updateTask } = useAppData();
  const [requestToProcess, setRequestToProcess] = useState<WithdrawalRequest | null>(null);
  const [taskFilter, setTaskFilter] = useState<'all' | TaskStatus>('all');
  const [taskToEdit, setTaskToEdit] = useState<Task | null>(null);
  const [showToast, setShowToast] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);


  useEffect(() => {
    if (taskToEdit) {
      resetEdit({
        title: taskToEdit.title,
        description: taskToEdit.description,
        link: taskToEdit.link,
        reward: taskToEdit.reward,
        category: taskToEdit.category,
      });
    }
  }, [taskToEdit, resetEdit]);

  const onSubmit: SubmitHandler<TaskFormData> = data => {
    createTask({ ...data, reward: Number(data.reward) });
    reset();
  };

  const onSubmitEdit: SubmitHandler<TaskFormData> = data => {
    if (taskToEdit) {
      updateTask(taskToEdit.id, { ...data, reward: Number(data.reward) });
      setTaskToEdit(null);
    }
  };

  const handleConfirmProcess = () => {
    if (requestToProcess) {
      processWithdrawal(requestToProcess.id);
      setRequestToProcess(null);
    }
  };

  const pendingSubmissions = useMemo(() => 
    submissions.filter(s => s.status === SubmissionStatus.PENDING), 
    [submissions]
  );

  useEffect(() => {
    if (pendingSubmissions.length > 0) {
      setShowToast(true);
      const timer = setTimeout(() => setShowToast(false), 6000); // Auto-hide after 6 seconds
      return () => clearTimeout(timer);
    }
  }, []); // Run only on mount to notify admin upon viewing the dashboard.

  const pendingWithdrawals = useMemo(() =>
    withdrawalRequests.filter(w => w.status === 'pending'),
    [withdrawalRequests]
  );

  const filteredTasks = useMemo(() => {
    const sortedTasks = [...tasks].sort((a,b) => a.title.localeCompare(b.title));
    if (taskFilter === 'all') {
      return sortedTasks;
    }
    return sortedTasks.filter(task => task.status === taskFilter);
  }, [tasks, taskFilter]);

  const handleCopyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000); // Reset after 2 seconds
    }, (err) => {
      console.error('Could not copy text: ', err);
    });
  };

  const getFilterButtonClass = (filter: 'all' | TaskStatus) => {
    const base = 'px-4 py-2 text-sm font-semibold rounded-lg transition-all transform hover:scale-105 text-center';
    const isActive = taskFilter === filter;
    
    const activeClasses: Record<'all' | TaskStatus, string> = {
        'all': 'bg-purple-600 text-white shadow-lg shadow-purple-500/20',
        [TaskStatus.ACTIVE]: 'bg-green-500 text-white shadow-lg shadow-green-500/20',
        [TaskStatus.PAUSED]: 'bg-yellow-500 text-white shadow-lg shadow-yellow-500/20',
        [TaskStatus.COMPLETED]: 'bg-gray-500 text-white shadow-lg shadow-gray-500/20',
    };
    
    const inactiveClass = 'bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300';
    
    return `${base} ${isActive ? activeClasses[filter] : inactiveClass}`;
};


  return (
    <>
      {showToast && (
          <div className="fixed top-24 right-4 z-50 w-full max-w-sm animate-slide-in-from-right">
              <div className="bg-gray-100/80 dark:bg-gray-800/80 backdrop-blur-sm border border-purple-500/50 text-gray-800 dark:text-white p-4 rounded-lg shadow-2xl shadow-purple-500/20 flex items-start gap-3">
                  <div className="flex-shrink-0 pt-0.5">
                      <InfoIcon className="h-6 w-6 text-purple-500 dark:text-purple-400" />
                  </div>
                  <div className="flex-grow">
                      <p className="font-bold">Pending Submissions</p>
                      <p className="text-sm text-gray-600 dark:text-gray-300">
                      You have {pendingSubmissions.length} submission{pendingSubmissions.length > 1 ? 's' : ''} awaiting review.
                      </p>
                  </div>
                  <div className="flex-shrink-0 -mt-1 -mr-1">
                      <button onClick={() => setShowToast(false)} className="p-1.5 rounded-full text-gray-500 dark:text-gray-400 hover:bg-gray-300 dark:hover:bg-gray-700 hover:text-gray-800 dark:hover:text-white transition">
                      <span className="sr-only">Close</span>
                      <XCircleIcon className="h-5 w-5" />
                      </button>
                  </div>
              </div>
          </div>
      )}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 space-y-8">
          <div className="bg-white dark:bg-gray-800/50 p-6 rounded-xl shadow-2xl border border-gray-200 dark:border-white/10">
            <h3 className="text-2xl font-bold mb-4 bg-gradient-to-r from-purple-400 to-indigo-400 text-transparent bg-clip-text">Create New Task</h3>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div>
                <label htmlFor="title" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Title</label>
                <input {...register('title', { required: true })} id="title" className="mt-1 block w-full bg-gray-100 dark:bg-gray-700 border-gray-300 dark:border-gray-600 rounded-md shadow-sm py-2 px-3 text-gray-900 dark:text-white focus:outline-none focus:ring-purple-500 focus:border-purple-500" />
                {errors.title && <span className="text-red-500 dark:text-red-400 text-sm">This field is required</span>}
              </div>
              <div>
                <label htmlFor="description" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Description</label>
                <textarea {...register('description', { required: true })} id="description" rows={3} className="mt-1 block w-full bg-gray-100 dark:bg-gray-700 border-gray-300 dark:border-gray-600 rounded-md shadow-sm py-2 px-3 text-gray-900 dark:text-white focus:outline-none focus:ring-purple-500 focus:border-purple-500"></textarea>
                {errors.description && <span className="text-red-500 dark:text-red-400 text-sm">This field is required</span>}
              </div>
              <div>
                <label htmlFor="link" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Link URL</label>
                <input {...register('link', { required: true })} id="link" className="mt-1 block w-full bg-gray-100 dark:bg-gray-700 border-gray-300 dark:border-gray-600 rounded-md shadow-sm py-2 px-3 text-gray-900 dark:text-white focus:outline-none focus:ring-purple-500 focus:border-purple-500" />
                {errors.link && <span className="text-red-500 dark:text-red-400 text-sm">This field is required</span>}
              </div>
              <div>
                <label htmlFor="reward" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Reward ($)</label>
                <input {...register('reward', { required: true, valueAsNumber: true, min: 0.001 })} id="reward" type="number" step="0.001" className="mt-1 block w-full bg-gray-100 dark:bg-gray-700 border-gray-300 dark:border-gray-600 rounded-md shadow-sm py-2 px-3 text-gray-900 dark:text-white focus:outline-none focus:ring-purple-500 focus:border-purple-500" />
                {errors.reward && <span className="text-red-500 dark:text-red-400 text-sm">Please enter a valid reward</span>}
              </div>
              <div>
                <label htmlFor="category" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Category</label>
                <select {...register('category', { required: true })} id="category" className="mt-1 block w-full bg-gray-100 dark:bg-gray-700 border-gray-300 dark:border-gray-600 rounded-md shadow-sm py-2 px-3 text-gray-900 dark:text-white focus:outline-none focus:ring-purple-500 focus:border-purple-500">
                  {Object.values(TaskCategory).map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
                {errors.category && <span className="text-red-500 dark:text-red-400 text-sm">This field is required</span>}
              </div>
              <button type="submit" className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-2.5 px-4 rounded-lg transition-all duration-300 transform hover:scale-105">
                Publish Task
              </button>
            </form>
          </div>

          <div className="bg-white dark:bg-gray-800/50 p-6 rounded-xl shadow-2xl border border-gray-200 dark:border-white/10">
            <h3 className="text-2xl font-bold mb-4 bg-gradient-to-r from-blue-400 to-cyan-400 text-transparent bg-clip-text">Manage Tasks</h3>
            
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
                <button onClick={() => setTaskFilter('all')} className={getFilterButtonClass('all')}>All</button>
                <button onClick={() => setTaskFilter(TaskStatus.ACTIVE)} className={getFilterButtonClass(TaskStatus.ACTIVE)}>Active</button>
                <button onClick={() => setTaskFilter(TaskStatus.PAUSED)} className={getFilterButtonClass(TaskStatus.PAUSED)}>Paused</button>
                <button onClick={() => setTaskFilter(TaskStatus.COMPLETED)} className={getFilterButtonClass(TaskStatus.COMPLETED)}>Completed</button>
            </div>
            
            <div className="space-y-3 max-h-[calc(40vh-40px)] overflow-y-auto pr-2">
              {tasks.length > 0 ? (
                filteredTasks.length > 0 ? (
                    filteredTasks.map(task => (
                    <div key={task.id} className="bg-gray-100 dark:bg-gray-800 p-3 rounded-lg flex justify-between items-center">
                        <div>
                          <p className="font-semibold text-gray-800 dark:text-white truncate w-32" title={task.title}>{task.title}</p>
                          <p className="text-xs text-purple-500 dark:text-purple-400">{task.category}</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                              Status:
                              <span className={`font-bold ${
                                  task.status === TaskStatus.ACTIVE ? 'text-green-500 dark:text-green-400' :
                                  task.status === TaskStatus.PAUSED ? 'text-yellow-500 dark:text-yellow-400' : 'text-gray-500 dark:text-gray-500'
                              }`}> {task.status.charAt(0).toUpperCase() + task.status.slice(1)}</span>
                          </p>
                        </div>
                        <div className="flex gap-2">
                          <button title="Edit Task" onClick={() => setTaskToEdit(task)} className="p-2 text-blue-200 bg-blue-600/50 rounded-md hover:bg-blue-600 transition"><PencilIcon className="h-4 w-4"/></button>
                          {task.status === TaskStatus.ACTIVE && (
                              <button title="Pause Task" onClick={() => updateTaskStatus(task.id, TaskStatus.PAUSED)} className="p-2 text-yellow-200 bg-yellow-600/50 rounded-md hover:bg-yellow-600 transition"><PauseIcon className="h-4 w-4"/></button>
                          )}
                          {task.status === TaskStatus.PAUSED && (
                              <button title="Activate Task" onClick={() => updateTaskStatus(task.id, TaskStatus.ACTIVE)} className="p-2 text-green-200 bg-green-600/50 rounded-md hover:bg-green-600 transition"><PlayIcon className="h-4 w-4"/></button>
                          )}
                          {task.status !== TaskStatus.COMPLETED && (
                              <button title="Mark as Completed" onClick={() => updateTaskStatus(task.id, TaskStatus.COMPLETED)} className="p-2 text-gray-200 bg-gray-600/50 rounded-md hover:bg-gray-600 transition"><ArchiveBoxXMarkIcon className="h-4 w-4"/></button>
                          )}
                        </div>
                    </div>
                    ))
                ) : (
                    <div className="text-center py-10">
                        <p className="text-gray-500 dark:text-gray-400">No tasks match the current filter.</p>
                    </div>
                )
              ) : (
                 <div className="text-center py-10">
                    <p className="text-gray-500 dark:text-gray-400 mt-3">No tasks created yet.</p>
                 </div>
              )}
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800/50 p-6 rounded-xl shadow-2xl border border-gray-200 dark:border-white/10">
            <h3 className="text-2xl font-bold mb-4 bg-gradient-to-r from-green-400 to-teal-400 text-transparent bg-clip-text">Process Withdrawals</h3>
            <div className="space-y-4 max-h-[40vh] overflow-y-auto pr-2">
              {pendingWithdrawals.length > 0 ? (
                pendingWithdrawals.map(req => (
                  <div key={req.id} className="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg shadow-lg">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-bold text-lg text-gray-900 dark:text-white">${req.amount.toFixed(2)}</p>
                        <div className="text-sm text-gray-500 dark:text-gray-400 flex items-center gap-2">
                            <span>To: {req.method} - {req.accountDetails}</span>
                            <button
                                title="Copy account details"
                                onClick={() => handleCopyToClipboard(req.accountDetails, req.id)}
                                className="p-1 rounded-md text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700 hover:text-gray-600 dark:hover:text-gray-200"
                            >
                                {copiedId === req.id ? <CheckCircleIcon className="h-4 w-4 text-green-500"/> : <ClipboardDocumentIcon className="h-4 w-4"/>}
                            </button>
                        </div>
                        <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">User: {req.userId} | On: {req.requestedAt.toLocaleDateString()}</p>
                      </div>
                      <button 
                        title="Process Withdrawal"
                        onClick={() => setRequestToProcess(req)}
                        className="bg-green-500 hover:bg-green-600 text-white font-bold py-2 px-3 rounded-lg transition-transform transform hover:scale-105 text-sm inline-flex items-center gap-2"
                      >
                        <CheckCircleIcon className="h-5 w-5" />
                        <span>Mark as Paid</span>
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-10">
                  <CheckCircleIcon className="h-10 w-10 mx-auto text-gray-400 dark:text-gray-500"/>
                  <p className="text-gray-500 dark:text-gray-400 mt-3">No pending withdrawals.</p>
                </div>
              )}
            </div>
          </div>
        </div>
        
        <div className="lg:col-span-2">
          <div className="flex items-center gap-3 mb-4">
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white">Review Submissions</h3>
            {pendingSubmissions.length > 0 && (
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-purple-600 text-sm font-bold text-white shadow-lg shadow-purple-500/30 animate-pulse">
                {pendingSubmissions.length}
              </span>
            )}
          </div>
          <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-2">
            {pendingSubmissions.length > 0 ? (
              pendingSubmissions.map(sub => (
                <SubmissionReviewItem 
                  key={sub.id} 
                  submission={sub} 
                  task={tasks.find(t => t.id === sub.taskId)}
                  onApprove={approveSubmission}
                  onReject={rejectSubmission}
                />
              ))
            ) : (
              <div className="text-center py-16 bg-white dark:bg-gray-800/50 rounded-lg">
                <ClockIcon className="h-12 w-12 mx-auto text-gray-400 dark:text-gray-500"/>
                <h3 className="text-xl text-gray-500 dark:text-gray-400 mt-4">No pending submissions.</h3>
                <p className="text-gray-600 dark:text-gray-500 mt-2">All caught up!</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {requestToProcess && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50" onClick={() => setRequestToProcess(null)}>
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl p-8 w-full max-w-md m-4 border border-gray-200 dark:border-white/10" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-2xl font-bold mb-2 text-gray-900 dark:text-white">Confirm Payout</h2>
            <p className="text-gray-500 dark:text-gray-400 mb-6">Please confirm that you have sent the payment before marking this withdrawal as completed. This action cannot be undone.</p>
            
            <div className="bg-gray-100 dark:bg-gray-900/50 p-4 rounded-lg mb-6 text-left">
              <p className="text-sm text-gray-500 dark:text-gray-400">Amount: <span className="font-semibold text-green-600 dark:text-green-400 text-base">${requestToProcess.amount.toFixed(2)}</span></p>
              <p className="text-sm text-gray-500 dark:text-gray-400">Method: <span className="font-semibold text-gray-800 dark:text-white text-base">{requestToProcess.method}</span></p>
              <div className="text-sm text-gray-500 dark:text-gray-400 flex items-center gap-2">
                <span>To Account: <span className="font-semibold text-gray-800 dark:text-white text-base">{requestToProcess.accountDetails}</span></span>
                <button
                    type="button"
                    title="Copy account details"
                    onClick={() => handleCopyToClipboard(requestToProcess.accountDetails, requestToProcess.id)}
                    className="p-1 rounded-md text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700 hover:text-gray-600 dark:hover:text-gray-200"
                >
                    {copiedId === requestToProcess.id ? <CheckCircleIcon className="h-4 w-4 text-green-500"/> : <ClipboardDocumentIcon className="h-4 w-4"/>}
                </button>
              </div>
               <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">User ID: <span className="font-semibold text-gray-800 dark:text-white text-base">{requestToProcess.userId}</span></p>
            </div>

            <div className="flex justify-end gap-4">
              <button onClick={() => setRequestToProcess(null)} className="px-4 py-2 rounded-lg bg-gray-500 hover:bg-gray-600 dark:bg-gray-600 dark:hover:bg-gray-700 text-white font-semibold transition">Cancel</button>
              <button title="Confirm payment has been sent" onClick={handleConfirmProcess} className="px-4 py-2 rounded-lg bg-green-500 hover:bg-green-600 text-white font-semibold transition inline-flex items-center gap-2">
                <CheckCircleIcon className="h-5 w-5" />
                Yes, I've Paid
              </button>
            </div>
          </div>
        </div>
      )}

      {taskToEdit && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50" onClick={() => setTaskToEdit(null)}>
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl p-8 w-full max-w-lg m-4 border border-gray-200 dark:border-white/10" onClick={(e) => e.stopPropagation()}>
                <h2 className="text-2xl font-bold mb-4 text-gray-900 dark:text-white">Edit Task</h2>
                <form onSubmit={handleSubmitEdit(onSubmitEdit)} className="space-y-4">
                    <div>
                        <label htmlFor="edit-title" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Title</label>
                        <input {...registerEdit('title', { required: true })} id="edit-title" className="mt-1 block w-full bg-gray-100 dark:bg-gray-700 border-gray-300 dark:border-gray-600 rounded-md shadow-sm py-2 px-3 text-gray-900 dark:text-white focus:outline-none focus:ring-purple-500 focus:border-purple-500" />
                        {errorsEdit.title && <span className="text-red-500 dark:text-red-400 text-sm">This field is required</span>}
                    </div>
                    <div>
                        <label htmlFor="edit-description" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Description</label>
                        <textarea {...registerEdit('description', { required: true })} id="edit-description" rows={3} className="mt-1 block w-full bg-gray-100 dark:bg-gray-700 border-gray-300 dark:border-gray-600 rounded-md shadow-sm py-2 px-3 text-gray-900 dark:text-white focus:outline-none focus:ring-purple-500 focus:border-purple-500"></textarea>
                        {errorsEdit.description && <span className="text-red-500 dark:text-red-400 text-sm">This field is required</span>}
                    </div>
                    <div>
                        <label htmlFor="edit-link" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Link URL</label>
                        <input {...registerEdit('link', { required: true })} id="edit-link" className="mt-1 block w-full bg-gray-100 dark:bg-gray-700 border-gray-300 dark:border-gray-600 rounded-md shadow-sm py-2 px-3 text-gray-900 dark:text-white focus:outline-none focus:ring-purple-500 focus:border-purple-500" />
                        {errorsEdit.link && <span className="text-red-500 dark:text-red-400 text-sm">This field is required</span>}
                    </div>
                    <div>
                        <label htmlFor="edit-reward" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Reward ($)</label>
                        <input {...registerEdit('reward', { required: true, valueAsNumber: true, min: 0.001 })} id="edit-reward" type="number" step="0.001" className="mt-1 block w-full bg-gray-100 dark:bg-gray-700 border-gray-300 dark:border-gray-600 rounded-md shadow-sm py-2 px-3 text-gray-900 dark:text-white focus:outline-none focus:ring-purple-500 focus:border-purple-500" />
                        {errorsEdit.reward && <span className="text-red-500 dark:text-red-400 text-sm">Please enter a valid reward</span>}
                    </div>
                    <div>
                        <label htmlFor="edit-category" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Category</label>
                        <select {...registerEdit('category', { required: true })} id="edit-category" className="mt-1 block w-full bg-gray-100 dark:bg-gray-700 border-gray-300 dark:border-gray-600 rounded-md shadow-sm py-2 px-3 text-gray-900 dark:text-white focus:outline-none focus:ring-purple-500 focus:border-purple-500">
                            {Object.values(TaskCategory).map(cat => (
                            <option key={cat} value={cat}>{cat}</option>
                            ))}
                        </select>
                        {errorsEdit.category && <span className="text-red-500 dark:text-red-400 text-sm">This field is required</span>}
                    </div>
                    <div className="flex justify-end gap-4 pt-4">
                        <button type="button" onClick={() => setTaskToEdit(null)} className="px-4 py-2 rounded-lg bg-gray-500 hover:bg-gray-600 dark:bg-gray-600 dark:hover:bg-gray-700 text-white font-semibold transition">Cancel</button>
                        <button type="submit" className="px-4 py-2 rounded-lg bg-purple-600 hover:bg-purple-700 text-white font-semibold transition">Save Changes</button>
                    </div>
                </form>
            </div>
        </div>
      )}
    </>
  );
};

export default AdminDashboard;
