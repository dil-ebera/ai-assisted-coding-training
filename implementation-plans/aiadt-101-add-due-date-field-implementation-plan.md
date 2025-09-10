# AIADT-101 – Add Due Date field to todos

## Objective

Add optional due date functionality to the Todo application, allowing users to set and view deadlines for tasks to enable better prioritization and time management.

### Non-goals

- Reminder notifications, calendar sync, or automatic sorting by due date
- API/backend persistence (future work)
- Complex date validation beyond basic format checks

---

## Architecture/Design Overview

### Data Model Changes

- Extend the `Todo` interface with optional `dueDate?: string` field (ISO 8601 format)
- Maintain backward compatibility with existing todos that don't have due dates

### UI Components

- Add MUI DatePicker to TodoModal for date selection
- Display due date in TodoItem with proper formatting
- Visual differentiation for overdue items (optional badge)

### Dependencies

- Add `@mui/x-date-pickers` and `date-fns` packages
- Wrap application in `LocalizationProvider` with `AdapterDateFns`

### Validation Strategy

- Use MUI DatePicker's built-in validation
- Handle missing/malformed dates gracefully (treat as undefined)
- Prevent submission of clearly invalid dates

---

## Detailed Implementation Steps

### Task 1: Install Required Dependencies

**Status**: TODO  
**Depends On**: None  
**Description**:
Install the required MUI date picker and date formatting dependencies.

**Code Snippets**:

```bash
npm install @mui/x-date-pickers date-fns
npm install --save-dev @types/date-fns
```

**Verification**:

- Dependencies appear in package.json
- No installation errors occur
- Application still builds successfully

### Task 2: Update Todo Data Model

**Status**: TODO  
**Depends On**: None  
**Description**:
Extend the Todo interface to include an optional due date field using ISO 8601 string format for consistency and timezone handling.

**Code Snippets**:

```typescript
// src/types/Todo.ts
export interface Todo {
  id: string;
  title: string;
  description: string;
  completed: boolean;
  createdAt: Date;
  dueDate?: string; // ISO 8601 format
}
```

**Verification**:

- TypeScript compilation passes
- No type errors in existing components
- Interface properly exported

### Task 3: Update TodoContext for Due Date Support

**Status**: TODO  
**Depends On**: [2]  
**Description**:
Modify the TodoContext to handle due dates in addTodo and editTodo functions. Ensure backward compatibility with existing todos.

**Code Snippets**:

```typescript
// src/contexts/TodoContext.tsx - addTodo function
const addTodo = (title: string, description: string, dueDate?: string) => {
  const newTodo: Todo = {
    id: uuidv4(),
    title,
    description,
    completed: false,
    createdAt: new Date(),
    ...(dueDate && { dueDate }), // Only add dueDate if provided
  };
  setTodos([...todos, newTodo]);
};
```

```typescript
// src/contexts/TodoContextType.ts - interface update
export interface TodoContextType {
  todos: Todo[];
  addTodo: (title: string, description: string, dueDate?: string) => void;
  editTodo: (id: string, updates: Partial<Todo>) => void;
  toggleTodoCompletion: (id: string) => void;
  deleteTodo: (id: string) => void;
}
```

**Verification**:

- TodoContext compiles without errors
- addTodo accepts optional dueDate parameter
- editTodo can update dueDate field
- Existing todos without dueDate continue to work

### Task 4: Setup Date Picker Infrastructure

**Status**: TODO  
**Depends On**: [1]  
**Description**:
Configure the MUI LocalizationProvider with AdapterDateFns to enable date picker functionality throughout the application.

**Code Snippets**:

```typescript
// src/main.tsx or src/App.tsx
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';

// Wrap the app or relevant components
<LocalizationProvider dateAdapter={AdapterDateFns}>
  {/* existing app content */}
</LocalizationProvider>
```

**Verification**:

- Application renders without errors
- LocalizationProvider is properly configured
- Date picker components can be imported and used

### Task 5: Add Date Picker to TodoModal

**Status**: TODO  
**Depends On**: [3, 4]  
**Description**:
Integrate MUI DatePicker into the TodoModal component for both create and edit modes. Handle date state and validation properly.

**Code Snippets**:

```typescript
// src/components/TodoModal/TodoModal.tsx
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { format, parseISO } from 'date-fns';

// Add state for due date
const [dueDate, setDueDate] = useState<Date | null>(null);

// In useEffect for form initialization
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
  }
}, [isOpen, mode, initialValues]);

// In handleSubmit
const dueDateString = dueDate ? dueDate.toISOString().split('T')[0] : undefined;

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
```

