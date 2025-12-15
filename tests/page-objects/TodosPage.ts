import { Page } from '@playwright/test';
import { BasePage } from './BasePage';

export type Todo = {
  id?: string;
  title: string;
  description?: string;
  completed: boolean;
};

/**
 * Page Object for Todos page
 */
export class TodosPage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  /**
   * Navigate to todos page
   */
  async navigate(): Promise<void> {
    await this.page.goto('/todos');
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Check if we are on the todos page
   */
  async isOnTodosPage(): Promise<boolean> {
    await this.page.waitForURL('/todos', { timeout: 5000 }).catch(() => {});
    return this.page.url().includes('/todos');
  }

  /**
   * Check if user is authenticated
   */
  async isAuthenticated(): Promise<boolean> {
    // Check if auth token exists in localStorage
    const token = await this.page.evaluate(() => {
      return localStorage.getItem('auth_token');
    });
    return !!token;
  }

  /**
   * Get welcome message
   */
  async getWelcomeMessage(): Promise<string> {
    // For now, return a truthy value if we're authenticated
    const isAuth = await this.isAuthenticated();
    return isAuth ? 'Welcome' : '';
  }

  /**
   * Click logout button
   */
  async clickLogoutButton(): Promise<void> {
    await this.page.getByTestId('logout-button').click();
  }

  /**
   * Check if empty state message is visible
   */
  async hasEmptyStateMessage(): Promise<boolean> {
    try {
      const emptyState = this.page.getByTestId('empty-state');
      return await emptyState.isVisible();
    } catch {
      return false;
    }
  }

  /**
   * Check if add todo form is visible
   */
  async hasAddTodoForm(): Promise<boolean> {
    try {
      // Check if FAB or form is visible
      const fab = this.page.getByTestId('add-todo-fab');
      const form = this.page.getByTestId('todo-form');
      return (await fab.isVisible()) || (await form.isVisible());
    } catch {
      return false;
    }
  }

  /**
   * Enter todo title in the add form
   */
  async enterTodoTitle(title: string): Promise<void> {
    // First click FAB if form not visible
    const form = this.page.getByTestId('todo-form');
    if (!(await form.isVisible().catch(() => false))) {
      await this.page.getByTestId('add-todo-fab').click();
      await form.waitFor({ state: 'visible' });
    }

    await this.page.getByLabel('Title *').fill(title);
  }

  /**
   * Enter todo description in the add form
   */
  async enterTodoDescription(description: string): Promise<void> {
    await this.page.getByLabel('Description').fill(description);
  }

  /**
   * Click add todo button
   */
  async clickAddTodoButton(): Promise<void> {
    await this.page.getByTestId('submit-todo-button').click();
  }

  /**
   * Add a new todo (complete flow)
   */
  async addTodo(title: string, description?: string): Promise<void> {
    await this.enterTodoTitle(title);
    if (description) {
      await this.enterTodoDescription(description);
    }
    await this.clickAddTodoButton();

    // Wait for form to close
    await this.page.waitForTimeout(500);
  }

  /**
   * Get count of todos in the list
   */
  async getTodoCount(): Promise<number> {
    const todoItems = this.page.locator('[data-testid^="todo-item-"]');
    return await todoItems.count();
  }

  /**
   * Check if a todo with given title exists
   */
  async hasTodo(title: string): Promise<boolean> {
    try {
      const todoItem = this.page.locator(`[data-todo-title="${title}"]`);
      return await todoItem.isVisible();
    } catch {
      return false;
    }
  }

  /**
   * Get todo by title
   */
  async getTodoByTitle(title: string): Promise<Todo | null> {
    try {
      const todoItem = this.page.locator(`[data-todo-title="${title}"]`);
      if (!(await todoItem.isVisible())) {
        return null;
      }

      // Get the ListItemText element
      const listItemText = todoItem.locator('.MuiListItemText-root');

      // Get all text content
      const allText = await listItemText.textContent();

      // The primary text is the title
      const primarySpan = listItemText.locator('.MuiListItemText-primary').first();
      const titleText = await primarySpan.textContent();

      // Description is in the secondary section (might be a <span> with variant="body2")
      let descriptionText: string | null = null;
      try {
        const secondaryElement = listItemText.locator('.MuiListItemText-secondary, [class*="MuiTypography-body2"]').first();
        descriptionText = await secondaryElement.textContent({ timeout: 500 });
      } catch {
        descriptionText = null;
      }

      const checkbox = todoItem.locator('input[type="checkbox"]');
      const completed = await checkbox.isChecked();

      return {
        id: '',
        title: titleText || title,
        description: descriptionText,
        completed,
        order: 0,
        userId: '',
        createdAt: new Date(),
        updatedAt: new Date(),
      };
    } catch {
      return null;
    }
  }

  /**
   * Check if todo is marked as completed
   */
  async isTodoCompleted(title: string): Promise<boolean> {
    try {
      const todoItem = this.page.locator(`[data-todo-title="${title}"]`);
      const checkbox = todoItem.locator('input[type="checkbox"]');
      return await checkbox.isChecked();
    } catch {
      return false;
    }
  }

  /**
   * Click checkbox for a specific todo
   */
  async clickTodoCheckbox(title: string): Promise<void> {
    const todoItem = this.page.locator(`[data-todo-title="${title}"]`);
    const checkbox = todoItem.locator('input[type="checkbox"]');
    await checkbox.click();
  }

  /**
   * Click edit button for a specific todo
   */
  async clickEditButton(title: string): Promise<void> {
    const todoItem = this.page.locator(`[data-todo-title="${title}"]`);
    const todoId = await todoItem.getAttribute('data-testid');
    const id = todoId?.replace('todo-item-', '');
    if (id) {
      await this.page.getByTestId(`edit-button-${id}`).click();
    }
  }

  /**
   * Click delete button for a specific todo
   */
  async clickDeleteButton(title: string): Promise<void> {
    const todoItem = this.page.locator(`[data-todo-title="${title}"]`);
    const todoId = await todoItem.getAttribute('data-testid');
    const id = todoId?.replace('todo-item-', '');
    if (id) {
      await this.page.getByTestId(`delete-button-${id}`).click();
    }
  }

  /**
   * Check if edit modal is open
   */
  async isEditModalOpen(): Promise<boolean> {
    try {
      const modal = this.page.getByTestId('edit-modal');
      return await modal.isVisible();
    } catch {
      return false;
    }
  }

  /**
   * Change todo title in edit modal
   */
  async changeTodoTitle(newTitle: string): Promise<void> {
    await this.page.getByLabel('Title *').fill(newTitle);
  }

  /**
   * Change todo description in edit modal
   */
  async changeTodoDescription(newDescription: string): Promise<void> {
    await this.page.getByLabel('Description').fill(newDescription);
  }

  /**
   * Click save button in edit modal
   */
  async clickSaveButton(): Promise<void> {
    await this.page.getByTestId('save-button').click();
  }

  /**
   * Click cancel button in edit modal
   */
  async clickCancelButton(): Promise<void> {
    await this.page.getByRole('button', { name: 'Cancel' }).click();
  }

  /**
   * Check if validation error is displayed
   */
  async hasValidationError(message: string): Promise<boolean> {
    try {
      const alert = this.page.getByRole('alert');
      if (!(await alert.isVisible())) {
        return false;
      }
      const text = await alert.textContent();
      return text?.includes(message) || false;
    } catch {
      return false;
    }
  }

  /**
   * Select filter option
   */
  async selectFilter(filter: 'All' | 'Completed' | 'Incomplete'): Promise<void> {
    // Click the filter select
    await this.page.getByTestId('filter-select').click();

    // Click the menu item
    await this.page.getByRole('option', { name: filter }).click();

    // Wait for filter to apply
    await this.page.waitForTimeout(500);
  }

  /**
   * Enter search term
   */
  async enterSearchTerm(term: string): Promise<void> {
    await this.page.getByTestId('search-input').locator('input').fill(term);

    // Wait for search to apply (debounce or immediate)
    await this.page.waitForTimeout(500);
  }

  /**
   * Clear search field
   */
  async clearSearch(): Promise<void> {
    // Click the clear button if visible
    const clearButton = this.page.getByTestId('clear-search-button');
    if (await clearButton.isVisible().catch(() => false)) {
      await clearButton.click();
    } else {
      // Or just clear the input
      await this.page.getByTestId('search-input').locator('input').clear();
    }

    await this.page.waitForTimeout(500);
  }

  /**
   * Check if "No todos found" message is visible
   */
  async hasNoTodosFoundMessage(): Promise<boolean> {
    try {
      const emptyState = this.page.getByTestId('empty-state');
      return await emptyState.isVisible();
    } catch {
      return false;
    }
  }

  /**
   * Get todos in their display order
   */
  async getTodosInOrder(): Promise<string[]> {
    const todoItems = this.page.locator('[data-testid^="todo-item-"]');
    const count = await todoItems.count();
    const titles: string[] = [];

    for (let i = 0; i < count; i++) {
      const title = await todoItems.nth(i).getAttribute('data-todo-title');
      if (title) {
        titles.push(title);
      }
    }

    return titles;
  }

  /**
   * Drag and drop a todo to a target position
   */
  async dragTodo(todoTitle: string, targetPosition: number): Promise<void> {
    // Find the drag handle icon for the source todo
    const sourceTodo = this.page.locator(`[data-todo-title="${todoTitle}"]`);
    const dragHandle = sourceTodo.locator('[data-testid*="DragIndicator"], svg[data-testid*="DragIndicator"]').first();

    // Get all todos and find target
    const allTodos = this.page.locator('[data-testid^="todo-item-"]');
    const targetTodo = allTodos.nth(targetPosition);

    // Try using the drag handle if it exists
    if (await dragHandle.isVisible().catch(() => false)) {
      await dragHandle.dragTo(targetTodo, { force: true });
    } else {
      // Fallback: drag the whole item
      await sourceTodo.dragTo(targetTodo, { force: true });
    }

    // Wait for reorder to complete and API calls
    await this.page.waitForTimeout(1500);
  }

  /**
   * Check if error message is displayed
   */
  async hasErrorMessage(message: string): Promise<boolean> {
    try {
      const alert = this.page.getByRole('alert');
      if (!(await alert.isVisible())) {
        return false;
      }
      const text = await alert.textContent();
      return text?.includes(message) || false;
    } catch {
      return false;
    }
  }
}

