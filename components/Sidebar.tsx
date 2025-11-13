import React from 'react';
import { useAppData } from '../hooks/useAppData';
import { Squares2X2Icon, BanknotesIcon, MegaphoneIcon, UsersIcon } from './Icons';

const Sidebar: React.FC = () => {
    const { userPage, navigateToTasks, navigateToWithdraw, navigateToAdvertise, navigateToReferrals } = useAppData();

    const navItems = [
    { name: 'Tasks', icon: Squares2X2Icon, page: 'tasks', action: navigateToTasks },
    { name: 'Withdraw', icon: BanknotesIcon, page: 'withdraw', action: navigateToWithdraw },
    { name: 'Referrals', icon: UsersIcon, page: 'referrals', action: navigateToReferrals },
    { name: 'Advertise', icon: MegaphoneIcon, page: 'advertise', action: navigateToAdvertise },
    ];

    return (
    <aside className="w-64 flex-shrink-0">
        <div className="bg-white dark:bg-gray-800/50 p-4 rounded-xl border border-gray-200 dark:border-white/10 flex flex-col sticky top-[100px]">
            <nav>
                <ul className="space-y-2">
                {navItems.map(item => (
                    <li key={item.name}>
                    <button
                        onClick={item.action}
                        className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-base font-semibold transition-colors ${
                        userPage === item.page
                            ? 'bg-purple-600 text-white shadow-md shadow-purple-500/30'
                            : 'text-gray-600 dark:text-gray-300 hover:bg-gray-200/60 dark:hover:bg-gray-700/60'
                        }`}
                    >
                        <item.icon className="h-6 w-6" />
                        <span>{item.name}</span>
                    </button>
                    </li>
                ))}
                </ul>
            </nav>
        </div>
    </aside>
    );
};

export default Sidebar;