**Verification**:

- DatePicker renders correctly in both create and edit modes
- Date selection updates state properly
- Form submission includes due date data
- Edit mode loads existing due date correctly
- Modal handles missing due dates gracefully

### Task 6: Display Due Date in TodoItem

**Status**: TODO  
**Depends On**: [2]  
**Description**:
Update TodoItem component to display due date information with proper formatting. Add visual indicators for overdue items.

**Code Snippets**:

```typescript
// src/components/TodoList/TodoItem.tsx
import { format, parseISO, isPast } from 'date-fns';
import { Chip, Box } from '@mui/material';

// In the TodoItem component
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

// In the render section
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
```

**Verification**:

- Due date displays with proper formatting
- Overdue items show visual distinction
- Missing due dates don't cause errors
- Date formatting handles invalid dates gracefully

### Task 7: Update App.tsx for Edit Functionality

**Status**: TODO  
**Depends On**: [5]  
**Description**:
Implement the handleEditTodo function in App.tsx to enable due date editing through the modal system.

**Code Snippets**:

```typescript
// src/App.tsx
import { useState } from 'react';
import { TodoModal } from './components/TodoModal/TodoModal';

function App() {
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editingTodo, setEditingTodo] = useState<Todo | null>(null);

  const handleEditTodo = (todo: Todo) => {
    setEditingTodo(todo);
    setEditModalOpen(true);
  };

  const handleCloseEditModal = () => {
    setEditModalOpen(false);
    setEditingTodo(null);
  };

  return (
    <AtlasThemeProvider>
      <LocalizationProvider dateAdapter={AdapterDateFns}>
        {/* existing JSX */}
        <TodoModal
          isOpen={editModalOpen}
          onClose={handleCloseEditModal}
          mode="edit"
          initialValues={editingTodo ? {
            id: editingTodo.id,
            title: editingTodo.title,
            description: editingTodo.description,
            completed: editingTodo.completed,
            dueDate: editingTodo.dueDate,
          } : undefined}
        />
      </LocalizationProvider>
    </AtlasThemeProvider>
  );
}
```

**Verification**:

- Edit modal opens with correct todo data
- Due date field populates correctly in edit mode
- Modal saves changes including due date updates
- Edit functionality works for todos with and without due dates

### Task 8: Add Date Validation and Error Handling

**Status**: TODO  
**Depends On**: [5]  
**Description**:
Implement proper validation for date inputs and graceful error handling for edge cases.

**Code Snippets**:

```typescript
// src/components/TodoModal/TodoModal.tsx
const [dateError, setDateError] = useState('');

const validateDate = (date: Date | null) => {
  if (!date) return true; // Optional field

  const now = new Date();
  const minDate = new Date(1900, 0, 1);
  const maxDate = new Date(2100, 11, 31);

  if (date < minDate || date > maxDate) {
    setDateError('Please select a valid date');
    return false;
  }

  setDateError('');
  return true;
};

// In DatePicker component
<DatePicker
  label="Due Date"
  value={dueDate}
  onChange={(newValue) => {
    setDueDate(newValue);
    validateDate(newValue);
  }}
  slotProps={{
    textField: {
      error: !!dateError,
      helperText: dateError,
      fullWidth: true,
    },
  }}
/>
```

**Verification**:

- Invalid dates show appropriate error messages
- Form validation prevents submission with invalid dates
- Date picker handles null/undefined values correctly
- Error messages are user-friendly and clear

### Task 9: Update Unit Tests

**Status**: TODO  
**Depends On**: [2, 3, 5, 6, 7]  
**Description**:
Update existing tests and add new tests to cover due date functionality while maintaining existing test coverage.

**Code Snippets**:

```typescript
// src/__tests__/TodoContext.test.tsx
describe('TodoContext with due dates', () => {
  test('addTodo creates todo with due date', () => {
    const dueDate = '2024-12-31';
    // Test implementation
  });

  test('addTodo creates todo without due date', () => {
    // Test implementation
  });

  test('editTodo updates due date', () => {
    // Test implementation
  });
});

// src/__tests__/TodoModal.test.tsx
describe('TodoModal due date functionality', () => {
  test('renders date picker in create mode', () => {
    // Test implementation
  });

  test('loads existing due date in edit mode', () => {
    // Test implementation
  });

  test('validates date input', () => {
    // Test implementation
  });
});

// src/__tests__/TodoItem.test.tsx
describe('TodoItem due date display', () => {
  test('displays due date when present', () => {
    // Test implementation
  });

  test('shows overdue indicator for past dates', () => {
    // Test implementation
  });

  test('handles missing due date gracefully', () => {
    // Test implementation
  });
});
```

