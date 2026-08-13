'use client';

import Modal from './Modal';
import TaskForm from './TaskForm';
import type { CreateTaskInput, Task, UpdateTaskInput } from '@/types/task';

interface EditTaskModalProps {
  task: Task;
  onSubmit: (data: CreateTaskInput | UpdateTaskInput) => Promise<void>;
  onClose: () => void;
}

export default function EditTaskModal({ task, onSubmit, onClose }: EditTaskModalProps) {
  return (
    <Modal title="Edit Task" onClose={onClose}>
      <TaskForm
        initialTask={task}
        submitLabel="Save Changes"
        pendingLabel="Updating task..."
        onSubmit={onSubmit}
        onCancel={onClose}
      />
    </Modal>
  );
}
