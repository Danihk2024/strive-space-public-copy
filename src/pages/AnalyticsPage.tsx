// src/pages/app/AnalyticsPage.tsx - FIXED INFINITE LOOP
import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabaseClient';
import ChartTypesDemo from '../components/features/analytics/volumeChartTest';
import { 
    getAnalyticsAccess, 
    getCurrentMonthRange, 
    getAvailableMonths,
    getWeeksInMonth,
    canAccessTimeRange,
    getUpgradeMessage,
    type SubscriptionAccess,
    type TimeRange 
} from '../lib/subscriptionHelpers';
import VolumeAnalytics from '../components/features/analytics/VolumeAnalytics';
import Button from '../components/ui/Button';
import Footer from '../components/layout/Footer';
import { LineChart } from 'lucide-react';
import 'ldrs/react/Cardio.css';
import { Cardio } from 'ldrs/react';
import {Helmet} from 'react-helmet-async';
function AnalyticsPage() {
    const [currentUserId, setCurrentUserId] = useState<string | null>(null);
    const [access, setAccess] = useState<SubscriptionAccess | null>(null);
    const [selectedTimeRange, setSelectedTimeRange] = useState<TimeRange>('month');
    const [selectedMonth, setSelectedMonth] = useState<{ year: number; month: number } | null>(null);
    const [selectedWeek, setSelectedWeek] = useState<number | null>(null);
    const [loading, setLoading] = useState(true);
    const [muscleGroup, setMuscleGroup] = useState('all');
    
    const [dateRange, setDateRange] = useState<{ start: string; end: string }>({
        start: '',
        end: ''
    });

    // ✅ FIXED: Memoize this properly
    const calculateDateRange = useCallback((
        timeRange: TimeRange,
        month: { year: number; month: number } | null,
        week: number | null,
        accessData: SubscriptionAccess | null // ✅ Pass access as parameter instead of using from closure
    ): { start: string; end: string } => {
        const now = new Date();
        
        if (timeRange === 'year' && accessData?.canViewYearly) {
            const start = new Date(now.getFullYear() - 1, now.getMonth(), 1);
            return {
                start: start.toISOString().split('T')[0],
                end: now.toISOString().split('T')[0]
            };
        }
        
        if (timeRange === 'week' && week && month) {
            const firstDay = new Date(month.year, month.month - 1, 1);
            const dayOfWeek = firstDay.getDay();
            const startOfWeek = new Date(firstDay);
            startOfWeek.setDate(1 + (week - 1) * 7 - dayOfWeek);
            
            const endOfWeek = new Date(startOfWeek);
            endOfWeek.setDate(startOfWeek.getDate() + 6);
            
            return {
                start: startOfWeek.toISOString().split('T')[0],
                end: endOfWeek.toISOString().split('T')[0]
            };
        }
        
        if (month) {
            const startDate = new Date(month.year, month.month - 1, 1);
            const endDate = new Date(month.year, month.month, 0);
            return {
                start: startDate.toISOString().split('T')[0],
                end: endDate.toISOString().split('T')[0]
            };
        }
        
        const startDate = new Date(now.getFullYear(), now.getMonth(), 1);
        const endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0);
        return {
            start: startDate.toISOString().split('T')[0],
            end: endDate.toISOString().split('T')[0]
        };
    }, []); // ✅ FIXED: No dependencies - pure function

    // ✅ FIXED: Run only once on mount
    useEffect(() => {
        const initializeAnalytics = async () => {
            try {
                const { data: { user } } = await supabase.auth.getUser();
                if (!user) throw new Error('Not authenticated');
                
                setCurrentUserId(user.id);
                
                const userAccess = await getAnalyticsAccess(user.id);
                setAccess(userAccess);

                const { year, month } = getCurrentMonthRange();
                setSelectedMonth({ year, month });
                
                const range = calculateDateRange('month', { year, month }, null, userAccess);
                setDateRange(range);
            } catch (err) {
                console.error('Error initializing analytics:', err);
            } finally {
                setLoading(false);
            }
        };

        initializeAnalytics();
    }, [calculateDateRange]); // ✅ FIXED: Only depends on calculateDateRange (which never changes)

    // ✅ FIXED: Update date range when user changes selections
    useEffect(() => {
        if (!access) return; // Wait for access to be loaded

        if (selectedMonth || selectedTimeRange === 'year') {
            const range = calculateDateRange(selectedTimeRange, selectedMonth, selectedWeek, access);
            
            // ✅ FIXED: Only update if range actually changed
            setDateRange(prev => {
                if (prev.start === range.start && prev.end === range.end) {
                    return prev; // Don't update if same values
                }
                return range;
            });
        }
    }, [selectedTimeRange, selectedMonth, selectedWeek, access, calculateDateRange]);

    const handleTimeRangeChange = (newRange: TimeRange) => {
        if (!access) return;

        if (!canAccessTimeRange(newRange, access)) {
            alert(getUpgradeMessage(
                newRange === 'week' ? 'weekly' : 'yearly'
            ));
            return;
        }

        setSelectedTimeRange(newRange);
        if (newRange === 'week') {
            setSelectedWeek(null);
        }
    };

    const handleMonthChange = (year: number, month: number) => {
        setSelectedMonth({ year, month });
    };

    const handleWeekChange = (weekNumber: number) => {
        setSelectedWeek(weekNumber);
    };

    const availableMonths = access?.isPro ? getAvailableMonths() : [];
    const availableWeeks = selectedMonth 
        ? getWeeksInMonth(selectedMonth.year, selectedMonth.month) 
        : [];

    if (loading) {
        return (
            <div className="flex justify-center items-center min-h-screen">
                <Cardio size="100" stroke="4" speed="2" color="blue" />
            </div>
        );
    }

    if (!access || !currentUserId) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div>Error loading analytics access</div>
            </div>
        );
    }

    return (
<>
 {    // every authenticated page 
}<Helmet>
  <meta name="robots" content="noindex, nofollow" />
</Helmet>
          <div className="flex-1 w-full max-w-[95%] sm:max-w-[90%] md:max-w-5xl lg:max-w-6xl xl:max-w-7xl mx-auto px-3 sm:px-4 md:px-6 lg:px-8 py-6 md:mt-8">
                <div className="mb-4 sm:mb-6">
                    <h1 className="text-2xl sm:text-3xl lg:text-4xl xl:text-5xl font-bold mb-3 sm:mb-4 text-white drop-shadow-lg">
                        Analytics Dashboard
                    </h1>
                    
                    {!access.isPro && (
                        <div className="bg-white/90 backdrop-blur-sm border border-blue-300 rounded-lg p-3 sm:p-4 lg:p-6 mb-4">
                            <p className="text-blue-800 font-medium text-sm sm:text-base lg:text-lg flex items-center gap-2">
                                <LineChart size={18} className='inline-block flex-shrink-0'/> 
                                <span>You're viewing data for the current month only.</span>
                            </p>
                            <p className="text-blue-600 text-xs sm:text-sm lg:text-base mt-2">
                                Upgrade your Plan to unlock weekly filters and 12 months of history!
                            </p>
                            <Button 
                                variant="primary" 
                                size="small" 
                                className="mt-3 w-full sm:w-auto lg:text-base"
                            >
                                Upgrade Plan
                            </Button>
                        </div>
                    )}
                </div>

                <div className="bg-white/90 backdrop-blur-sm rounded-lg shadow-md p-4 sm:p-5 md:p-6 lg:p-8 mb-4 sm:mb-6">
                    <h3 className="font-semibold mb-3 text-base sm:text-lg lg:text-xl">Time Range</h3>
                    
                    <div className="flex flex-col sm:flex-row gap-2 lg:gap-3 mb-4">
                        <button
                            onClick={() => handleTimeRangeChange('month')}
                            className={`px-4 py-2 lg:px-6 lg:py-3 rounded text-sm sm:text-base lg:text-lg font-medium transition-colors ${
                                selectedTimeRange === 'month'
                                    ? 'bg-blue-500 text-white'
                                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                            }`}
                        >
                            Monthly
                        </button>
                        <button
                            onClick={() => handleTimeRangeChange('week')}
                            disabled={!access.canViewWeekly}
                            className={`px-4 py-2 lg:px-6 lg:py-3 rounded text-sm sm:text-base lg:text-lg font-medium transition-colors ${
                                selectedTimeRange === 'week'
                                    ? 'bg-blue-500 text-white'
                                    : 'bg-gray-200 text-gray-700'
                            } ${!access.canViewWeekly ? 'opacity-50 cursor-not-allowed' : 'hover:bg-gray-300'}`}
                        >
                            Weekly {!access.canViewWeekly && '🔒'}
                        </button>
                        <button
                            onClick={() => handleTimeRangeChange('year')}
                            disabled={!access.canViewYearly}
                            className={`px-4 py-2 lg:px-6 lg:py-3 rounded text-sm sm:text-base lg:text-lg font-medium transition-colors ${
                                selectedTimeRange === 'year'
                                    ? 'bg-blue-500 text-white'
                                    : 'bg-gray-200 text-gray-700'
                            } ${!access.canViewYearly ? 'opacity-50 cursor-not-allowed' : 'hover:bg-gray-300'}`}
                        >
                            Yearly {!access.canViewYearly && '🔒'}
                        </button>
                    </div>

                    {access.isPro && selectedTimeRange === 'month' && (
                        <div className="mt-4">
                            <label className="block text-sm font-medium mb-2">Select Month:</label>
                            <select
                                value={selectedMonth ? `${selectedMonth.year}-${selectedMonth.month}` : ''}
                                onChange={(e) => {
                                    const [year, month] = e.target.value.split('-').map(Number);
                                    handleMonthChange(year, month);
                                }}
                                className="w-full sm:w-auto px-4 py-2 border border-gray-300 rounded-lg text-sm sm:text-base focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            >
                                {availableMonths.map((m) => (
                                    <option key={`${m.year}-${m.month}`} value={`${m.year}-${m.month}`}>
                                        {m.label}
                                    </option>
                                ))}
                            </select>
                        </div>
                    )}

                    {access.isPro && selectedTimeRange === 'week' && selectedMonth && (
                        <div className="mt-4">
                            <label className="block text-sm font-medium mb-2">Select Week:</label>
                            <select
                                value={selectedWeek || ''}
                                onChange={(e) => handleWeekChange(Number(e.target.value))}
                                className="w-full sm:w-auto px-4 py-2 border border-gray-300 rounded-lg text-sm sm:text-base focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            >
                                <option value="">Choose a week...</option>
                                {availableWeeks.map((w) => (
                                    <option key={w.week} value={w.week}>
                                        {w.label}
                                    </option>
                                ))}
                            </select>
                        </div>
                    )}
                </div>

                <div className="bg-white/90 backdrop-blur-sm rounded-lg shadow-md p-4 sm:p-5 md:p-6 lg:p-8 mb-4 sm:mb-6">
                    <h3 className="font-semibold mb-3 text-base sm:text-lg lg:text-xl">Muscle Group</h3>
                    <select
                        value={muscleGroup}
                        onChange={(e) => setMuscleGroup(e.target.value)}
                        className="w-full sm:w-auto px-4 py-2 lg:px-6 lg:py-3 border border-gray-300 rounded-lg text-sm sm:text-base lg:text-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                        <option value="all">All Muscle Groups</option>
                        <option value="chest">Chest</option>
                        <option value="back">Back</option>
                        <option value="legs">Legs</option>
                        <option value="shoulders">Shoulders</option>
                        <option value="biceps">Biceps</option>
                        <option value="triceps">Triceps</option>
                        <option value="core">Core</option>
                    </select>
                </div>

                <VolumeAnalytics 
                    userId={currentUserId}
                    startDate={dateRange.start}
                    endDate={dateRange.end}
                    muscleGroupFilter={muscleGroup}
                />

                <div className="bg-white/90 backdrop-blur-sm rounded-lg shadow-md p-4 sm:p-5 md:p-6 lg:p-8 mb-4 sm:mb-6 mt-6">
                    <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold mb-4 sm:mb-6">
                        💪 Weight Tracking
                    </h2>
                    <div className='bg-yellow-100 p-2 rounded-full w-fit text-gray-500 mx-auto'>Soon!!</div>
                </div>

                <div className="bg-white/90 backdrop-blur-sm rounded-lg shadow-md p-4 sm:p-5 md:p-6 lg:p-8 mb-4 sm:mb-6 mt-6">
                    <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold mb-4 sm:mb-6">
                        Chart test
                    </h2>
                    <ChartTypesDemo />
                </div>
            </div>

            <Footer />
        </>
    );
}

export default AnalyticsPage;