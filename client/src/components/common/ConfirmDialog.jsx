import Modal from './Modal';
import { FiAlertTriangle } from 'react-icons/fi';

const ConfirmDialog = ({ open, onClose, onConfirm, title = 'Are you sure?', description, confirmLabel = 'Confirm', danger = true, loading }) => (
  <Modal open={open} onClose={onClose} title={title} maxWidth="max-w-sm">
    <div className="flex flex-col items-center text-center gap-3 pb-2">
      <div className={`w-14 h-14 rounded-full flex items-center justify-center ${danger ? 'bg-red-500/15 text-red-400' : 'bg-gold-400/15 text-gold-400'}`}>
        <FiAlertTriangle size={24} />
      </div>
      {description && <p className="text-ink-400 text-sm">{description}</p>}
      <div className="flex gap-3 w-full mt-4">
        <button onClick={onClose} className="btn-secondary flex-1 btn-sm">
          Cancel
        </button>
        <button
          onClick={onConfirm}
          disabled={loading}
          className={`flex-1 btn-sm ${danger ? 'btn-danger' : 'btn-primary'}`}
        >
          {loading ? 'Please wait…' : confirmLabel}
        </button>
      </div>
    </div>
  </Modal>
);

export default ConfirmDialog;
