import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { Task } from './entities/task.entity';

const notDeleted = { deletedAt: null };

@Injectable()
export class TasksRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: CreateTaskDto, userId: string): Promise<Task> {
    const row = await this.prisma.task.create({ data: { ...data, userId } });
    return new Task(row);
  }

  async findAllByUser(
    userId: string,
    skip: number,
    take: number,
  ): Promise<Task[]> {
    const rows = await this.prisma.task.findMany({
      where: { userId, ...notDeleted },
      orderBy: { createdAt: 'desc' },
      skip,
      take,
    });
    return rows.map((row) => new Task(row));
  }

  countByUser(userId: string): Promise<number> {
    return this.prisma.task.count({ where: { userId, ...notDeleted } });
  }

  async findByIdAndUser(id: string, userId: string): Promise<Task | null> {
    const row = await this.prisma.task.findFirst({
      where: { id, userId, ...notDeleted },
    });
    return row ? new Task(row) : null;
  }

  async update(id: string, userId: string, data: UpdateTaskDto): Promise<Task> {
    const row = await this.prisma.task.update({
      where: { id, userId },
      data,
    });
    return new Task(row);
  }

  async toggleCompleted(
    id: string,
    userId: string,
    completed: boolean,
  ): Promise<Task> {
    const row = await this.prisma.task.update({
      where: { id, userId },
      data: { completed },
    });
    return new Task(row);
  }

  async delete(id: string, userId: string): Promise<void> {
    await this.prisma.task.update({
      where: { id, userId },
      data: { deletedAt: new Date() },
    });
  }
}
