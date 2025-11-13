import React, { useState, useCallback } from 'react';
import { Task } from '../types';
import { useAppData } from '../hooks/useAppData';

interface SubmitProofModalProps {
  task: Task;
  onClose: () => void;
}

const SubmitProofModal: React.FC<SubmitProofModalProps> = ({ task, onClose }) => {
  const { user, submitProof } = useAppData();
  const [screenshot, setScreenshot] = useState<string | null>(null);
  const [error, setError] = useState<string>('');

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
    if (screenshot) {
      setError('');
      const result = await submitProof({
        userId: user.id,
        taskId: task.id,
        screenshot,
      });

      if (result.success) {
        onClose();
      } else {
        setError(result.message || 'An unexpected error occurred.');
      }
    } else {
      setError('Please upload a screenshot.');
    }
  };
  
  const stopPropagation = (e: React.MouseEvent) => e.stopPropagation();

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50" onClick={onClose}>
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl p-8 w-full max-w-md m-4 border border-gray-200 dark:border-white/10" onClick={stopPropagation}>
        <h2 className="text-2xl font-bold mb-2 text-gray-900 dark:text-white">Submit Proof for:</h2>
        <p className="text-purple-600 dark:text-purple-300 font-semibold mb-6">{task.title}</p>
        
        <div className="mb-6">
          <label htmlFor="screenshot" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Upload Screenshot</label>
          <input 
            type="file" 
            id="screenshot" 
            accept="image/*" 
            onChange={handleFileChange}
            className="block w-full text-sm text-gray-500 dark:text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-purple-600 file:text-white hover:file:bg-purple-700"
          />
          {error && <p className="text-red-500 dark:text-red-400 text-sm mt-2">{error}</p>}
        </div>

        {screenshot && (
          <div className="mb-6">
            <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Preview:</p>
            <img src={screenshot} alt="Screenshot Preview" className="max-h-48 w-auto rounded-md mx-auto" />
          </div>
        )}

        <div className="flex justify-end gap-4">
          <button onClick={onClose} className="px-4 py-2 rounded-lg bg-gray-500 hover:bg-gray-600 dark:bg-gray-600 dark:hover:bg-gray-700 text-white font-semibold transition">Cancel</button>
          <button onClick={handleSubmit} disabled={!screenshot} className="px-4 py-2 rounded-lg bg-green-500 hover:bg-green-600 text-white font-semibold transition disabled:bg-gray-400 dark:disabled:bg-gray-500 disabled:cursor-not-allowed">
            Submit
          </button>
        </div>
      </div>
    </div>
  );
};

export default SubmitProofModal;