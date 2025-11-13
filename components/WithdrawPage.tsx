import React, { useState } from 'react';
import { useForm, SubmitHandler } from 'react-hook-form';
import { useAppData } from '../hooks/useAppData';
import { WithdrawalMethod } from '../types';
import { CheckCircleIcon, ArrowLeftIcon } from './Icons';

interface WithdrawFormData {
  amount: number;
  method: WithdrawalMethod;
  accountDetails: string;
}

interface WithdrawPageProps {
  onBack: () => void;
}

const WithdrawPage: React.FC<WithdrawPageProps> = ({ onBack }) => {
  const { currentUser, requestWithdrawal } = useAppData();
  const { register, handleSubmit, watch, formState: { errors } } = useForm<WithdrawFormData>({ defaultValues: { method: WithdrawalMethod.USDT } });
  const [isSuccess, setIsSuccess] = useState(false);
  const watchMethod = watch("method");

  if (!currentUser) return null;

  const onSubmit: SubmitHandler<WithdrawFormData> = data => {
    requestWithdrawal({
        ...data,
        amount: Number(data.amount)
    });
    setIsSuccess(true);
  };

  if (isSuccess) {
    return (
      <div className="bg-white dark:bg-gray-800/50 border border-gray-200 dark:border-white/10 rounded-xl p-8 max-w-2xl mx-auto text-center">
        <CheckCircleIcon className="h-16 w-16 text-green-500 dark:text-green-400 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Request Submitted!</h2>
        <div className="text-gray-500 dark:text-gray-400 mb-6">
          <p>Your withdrawal request has been received. Please allow 24-72 hours for processing.</p>
          <p className="mt-2">Withdrawal request pathanur por ata admin review kore 24 to 72 ghontar moddhe paid korbe.</p>
        </div>
        <button onClick={onBack} className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-2.5 px-4 rounded-lg transition-all duration-300">
            Back to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div>
        <button onClick={onBack} className="flex items-center gap-2 text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-white font-semibold mb-6 transition-colors">
            <ArrowLeftIcon className="h-5 w-5" />
            Back to Dashboard
        </button>
        <div className="bg-white dark:bg-gray-800/50 border border-gray-200 dark:border-white/10 rounded-xl p-8 max-w-2xl mx-auto">
            <h2 className="text-3xl font-bold mb-2 text-gray-900 dark:text-white">Request Withdrawal</h2>
            <p className="text-gray-500 dark:text-gray-400 mb-6">Current Balance: <span className="font-bold text-green-500 dark:text-green-400">${currentUser.balance.toFixed(2)}</span></p>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
                <label htmlFor="amount" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Amount ($)</label>
                <input 
                {...register('amount', { 
                    required: "Amount is required", 
                    valueAsNumber: true,
                    min: { value: 10, message: "Minimum withdrawal is $10" },
                    max: { value: currentUser.balance, message: "Amount exceeds your balance" }
                })} 
                id="amount" 
                type="number" 
                step="0.01" 
                className="mt-1 block w-full bg-gray-100 dark:bg-gray-700 border-gray-300 dark:border-gray-600 rounded-md shadow-sm py-2 px-3 text-gray-900 dark:text-white focus:outline-none focus:ring-purple-500 focus:border-purple-500"
                />
                {errors.amount && <span className="text-red-500 dark:text-red-400 text-sm mt-1">{errors.amount.message}</span>}
            </div>

            <div>
                <span className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Method</span>
                <div className="grid grid-cols-3 gap-2">
                    {Object.values(WithdrawalMethod).map((method) => (
                        <label key={method} className={`flex items-center justify-center gap-2 cursor-pointer p-2 rounded-lg border-2 transition-all ${watchMethod === method ? 'bg-purple-500/10 dark:bg-purple-600/20 border-purple-500' : 'bg-gray-100 dark:bg-gray-700/50 border-gray-300 dark:border-gray-600'}`}>
                            <input {...register('method')} type="radio" value={method} className="h-4 w-4 text-purple-600 bg-gray-700 border-gray-600 focus:ring-purple-500 sr-only" />
                            <span className="text-gray-800 dark:text-white font-semibold text-sm">{method}</span>
                        </label>
                    ))}
                </div>
            </div>
            
            <div>
                <label htmlFor="accountDetails" className="block text-sm font-medium text-gray-700 dark:text-gray-300">{watchMethod} Account</label>
                <input 
                {...register('accountDetails', { required: "Account details are required" })} 
                id="accountDetails" 
                placeholder={
                    watchMethod === WithdrawalMethod.PAYPAL ? 'your.email@example.com' 
                    : watchMethod === WithdrawalMethod.PAYEER ? 'P123456789'
                    : 'Your TRC-20 Address'
                }
                className="mt-1 block w-full bg-gray-100 dark:bg-gray-700 border-gray-300 dark:border-gray-600 rounded-md shadow-sm py-2 px-3 text-gray-900 dark:text-white focus:outline-none focus:ring-purple-500 focus:border-purple-500"
                />
                {errors.accountDetails && <span className="text-red-500 dark:text-red-400 text-sm mt-1">{errors.accountDetails.message}</span>}
            </div>

            <div className="pt-4">
                 <div className="text-right text-xs text-gray-500 dark:text-gray-500 mb-4">
                    <p>Please allow 24-72 hours for processing.</p>
                    <p className="mt-1">Withdrawal request pathanur por ata admin review kore 24 to 72 ghontar moddhe paid korbe.</p>
                 </div>
                <div className="flex justify-end gap-4">
                <button type="submit" className="px-4 py-2 rounded-lg bg-green-500 hover:bg-green-600 text-white font-semibold transition">
                    Submit Request
                </button>
                </div>
            </div>
            </form>
        </div>
    </div>
  );
};

export default WithdrawPage;