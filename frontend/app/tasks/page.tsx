'use client';

import { useCallback, useEffect, useState } from 'react';
import { api, ApiError } from '@/lib/api';
import type { CreateTaskInput, Task, UpdateTaskInput } from '@/types/task';
import TaskList from '@/components/TaskList';
import Modal from '@/components/Modal';
import TaskForm from '@/components/TaskForm';
import EditTaskModal from '@/components/EditTaskModal';
import DeleteTaskDialog from '@/components/DeleteTaskDialog';
import Toast from '@/components/Toast';

type ToastState = { message: string; variant: 'success' | 'error' } | null;

export default function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [deletingTask, setDeletingTask] = useState<Task | null>(null);
  const [toast, setToast] = useState<ToastState>(null);

  const showToast = (message: string, variant: 'success' | 'error') => {
    setToast({ message, variant });
    window.setTimeout(() => setToast(null), 3000);
  };

  const loadTasks = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const data = await api.getTasks();
      setTasks(data);
    } catch (err) {
      setLoadError(
        err instanceof ApiError
          ? err.message
          : 'Unable to connect to the server. Please try again.',
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  const handleCreate = async (data: CreateTaskInput | UpdateTaskInput) => {
    const created = await api.createTask(data as CreateTaskInput);
    setTasks((prev) => [created, ...prev]);
    setIsCreateOpen(false);
    showToast('Task created successfully.', 'success');
  };

  const handleUpdate = async (data: CreateTaskInput | UpdateTaskInput) => {
    if (!editingTask) return;
    const updated = await api.updateTask(editingTask.id, data as UpdateTaskInput);
    setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
    setEditingTask(null);
    showToast('Task updated successfully.', 'success');
  };

  const handleDelete = async () => {
    if (!deletingTask) return;
    try {
      await api.deleteTask(deletingTask.id);
      setTasks((prev) => prev.filter((t) => t.id !== deletingTask.id));
      showToast('Task deleted successfully.', 'success');
    } catch (err) {
      showToast(
        err instanceof ApiError ? err.message : 'Unable to delete task. Please try again.',
        'error',
      );
    } finally {
      setDeletingTask(null);
    }
  };

  return (
    <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <header className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Task Manager</h1>
          <p className="mt-1 text-sm text-slate-500">Manage your tasks</p>
        </div>
        <button
          onClick={() => setIsCreateOpen(true)}
          className="inline-flex items-center justify-center rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
        >
          + Add Task
        </button>
      </header>

      {isLoading && <p className="text-sm text-slate-500">Loading tasks...</p>}

      {!isLoading && loadError && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-6 text-center">
          <p className="text-sm text-red-700">{loadError}</p>
          <button
            onClick={loadTasks}
            className="mt-3 rounded-md border border-red-300 px-3 py-1.5 text-sm font-medium text-red-700 hover:bg-red-100"
          >
            Try again
          </button>
        </div>
      )}

      {!isLoading && !loadError && (
        <TaskList tasks={tasks} onEdit={setEditingTask} onDelete={setDeletingTask} />
      )}

      {isCreateOpen && (
        <Modal title="Add Task" onClose={() => setIsCreateOpen(false)}>
          <TaskForm
            submitLabel="Create Task"
            pendingLabel="Creating task..."
            onSubmit={handleCreate}
            onCancel={() => setIsCreateOpen(false)}
          />
        </Modal>
      )}

      {editingTask && (
        <EditTaskModal
          task={editingTask}
          onSubmit={handleUpdate}
          onClose={() => setEditingTask(null)}
        />
      )}

      {deletingTask && (
        <DeleteTaskDialog
          taskTitle={deletingTask.title}
          onConfirm={handleDelete}
          onCancel={() => setDeletingTask(null)}
        />
      )}

      {toast && (
        <Toast message={toast.message} variant={toast.variant} onDismiss={() => setToast(null)} />
      )}
    </main>
  );
}
