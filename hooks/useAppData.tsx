import React, { createContext, useContext, useState, ReactNode, useCallback, useEffect, useMemo } from 'react';
import { User, Task, Submission, WithdrawalRequest, SubmissionStatus, WithdrawalMethod, Role, TaskStatus, DAILY_TASK_LIMITS, TASK_LIMIT_RESET_HOURS, TaskCategory } from '../types';

interface AppContextType {
  currentUser: User | null;
  tasks: Task[];
  submissions: Submission[];
  withdrawalRequests: WithdrawalRequest[];
  login: (email: string, password?: string) => Promise<{ success: boolean; message?: string }>;
  logout: () => void;
  signup: (name: string, email: string, password?: string, referralCode?: string) => Promise<{ success: boolean; message?: string }>;
  createTask: (taskData: Omit<Task, 'id' | 'status' | 'creatorId' | 'budget' | 'completions'>) => void;
  createAdTask: (adData: { title: string; description: string; link: string; reward: number; category: TaskCategory; budget: number; }) => Promise<{ success: boolean; message?: string; }>;
  submitProof: (submissionData: Omit<Submission, 'id' | 'status' | 'submittedAt'>) => Promise<{ success: boolean; message?: string }>;
  completeInstantTask: (taskId: string) => Promise<{ success: boolean; message?: string }>;
  approveSubmission: (submissionId: string) => void;
  rejectSubmission: (submissionId: string) => void;
  requestWithdrawal: (withdrawalData: Omit<WithdrawalRequest, 'id' | 'userId' | 'requestedAt' | 'status'>) => void;
  processWithdrawal: (requestId: string) => void;
  updateTaskStatus: (taskId: string, status: TaskStatus) => void;
  updateTask: (taskId: string, taskData: Omit<Task, 'id' | 'status' | 'creatorId' | 'budget' | 'completions'>) => void;
  userPage: 'tasks' | 'withdraw' | 'advertise' | 'referrals';
  navigateToTasks: () => void;
  navigateToWithdraw: () => void;
  navigateToAdvertise: () => void;
  navigateToReferrals: () => void;
  totalUsers: number;
  onlineUsers: number;
  totalWithdrawn: number;
  referredUsers: User[];
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const initialUsers: User[] = [
    {
      id: 'user-1',
      name: 'John Doe',
      email: 'john.doe@example.com',
      password: 'password123',
      balance: 15.50,
      referralCode: 'johndoe123',
      joinDate: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000), // 10 days ago
    }
];

const initialTasks: Task[] = [
  { id: 'task-1', creatorId: 'admin', title: 'Complete a Survey', description: 'Fill out a short 5-minute survey about your shopping habits.', link: 'https://example.com/survey', reward: 10.00, status: TaskStatus.ACTIVE, category: TaskCategory.JOB },
  { id: 'task-2', creatorId: 'admin', title: 'Sign up for a Newsletter', description: 'Subscribe to our weekly tech newsletter and confirm your email address.', link: 'https://example.com/newsletter', reward: 10.00, status: TaskStatus.ACTIVE, category: TaskCategory.JOB },
  { id: 'task-3', creatorId: 'admin', title: 'Watch a 5-min Video', description: 'Watch a short promotional video and answer a simple question about it.', link: 'https://example.com/video', reward: 10.00, status: TaskStatus.ACTIVE, category: TaskCategory.WATCH_VIDEO },
  { id: 'task-4', creatorId: 'admin', title: 'Install our new Game', description: 'Download and install our new mobile game from the app store and reach level 2.', link: 'https://example.com/app', reward: 10.00, status: TaskStatus.ACTIVE, category: TaskCategory.APPS_INSTALL },
  { id: 'task-5', creatorId: 'admin', title: 'Visit a Shortlink', description: 'Follow the shortlink and stay on the destination page for at least 15 seconds.', link: 'https://example.com/shortlink', reward: 10.00, status: TaskStatus.ACTIVE, category: TaskCategory.SHORTLINK },
];

