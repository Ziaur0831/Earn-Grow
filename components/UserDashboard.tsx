import React from 'react';
import { useAppData } from '../hooks/useAppData';
import WithdrawPage from './WithdrawPage';
import AdvertisingPage from './AdvertisingPage';
import TasksPage from './TasksPage';
import ReferralsPage from './ReferralsPage';

const UserDashboard: React.FC = () => {
  const { userPage, navigateToTasks } = useAppData();

  if (userPage === 'withdraw') {
    return <WithdrawPage onBack={navigateToTasks} />;
  }
  
  if (userPage === 'referrals') {
    return <ReferralsPage onBack={navigateToTasks} />;
  }

  if (userPage === 'advertise') {
    return <AdvertisingPage onBack={navigateToTasks} />;
  }
  
  return <TasksPage />;
};

export default UserDashboard;