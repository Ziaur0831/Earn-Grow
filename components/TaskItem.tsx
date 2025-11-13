import React, { useState } from 'react';
import { Task, TaskCategory } from '../types';
import { DollarIcon, CheckCircleIcon } from './Icons';
import { useAppData } from '../hooks/useAppData';

interface TaskItemProps {
  task: Task;
  isLocked: boolean;
}

interface ConfirmationModalProps {
  taskTitle: string;
  onConfirm: () => void;
  onClose: () => void;
  isAutomatic: boolean;
}

const ConfirmationModal: React.FC<ConfirmationModalProps> = ({ taskTitle, onConfirm, onClose, isAutomatic }) => {
  const stopPropagation = (e: React.MouseEvent) => e.stopPropagation();
  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50" onClick={onClose}>
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl p-8 w-full max-w-md m-4 border border-gray-200 dark:border-white/10" onClick={stopPropagation}>
        <h2 className="text-2xl font-bold mb-2 text-gray-900 dark:text-white">{isAutomatic ? 'Claim Reward Automatically' : 'Screenshot Required for Completion'}</h2>
        <p className="text-purple-600 dark:text-purple-300 font-semibold mb-4">{taskTitle}</p>
        <p className="text-gray-500 dark:text-gray-400 mb-6">
          {isAutomatic 
            ? "This task offers an instant reward. Clicking 'Start Task' will open the link and credit your account automatically. No proof is required."
            : "To complete this task and receive your reward, you must submit a screenshot as proof. Clicking 'Start Task' will open the link. Remember to come back here to upload your screenshot."}
        </p>
        <div className="flex justify-end gap-4">
          <button onClick={onClose} className="px-4 py-2 rounded-lg bg-gray-500 hover:bg-gray-600 dark:bg-gray-600 dark:hover:bg-gray-700 text-white font-semibold transition">Cancel</button>
          <button onClick={onConfirm} className="px-4 py-2 rounded-lg bg-purple-600 hover:bg-purple-700 text-white font-semibold transition">
            Start Task
          </button>
        </div>
      </div>
    </div>
  );
};


