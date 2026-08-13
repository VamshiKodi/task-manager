import type { Task } from '@/types/task';
import StatusBadge from './StatusBadge';

interface TaskCardProps {
  task: Task;
  onEdit: () => void;
  onDelete: () => void;
}

export default function TaskCard({ task, onEdit, onDelete }: TaskCardProps) {
  const createdDate = new Date(task.createdAt).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  return (
    <div className="flex flex-col justify-between rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
      <div>
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-base font-semibold text-slate-900">{task.title}</h3>
          <StatusBadge status={task.status} />
        </div>
        {task.description && (
          <p className="mt-2 text-sm text-slate-600">{task.description}</p>
        )}
        <p className="mt-3 text-xs text-slate-400">Created {createdDate}</p>
      </div>
      <div className="mt-4 flex justify-end gap-3 border-t border-slate-100 pt-3">
        <button
          onClick={onEdit}
          className="text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          Edit
        </button>
        <button
          onClick={onDelete}
          className="text-sm font-medium text-red-600 hover:text-red-800"
        >
          Delete
        </button>
      </div>
    </div>
  );
}
