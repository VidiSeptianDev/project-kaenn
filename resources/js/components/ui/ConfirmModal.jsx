import { useEffect } from 'react';

export default function ConfirmModal({ isOpen, title, message, confirmText = 'Delete permanently', onConfirm, onCancel, loading = false }) {
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !loading) {
        onCancel();
      }
    };

    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    }

    return () => {
      document.body.style.overflow = 'unset';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, loading, onCancel]);

  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 z-[300] bg-[#1A1A1A]/30 backdrop-blur-[2px] flex items-center justify-center p-4 transition-opacity duration-200"
      onClick={!loading ? onCancel : undefined}
    >
      <div 
        className="bg-white border border-[#1A1A1A]/10 rounded-lg max-w-md w-full p-6 shadow-[0_20px_50px_rgba(0,0,0,0.12)] flex flex-col gap-6 transform transition-all duration-200 scale-100"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex flex-col gap-2">
          <h2 className="text-xl font-bold tracking-tight text-black">{title}</h2>
          <p className="text-sm text-[#5A6160] leading-relaxed">{message}</p>
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="px-4 py-2 bg-white border border-[#E5E7EB] font-mono text-xs rounded-lg hover:bg-light-grey active:scale-[0.98] transition-all duration-150 disabled:opacity-50 text-black"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className="px-5 py-2 bg-[#D82C2C] text-white font-mono text-xs font-bold rounded-lg hover:bg-[#b52323] active:scale-[0.98] transition-all duration-150 disabled:opacity-50"
          >
            {loading ? 'Deleting...' : confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}
