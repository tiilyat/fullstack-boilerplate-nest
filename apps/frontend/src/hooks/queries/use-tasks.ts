import { tasksEndpoints } from '#/lib/adapters/api/endpoints/tasks'
import { useQuery } from '@tanstack/react-query'

export default function useTasks() {
  return useQuery({
    queryKey: ['tasks'],
    queryFn: async () => {
      const res = await tasksEndpoints.getAll()
      return res.data.data
    },
  })
}
