import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertCircle, CheckCircle, XCircle } from 'lucide-react';

interface AlertProps {
  isOpen: boolean;
  onClose: () => void;
  type: 'success' | 'error' | 'warning';
  title: string;
  message: string;
}

const alertConfig = {
  success: {
    icon: CheckCircle,
    bg: 'bg-emerald-50',
    border: 'border-emerald-200',
    text: 'text-emerald-800',
    iconColor: 'text-emerald-600'
  },
  error: {
    icon: XCircle,
    bg: 'bg-red-50',
    border: 'border-red-200',
    text: 'text-red-800',
    iconColor: 'text-red-600'
  },
  warning: {
    icon: AlertCircle,
    bg: 'bg-yellow-50',
    border: 'border-yellow-200',
    text: 'text-yellow-800',
    iconColor: 'text-yellow-600'
  }
};

export const Alert: React.FC<AlertProps> = ({ isOpen, onClose, type, title, message }) => {
  const config = alertConfig[type];
  const Icon = config.icon;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, y: -50 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -50 }}
          className="fixed top-4 right-4 z-50"
        >
          <div className={`${config.bg} ${config.border} border rounded-xl shadow-lg p-4 max-w-sm`}>
            <div className="flex items-start space-x-3">
              <Icon size={20} className={config.iconColor} />
              <div className="flex-1">
                <h4 className={`font-semibold ${config.text}`}>{title}</h4>
                <p className={`text-sm ${config.text} mt-1`}>{message}</p>
              </div>
              <button
                onClick={onClose}
                className={`${config.text} hover:opacity-70 transition-opacity`}
              >
                <XCircle size={16} />
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};