import React, { useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { VictoryPie } from 'victory-native';
import { useRouter } from 'expo-router';
import type { Transaction, Insight } from '@sma/shared-types';
import { formatINR, paiseToRupees } from '@sma/shared-types';

// Skeleton placeholder for loading states
import SkeletonPlaceholder from 'react-native-skeleton-placeholder';

// tRPC hooks (to be implemented)
// import { trpc } from '../utils/trpc';

// Mock hooks for now - replace with actual tRPC hooks
const useMockTransactions = () => ({
  data: [] as Transaction[],
  isLoading: false,
  refetch: async () => {},
});

const useMockInsights = () => ({
  data: [] as Insight[],
  isLoading: false,
  refetch: async () => {},
});

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface DashboardProps {}

export default function Dashboard({}: DashboardProps): JSX.Element {
  const router = useRouter();
  
  // Replace with actual tRPC hooks
  // const { data: transactions, isLoading: transactionsLoading, refetch: refetchTransactions } = 
  //   trpc.transactions.list.useQuery({ limit: 5 });
  // const { data: insights, isLoading: insightsLoading, refetch: refetchInsights } = 
  //   trpc.insights.list.useQuery({ limit: 3 });
  
  const { data: transactions, isLoading: transactionsLoading, refetch: refetchTransactions } = 
    useMockTransactions();
  const { data: insights, isLoading: insightsLoading, refetch: refetchInsights } = 
    useMockInsights();

  const [refreshing, setRefreshing] = React.useState(false);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await Promise.all([refetchTransactions(), refetchInsights()]);
    setRefreshing(false);
  }, [refetchTransactions, refetchInsights]);

  const isLoading = transactionsLoading || insightsLoading;

  return (
    <ScrollView
      className="flex-1 bg-surface-soft dark:bg-gray-900"
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor="#00A86B"
          colors={['#00A86B']}
        />
      }
      testID="dashboard-scroll"
    >
      {/* Month Summary Card */}
      {isLoading ? (
        <MonthSummaryCardSkeleton />
      ) : (
        <MonthSummaryCard
          totalSpent={245000} // 2450 INR in paise
          budget={500000} // 5000 INR budget
          percentChange={-12.5}
          month="May 2026"
        />
      )}

      {/* Category Breakdown */}
      <View className="mt-4 px-6">
        <Text className="text-xl font-semibold text-text-primary dark:text-white mb-3">
          Spending by Category
        </Text>
        {isLoading ? (
          <CategoryBreakdownSkeleton />
        ) : (
          <CategoryBreakdown
            categories={[
              { name: 'Food & Dining', amount: 85000, color: '#F97316', icon: '🍽️' },
              { name: 'Transport', amount: 45000, color: '#8B5CF6', icon: '🚗' },
              { name: 'Shopping', amount: 65000, color: '#EC4899', icon: '🛍️' },
              { name: 'Bills', amount: 50000, color: '#06B6D4', icon: '💡' },
            ]}
          />
        )}
      </View>

      {/* Insight Carousel */}
      <View className="mt-6">
        <View className="px-6 mb-3 flex-row justify-between items-center">
          <Text className="text-xl font-semibold text-text-primary dark:text-white">
            Insights
          </Text>
          <TouchableOpacity
            onPress={() => router.push('/insights')}
            testID="view-all-insights"
          >
            <Text className="text-sm font-medium text-savings-green">View All</Text>
          </TouchableOpacity>
        </View>
        {isLoading ? (
          <InsightCarouselSkeleton />
        ) : (
          <InsightCarousel
            insights={[
              {
                id: '1',
                type: 'savings',
                title: '₹ 1,500 savings opportunity',
                body: 'You ordered food 18 times this month — 6 more than last month.',
                severity: 'medium',
                amount: 150000,
              },
              {
                id: '2',
                type: 'warning',
                title: 'Budget alert',
                body: 'You've spent 85% of your monthly budget with 10 days remaining.',
                severity: 'high',
                amount: null,
              },
              {
                id: '3',
                type: 'info',
                title: 'Spending trend',
                body: 'Your transport costs are 20% lower than last month.',
                severity: 'low',
                amount: null,
              },
            ]}
            onInsightPress={(id) => router.push(`/insights/${id}`)}
          />
        )}
      </View>

      {/* Recent Transactions */}
      <View className="mt-6 px-6">
        <View className="mb-3 flex-row justify-between items-center">
          <Text className="text-xl font-semibold text-text-primary dark:text-white">
            Recent Transactions
          </Text>
          <TouchableOpacity
            onPress={() => router.push('/transactions')}
            testID="view-all-transactions"
          >
            <Text className="text-sm font-medium text-savings-green">View All</Text>
          </TouchableOpacity>
        </View>
        {isLoading ? (
          <RecentTransactionsSkeleton />
        ) : (
          <RecentTransactions
            transactions={[
              {
                id: '1',
                merchant: 'Swiggy Order',
                category: 'Food & Dining',
                categoryColor: '#F97316',
                categoryIcon: '🍽️',
                amount: 34900,
                timestamp: Date.now() - 3600000,
                type: 'debit',
              },
              {
                id: '2',
                merchant: 'Uber Trip',
                category: 'Transport',
                categoryColor: '#8B5CF6',
                categoryIcon: '🚗',
                amount: 15000,
                timestamp: Date.now() - 7200000,
                type: 'debit',
              },
            ]}
            onTransactionPress={(id) => router.push(`/transactions/${id}`)}
          />
        )}
      </View>

      {/* Quick Actions */}
      <View className="mt-6 px-6 pb-8">
        <Text className="text-xl font-semibold text-text-primary dark:text-white mb-3">
          Quick Actions
        </Text>
        <QuickActions
          onAddTransaction={() => router.push('/transactions/add')}
          onScanSms={() => router.push('/sms-scan')}
          onGenerateInsights={() => router.push('/insights/generate')}
          onExport={() => router.push('/export')}
        />
      </View>
    </ScrollView>
  );
}

