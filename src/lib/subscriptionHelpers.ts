// src/lib/subscriptionHelper.ts
import { supabase } from './supabaseClient';

export type TimeRange = 'month' | 'week' | 'year';

export interface SubscriptionAccess {
    isPro: boolean;
    canViewWeekly: boolean;
    canViewYearly: boolean;
    canViewCustomRange: boolean;
    canCompareMonths: boolean;
    canExportData: boolean;
    maxMonthsBack: number;
    availableFilters: TimeRange[];
}

/**
 * Check user's subscription status and return available analytics features
 * @param userId - User's UUID
 * @returns SubscriptionAccess object with feature flags
 */
export async function getAnalyticsAccess(userId: string): Promise<SubscriptionAccess> {
    try {
        const { data: profile, error } = await supabase
            .from('user_profiles')
            .select('subscription')
            .eq('id', userId)
            .single();

        if (error) throw error;

        const isPro = profile?.subscription === true;

        return {
            isPro,
            canViewWeekly: isPro, // Only Pro can filter by week
            canViewYearly: isPro, // Only Pro can view full year
            canViewCustomRange: isPro, // Only Pro can set custom date ranges
            canCompareMonths: isPro, // Only Pro can compare multiple months
            canExportData: isPro, // Only Pro can export analytics data
            maxMonthsBack: isPro ? 12 : 0, // Pro: 12 months back, Free: current month only (0 back)
            availableFilters: isPro ? ['month', 'week', 'year'] : ['month'] // Free users locked to current month
        };
    } catch (err) {
        console.error('Error checking subscription:', err);
        // Default to free tier on error
        return {
            isPro: false,
            canViewWeekly: false,
            canViewYearly: false,
            canViewCustomRange: false,
            canCompareMonths: false,
            canExportData: false,
            maxMonthsBack: 0,
            availableFilters: ['month']
        };
    }
}

/**
 * Get date range for current month (Free tier)
 * @returns Object with start and end date of current month
 */
export function getCurrentMonthRange(): { startDate: Date; endDate: Date; year: number; month: number } {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth() + 1; // 1-12

    const startDate = new Date(year, month - 1, 1); // First day of month
    const endDate = new Date(year, month, 0); // Last day of month

    return { startDate, endDate, year, month };
}

/**
 * Get available months for Pro users
 * @returns Array of last 12 months
 */
export function getAvailableMonths(): Array<{ year: number; month: number; label: string }> {
    const months = [];
    const now = new Date();

    for (let i = 0; i < 12; i++) {
        const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const year = date.getFullYear();
        const month = date.getMonth() + 1;
        const label = date.toLocaleDateString('en-US', { year: 'numeric', month: 'long' });
        
        months.push({ year, month, label });
    }

    return months;
}

/**
 * Get available weeks for Pro users
 * @param year - Year to get weeks for
 * @param month - Month to get weeks for (1-12)
 * @returns Array of weeks in the specified month
 */
// src/lib/subscriptionHelper.ts

export function getWeeksInMonth(year: number, month: number): Array<{ week: number; startDate: Date; endDate: Date; label: string }> {
    const weeks = [];
    const firstDay = new Date(year, month - 1, 1);
    const lastDay = new Date(year, month, 0);
    
    // eslint-disable-next-line prefer-const
    let currentDate = new Date(firstDay);  // ✅ Keep as let
    let weekNumber = 1;

    while (currentDate <= lastDay) {
        const weekStart = new Date(currentDate);  // Create new date object
        const weekEnd = new Date(currentDate);
        weekEnd.setDate(weekEnd.getDate() + 6);
        
        // Don't go past end of month
        const actualEnd = weekEnd > lastDay ? new Date(lastDay) : weekEnd;
        
        const label = `Week ${weekNumber} (${weekStart.getDate()}-${actualEnd.getDate()})`;
        
        weeks.push({
            week: weekNumber,
            startDate: weekStart,  // Each week gets its own Date object
            endDate: actualEnd,
            label
        });
        
        currentDate.setDate(currentDate.getDate() + 7);  // Move to next week
        weekNumber++;
    }

    return weeks;
}

/**
 * Validate if user can access a specific time range
 * @param timeRange - The requested time range
 * @param access - User's subscription access
 * @returns Boolean indicating if access is allowed
 */
export function canAccessTimeRange(timeRange: TimeRange, access: SubscriptionAccess): boolean {
    return access.availableFilters.includes(timeRange);
}

/**
 * Get user-friendly message for subscription restriction
 * @param feature - Feature that requires upgrade
 * @returns Message to display to user
 */
export function getUpgradeMessage(feature: 'weekly' | 'yearly' | 'custom' | 'compare' | 'export'): string {
    const messages = {
        weekly: 'Upgrade to Pro to view weekly analytics and track your progress more closely.',
        yearly: 'Upgrade to Pro to view up to 12 months of historical data and identify long-term trends.',
        custom: 'Upgrade to Pro to set custom date ranges and analyze specific periods.',
        compare: 'Upgrade to Pro to compare multiple months and see your progress over time.',
        export: 'Upgrade to Pro to export your analytics data for external analysis.'
    };

    return messages[feature];
}