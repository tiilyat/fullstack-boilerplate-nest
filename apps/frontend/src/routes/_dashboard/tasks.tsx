import { createFileRoute } from '@tanstack/react-router'

import { PageHeader } from '#/components/page-header'
import { PageLayout } from '#/components/page-layout'
import { TaskInput } from '#/components/tasks/task-input'
import { TaskItem } from '#/components/tasks/task-item'
import { TaskList } from '#/components/tasks/task-list'
import useCreateTask from '#/hooks/queries/use-create-task'
import useDeleteTask from '#/hooks/queries/use-delete-task'
import useTasks from '#/hooks/queries/use-tasks'
import useToggleTask from '#/hooks/queries/use-toggle-task'
import type { Task } from '#/types/task'

export const Route = createFileRoute('/_dashboard/tasks')({
  component: TasksPage,
})

function TasksPage() {
  const { data: tasks, isLoading } = useTasks()
  const createTaskMutation = useCreateTask()
  const toggleTaskMutation = useToggleTask()
  const deleteTaskMutation = useDeleteTask()

  const handleCreateTask = (title: string) => {
    createTaskMutation.mutate({ title })
  }

  const handleToggleTask = (task: Task) => {
    toggleTaskMutation.mutate({
      id: task.id,
      completed: !task.completed,
    })
  }

  const handleDeleteTask = (id: string) => {
    deleteTaskMutation.mutate(id)
  }

  return (
    <>
      <PageHeader breadcrumbs={[{ label: 'Tasks' }]} />
      <PageLayout>
        <div className=" space-y-6">
          <TaskInput onCreate={handleCreateTask} />

          <TaskList tasks={tasks ?? []} isLoading={isLoading}>
            {tasks?.map((task) => (
              <TaskItem
                key={task.id}
                task={task}
                onToggle={() => handleToggleTask(task)}
                onDelete={handleDeleteTask}
              />
            ))}
          </TaskList>
        </div>
      </PageLayout>
    </>
  )
}