**Verification**:

- All existing tests continue to pass
- New tests cover due date functionality
- Test coverage remains at or above baseline
- Edge cases are properly tested

---

## Data/Schema Changes and Migrations

### Data Model Updates

- **Todo Interface**: Add optional `dueDate?: string` field
- **Storage Format**: ISO 8601 string format for consistency
- **Backward Compatibility**: Existing todos without dueDate continue to work

### Migration Strategy

- No migration required (optional field with backward compatibility)
- Existing stored data remains valid
- New todos can optionally include due date

---

## API Contracts and External Integrations

### Internal API Changes

- **TodoContext.addTodo**: Add optional `dueDate?: string` parameter
- **TodoContext.editTodo**: Support dueDate in updates object
- **TodoModal Props**: Extend initialValues to include dueDate

### External Dependencies

- **@mui/x-date-pickers**: DatePicker component and LocalizationProvider
- **date-fns**: Date formatting and validation utilities

---

## Feature Flags/Config Changes

No feature flags required for this implementation.

---

## Tests (unit/integration/e2e) and Test Data

### Unit Tests

- **TodoContext**: Test due date handling in add/edit operations
- **TodoModal**: Test date picker functionality and validation
- **TodoItem**: Test due date display and overdue indicators

### Integration Tests

- **Full workflow**: Create todo with due date, edit due date, display updates
- **Backward compatibility**: Existing todos without due dates continue to work
- **Error handling**: Invalid date inputs handled gracefully

### Test Data

```typescript
// Test todos with various due date scenarios
const testTodos = [
  {
    id: '1',
    title: 'Task 1',
    description: 'Desc 1',
    completed: false,
    createdAt: new Date(),
    dueDate: '2024-12-31',
  },
  { id: '2', title: 'Task 2', description: 'Desc 2', completed: false, createdAt: new Date() }, // No due date
  {
    id: '3',
    title: 'Task 3',
    description: 'Desc 3',
    completed: true,
    createdAt: new Date(),
    dueDate: '2024-01-01',
  }, // Overdue but completed
];
```

---

## Telemetry/Monitoring

### Logging

- Log date parsing errors to console with warning level
- Track due date usage patterns (optional for future analytics)

### Error Handling

- Graceful degradation for invalid date formats
- User-friendly error messages for date validation failures

---

## Risks, Edge Cases, Rollback

### Risks

- **Date format inconsistencies**: Mitigated by using ISO 8601 standard
- **Timezone handling**: Using client-local formatting with date-fns
- **Performance impact**: Minimal due to small data size and efficient date operations

### Edge Cases

- **Invalid date formats**: Handled with try-catch and default to undefined
- **Missing due dates**: Treated as optional field, no display issues
- **Overdue completed tasks**: Show due date but not overdue indicator
- **Future dates**: Allowed and handled normally

### Rollback Plan

- Remove due date display from TodoItem
- Revert TodoModal changes to remove DatePicker
- Revert TodoContext changes to original addTodo signature
- Remove date-related dependencies
- Data remains intact (due date field ignored if not used)

---

## Acceptance Criteria Mapping to Tasks

1. **User can optionally pick a due date when creating a todo** → Tasks 1, 4, 5
2. **Existing todos without due date remain unaffected** → Task 2, 3 (backward compatibility)
3. **Editing a todo shows current due date and allows change or removal** → Tasks 5, 7
4. **Due date shows in todo item list** → Task 6
5. **Validation prevents submission of clearly invalid dates** → Task 8
6. **If persistence already implemented, data persists after page refresh; legacy stored data without dueDate still loads** → Not applicable (persistence not implemented per ticket clarification)
7. **All unit tests pass and coverage ≥ existing baseline** → Task 9

---

## Execution Guide

1. Pick the next task that is not in progress and has all dependencies marked as DONE.
   If multiple tasks are eligible, pick the first one in the list.

2. Execute the selected task:
   a. Set status to IN-PROGRESS
   b. Follow the task description
   c. Complete verification steps
   d. Set status to DONE when verified successfully

3. Continue to the next eligible task until all tasks are completed.
