import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';

@Injectable()
export class TasksRepository {
  constructor(private readonly prisma: PrismaService) {}

  create(data: CreateTaskDto, userId: string) {
    return this.prisma.task.create({ data: { ...data, userId } });
  }

  findAllByUser(userId: string) {
    return this.prisma.task.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  findByIdAndUser(id: string, userId: string) {
    return this.prisma.task.findFirst({ where: { id, userId } });
  }

  update(id: string, userId: string, data: UpdateTaskDto) {
    return this.prisma.task.update({ where: { id, userId }, data });
  }

  toggleCompleted(id: string, userId: string, completed: boolean) {
    return this.prisma.task.update({
      where: { id, userId },
      data: { completed },
    });
  }

  delete(id: string, userId: string) {
    return this.prisma.task.delete({ where: { id, userId } });
  }
}
