import React, { useState } from 'react';
import { Plus, AlertCircle, Loader2 } from 'lucide-react';
import { createApplication } from '@/services/applicationService';

interface NewRecordModalProps {
  isOpen: boolean;
  onClose: () => void;
  userId: string;
  refreshApplications: () => Promise<void>;
}

export default function NewRecordModal({
  isOpen,
  onClose,
  userId,
  refreshApplications
}: NewRecordModalProps) {
  const [companyInputState, setCompanyInputState] = useState('');
  const [roleInputState, setRoleInputState] = useState('');
  const [statusInputState, setStatusInputState] = useState('Applied');
  const [dateInputState, setDateInputState] = useState(
    new Date().toISOString().split('T')[0]
  );
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!companyInputState.trim() || !roleInputState.trim()) {
      setFormError('Please fill out all required fields.');
      return;
    }

    try {
      setSubmitting(true);
      const payload = {
        company: companyInputState.trim(),
        role: roleInputState.trim(),
        status: statusInputState || "Applied",
        applicationDate: dateInputState || new Date().toISOString().split('T')[0]
      };

      await createApplication(userId, payload);
      await refreshApplications(); // Re-pull data straight to the layout grid
      
      // Clear form states
      setCompanyInputState('');
      setRoleInputState('');
      setStatusInputState('Applied');
      setDateInputState(new Date().toISOString().split('T')[0]);
      
      onClose();
    } catch (err: any) {
      setFormError(err.message || 'Failed to create application record.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-4 animate-fadeIn">
      <div className="bg-zinc-900 border border-zinc-800/80 p-7 rounded-2xl w-full max-w-md shadow-2xl relative">
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 text-zinc-500 hover:text-zinc-300 transition-colors text-xl leading-none cursor-pointer"
          title="Close modal"
        >
          &times;
        </button>
        <h2 className="text-md font-semibold text-white mb-5 flex items-center gap-2 select-none">
          <Plus size={16} className="text-blue-500" /> New Tracker Record
        </h2>

        {formError && (
          <div className="flex items-start gap-2.5 p-3.5 mb-4 border border-rose-500/20 bg-[#1a1012] rounded-xl text-[#fda4af] text-xs">
            <AlertCircle size={14} className="shrink-0 mt-0.5" />
            <span className="font-semibold">{formError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-[10px] font-semibold text-zinc-500 uppercase tracking-wider mb-1.5 select-none">Company Name</label>
            <input
              type="text"
              placeholder="e.g. Google"
              required
              value={companyInputState}
              onChange={(e) => setCompanyInputState(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-800/80 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 rounded-xl p-3 text-sm text-white placeholder-zinc-600 focus:outline-none transition-all duration-200"
            />
          </div>
          <div>
            <label className="block text-[10px] font-semibold text-zinc-500 uppercase tracking-wider mb-1.5 select-none">Role / Title</label>
            <input
              type="text"
              placeholder="e.g. Software Engineer"
              required
              value={roleInputState}
              onChange={(e) => setRoleInputState(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-800/80 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 rounded-xl p-3 text-sm text-white placeholder-zinc-600 focus:outline-none transition-all duration-200"
            />
          </div>
          <div>
            <label className="block text-[10px] font-semibold text-zinc-500 uppercase tracking-wider mb-1.5 select-none">Status</label>
            <select
              value={statusInputState}
              onChange={(e) => setStatusInputState(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-800/80 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 rounded-xl p-3 text-sm text-zinc-400 focus:outline-none transition-all duration-200 cursor-pointer"
            >
              <option value="Applied">Applied</option>
              <option value="OA">Online Assessment</option>
              <option value="Interview">Interview</option>
              <option value="Offer">Offer</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>
          <div>
            <label className="block text-[10px] font-semibold text-zinc-500 uppercase tracking-wider mb-1.5 select-none">Application Date</label>
            <input
              type="date"
              required
              value={dateInputState}
              onChange={(e) => setDateInputState(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-800/80 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 rounded-xl p-3 text-sm text-zinc-400 focus:outline-none transition-all duration-200"
            />
          </div>
          <div className="pt-2 flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-zinc-800 border border-zinc-700/80 hover:bg-zinc-700 text-zinc-300 font-semibold text-xs py-2.5 rounded-xl transition-all cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 bg-blue-600 hover:bg-blue-500 disabled:bg-blue-800 text-white font-semibold text-xs py-2.5 rounded-xl shadow-lg shadow-blue-600/10 transition-all active:scale-[0.99] flex items-center justify-center gap-2 cursor-pointer"
            >
              {submitting ? (
                <>
                  <Loader2 size={14} className="animate-spin" />
                  Adding...
                </>
              ) : (
                'Add Record'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
