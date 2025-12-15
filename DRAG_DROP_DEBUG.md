# Drag & Drop Debugging

## How to Test

1. **Open the app**: http://localhost:3000
2. **Login** with: test@example.com / password123
3. **Create 3 todos**: Todo 1, Todo 2, Todo 3
4. **Open browser console** (F12 or Cmd+Option+J)
5. **Drag a todo** using the ≡ (drag handle) icon
6. **Check console logs**

## Expected Console Output

```
handleReorder called with 3 todos
Todo Todo 1: original order=0, new order=1, todo.order=1
→ Updating Todo 1 order to 1
Todo Todo 2: original order=1, new order=0, todo.order=0
→ Updating Todo 2 order to 0
Todo Todo 3: original order=2, new order=2, todo.order=2
Making 2 update requests
[Network tab] PUT /api/todos/[id] with body: { order: 1 }
[Network tab] PUT /api/todos/[id] with body: { order: 0 }
All order updates complete
```

## If No Console Logs Appear

### Possible Issues

1. **Drag not working**
   - Make sure you're dragging the ≡ icon (drag handle)
   - Not dragging the checkbox or buttons
   - Check if DndContext is wrapping the list

2. **handleReorder not called**
   - Check if onReorder prop is passed to TodoList
   - Verify handleDragEnd is firing

3. **No network requests**
   - Check if originalOrder === newOrder for all todos
   - Verify PUT requests are being made

## Current Implementation

### TodoList.tsx
```tsx
const handleDragEnd = (event: DragEndEvent) => {
  const { active, over } = event;
  const oldIndex = todos.findIndex((t) => t.id === active.id);
  const newIndex = todos.findIndex((t) => t.id === over.id);

  const reorderedTodos = arrayMove(todos, oldIndex, newIndex);
  const todosWithNewOrder = reorderedTodos.map((todo, index) => ({
    ...todo,
    order: index,  // Set new order
  }));

  if (onReorder) {
    onReorder(todosWithNewOrder);  // Calls handleReorder
  }
}
```

### page.tsx
```tsx
const handleReorder = async (reorderedTodos: Todo[]) => {
  const originalOrders = new Map(todos.map(t => [t.id, t.order]));
  setTodos(reorderedTodos);

  // Compare original vs new order
  reorderedTodos.forEach((todo, newOrder) => {
    const originalOrder = originalOrders.get(todo.id);
    if (originalOrder !== newOrder) {
      // Make PUT request
    }
  });
}
```

## The Fix

**Before**: Compared `todo.order !== index` (always false because already set)
**After**: Compare `originalOrder !== newOrder` (correct comparison)

This should now make network requests for todos that moved!

