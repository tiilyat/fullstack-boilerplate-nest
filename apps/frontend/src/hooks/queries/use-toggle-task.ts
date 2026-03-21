import { tasksEndpoints } from '#/lib/adapters/api/endpoints/tasks'
import type { components } from '#/lib/adapters/api/types'
import { useMutation, useQueryClient } from '@tanstack/react-query'

type Task = components['schemas']['Task']

export default function useToggleTask() {
  const queryClient = useQueryClient()
  return useMutation<Task, Error, { id: string; completed: boolean }>({
    mutationFn: async ({ id, completed }) => {
      const res = await tasksEndpoints.toggleCompleted(id, { completed })
      return res.data
    },
    onSuccess: (task) => {
      queryClient.setQueryData(['tasks'], (oldData: Task[]) => {
        return oldData.map((t) => (t.id === task.id ? task : t))
      })
    },
  })
}
