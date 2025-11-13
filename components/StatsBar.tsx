import React from 'react';
import { useAppData } from '../hooks/useAppData';
import { UsersIcon, SignalIcon, CurrencyDollarIcon } from './Icons';

const StatsBar: React.FC = () => {
    const { totalUsers, onlineUsers, totalWithdrawn } = useAppData();

    const stats = [
        {
            label: "Total Users",
            value: totalUsers.toLocaleString(),
            icon: UsersIcon,
            color: "text-purple-500 dark:text-purple-400",
            bg: "bg-purple-500/10",
        },
        {
            label: "Users Online",
            value: onlineUsers.toLocaleString(),
            icon: SignalIcon,
            color: "text-green-500 dark:text-green-400",
            bg: "bg-green-500/10",
        },
        {
            label: "Total Withdrawn",
            value: `$${totalWithdrawn.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
            icon: CurrencyDollarIcon,
            color: "text-indigo-500 dark:text-indigo-400",
            bg: "bg-indigo-500/10",
        }
    ];

    return (
        <div className="mb-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {stats.map((stat, index) => (
                <div key={index} className="bg-white dark:bg-gray-800/50 border border-gray-200 dark:border-white/10 rounded-xl p-6 flex items-center gap-6 shadow-lg hover:shadow-xl transition-shadow duration-300">
                    <div className={`flex-shrink-0 h-16 w-16 rounded-full flex items-center justify-center ${stat.bg}`}>
                        <stat.icon className={`h-8 w-8 ${stat.color}`} />
                    </div>
                    <div>
                        <p className="text-gray-500 dark:text-gray-400 text-sm font-medium">{stat.label}</p>
                        <p className="text-3xl font-bold text-gray-900 dark:text-white mt-1">{stat.value}</p>
                    </div>
                </div>
            ))}
        </div>
    );
};

export default StatsBar;