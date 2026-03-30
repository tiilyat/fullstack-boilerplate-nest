import { Injectable, NotFoundException } from '@nestjs/common';
import type { PaginationQueryDto } from '../common/dto/pagination-query.dto';
import { paginate } from '../common/utils/paginate';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { TasksRepository } from './tasks.repository';

@Injectable()
export class TasksService {
  constructor(private readonly tasksRepository: TasksRepository) {}

  create(createTaskDto: CreateTaskDto, userId: string) {
    return this.tasksRepository.create(createTaskDto, userId);
  }

  async findAll(userId: string, query: PaginationQueryDto) {
    const [data, total] = await Promise.all([
      this.tasksRepository.findAllByUser(userId, query.skip, query.limit),
      this.tasksRepository.countByUser(userId),
    ]);
    return paginate({ data, total, query });
  }

  async findOne(id: string, userId: string) {
    const task = await this.tasksRepository.findByIdAndUser(id, userId);

    if (!task) {
      throw new NotFoundException(`Task #${id} not found`);
    }

    return task;
  }

  async update(id: string, userId: string, updateTaskDto: UpdateTaskDto) {
    await this.findOne(id, userId);
    return this.tasksRepository.update(id, userId, updateTaskDto);
  }

  async toggleCompleted(id: string, userId: string, completed: boolean) {
    await this.findOne(id, userId);
    return this.tasksRepository.toggleCompleted(id, userId, completed);
  }

  async remove(id: string, userId: string) {
    await this.findOne(id, userId);
    return this.tasksRepository.delete(id, userId);
  }
}
