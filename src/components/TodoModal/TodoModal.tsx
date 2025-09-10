import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Box,
  FormControlLabel,
  Checkbox,
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { parseISO } from 'date-fns';
import { useTodo } from '../../hooks/useTodo';
// Todo type is used in the context, no need to import it directly here

interface TodoModalProps {
  isOpen: boolean;
  onClose: () => void;
  mode: 'create' | 'edit';
  initialValues?: {
    id: string;
    title: string;
    description: string;
    completed: boolean;
    dueDate?: string;
  };
}

export const TodoModal: React.FC<TodoModalProps> = ({
  isOpen,
  onClose,
  mode = 'create',
  initialValues,
}) => {
  const { addTodo, editTodo } = useTodo();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [completed, setCompleted] = useState(false);
  const [dueDate, setDueDate] = useState<Date | null>(null);
  const [titleError, setTitleError] = useState('');
  const [dateError, setDateError] = useState('');

  // Reset form or load values when modal opens
  useEffect(() => {
    if (isOpen) {
      if (mode === 'edit' && initialValues) {
        setTitle(initialValues.title);
        setDescription(initialValues.description);
        setCompleted(initialValues.completed);
        setDueDate(initialValues.dueDate ? parseISO(initialValues.dueDate) : null);
      } else {
        setTitle('');
        setDescription('');
        setCompleted(false);
        setDueDate(null);
      }
      setTitleError('');
      setDateError('');
    }
  }, [isOpen, mode, initialValues]);

  const validateDate = (date: Date | null) => {
    if (!date) return true; // Optional field

    const minDate = new Date(1900, 0, 1);
    const maxDate = new Date(2100, 11, 31);

    if (date < minDate || date > maxDate) {
      setDateError('Please select a valid date');
      return false;
    }

    setDateError('');
    return true;
  };

  const validateForm = () => {
    let titleValid = true;
    let dateValid = true;

    if (!title.trim()) {
      setTitleError('Title is required');
      titleValid = false;
    }

    dateValid = validateDate(dueDate);

    return titleValid && dateValid;
  };

  const formatDateForStorage = (date: Date | null): string | undefined => {
    if (!date) return undefined;
    // Use local timezone to avoid UTC conversion issues
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    const dueDateString = formatDateForStorage(dueDate);

    if (mode === 'create') {
      addTodo(title.trim(), description.trim(), dueDateString);
    } else if (mode === 'edit' && initialValues) {
      editTodo(initialValues.id, {
        title: title.trim(),
        description: description.trim(),
        completed,
        dueDate: dueDateString,
      });
    }
    onClose();
  };

  return (
    <Dialog
      open={isOpen}
      onClose={onClose}
      fullWidth
      maxWidth="sm"
      aria-labelledby="todo-dialog-title"
    >
      <DialogTitle id="todo-dialog-title">
        {mode === 'create' ? 'Create Todo' : 'Edit Todo'}
      </DialogTitle>
      <form onSubmit={handleSubmit}>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <TextField
              label="Title"
              value={title}
              onChange={e => {
                setTitle(e.target.value);
                if (e.target.value.trim()) setTitleError('');
              }}
              fullWidth
              required
              error={!!titleError}
              helperText={titleError}
              autoFocus
              inputProps={
                { 'data-testid': 'title-input' } as React.InputHTMLAttributes<HTMLInputElement>
              }
            />
            <TextField
              label="Description"
              value={description}
              onChange={e => setDescription(e.target.value)}
              fullWidth
              multiline
              rows={4}
              inputProps={
                {
                  'data-testid': 'description-input',
                } as React.InputHTMLAttributes<HTMLInputElement>
              }
            />
            <DatePicker
              label="Due Date"
              value={dueDate}
              onChange={newValue => {
                setDueDate(newValue);
                validateDate(newValue);
              }}
              slotProps={{
                textField: {
                  fullWidth: true,
                  error: !!dateError,
                  helperText: dateError,
                  inputProps: { 'data-testid': 'due-date-picker' },
                },
              }}
            />
            {mode === 'edit' && (
              <FormControlLabel
                control={
                  <Checkbox
                    checked={completed}
                    onChange={e => setCompleted(e.target.checked)}
                    inputProps={
                      {
                        'data-testid': 'completed-checkbox',
                      } as React.InputHTMLAttributes<HTMLInputElement>
                    }
                  />
                }
                label="Mark as completed"
              />
            )}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose} color="inherit">
            Cancel
          </Button>
          <Button type="submit" variant="contained" color="primary" data-testid="submit-button">
            {mode === 'create' ? 'Create' : 'Save'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};