const TaskItem: React.FC<TaskItemProps> = ({ task, isLocked }) => {
  const [isConfirmationModalOpen, setIsConfirmationModalOpen] = useState(false);
  const [mode, setMode] = useState<'idle' | 'submitting' | 'submitted' | 'claimed'>('idle');
  const [screenshot, setScreenshot] = useState<string | null>(null);
  const [error, setError] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState(false);
  const { currentUser, submitProof, completeInstantTask } = useAppData();

  const isAutomatic = [TaskCategory.WATCH_VIDEO, TaskCategory.SHORTLINK].includes(task.category);

  const handleCompleteClick = () => {
    setIsConfirmationModalOpen(true);
  };

  const handleConfirmAndProceed = async () => {
    setIsConfirmationModalOpen(false);

    if (isAutomatic) {
      setIsProcessing(true);
      setError('');
      window.open(task.link, '_blank', 'noopener,noreferrer');
      // Add a small delay for better UX before the component disappears
      setTimeout(async () => {
          const result = await completeInstantTask(task.id);
          if (result.success) {
              setMode('claimed');
          } else {
              setError(result.message || 'An unexpected error occurred.');
              setIsProcessing(false);
          }
      }, 1000);
    } else {
      window.open(task.link, '_blank', 'noopener,noreferrer');
      setMode('submitting');
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) { // 2MB limit
          setError('File is too large. Max size is 2MB.');
          setScreenshot(null);
          return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setScreenshot(reader.result as string);
        setError('');
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async () => {
    if (isProcessing || !currentUser) return;

    if (screenshot) {
      setIsProcessing(true);
      setError('');
      
      const result = await submitProof({
        userId: currentUser.id,
        taskId: task.id,
        screenshot,
      });

      if (result.success) {
        setMode('submitted');
      } else {
        setMode('submitting');
        setError(result.message || 'An unexpected error occurred.');
      }
      setIsProcessing(false);
    } else {
      setError('Please upload a screenshot.');
    }
  };

  const handleCancel = () => {
    setMode('idle');
    setScreenshot(null);
    setError('');
  };


  return (
    <>
      <div className={`bg-white dark:bg-gray-800/50 border border-gray-200 dark:border-white/10 rounded-xl p-6 flex flex-col justify-between shadow-lg ${isLocked ? 'opacity-60' : 'hover:shadow-purple-500/10 dark:hover:shadow-purple-500/20 hover:border-purple-500/50'} transition-all duration-300`}>
        <div>
          <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">{task.title}</h3>
          <p className="text-gray-500 dark:text-gray-400 text-sm mb-4">{task.description}</p>
          <a href={task.link} target="_blank" rel="noopener noreferrer" className="text-indigo-500 dark:text-indigo-400 hover:text-indigo-600 dark:hover:text-indigo-300 text-sm truncate block">{task.link}</a>
        </div>
        
        {mode === 'idle' && (
          <div className="flex items-center justify-between mt-4">
            <div className="flex items-center gap-2 text-green-500 dark:text-green-400 font-bold text-lg">
              <DollarIcon className="h-6 w-6" />
              <span>{task.reward.toFixed(3)}</span>
            </div>
            <button
              onClick={handleCompleteClick}
              disabled={isLocked || isProcessing}
              className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 px-4 rounded-lg transition-all duration-300 transform hover:scale-105 disabled:bg-gray-400 dark:disabled:bg-gray-600 disabled:cursor-not-allowed disabled:transform-none"
            >
              {isProcessing ? 'Processing...' : isLocked ? 'Category Limit Reached' : (isAutomatic ? 'Start & Claim' : 'Complete Task')}
            </button>
          </div>
        )}
        
        {mode === 'submitting' && (
          <div className="mt-4 pt-4 border-t border-gray-200 dark:border-white/10 space-y-4">
            <div>
              <label htmlFor={`screenshot-${task.id}`} className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Upload Screenshot Proof</label>
              <input 
                type="file" 
                id={`screenshot-${task.id}`}
                accept="image/*" 
                onChange={handleFileChange}
                className="block w-full text-sm text-gray-500 dark:text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-purple-600 file:text-white hover:file:bg-purple-700"
              />
            </div>

            {screenshot && (
              <div>
                <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Preview:</p>
                <img src={screenshot} alt="Screenshot Preview" className="max-h-32 w-auto rounded-md border border-gray-200 dark:border-white/10" />
              </div>
            )}

            {error && <p className="text-red-500 dark:text-red-400 text-sm">{error}</p>}

            <div className="flex justify-end gap-2">
              <button onClick={handleCancel} className="px-4 py-2 rounded-lg bg-gray-500 hover:bg-gray-600 dark:bg-gray-600 dark:hover:bg-gray-700 text-white font-semibold transition text-sm">Cancel</button>
              <button onClick={handleSubmit} disabled={!screenshot || isProcessing} className="px-4 py-2 rounded-lg bg-green-500 hover:bg-green-600 text-white font-semibold transition disabled:bg-gray-400 dark:disabled:bg-gray-500 disabled:cursor-not-allowed text-sm">
                {isProcessing ? 'Submitting...' : 'Submit Proof'}
              </button>
            </div>
          </div>
        )}

        {mode === 'submitted' && (
          <div className="flex flex-col items-center justify-center mt-4 pt-4 border-t border-gray-200 dark:border-white/10 min-h-[148px]">
              <CheckCircleIcon className="h-12 w-12 text-green-500 mb-3" />
              <p className="font-semibold text-lg text-gray-800 dark:text-white">Proof Submitted!</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">Awaiting admin approval.</p>
          </div>
        )}

        {mode === 'claimed' && (
            <div className="flex flex-col items-center justify-center mt-4 pt-4 border-t border-gray-200 dark:border-white/10 min-h-[148px]">
                <CheckCircleIcon className="h-12 w-12 text-green-500 mb-3" />
                <p className="font-semibold text-lg text-gray-800 dark:text-white">Reward Claimed!</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">Your balance has been updated.</p>
            </div>
        )}

        {error && mode === 'idle' && <p className="text-red-500 dark:text-red-400 text-sm mt-2 text-center">{error}</p>}
      </div>

      {isConfirmationModalOpen && (
        <ConfirmationModal 
          taskTitle={task.title}
          onClose={() => setIsConfirmationModalOpen(false)}
          onConfirm={handleConfirmAndProceed}
          isAutomatic={isAutomatic}
        />
      )}
    </>
  );
};

export default TaskItem;