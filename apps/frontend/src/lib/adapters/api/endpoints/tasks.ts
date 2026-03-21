import { apiHttpClient } from '../api'
import type { components, operations } from '../types'

type GetTasksParams = operations['TasksController_findAll']['parameters']['query']
type Task = components['schemas']['Task']
type CreateTaskDto = components['schemas']['CreateTaskDto']
type UpdateTaskDto = components['schemas']['UpdateTaskDto']
type ToggleCompletedDto = components['schemas']['ToggleCompletedDto']
type PaginatedTaskResponse = components['schemas']['PaginatedTaskResponse']

export const tasksEndpoints = {
  getAll: (params?: GetTasksParams) => {
    return apiHttpClient.get<PaginatedTaskResponse>('/api/tasks', { params })
  },

  getById: (id: string) => apiHttpClient.get<Task>(`/api/tasks/${id}`),

  create: (data: CreateTaskDto) => apiHttpClient.post<Task>('/api/tasks', data),

  update: (id: string, data: UpdateTaskDto) => apiHttpClient.patch<Task>(`/api/tasks/${id}`, data),

  toggleCompleted: (id: string, data: ToggleCompletedDto) =>
    apiHttpClient.patch<Task>(`/api/tasks/${id}/completed`, data),

  delete: (id: string) => apiHttpClient.delete<void>(`/api/tasks/${id}`),
}