const initialWithdrawalRequests: WithdrawalRequest[] = [
  {
    id: 'wd-1',
    userId: 'user-1',
    amount: 12.00,
    method: WithdrawalMethod.PAYPAL,
    accountDetails: 'john.doe@email.com',
    requestedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), // 5 days ago
    status: 'completed',
  },
];

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [users, setUsers] = useState<User[]>(initialUsers);
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    try {
      const item = window.localStorage.getItem('currentUser');
      // Revive date object
      if (item) {
        const parsed = JSON.parse(item);
        if (parsed.joinDate) {
          parsed.joinDate = new Date(parsed.joinDate);
        }
        return parsed;
      }
      return null;
    } catch (error) {
      return null;
    }
  });

  const [tasks, setTasks] = useState<Task[]>(initialTasks);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [withdrawalRequests, setWithdrawalRequests] = useState<WithdrawalRequest[]>(initialWithdrawalRequests);
  const [userPage, setUserPage] = useState<'tasks' | 'withdraw' | 'advertise' | 'referrals'>('tasks');

  // Stats
  const totalUsers = users.length + 12534;
  const [onlineUsers, setOnlineUsers] = useState(Math.floor(totalUsers * 0.05));

  useEffect(() => {
    const interval = setInterval(() => {
      setOnlineUsers(prev => {
        const fluctuation = Math.floor(Math.random() * 25) - 12;
        const newCount = prev + fluctuation;
        return Math.max(Math.floor(totalUsers * 0.04), Math.min(Math.floor(totalUsers * 0.06), newCount));
      });
    }, 3000);
    return () => clearInterval(interval);
  }, [totalUsers]);
  
  const totalWithdrawn = useMemo(() => 
    withdrawalRequests
      .filter(req => req.status === 'completed')
      .reduce((sum, req) => sum + req.amount, 0) + 57890.12,
    [withdrawalRequests]
  );
  
  const referredUsers = useMemo(() => {
    if (!currentUser) return [];
    return users.filter(user => user.referredBy === currentUser.id);
  }, [users, currentUser]);

  useEffect(() => {
    try {
      if (currentUser) {
        window.localStorage.setItem('currentUser', JSON.stringify(currentUser));
      } else {
        window.localStorage.removeItem('currentUser');
      }
    } catch (error) {
      console.error("Could not access localStorage", error);
    }
  }, [currentUser]);

  const login = useCallback(async (email: string, password?: string): Promise<{ success: boolean; message?: string }> => {
    const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (user) { // Note: In a real app, you'd check a hashed password.
      setCurrentUser(user);
      return { success: true };
    }
    return { success: false, message: 'Invalid credentials.' };
  }, [users]);

  const logout = useCallback(() => {
    setCurrentUser(null);
  }, []);

  const signup = useCallback(async (name: string, email: string, password?: string, referralCode?: string): Promise<{ success: boolean; message?: string }> => {
    if (users.some(u => u.email.toLowerCase() === email.toLowerCase())) {
        return { success: false, message: 'An account with this email already exists.' };
    }
    
    let referrer: User | undefined;
    if (referralCode) {
        referrer = users.find(u => u.referralCode.toLowerCase() === referralCode.toLowerCase());
        if (!referrer) {
            return { success: false, message: 'Invalid referral code.' };
        }
    }

    const newUser: User = {
        id: `user-${Date.now()}`,
        name,
        email,
        password, // Note: In a real app, you would hash and salt this.
        balance: referrer ? 1 : 0, // Give a small bonus for using a referral code
        referralCode: `${name.toLowerCase().replace(/\s/g, '')}${Math.random().toString(36).substring(2, 6)}`,
        referredBy: referrer ? referrer.id : undefined,
        joinDate: new Date(),
    };
    setUsers(prev => [...prev, newUser]);
    setCurrentUser(newUser);
    return { success: true };
  }, [users]);

  const navigateToTasks = useCallback(() => setUserPage('tasks'), []);
  const navigateToWithdraw = useCallback(() => setUserPage('withdraw'), []);
  const navigateToAdvertise = useCallback(() => setUserPage('advertise'), []);
  const navigateToReferrals = useCallback(() => setUserPage('referrals'), []);


  const createTask = useCallback((taskData: Omit<Task, 'id' | 'status' | 'creatorId' | 'budget' | 'completions'>) => {
    const newTask: Task = {
      id: `task-${Date.now()}`,
      ...taskData,
      creatorId: 'admin',
      status: TaskStatus.ACTIVE,
    };
    setTasks(prev => [newTask, ...prev]);
  }, []);
  
  const createAdTask = useCallback(async (adData: { title: string; description: string; link: string; reward: number; category: TaskCategory; budget: number; }): Promise<{ success: boolean; message?: string; }> => {
    if (!currentUser) return { success: false, message: 'You must be logged in.' };
    if (currentUser.balance < adData.budget) {
        return { success: false, message: 'Insufficient balance to create this ad.' };
    }
    if (adData.reward <= 0 || adData.budget < adData.reward) {
        return { success: false, message: 'Budget must be greater than or equal to the reward, and reward must be positive.' };
    }
    
    const newTask: Task = {
        id: `task-${Date.now()}`,
        creatorId: currentUser.id,
        title: adData.title,
        description: adData.description,
        link: adData.link,
        reward: adData.reward,
        category: adData.category,
        budget: adData.budget,
        completions: 0,
        status: TaskStatus.ACTIVE,
    };

    setTasks(prev => [newTask, ...prev]);
    setCurrentUser(prev => prev ? { ...prev, balance: prev.balance - adData.budget } : null);
    
    return { success: true };
  }, [currentUser]);

  const submitProof = useCallback(async (submissionData: Omit<Submission, 'id' | 'status' | 'submittedAt'>): Promise<{ success: boolean; message?: string }> => {
    if (!currentUser) return { success: false, message: 'You must be logged in.' };
    const task = tasks.find(t => t.id === submissionData.taskId);
    if (!task) return { success: false, message: 'Task not found.' };
    
    const taskCategory = task.category;
    const categoryLimit = DAILY_TASK_LIMITS[taskCategory];
    const limitPeriod = new Date(Date.now() - TASK_LIMIT_RESET_HOURS * 60 * 60 * 1000);
    const taskIdToCategoryMap = new Map(tasks.map(t => [t.id, t.category]));

    const recentSubmissionsInCategory = submissions.filter(s =>
        s.userId === currentUser.id &&
        s.submittedAt > limitPeriod &&
        taskIdToCategoryMap.get(s.taskId) === taskCategory
    );

    if (recentSubmissionsInCategory.length >= categoryLimit) {
        return {
            success: false,
            message: `You have reached the limit for the '${taskCategory}' category. Please try again later.`,
        };
    }
    
    const newSubmission: Submission = {
      id: `sub-${Date.now()}`,
      ...submissionData,
      status: SubmissionStatus.PENDING,
      submittedAt: new Date(),
    };
    setSubmissions(prev => [...prev, newSubmission]);
    return { success: true };
  }, [submissions, tasks, currentUser]);

  const _applyRewardAndAdUpdate = useCallback((submission: Submission, task: Task) => {
    // Update user balance
    const userToUpdate = users.find(u => u.id === submission.userId);
    if (userToUpdate) {
        const updatedUser = { ...userToUpdate, balance: userToUpdate.balance + task.reward };
        setUsers(prev => prev.map(u => u.id === updatedUser.id ? updatedUser : u));
        
        if (currentUser && currentUser.id === updatedUser.id) {
            setCurrentUser(updatedUser);
        }
    }

    // Update ad task completions if it's a user-created ad
    if (task.creatorId !== 'admin' && typeof task.budget === 'number') {
        const newCompletions = (task.completions || 0) + 1;
        const isBudgetExhausted = (newCompletions * task.reward) >= task.budget;

        setTasks(prev => prev.map(t => t.id === task.id ? {
            ...t,
            completions: newCompletions,
            status: isBudgetExhausted ? TaskStatus.COMPLETED : t.status,
        } : t));
    }
  }, [users, tasks, currentUser]);

 const approveSubmission = useCallback((submissionId: string) => {
    const submission = submissions.find(s => s.id === submissionId);
    if (!submission) return;

    const task = tasks.find(t => t.id === submission.taskId);
    if (!task) return;

    // 1. Update submission status
    const approvedSubmission = { ...submission, status: SubmissionStatus.APPROVED };
    setSubmissions(prev => prev.map(s => s.id === submissionId ? approvedSubmission : s));

    // 2 & 3. Apply reward and update ad
    _applyRewardAndAdUpdate(approvedSubmission, task);
  }, [submissions, tasks, _applyRewardAndAdUpdate]);

  const completeInstantTask = useCallback(async (taskId: string): Promise<{ success: boolean; message?: string }> => {
    if (!currentUser) return { success: false, message: 'You must be logged in.' };
    const task = tasks.find(t => t.id === taskId);
    if (!task) return { success: false, message: 'Task not found.' };

    const taskCategory = task.category;
    const categoryLimit = DAILY_TASK_LIMITS[taskCategory];
    const limitPeriod = new Date(Date.now() - TASK_LIMIT_RESET_HOURS * 60 * 60 * 1000);
    const taskIdToCategoryMap = new Map(tasks.map(t => [t.id, t.category]));

    const recentSubmissionsInCategory = submissions.filter(s =>
        s.userId === currentUser.id &&
        s.submittedAt > limitPeriod &&
        taskIdToCategoryMap.get(s.taskId) === taskCategory
    );

    if (recentSubmissionsInCategory.length >= categoryLimit) {
        return {
            success: false,
            message: `You have reached the limit for the '${taskCategory}' category. Please try again later.`,
        };
    }

    const newSubmission: Submission = {
      id: `sub-${Date.now()}`,
      userId: currentUser.id,
      taskId: task.id,
      screenshot: 'N/A - Automatic',
      status: SubmissionStatus.APPROVED,
      submittedAt: new Date(),
    };
    setSubmissions(prev => [...prev, newSubmission]);

    _applyRewardAndAdUpdate(newSubmission, task);

    return { success: true };
  }, [currentUser, tasks, submissions, _applyRewardAndAdUpdate]);

  const rejectSubmission = useCallback((submissionId: string) => {
    setSubmissions(prev => prev.map(sub => sub.id === submissionId ? { ...sub, status: SubmissionStatus.REJECTED } : sub));
  }, []);

  const requestWithdrawal = useCallback((withdrawalData: Omit<WithdrawalRequest, 'id' | 'userId' | 'requestedAt'| 'status'>) => {
    if (currentUser && currentUser.balance >= withdrawalData.amount) {
      const newRequest: WithdrawalRequest = {
        id: `wd-${Date.now()}`,
        userId: currentUser.id,
        ...withdrawalData,
        requestedAt: new Date(),
        status: 'pending',
      };
      setWithdrawalRequests(prev => [...prev, newRequest]);
      setCurrentUser(prev => prev ? ({ ...prev, balance: prev.balance - withdrawalData.amount }) : null);
    }
  }, [currentUser]);

  const processWithdrawal = useCallback((requestId: string) => {
    setWithdrawalRequests(prev =>
      prev.map(req =>
        req.id === requestId ? { ...req, status: 'completed' } : req
      )
    );
  }, []);
  
  const updateTaskStatus = useCallback((taskId: string, status: TaskStatus) => {
    setTasks(prev =>
      prev.map(task => (task.id === taskId ? { ...task, status } : task))
    );
  }, []);

  const updateTask = useCallback((taskId: string, taskData: Omit<Task, 'id' | 'status' | 'creatorId' | 'budget' | 'completions'>) => {
    setTasks(prev =>
      prev.map(task =>
        task.id === taskId ? { ...task, ...taskData } : task
      )
    );
  }, []);


  const value = {
    currentUser,
    tasks,
    submissions,
    withdrawalRequests,
    login,
    logout,
    signup,
    createTask,
    createAdTask,
    submitProof,
    completeInstantTask,
    approveSubmission,
    rejectSubmission,
    requestWithdrawal,
    processWithdrawal,
    updateTaskStatus,
    updateTask,
    userPage,
    navigateToTasks,
    navigateToWithdraw,
    navigateToAdvertise,
    navigateToReferrals,
    totalUsers,
    onlineUsers,
    totalWithdrawn,
    referredUsers,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useAppData = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppData must be used within an AppProvider');
  }
  return context;
};