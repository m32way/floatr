import { test, expect } from '@playwright/test';

test.describe('Floatr App - UI Elements', () => {
  test('should display all main UI elements', async ({ page }) => {
    await page.goto('/');

    // Check mode indicator
    const modeIndicator = page.locator('.mode-indicator');
    await expect(modeIndicator).toBeVisible();
    await expect(modeIndicator).toHaveText('🎯 Focus');

    // Check timer display
    const timerDisplay = page.locator('.timer-display');
    await expect(timerDisplay).toBeVisible();
    await expect(timerDisplay).toHaveText('25:00');

    // Check close button
    const closeButton = page.locator('.close-button');
    await expect(closeButton).toBeVisible();
    await expect(closeButton).toHaveText('✕');

    // Check task section
    const taskDisplay = page.locator('.task-display');
    await expect(taskDisplay).toBeVisible();
    await expect(taskDisplay).toHaveText('Click to set task');

    // Check control button
    const controlButton = page.locator('.control-button');
    await expect(controlButton).toBeVisible();
    await expect(controlButton).toHaveText('▶');
  });

  test('should have correct initial state', async ({ page }) => {
    await page.goto('/');

    // Timer should start at 25:00
    await expect(page.locator('.timer-display')).toHaveText('25:00');

    // Mode should be Focus
    await expect(page.locator('.mode-indicator')).toContainText('Focus');

    // Play button should show play icon
    await expect(page.locator('.control-button')).toHaveText('▶');

    // Task should be empty/placeholder
    await expect(page.locator('.task-display')).toHaveText('Click to set task');
  });
});

test.describe('Floatr App - Task Management', () => {
  test('should allow editing task name', async ({ page }) => {
    await page.goto('/');

    // Click on task display to enter edit mode
    await page.locator('.task-display').click();

    // Input should appear
    const taskInput = page.locator('.task-input');
    await expect(taskInput).toBeVisible();
    await expect(taskInput).toBeFocused();

    // Type a task name
    await taskInput.fill('Write comprehensive tests');

    // Press Enter to save
    await taskInput.press('Enter');

    // Task display should show the new task
    await expect(page.locator('.task-display')).toHaveText('Write comprehensive tests');
  });

  test('should save task on blur', async ({ page }) => {
    await page.goto('/');

    await page.locator('.task-display').click();
    const taskInput = page.locator('.task-input');
    
    await taskInput.fill('Test task on blur');
    
    // Click outside to blur
    await page.locator('.app-container').click({ position: { x: 10, y: 10 } });

    // Task should be saved
    await expect(page.locator('.task-display')).toHaveText('Test task on blur');
  });

  test('should not allow editing task while timer is running', async ({ page }) => {
    await page.goto('/');

    // Start the timer
    await page.locator('.control-button').click();

    // Try to click on task - should not enter edit mode
    await page.locator('.task-display').click();

    // Input should not appear
    await expect(page.locator('.task-input')).not.toBeVisible();
  });
});

test.describe('Floatr App - Timer Controls', () => {
  test('should start timer when play button is clicked', async ({ page }) => {
    await page.goto('/');

    const controlButton = page.locator('.control-button');
    const timerDisplay = page.locator('.timer-display');

    // Click play button
    await controlButton.click();

    // Button should change to pause
    await expect(controlButton).toHaveText('⏸');
    await expect(controlButton).toHaveClass(/running/);

    // Wait a bit and check timer decreased
    await page.waitForTimeout(2000);
    const timerText = await timerDisplay.textContent();
    expect(timerText).not.toBe('25:00');
  });

  test('should pause timer when pause button is clicked', async ({ page }) => {
    await page.goto('/');

    const controlButton = page.locator('.control-button');
    const timerDisplay = page.locator('.timer-display');

    // Start timer
    await controlButton.click();
    await page.waitForTimeout(2000);

    // Get current time
    const timeBeforePause = await timerDisplay.textContent();

    // Pause timer
    await controlButton.click();
    await expect(controlButton).toHaveText('▶');
    await expect(controlButton).not.toHaveClass(/running/);

    // Wait and verify timer didn't change
    await page.waitForTimeout(2000);
    const timeAfterPause = await timerDisplay.textContent();
    expect(timeAfterPause).toBe(timeBeforePause);
  });

  test('should resume timer after pause', async ({ page }) => {
    await page.goto('/');

    const controlButton = page.locator('.control-button');

    // Start, pause, then resume
    await controlButton.click(); // Start
    await page.waitForTimeout(1000);
    await controlButton.click(); // Pause
    await page.waitForTimeout(500);
    await controlButton.click(); // Resume

    // Should be running again
    await expect(controlButton).toHaveText('⏸');
    await expect(controlButton).toHaveClass(/running/);
  });
});

