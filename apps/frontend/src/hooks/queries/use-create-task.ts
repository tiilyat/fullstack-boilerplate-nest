import { tasksEndpoints } from '#/lib/adapters/api/endpoints/tasks'
import type { components } from '#/lib/adapters/api/types'
import { useMutation, useQueryClient } from '@tanstack/react-query'

type Task = components['schemas']['Task']
type CreateTaskDto = components['schemas']['CreateTaskDto']

export default function useCreateTask() {
  const queryClient = useQueryClient()
  return useMutation<Task, Error, CreateTaskDto>({
    mutationFn: async (task) => {
      const res = await tasksEndpoints.create(task)
      return res.data
    },
    onSuccess: (task) => {
      queryClient.setQueryData(['tasks'], (oldData: unknown) => {
        return Array.isArray(oldData) ? [...oldData, task] : [task]
      })
    },
  })
}
