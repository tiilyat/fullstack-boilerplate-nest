import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ParseUUIDPipe,
  HttpCode,
  HttpStatus,
  Query,
} from '@nestjs/common';
import {
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { Session } from '@thallesp/nestjs-better-auth';
import type { UserSession } from '@thallesp/nestjs-better-auth';
import { PaginationQueryDto } from '../common/dto/pagination-query.dto';
import { createPaginatedResponseType } from '../common/interfaces/paginated-response.interface';
import { TasksService } from './tasks.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { ToggleCompletedDto } from './dto/toggle-completed.dto';
import { Task } from './entities/task.entity';

const PaginatedTasksResponse = createPaginatedResponseType(Task);

@ApiTags('tasks')
@Controller('tasks')
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new task' })
  @ApiCreatedResponse({ type: Task })
  create(
    @Session() session: UserSession,
    @Body() createTaskDto: CreateTaskDto,
  ) {
    return this.tasksService.create(createTaskDto, session.user.id);
  }

  @Get()
  @ApiOperation({ summary: 'Get all tasks' })
  @ApiOkResponse({ type: PaginatedTasksResponse })
  findAll(@Session() session: UserSession, @Query() query: PaginationQueryDto) {
    return this.tasksService.findAll(session.user.id, query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a task by id' })
  @ApiOkResponse({ type: Task })
  @ApiNotFoundResponse({ description: 'Task not found' })
  findOne(
    @Session() session: UserSession,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.tasksService.findOne(id, session.user.id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a task' })
  @ApiOkResponse({ type: Task })
  @ApiNotFoundResponse({ description: 'Task not found' })
  update(
    @Session() session: UserSession,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateTaskDto: UpdateTaskDto,
  ) {
    return this.tasksService.update(id, session.user.id, updateTaskDto);
  }

  @Patch(':id/completed')
  @ApiOperation({ summary: 'Toggle task completion status' })
  @ApiOkResponse({ type: Task })
  @ApiNotFoundResponse({ description: 'Task not found' })
  toggleCompleted(
    @Session() session: UserSession,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: ToggleCompletedDto,
  ) {
    return this.tasksService.toggleCompleted(
      id,
      session.user.id,
      dto.completed,
    );
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a task' })
  @ApiNotFoundResponse({ description: 'Task not found' })
  async remove(
    @Session() session: UserSession,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    await this.tasksService.remove(id, session.user.id);
  }
}
