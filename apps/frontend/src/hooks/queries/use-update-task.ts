import { tasksEndpoints } from '#/lib/adapters/api/endpoints/tasks'
import type { components } from '#/lib/adapters/api/types'
import { useMutation, useQueryClient } from '@tanstack/react-query'

type Task = components['schemas']['Task']
type UpdateTaskDto = components['schemas']['UpdateTaskDto']

export default function useUpdateTask() {
  const queryClient = useQueryClient()
  return useMutation<Task, Error, { id: string; data: UpdateTaskDto }>({
    mutationFn: async ({ id, data }) => {
      const res = await tasksEndpoints.update(id, data)
      return res.data
    },
    onSuccess: (task) => {
      queryClient.setQueryData(['tasks'], (oldData: Task[]) => {
        return oldData.map((t) => (t.id === task.id ? task : t))
      })
    },
  })
}
