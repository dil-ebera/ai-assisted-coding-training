import React from 'react';
import {
  ListItem,
  ListItemText,
  IconButton,
  Checkbox,
  Divider,
  Typography,
  Chip,
  Box,
} from '@mui/material';
import { format, parseISO, isPast } from 'date-fns';
import type { Todo } from '../../types/Todo';
import { useTodo } from '../../hooks/useTodo';

interface TodoItemProps {
  todo: Todo;
  onEditClick: (todo: Todo) => void;
}

export const TodoItem: React.FC<TodoItemProps> = ({ todo, onEditClick }) => {
  const { toggleTodoCompletion, deleteTodo } = useTodo();

  const formatDueDate = (dueDate: string) => {
    try {
      return format(parseISO(dueDate), 'PP'); // e.g., "Jan 1, 2024"
    } catch {
      return 'Invalid date';
    }
  };

  const isOverdue = (dueDate: string) => {
    try {
      return isPast(parseISO(dueDate)) && !todo.completed;
    } catch {
      return false;
    }
  };

  return (
    <>
      <ListItem
        sx={{
          bgcolor: 'background.paper',
          py: 1,
          borderLeft: todo.completed ? '4px solid green' : '4px solid transparent',
          '&:hover': {
            bgcolor: 'action.hover',
            cursor: 'pointer',
          },
        }}
        onClick={() => onEditClick(todo)}
        secondaryAction={
          <IconButton
            edge="end"
            aria-label="delete"
            onClick={e => {
              e.stopPropagation();
              deleteTodo(todo.id);
            }}
          >
            Delete
          </IconButton>
        }
      >
        <Checkbox
          edge="start"
          checked={todo.completed}
          onClick={e => {
            e.stopPropagation();
            toggleTodoCompletion(todo.id);
          }}
          color="primary"
          sx={{ mr: 1 }}
        />
        <ListItemText
          disableTypography
          primary={
            <Typography
              variant="body1"
              sx={{
                textDecoration: todo.completed ? 'line-through' : 'none',
                color: todo.completed ? 'text.secondary' : 'text.primary',
                fontWeight: 500,
              }}
            >
              {todo.title}
            </Typography>
          }
          secondary={
            <Box>
              <Typography
                variant="body2"
                sx={{
                  color: 'text.secondary',
                  textDecoration: todo.completed ? 'line-through' : 'none',
                }}
              >
                {todo.description}
              </Typography>
              {todo.dueDate && (
                <Box sx={{ mt: 1 }}>
                  <Chip
                    label={`Due: ${formatDueDate(todo.dueDate)}`}
                    size="small"
                    color={isOverdue(todo.dueDate) ? 'error' : 'default'}
                    variant={isOverdue(todo.dueDate) ? 'filled' : 'outlined'}
                  />
                </Box>
              )}
            </Box>
          }
        />
      </ListItem>
      <Divider />
    </>
  );
};