// ============================================================================
// MonthSummaryCard Component
// ============================================================================

interface MonthSummaryCardProps {
  totalSpent: number; // in paise
  budget: number; // in paise
  percentChange: number;
  month: string;
}

function MonthSummaryCard({
  totalSpent,
  budget,
  percentChange,
  month,
}: MonthSummaryCardProps): JSX.Element {
  const percentUsed = (totalSpent / budget) * 100;
  const isOverBudget = totalSpent > budget;

  return (
    <View
      className="bg-gradient-to-b from-artha-navy to-artha-navy-light rounded-b-3xl px-6 py-5 pt-12"
      testID="month-summary-card"
    >
      {/* Month Label */}
      <Text className="text-sm font-medium text-white/65 mb-1">{month}</Text>

      {/* Total Spent */}
      <Text
        className="text-3xl font-medium text-white mb-2"
        style={{ fontFamily: 'JetBrainsMono-Medium' }}
      >
        {formatINR(totalSpent)}
      </Text>

      {/* Budget Progress */}
      <View className="flex-row items-center mb-3">
        <Text className="text-xs text-white/65 mr-2">
          of {formatINR(budget)} budget
        </Text>
        <View
          className={`px-2 py-1 rounded-full ${
            percentChange < 0 ? 'bg-savings-green/20' : 'bg-danger-red/20'
          }`}
        >
          <Text
            className={`text-xs font-medium ${
              percentChange < 0 ? 'text-savings-green' : 'text-danger-red'
            }`}
            style={{ fontFamily: 'JetBrainsMono-Regular' }}
          >
            {percentChange > 0 ? '+' : ''}
            {percentChange.toFixed(1)}%
          </Text>
        </View>
      </View>

      {/* Progress Bar */}
      <View className="h-1.5 bg-white/20 rounded-full overflow-hidden">
        <View
          className={`h-full ${
            isOverBudget ? 'bg-danger-red' : 'bg-savings-green'
          }`}
          style={{ width: `${Math.min(percentUsed, 100)}%` }}
        />
      </View>

      {/* Category Chips */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        className="mt-4 -mx-6 px-6"
      >
        <CategoryChip label="Food" amount={85000} />
        <CategoryChip label="Transport" amount={45000} />
        <CategoryChip label="Shopping" amount={65000} />
        <CategoryChip label="Bills" amount={50000} />
      </ScrollView>
    </View>
  );
}

function CategoryChip({ label, amount }: { label: string; amount: number }): JSX.Element {
  return (
    <View className="bg-white/10 rounded-full px-3 py-1.5 mr-2">
      <Text className="text-xs text-white/90">{label}</Text>
      <Text
        className="text-xs font-medium text-white"
        style={{ fontFamily: 'JetBrainsMono-Regular' }}
      >
        {formatINR(amount)}
      </Text>
    </View>
  );
}

function MonthSummaryCardSkeleton(): JSX.Element {
  return (
    <SkeletonPlaceholder>
      <View style={{ height: 220, borderBottomLeftRadius: 24, borderBottomRightRadius: 24 }} />
    </SkeletonPlaceholder>
  );
}

// ============================================================================
// CategoryBreakdown Component
// ============================================================================

interface Category {
  name: string;
  amount: number;
  color: string;
  icon: string;
}

interface CategoryBreakdownProps {
  categories: Category[];
}

function CategoryBreakdown({ categories }: CategoryBreakdownProps): JSX.Element {
  const total = categories.reduce((sum, cat) => sum + cat.amount, 0);

  const chartData = categories.map((cat) => ({
    x: cat.name,
    y: cat.amount,
    color: cat.color,
  }));

  return (
    <View className="bg-white dark:bg-gray-800 rounded-2xl p-4 shadow-sm" testID="category-breakdown">
      {/* Donut Chart */}
      <View className="items-center mb-4">
        <VictoryPie
          data={chartData}
          width={200}
          height={200}
          innerRadius={60}
          colorScale={categories.map((c) => c.color)}
          labels={() => ''}
          padding={0}
        />
        <View className="absolute" style={{ top: 75, alignItems: 'center' }}>
          <Text
            className="text-2xl font-medium text-text-primary dark:text-white"
            style={{ fontFamily: 'JetBrainsMono-Medium' }}
          >
            {formatINR(total)}
          </Text>
          <Text className="text-xs text-text-tertiary dark:text-gray-400">Total</Text>
        </View>
      </View>

      {/* Category List */}
      <View className="space-y-2">
        {categories.map((category, index) => (
          <View key={index} className="flex-row items-center justify-between py-2">
            <View className="flex-row items-center flex-1">
              <View
                className="w-10 h-10 rounded-xl items-center justify-center mr-3"
                style={{ backgroundColor: `${category.color}20` }}
              >
                <Text className="text-lg">{category.icon}</Text>
              </View>
              <Text className="text-base text-text-primary dark:text-white flex-1">
                {category.name}
              </Text>
            </View>
            <View className="items-end">
              <Text
                className="text-sm font-medium text-text-primary dark:text-white"
                style={{ fontFamily: 'JetBrainsMono-Medium' }}
              >
                {formatINR(category.amount)}
              </Text>
              <Text className="text-xs text-text-tertiary dark:text-gray-400">
                {((category.amount / total) * 100).toFixed(0)}%
              </Text>
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}

function CategoryBreakdownSkeleton(): JSX.Element {
  return (
    <SkeletonPlaceholder>
      <View style={{ height: 400, borderRadius: 16 }} />
    </SkeletonPlaceholder>
  );
}

// ============================================================================
// InsightCarousel Component
// ============================================================================

interface InsightCardData {
  id: string;
  type: 'savings' | 'warning' | 'info';
  title: string;
  body: string;
  severity: 'low' | 'medium' | 'high';
  amount: number | null;
}

interface InsightCarouselProps {
  insights: InsightCardData[];
  onInsightPress: (id: string) => void;
}

function InsightCarousel({ insights, onInsightPress }: InsightCarouselProps): JSX.Element {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      className="-mx-6 px-6"
      snapToInterval={SCREEN_WIDTH - 48}
      decelerationRate="fast"
      testID="insight-carousel"
    >
      {insights.map((insight) => (
        <InsightCard
          key={insight.id}
          insight={insight}
          onPress={() => onInsightPress(insight.id)}
        />
      ))}
    </ScrollView>
  );
}

function InsightCard({
  insight,
  onPress,
}: {
  insight: InsightCardData;
  onPress: () => void;
}): JSX.Element {
  const bgColor = {
    savings: 'bg-savings-green-pale dark:bg-savings-green/20',
    warning: 'bg-alert-amber-pale dark:bg-alert-amber/20',
    info: 'bg-insight-blue-pale dark:bg-insight-blue/20',
  }[insight.type];

  const borderColor = {
    savings: 'border-savings-green',
    warning: 'border-alert-amber',
    info: 'border-insight-blue',
  }[insight.type];

  const severityBadge = {
    low: { bg: 'bg-insight-blue/10', text: 'text-insight-blue', label: 'Info' },
    medium: { bg: 'bg-alert-amber/10', text: 'text-alert-amber', label: 'Attention' },
    high: { bg: 'bg-danger-red/10', text: 'text-danger-red', label: 'Alert' },
  }[insight.severity];

  return (
    <TouchableOpacity
      onPress={onPress}
      className={`${bgColor} rounded-2xl p-4 mr-3 border-l-4 ${borderColor}`}
      style={{ width: SCREEN_WIDTH - 48 }}
      testID={`insight-card-${insight.id}`}
    >
      {/* Severity Badge */}
      <View className={`${severityBadge.bg} self-start px-2 py-1 rounded-full mb-2`}>
        <Text className={`text-xs font-medium ${severityBadge.text}`}>
          {severityBadge.label}
        </Text>
      </View>

      {/* Title */}
      <Text className="text-lg font-semibold text-text-primary dark:text-white mb-2">
        {insight.title}
      </Text>

      {/* Body */}
      <Text className="text-sm text-text-secondary dark:text-gray-300 mb-3">
        {insight.body}
      </Text>

      {/* Amount Badge (if applicable) */}
      {insight.amount && (
        <View className="bg-savings-green-pale dark:bg-savings-green/20 self-start px-3 py-1.5 rounded-full">
          <Text
            className="text-sm font-medium text-savings-green"
            style={{ fontFamily: 'JetBrainsMono-Medium' }}
          >
            {formatINR(insight.amount)}/month
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

function InsightCarouselSkeleton(): JSX.Element {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} className="-mx-6 px-6">
      <SkeletonPlaceholder>
        <View style={{ width: SCREEN_WIDTH - 48, height: 160, borderRadius: 16, marginRight: 12 }} />
        <View style={{ width: SCREEN_WIDTH - 48, height: 160, borderRadius: 16 }} />
      </SkeletonPlaceholder>
    </ScrollView>
  );
}

// ============================================================================
// RecentTransactions Component
// ============================================================================

interface TransactionItem {
  id: string;
  merchant: string;
  category: string;
  categoryColor: string;
  categoryIcon: string;
  amount: number;
  timestamp: number;
  type: 'debit' | 'credit';
}

interface RecentTransactionsProps {
  transactions: TransactionItem[];
  onTransactionPress: (id: string) => void;
}

function RecentTransactions({
  transactions,
  onTransactionPress,
}: RecentTransactionsProps): JSX.Element {
  return (
    <View className="bg-white dark:bg-gray-800 rounded-2xl overflow-hidden shadow-sm" testID="recent-transactions">
      {transactions.map((transaction, index) => (
        <React.Fragment key={transaction.id}>
          <TouchableOpacity
            onPress={() => onTransactionPress(transaction.id)}
            className="flex-row items-center py-4 px-4"
            style={{ height: 72 }}
            testID={`transaction-${transaction.id}`}
          >
            {/* Category Icon */}
            <View
              className="w-11 h-11 rounded-xl items-center justify-center mr-3"
              style={{ backgroundColor: `${transaction.categoryColor}20` }}
            >
              <Text className="text-lg">{transaction.categoryIcon}</Text>
            </View>

            {/* Transaction Info */}
            <View className="flex-1">
              <Text
                className="text-base text-text-primary dark:text-white"
                numberOfLines={1}
              >
                {transaction.merchant}
              </Text>
              <Text className="text-xs text-text-secondary dark:text-gray-400">
                {transaction.category}
              </Text>
            </View>

            {/* Amount & Time */}
            <View className="items-end">
              <Text
                className={`text-base font-medium ${
                  transaction.type === 'credit'
                    ? 'text-savings-green'
                    : 'text-text-primary dark:text-white'
                }`}
                style={{ fontFamily: 'JetBrainsMono-Medium' }}
              >
                {transaction.type === 'credit' ? '+' : ''}
                {formatINR(transaction.amount)}
              </Text>
              <Text className="text-xs text-text-tertiary dark:text-gray-400">
                {getRelativeTime(transaction.timestamp)}
              </Text>
            </View>
          </TouchableOpacity>

          {/* Divider */}
          {index < transactions.length - 1 && (
            <View className="h-px bg-surface-border dark:bg-gray-700 ml-16" />
          )}
        </React.Fragment>
      ))}
    </View>
  );
}

function RecentTransactionsSkeleton(): JSX.Element {
  return (
    <SkeletonPlaceholder>
      <View style={{ height: 360, borderRadius: 16 }} />
    </SkeletonPlaceholder>
  );
}

// ============================================================================
// QuickActions Component
// ============================================================================

interface QuickActionsProps {
  onAddTransaction: () => void;
  onScanSms: () => void;
  onGenerateInsights: () => void;
  onExport: () => void;
}

function QuickActions({
  onAddTransaction,
  onScanSms,
  onGenerateInsights,
  onExport,
}: QuickActionsProps): JSX.Element {
  return (
    <View className="flex-row flex-wrap -mx-1" testID="quick-actions">
      <QuickActionButton
        icon="➕"
        label="Add Transaction"
        onPress={onAddTransaction}
        testID="quick-action-add"
      />
      <QuickActionButton
        icon="📱"
        label="Scan SMS"
        onPress={onScanSms}
        testID="quick-action-scan"
      />
      <QuickActionButton
        icon="💡"
        label="Generate Insights"
        onPress={onGenerateInsights}
        testID="quick-action-insights"
      />
      <QuickActionButton
        icon="📤"
        label="Export"
        onPress={onExport}
        testID="quick-action-export"
      />
    </View>
  );
}

function QuickActionButton({
  icon,
  label,
  onPress,
  testID,
}: {
  icon: string;
  label: string;
  onPress: () => void;
  testID?: string;
}): JSX.Element {
  return (
    <TouchableOpacity
      onPress={onPress}
      className="bg-white dark:bg-gray-800 rounded-xl p-4 m-1 items-center shadow-sm"
      style={{ width: (SCREEN_WIDTH - 64) / 2 }}
      testID={testID}
    >
      <Text className="text-3xl mb-2">{icon}</Text>
      <Text className="text-xs font-medium text-text-primary dark:text-white text-center">
        {label}
      </Text>
    </TouchableOpacity>
  );
}

// ============================================================================
// Utility Functions
// ============================================================================

function getRelativeTime(timestamp: number): string {
  const now = Date.now();
  const diff = now - timestamp;
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7) return `${days}d ago`;
  return new Date(timestamp).toLocaleDateString('en-IN', {
    month: 'short',
    day: 'numeric',
  });
}
