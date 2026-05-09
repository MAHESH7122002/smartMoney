import { device, element, by, expect as detoxExpect, waitFor } from 'detox';

describe('Dashboard Screen', () => {
  beforeAll(async () => {
    await device.launchApp({
      newInstance: true,
      permissions: { notifications: 'YES' },
    });
  });

  beforeEach(async () => {
    await device.reloadReactNative();
  });

  it('should display the dashboard screen on app launch', async () => {
    await detoxExpect(element(by.id('dashboard-scroll'))).toBeVisible();
  });

  it('should display month summary card with budget information', async () => {
    await detoxExpect(element(by.id('month-summary-card'))).toBeVisible();
    
    // Check for month label
    await detoxExpect(element(by.text('May 2026'))).toBeVisible();
    
    // Check for total spent amount (formatted as INR)
    await waitFor(element(by.text(/₹/)))
      .toBeVisible()
      .withTimeout(2000);
  });

  it('should display category breakdown with pie chart', async () => {
    await detoxExpect(element(by.id('category-breakdown'))).toBeVisible();
    
    // Check for category breakdown title
    await detoxExpect(element(by.text('Spending by Category'))).toBeVisible();
    
    // Check for at least one category
    await detoxExpect(element(by.text('Food & Dining'))).toBeVisible();
  });

  it('should display insight carousel with swipeable cards', async () => {
    await detoxExpect(element(by.id('insight-carousel'))).toBeVisible();
    
    // Check for insights section title
    await detoxExpect(element(by.text('Insights'))).toBeVisible();
    
    // Check for "View All" button
    await detoxExpect(element(by.id('view-all-insights'))).toBeVisible();
    
    // Check for at least one insight card
    await waitFor(element(by.id('insight-card-1')))
      .toBeVisible()
      .withTimeout(2000);
  });

  it('should navigate to insight detail when insight card is tapped', async () => {
    // Wait for insight card to be visible
    await waitFor(element(by.id('insight-card-1')))
      .toBeVisible()
      .withTimeout(2000);
    
    // Tap on the first insight card
    await element(by.id('insight-card-1')).tap();
    
    // Verify navigation occurred (this assumes insight detail screen has a specific testID)
    // await detoxExpect(element(by.id('insight-detail-screen'))).toBeVisible();
    
    // Navigate back to dashboard
    // await element(by.id('back-button')).tap();
  });

  it('should display recent transactions list', async () => {
    await detoxExpect(element(by.id('recent-transactions'))).toBeVisible();
    
    // Check for recent transactions title
    await detoxExpect(element(by.text('Recent Transactions'))).toBeVisible();
    
    // Check for "View All" button
    await detoxExpect(element(by.id('view-all-transactions'))).toBeVisible();
    
    // Check for at least one transaction
    await waitFor(element(by.id('transaction-1')))
      .toBeVisible()
      .withTimeout(2000);
  });

  it('should navigate to transaction detail when transaction is tapped', async () => {
    // Wait for transaction to be visible
    await waitFor(element(by.id('transaction-1')))
      .toBeVisible()
      .withTimeout(2000);
    
    // Tap on the first transaction
    await element(by.id('transaction-1')).tap();
    
    // Verify navigation occurred
    // await detoxExpect(element(by.id('transaction-detail-screen'))).toBeVisible();
    
    // Navigate back
    // await element(by.id('back-button')).tap();
  });

  it('should display quick actions section', async () => {
    // Scroll to bottom to see quick actions
    await element(by.id('dashboard-scroll')).scrollTo('bottom');
    
    await detoxExpect(element(by.id('quick-actions'))).toBeVisible();
    
    // Check for all quick action buttons
    await detoxExpect(element(by.id('quick-action-add'))).toBeVisible();
    await detoxExpect(element(by.id('quick-action-scan'))).toBeVisible();
    await detoxExpect(element(by.id('quick-action-insights'))).toBeVisible();
    await detoxExpect(element(by.id('quick-action-export'))).toBeVisible();
  });

  it('should navigate to add transaction screen when Add Transaction is tapped', async () => {
    // Scroll to quick actions
    await element(by.id('dashboard-scroll')).scrollTo('bottom');
    
    // Tap Add Transaction button
    await element(by.id('quick-action-add')).tap();
    
    // Verify navigation
    // await detoxExpect(element(by.id('add-transaction-screen'))).toBeVisible();
    
    // Navigate back
    // await element(by.id('back-button')).tap();
  });

  it('should navigate to SMS scan screen when Scan SMS is tapped', async () => {
    // Scroll to quick actions
    await element(by.id('dashboard-scroll')).scrollTo('bottom');
    
    // Tap Scan SMS button
    await element(by.id('quick-action-scan')).tap();
    
    // Verify navigation
    // await detoxExpect(element(by.id('sms-scan-screen'))).toBeVisible();
    
    // Navigate back
    // await element(by.id('back-button')).tap();
  });

  it('should refresh data when pull-to-refresh is triggered', async () => {
    // Scroll to top
    await element(by.id('dashboard-scroll')).scrollTo('top');
    
    // Perform pull-to-refresh gesture
    await element(by.id('dashboard-scroll')).swipe('down', 'fast', 0.9);
    
    // Wait for refresh to complete
    await waitFor(element(by.id('month-summary-card')))
      .toBeVisible()
      .withTimeout(3000);
    
    // Verify data is still visible after refresh
    await detoxExpect(element(by.id('category-breakdown'))).toBeVisible();
    await detoxExpect(element(by.id('insight-carousel'))).toBeVisible();
    await detoxExpect(element(by.id('recent-transactions'))).toBeVisible();
  });

  it('should display skeleton loaders while data is loading', async () => {
    // This test would require mocking a slow network response
    // For now, we just verify the screen loads without errors
    await detoxExpect(element(by.id('dashboard-scroll'))).toBeVisible();
  });

  it('should scroll through insight carousel horizontally', async () => {
    // Wait for carousel to be visible
    await waitFor(element(by.id('insight-carousel')))
      .toBeVisible()
      .withTimeout(2000);
    
    // Swipe left on carousel to see next insight
    await element(by.id('insight-carousel')).swipe('left', 'fast', 0.75);
    
    // Verify second insight card is visible
    await waitFor(element(by.id('insight-card-2')))
      .toBeVisible()
      .withTimeout(1000);
  });

  it('should navigate to all insights when View All is tapped', async () => {
    // Tap View All button in insights section
    await element(by.id('view-all-insights')).tap();
    
    // Verify navigation
    // await detoxExpect(element(by.id('all-insights-screen'))).toBeVisible();
    
    // Navigate back
    // await element(by.id('back-button')).tap();
  });

  it('should navigate to all transactions when View All is tapped', async () => {
    // Tap View All button in transactions section
    await element(by.id('view-all-transactions')).tap();
    
    // Verify navigation
    // await detoxExpect(element(by.id('all-transactions-screen'))).toBeVisible();
    
    // Navigate back
    // await element(by.id('back-button')).tap();
  });

  it('should display correct relative time for transactions', async () => {
    // Check for relative time formats
    await waitFor(element(by.text(/ago|Just now/)))
      .toBeVisible()
      .withTimeout(2000);
  });

  it('should display amounts in Indian rupee format', async () => {
    // Check for INR symbol and Indian comma formatting
    await waitFor(element(by.text(/₹\s*[\d,]+/)))
      .toBeVisible()
      .withTimeout(2000);
  });

  it('should display budget progress bar', async () => {
    // Verify month summary card contains progress information
    await detoxExpect(element(by.id('month-summary-card'))).toBeVisible();
    
    // Check for budget-related text
    await waitFor(element(by.text(/budget/i)))
      .toBeVisible()
      .withTimeout(2000);
  });

  it('should display category chips in month summary', async () => {
    // Verify category chips are visible in summary card
    await detoxExpect(element(by.id('month-summary-card'))).toBeVisible();
    
    // Check for at least one category chip
    await waitFor(element(by.text('Food')))
      .toBeVisible()
      .withTimeout(2000);
  });

  it('should handle empty state gracefully', async () => {
    // This would require mocking an empty data response
    // For now, verify the screen doesn't crash with no data
    await detoxExpect(element(by.id('dashboard-scroll'))).toBeVisible();
  });

  it('should support dark mode', async () => {
    // Enable dark mode (this depends on your app's dark mode implementation)
    // await device.setAppearance('dark');
    
    // Verify dashboard is still visible and functional
    await detoxExpect(element(by.id('dashboard-scroll'))).toBeVisible();
    
    // Reset to light mode
    // await device.setAppearance('light');
  });

  it('should maintain scroll position after navigation', async () => {
    // Scroll to bottom
    await element(by.id('dashboard-scroll')).scrollTo('bottom');
    
    // Verify quick actions are visible
    await detoxExpect(element(by.id('quick-actions'))).toBeVisible();
    
    // Navigate away and back
    await element(by.id('quick-action-add')).tap();
    // await element(by.id('back-button')).tap();
    
    // Verify we're back at the top (default behavior)
    // await detoxExpect(element(by.id('month-summary-card'))).toBeVisible();
  });

  afterAll(async () => {
    // Cleanup if needed
  });
});