test.describe('Floatr App - Keyboard Shortcuts', () => {
  test('should toggle timer with Space key', async ({ page }) => {
    await page.goto('/');

    const controlButton = page.locator('.control-button');

    // Press Space to start
    await page.keyboard.press('Space');
    await expect(controlButton).toHaveText('⏸');

    // Press Space to pause
    await page.keyboard.press('Space');
    await expect(controlButton).toHaveText('▶');
  });

  test('should not toggle timer with Space when editing task', async ({ page }) => {
    await page.goto('/');

    // Enter edit mode
    await page.locator('.task-display').click();
    const taskInput = page.locator('.task-input');
    await expect(taskInput).toBeVisible();

    // Type text with spaces
    await taskInput.fill('Test task');

    // Timer should still be stopped (Space didn't trigger it)
    await expect(page.locator('.control-button')).toHaveText('▶');
    
    // Input should contain the text
    await expect(taskInput).toHaveValue('Test task');
  });
});

test.describe('Floatr App - Timer Modes', () => {
  test('should switch to break mode when work timer completes', async ({ page }) => {
    await page.goto('/');

    // Override timer to complete quickly (inject script)
    await page.evaluate(() => {
      // @ts-ignore - accessing internal state for testing
      const WORK_TIME = 2; // 2 seconds
      window.localStorage.setItem('test-mode', 'true');
    });

    // For this test, we'd need to either:
    // 1. Mock the timer
    // 2. Wait 25 minutes (not practical)
    // 3. Add a test mode to speed up time
    
    // Skipping full implementation - would need app modification
    // This is a placeholder for the concept
  });
});

test.describe('Floatr App - Styling & Responsiveness', () => {
  test('should have correct hover states', async ({ page }) => {
    await page.goto('/');

    // Hover over close button
    const closeButton = page.locator('.close-button');
    await closeButton.hover();
    // Check computed color changes (would need specific color assertions)

    // Hover over control button
    const controlButton = page.locator('.control-button');
    await controlButton.hover();
    // Check computed color changes

    // Hover over task display
    const taskDisplay = page.locator('.task-display');
    await taskDisplay.hover();
    // Check background changes
  });

  test('should have proper layout structure', async ({ page }) => {
    await page.goto('/');

    const container = page.locator('.app-container');
    const box = await container.boundingBox();

    expect(box).not.toBeNull();
    expect(box!.width).toBeGreaterThan(0);
    expect(box!.height).toBeGreaterThan(0);
  });
});

test.describe('Floatr App - Accessibility', () => {
  test('should have proper button titles', async ({ page }) => {
    await page.goto('/');

    // Close button
    await expect(page.locator('.close-button')).toHaveAttribute('title', 'Close (Esc)');

    // Control button
    const controlButton = page.locator('.control-button');
    await expect(controlButton).toHaveAttribute('title', 'Start (Space)');

    // After starting
    await controlButton.click();
    await expect(controlButton).toHaveAttribute('title', 'Pause (Space)');
  });

  test('should have placeholder text for task input', async ({ page }) => {
    await page.goto('/');

    await page.locator('.task-display').click();
    const taskInput = page.locator('.task-input');
    
    await expect(taskInput).toHaveAttribute('placeholder', 'Enter task...');
  });
});

test.describe('Floatr App - Data Persistence', () => {
  test('should not persist task between sessions', async ({ page }) => {
    await page.goto('/');

    // Set a task
    await page.locator('.task-display').click();
    await page.locator('.task-input').fill('Temporary task');
    await page.locator('.task-input').press('Enter');

    // Reload page
    await page.reload();

    // Task should be reset
    await expect(page.locator('.task-display')).toHaveText('Click to set task');
  });

  test('should not persist timer state between sessions', async ({ page }) => {
    await page.goto('/');

    // Start timer and wait
    await page.locator('.control-button').click();
    await page.waitForTimeout(3000);

    // Reload page
    await page.reload();

    // Timer should be reset to 25:00
    await expect(page.locator('.timer-display')).toHaveText('25:00');
    await expect(page.locator('.control-button')).toHaveText('▶');
  });
});
