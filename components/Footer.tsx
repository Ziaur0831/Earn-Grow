import React from 'react';

const Footer: React.FC = () => {
    return (
        <footer className="border-t border-gray-200 dark:border-white/10 py-6">
            <div className="container mx-auto px-4">
                <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                     <p className="text-sm text-gray-500 dark:text-gray-400">© 2025 Earn & Grow. All rights reserved.</p>
                     <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400">
                        <a href="/faq" target="_blank" rel="noopener noreferrer" className="hover:text-gray-800 dark:hover:text-white transition-colors">FAQ</a>
                        <a href="/terms" target="_blank" rel="noopener noreferrer" className="hover:text-gray-800 dark:hover:text-white transition-colors">Terms</a>
                        <a href="/news" target="_blank" rel="noopener noreferrer" className="hover:text-gray-800 dark:hover:text-white transition-colors">News</a>
                        <a href="/contact" target="_blank" rel="noopener noreferrer" className="hover:text-gray-800 dark:hover:text-white transition-colors">Contact</a>
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;