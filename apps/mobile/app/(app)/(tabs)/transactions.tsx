import React, { useState } from 'react';
import { View, Text, TextInput, ScrollView, Pressable, FlatList } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

/** Transaction category metadata */
const CATEGORIES = [
  { id: 'all', label: 'All' },
  { id: 'food', label: 'Food', color: '#F97316', bg: '#FFF7ED', icon: 'restaurant-outline' as const },
  { id: 'transport', label: 'Transport', color: '#8B5CF6', bg: '#F5F3FF', icon: 'car-outline' as const },
  { id: 'shopping', label: 'Shopping', color: '#EC4899', bg: '#FDF2F8', icon: 'cart-outline' as const },
  { id: 'bills', label: 'Bills', color: '#06B6D4', bg: '#ECFEFF', icon: 'flash-outline' as const },
  { id: 'entertainment', label: 'Entertainment', color: '#F59E0B', bg: '#FFFBEB', icon: 'game-controller-outline' as const },
  { id: 'groceries', label: 'Groceries', color: '#84CC16', bg: '#F7FEE7', icon: 'leaf-outline' as const },
] as const;

/** Mock transaction data */
const MOCK_TRANSACTIONS = [
  { id: '1', name: 'Swiggy Order', category: 'food', amount: -34900, time: '2:34 PM', date: 'Today' },
  { id: '2', name: 'Uber Ride', category: 'transport', amount: -18500, time: '11:20 AM', date: 'Today' },
  { id: '3', name: 'Salary Credit', category: 'income', amount: 7500000, time: '9:00 AM', date: 'Today' },
  { id: '4', name: 'Amazon Shopping', category: 'shopping', amount: -249900, time: '6:15 PM', date: 'Yesterday' },
  { id: '5', name: 'Electricity Bill', category: 'bills', amount: -185000, time: '4:30 PM', date: 'Yesterday' },
  { id: '6', name: 'Netflix', category: 'entertainment', amount: -64900, time: '12:00 PM', date: 'Yesterday' },
  { id: '7', name: 'DMart Groceries', category: 'groceries', amount: -312500, time: '10:45 AM', date: '28 Apr' },
  { id: '8', name: 'Zomato Order', category: 'food', amount: -42500, time: '8:30 PM', date: '28 Apr' },
] as const;

/**
 * Full transaction list screen with search and category filters.
 *
 * Layout:
 * 1. Search bar (Surface Mid bg)
 * 2. Horizontal category filter chips
 * 3. Transaction list grouped by date
 */
export default function TransactionsScreen(): React.JSX.Element {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  /** Format paise to INR display string */
  function formatAmount(paise: number): string {
    const rupees = Math.abs(paise) / 100;
    const formatted = rupees.toLocaleString('en-IN', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    });
    return paise >= 0 ? `+ ₹ ${formatted}` : `₹ ${formatted}`;
  }

  /** Get category config by id */
  function getCategoryConfig(catId: string): typeof CATEGORIES[number] | undefined {
    return CATEGORIES.find((c) => c.id === catId);
  }

  /** Filter transactions */
  const filteredTransactions = MOCK_TRANSACTIONS.filter((t) => {
    const matchesSearch = t.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || t.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <SafeAreaView className="flex-1 bg-surface-soft" edges={['top']}>
      {/* Header */}
      <View className="px-space-6 pt-space-5 pb-space-3 bg-canvas">
        <Text className="text-h1 font-jakarta-semibold text-text-primary mb-space-4">
          Transactions
        </Text>

        {/* Search Bar */}
        <View className="flex-row items-center bg-surface-mid rounded-button h-[48px] px-space-4">
          <Ionicons name="search" size={20} color="#64748B" />
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search transactions..."
            placeholderTextColor="#94A3B8"
            className="flex-1 ml-space-2 text-body-lg font-jakarta text-text-primary"
          />
          {searchQuery.length > 0 ? (
            <Pressable onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={18} color="#94A3B8" />
            </Pressable>
          ) : null}
        </View>
      </View>

      {/* Category Filter Chips */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        className="bg-canvas border-b border-surface-border"
        contentContainerStyle={{ paddingHorizontal: 24, paddingVertical: 12, gap: 8 }}
      >
        {CATEGORIES.map((cat) => {
          const isSelected = selectedCategory === cat.id;
          return (
            <Pressable
              key={cat.id}
              onPress={() => setSelectedCategory(cat.id)}
              className={`h-[36px] rounded-pill px-space-4 items-center justify-center border ${
                isSelected
                  ? 'bg-savings-green-pale border-savings-green'
                  : 'bg-surface-mid border-transparent'
              }`}
            >
              <Text
                className={`text-label-md font-jakarta-medium ${
                  isSelected ? 'text-savings-green' : 'text-text-secondary'
                }`}
              >
                {cat.label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {/* Transaction List */}
      <FlatList
        data={filteredTransactions}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 32 }}
        renderItem={({ item }) => {
          const cat = getCategoryConfig(item.category);
          const isCredit = item.amount >= 0;

          return (
            <Pressable className="flex-row items-center h-[72px] px-space-6 bg-canvas active:bg-surface-soft">
              {/* Category icon */}
              <View
                className="w-[44px] h-[44px] rounded-button items-center justify-center mr-space-3"
                style={{ backgroundColor: cat && 'bg' in cat ? cat.bg : '#F8FAFC' }}
              >
                <Ionicons
                  name={cat && 'icon' in cat ? cat.icon : 'ellipse-outline'}
                  size={20}
                  color={cat && 'color' in cat ? cat.color : '#94A3B8'}
                />
              </View>

              {/* Transaction details */}
              <View className="flex-1">
                <Text className="text-body-lg font-jakarta text-text-primary" numberOfLines={1}>
                  {item.name}
                </Text>
                <Text className="text-body-sm font-jakarta text-text-secondary mt-space-1">
                  {cat ? cat.label : item.category}
                </Text>
              </View>

              {/* Amount & time */}
              <View className="items-end">
                <Text
                  className={`text-amount-md font-jetbrains-medium ${
                    isCredit ? 'text-savings-green' : 'text-text-primary'
                  }`}
                >
                  {formatAmount(item.amount)}
                </Text>
                <Text className="text-label-sm font-jakarta-medium text-text-tertiary mt-space-1">
                  {item.time}
                </Text>
              </View>
            </Pressable>
          );
        }}
        ItemSeparatorComponent={() => (
          <View className="ml-[72px] h-[1px] bg-surface-border" />
        )}
        ListEmptyComponent={() => (
          <View className="items-center justify-center pt-space-10">
            <Ionicons name="receipt-outline" size={48} color="#94A3B8" />
            <Text className="text-h2 font-jakarta-semibold text-text-primary mt-space-4">
              No transactions found
            </Text>
            <Text className="text-body-md font-jakarta text-text-secondary mt-space-2 text-center px-space-8">
              Your expenses from SMS will appear here automatically
            </Text>
          </View>
        )}
      />
    </SafeAreaView>
  );
}
