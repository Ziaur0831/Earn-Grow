import React, { useState } from 'react';
import { useAppData } from '../hooks/useAppData';
import { ArrowLeftIcon, ClipboardDocumentIcon, CheckCircleIcon } from './Icons';

interface ReferralsPageProps {
  onBack: () => void;
}

const ReferralsPage: React.FC<ReferralsPageProps> = ({ onBack }) => {
  const { currentUser, referredUsers } = useAppData();
  const [copied, setCopied] = useState(false);

  if (!currentUser) return null;

  const referralLink = `https://earnandgrow.com/register?ref=${currentUser.referralCode}`;

  const handleCopy = () => {
    navigator.clipboard.writeText(referralLink).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <div>
      <button onClick={onBack} className="flex items-center gap-2 text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-white font-semibold mb-6 transition-colors">
        <ArrowLeftIcon className="h-5 w-5" />
        Back to Dashboard
      </button>

      <div className="space-y-8">
        {/* Referral Link Section */}
        <div className="bg-white dark:bg-gray-800/50 border border-gray-200 dark:border-white/10 rounded-xl p-8 text-center">
          <h2 className="text-3xl font-bold mb-2 text-gray-900 dark:text-white">Invite Friends, Earn More!</h2>
          <p className="text-gray-500 dark:text-gray-400 mb-6 max-w-2xl mx-auto">
            Share your unique referral link with friends. You'll earn a commission on their earnings for life!
          </p>
          <div className="max-w-xl mx-auto">
            <label htmlFor="referral-link" className="sr-only">Your Referral Link</label>
            <div className="relative">
              <input
                id="referral-link"
                type="text"
                readOnly
                value={referralLink}
                className="w-full bg-gray-100 dark:bg-gray-700/50 border-gray-300 dark:border-gray-600 rounded-lg shadow-sm py-3 pl-4 pr-32 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
              />
              <button
                onClick={handleCopy}
                className="absolute inset-y-0 right-0 flex items-center gap-2 px-4 font-semibold text-white bg-purple-600 hover:bg-purple-700 rounded-r-lg transition-colors"
              >
                {copied ? <CheckCircleIcon className="h-5 w-5" /> : <ClipboardDocumentIcon className="h-5 w-5" />}
                <span>{copied ? 'Copied!' : 'Copy'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Stats Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white dark:bg-gray-800/50 border border-gray-200 dark:border-white/10 rounded-xl p-6">
                <h3 className="font-semibold text-gray-900 dark:text-white">Total Referrals</h3>
                <p className="text-4xl font-bold text-purple-600 dark:text-purple-400 mt-2">{referredUsers.length}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Users who signed up using your link.</p>
            </div>
            <div className="bg-white dark:bg-gray-800/50 border border-gray-200 dark:border-white/10 rounded-xl p-6">
                <h3 className="font-semibold text-gray-900 dark:text-white">Referral Commission</h3>
                <p className="text-4xl font-bold text-green-500 dark:text-green-400 mt-2">10%</p>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Earn this percentage of their task earnings, for life.</p>
            </div>
        </div>

        {/* Referred Users List */}
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Your Referred Users</h2>
          {referredUsers.length > 0 ? (
            <div className="bg-white dark:bg-gray-800/50 border border-gray-200 dark:border-white/10 rounded-xl shadow-lg">
              <ul className="divide-y divide-gray-200 dark:divide-white/10">
                {referredUsers.map((user) => (
                  <li key={user.id} className="p-4 flex justify-between items-center">
                    <div>
                      <p className="font-semibold text-gray-800 dark:text-white">{user.name}</p>
                      <p className="text-sm text-gray-500 dark:text-gray-400">Joined on {user.joinDate.toLocaleDateString()}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <div className="text-center py-16 bg-white dark:bg-gray-800/50 rounded-lg">
              <h3 className="text-xl text-gray-500 dark:text-gray-400">No referrals yet.</h3>
              <p className="text-gray-600 dark:text-gray-500 mt-2">Share your link to start earning from referrals!</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ReferralsPage;