// src/components/features/analytics/VolumeAnalytics.tsx - FIXED
import { useState, useEffect, useCallback } from 'react';
import {
  getVolumeStats,
  getVolumeProgression,
  getVolumeByMuscleGroup,
  getRecentVolumeTrend,
  type VolumeStats,
} from '../../../lib/analytics/weightHelpers';
import { LineChart, TrendingUp, TrendingDown, Minus, Dumbbell } from 'lucide-react';
import { 
  LineChart as RechartsLine, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  BarChart,
  Bar,
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis
} from 'recharts';
import 'ldrs/react/Cardio.css'
import { Cardio } from 'ldrs/react'

interface VolumeAnalyticsProps {
  userId: string;
  startDate: string;
  endDate: string;
  muscleGroupFilter?: string;
}

export default function VolumeAnalytics({ 
  userId, 
  startDate, 
  endDate,
  muscleGroupFilter = 'all' 
}: VolumeAnalyticsProps) {
  const [stats, setStats] = useState<VolumeStats | null>(null);
  const [progression, setProgression] = useState<Array<{ date: string; volume: number }>>([]);
  const [muscleGroupData, setMuscleGroupData] = useState<Array<{ muscleGroup: string; volume: number; workoutCount: number }>>([]);
  const [trend, setTrend] = useState<{
    thisWeek: number;
    lastWeek: number;
    trend: 'increasing' | 'decreasing' | 'stable';
    percentChange: number;
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // ✅ FIXED: Memoize loadVolumeData properly
  const loadVolumeData = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const [statsResult, progressionResult, muscleGroupResult, trendResult] = await Promise.all([
        getVolumeStats(userId, startDate, endDate),
        getVolumeProgression(userId, startDate, endDate, 'week'),
        getVolumeByMuscleGroup(userId, startDate, endDate),
        getRecentVolumeTrend(userId),
      ]);

      if (statsResult.error) throw new Error(statsResult.error);
      if (progressionResult.error) throw new Error(progressionResult.error);
      if (muscleGroupResult.error) throw new Error(muscleGroupResult.error);

      setStats(statsResult.data);
      setProgression(progressionResult.data);
      setMuscleGroupData(muscleGroupResult.data);
      setTrend(trendResult.data);
    } catch (err) {
      console.error('Error loading volume data:', err);
      setError(err instanceof Error ? err.message : 'Failed to load volume data');
    } finally {
      setLoading(false);
    }
  }, [userId, startDate, endDate]); // ✅ FIXED: Include all dependencies

  // ✅ FIXED: Now loadVolumeData is in the dependency array
  useEffect(() => {
    loadVolumeData();
  }, [loadVolumeData]);

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">
        <p className="font-medium">Error loading volume data</p>
        <p className="text-sm mt-1">{error}</p>
      </div>
    );
  }

  const filteredVolume = muscleGroupFilter === 'all' 
    ? stats?.totalVolume ?? 0
    : stats?.volumeByMuscleGroup[muscleGroupFilter] ?? 0;

  const filteredMuscleData = muscleGroupFilter === 'all'
    ? muscleGroupData
    : muscleGroupData.filter(m => m.muscleGroup.toLowerCase() === muscleGroupFilter.toLowerCase());

  const chartData = progression.map(p => ({
    date: new Date(p.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    volume: Math.round(p.volume),
  }));

  const muscleChartData = filteredMuscleData.map(m => ({
    muscle: m.muscleGroup.charAt(0).toUpperCase() + m.muscleGroup.slice(1),
    volume: Math.round(m.volume),
    workouts: m.workoutCount,
  }));

  const radarChartData = filteredMuscleData.map(m => ({
    muscle: m.muscleGroup.charAt(0).toUpperCase() + m.muscleGroup.slice(1),
    volume: Math.round(m.volume),
  }));

  const TrendIcon = trend?.trend === 'increasing' ? TrendingUp : 
                    trend?.trend === 'decreasing' ? TrendingDown : 
                    Minus;
  const trendColor = trend?.trend === 'increasing' ? 'text-green-600' : 
                     trend?.trend === 'decreasing' ? 'text-red-600' : 
                     'text-gray-600';

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Stats Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-6">
        <div className="bg-white/90 backdrop-blur-sm rounded-lg shadow-md p-5 sm:p-6 hover:shadow-lg transition-shadow">
          <div className="flex items-center justify-between mb-2">
            <p className="text-gray-500 text-sm sm:text-base font-medium">Total Volume</p>
            <Dumbbell className="w-5 h-5 text-blue-500" />
          </div>
          <p className="text-3xl sm:text-4xl font-bold text-blue-600">
            {loading || !stats ? (
              <Cardio size="100" stroke="4" speed="2" color="blue" />
            ) : (
              <>
                {filteredVolume.toLocaleString()}
                <span className="text-xl sm:text-2xl ml-1">kg</span>
              </>
            )}
          </p>
        </div>

        <div className="bg-white/90 backdrop-blur-sm rounded-lg shadow-md p-5 sm:p-6 hover:shadow-lg transition-shadow">
          <div className="flex items-center justify-between mb-2">
            <p className="text-gray-500 text-sm sm:text-base font-medium">Avg per Workout</p>
            <LineChart className="w-5 h-5 text-green-500" />
          </div>
          <p className="text-3xl sm:text-4xl font-bold text-green-600">
            {loading || !stats ? (
              <Cardio size="100" stroke="4" speed="2" color="green" />
            ) : (
              <>
                {Math.round(stats.averageVolumePerWorkout).toLocaleString()}
                <span className="text-xl sm:text-2xl ml-1">kg</span>
              </>
            )}
          </p>
        </div>

        <div className="bg-white/90 backdrop-blur-sm rounded-lg shadow-md p-5 sm:p-6 hover:shadow-lg transition-shadow">
          <div className="flex items-center justify-between mb-2">
            <p className="text-gray-500 text-sm sm:text-base font-medium">Weekly Trend</p>
            {loading || !stats ? (
              <Cardio size="40" stroke="3" speed="2" color="gray" />
            ) : trend ? (
              <TrendIcon className={`w-5 h-5 ${trendColor}`} />
            ) : null}
          </div>
          {loading || !stats ? (
            <>
              <Cardio size="100" stroke="4" speed="2" color="gray" />
              <p className="inline-block text-3xl sm:text-4xl font-bold text-gray-600">%</p>
            </>
          ) : trend ? (
            <>
              <p className={`text-3xl sm:text-4xl font-bold ${trendColor}`}>
                {trend.percentChange > 0 ? '+' : ''}
                {trend.percentChange.toFixed(1)}%
              </p>
              <p className="text-xs text-gray-500 mt-1">
                {trend.thisWeek.toLocaleString()} kg this week
              </p>
            </>
          ) : (
            <p className="text-gray-500 text-base sm:text-lg">No trend data</p>
          )}
        </div>

        <div className="bg-white/90 backdrop-blur-sm rounded-lg shadow-md p-5 sm:p-6 hover:shadow-lg transition-shadow">
          <div className="flex items-center justify-between mb-2">
            <p className="text-gray-500 text-sm sm:text-base font-medium">Muscle Groups</p>
          </div>
          <p className="text-3xl sm:text-4xl font-bold text-purple-600">
            {loading || !stats ? (
              <Cardio size="100" stroke="4" speed="2" color="purple" />
            ) : (
              Object.keys(stats.volumeByMuscleGroup).length
            )}
          </p>
          <p className="text-xs text-gray-500 mt-1">trained</p>
        </div>
      </div>

      {/* Radar Chart */}
      <div className="bg-white/90 backdrop-blur-sm rounded-lg shadow-md p-4 sm:p-5 md:p-6 lg:p-8">
        <div className="mb-4">
          <h3 className="font-semibold text-base sm:text-lg lg:text-xl">
            Muscle Group Distribution
          </h3>
          <p className="text-sm text-gray-500 mt-1">
            Visual representation of training volume across muscle groups
          </p>
        </div>
        
        {radarChartData.length > 0 ? (
          <>
            <div className="w-full h-[350px] sm:h-[400px] lg:h-[450px]">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={radarChartData}>
                  <PolarGrid stroke="#93c5fd" strokeWidth={2} strokeOpacity={1} />
                  <PolarAngleAxis 
                    dataKey="muscle" 
                    tick={{ fontSize: 12, fill: '#2563eb' }}
                  />
                  <PolarRadiusAxis 
                    angle={90} 
                    domain={[0, 'auto']}
                    tick={{ fontSize: 10, fill: '#9ca3af' }}
                  />
                  <Radar 
                    name="Volume (kg)" 
                    dataKey="volume" 
                    stroke="#3b82f6" 
                    fill="#93c5fd" 
                    fillOpacity={0.6} 
                    strokeWidth={2}
                  />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'rgba(255, 255, 255, 0.95)',
                      border: '1px solid #e5e7eb',
                      borderRadius: '8px',
                      fontSize: '14px'
                    }}
                    formatter={(value: number) => [`${value.toLocaleString()} kg`, 'Volume']}
                  />
                  <Legend wrapperStyle={{ fontSize: '14px' }} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
            
            {muscleGroupFilter !== 'all' && (
              <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                <p className="text-sm text-blue-800">
                  📊 Showing data for <strong>{muscleGroupFilter}</strong> only. 
                  Select "All" to see distribution across all muscle groups.
                </p>
              </div>
            )}
          </>
        ) : (
          <div className="text-center py-12">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-purple-100 flex items-center justify-center">
              <svg className="w-8 h-8 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
            <p className="text-gray-500 text-base font-medium mb-2">
              No muscle group data yet
            </p>
            <p className="text-gray-400 text-sm max-w-md mx-auto">
              Train multiple muscle groups to see your volume distribution on this radar chart. 
              This helps identify training imbalances across your body.
            </p>
          </div>
        )}
      </div>

      {/* Volume Progression Chart */}
      <div className="bg-white/90 backdrop-blur-sm rounded-lg shadow-md p-4 sm:p-5 md:p-6 lg:p-8">
        <h3 className="font-semibold mb-4 text-base sm:text-lg lg:text-xl">
          Volume Progression
        </h3>
        {chartData.length > 0 ? (
          <div className="w-full h-[300px] sm:h-[350px] lg:h-[400px]">
            <ResponsiveContainer width="100%" height="100%">
              <RechartsLine data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis 
                  dataKey="date" 
                  tick={{ fontSize: 12 }}
                  stroke="#6b7280"
                />
                <YAxis 
                  tick={{ fontSize: 12 }}
                  stroke="#6b7280"
                  label={{ value: 'Volume (kg)', angle: -90, position: 'insideLeft', style: { fontSize: 12 } }}
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'rgba(255, 255, 255, 0.95)',
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px',
                    fontSize: '14px'
                  }}
                  formatter={(value: number) => [`${value.toLocaleString()} kg`, 'Volume']}
                />
                <Legend wrapperStyle={{ fontSize: '14px' }} />
                <Line 
                  type="monotone" 
                  dataKey="volume" 
                  stroke="#3b82f6" 
                  strokeWidth={3}
                  dot={{ fill: '#3b82f6', r: 4 }}
                  activeDot={{ r: 6 }}
                  name="Weekly Volume"
                />
              </RechartsLine>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500">
            Not enough data to show progression
          </div>
        )}
      </div>

      {/* Bar Chart */}
      <div className="bg-white/90 backdrop-blur-sm rounded-lg shadow-md p-4 sm:p-5 md:p-6 lg:p-8">
        <h3 className="font-semibold mb-4 text-base sm:text-lg lg:text-xl">
          Volume by Muscle Group
        </h3>
        {muscleChartData.length > 0 ? (
          <div className="w-full h-[300px] sm:h-[350px] lg:h-[400px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={muscleChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis 
                  dataKey="muscle" 
                  tick={{ fontSize: 12 }}
                  stroke="#6b7280"
                />
                <YAxis 
                  tick={{ fontSize: 12 }}
                  stroke="#6b7280"
                  label={{ value: 'Volume (kg)', angle: -90, position: 'insideLeft', style: { fontSize: 12 } }}
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'rgba(255, 255, 255, 0.95)',
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px',
                    fontSize: '14px'
                  }}
                  formatter={(value: number, name: string) => {
                    if (name === 'volume') return [`${value.toLocaleString()} kg`, 'Volume'];
                    return [value, 'Workouts'];
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '14px' }} />
                <Bar 
                  dataKey="volume" 
                  fill="#3b82f6" 
                  radius={[8, 8, 0, 0]}
                  name="Volume (kg)"
                />
                <Bar 
                  dataKey="workouts" 
                  fill="#10b981" 
                  radius={[8, 8, 0, 0]}
                  name="Workouts"
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500">
            No muscle group data available
          </div>
        )}
      </div>

      {/* Top Exercises */}
      <div className="bg-white/90 backdrop-blur-sm rounded-lg shadow-md p-4 sm:p-5 md:p-6 lg:p-8">
        <h3 className="font-semibold mb-4 text-base sm:text-lg lg:text-xl">
          Top Exercises by Volume
        </h3>
        <div className="space-y-3">
          {!stats ? (
            <Cardio size="100" stroke="4" speed="2" color="blue" />
          ) : 
             Object.entries(stats.volumeByExercise).length === 0 ? (
              <div className='w-full flex items-center justify-center'>
      <p className="text-gray-500  ">No exercise data available</p>
              </div>
    ) : (
            Object.entries(stats.volumeByExercise)
              .sort(([, a], [, b]) => b - a)
              .slice(0, 5)
              .map(([exercise, volume], index) => (
                <div key={exercise} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                  <div className="flex items-center gap-3">
                    <span className="flex items-center justify-center w-8 h-8 rounded-full bg-blue-100 text-blue-600 font-bold text-sm">
                      {index + 1}
                    </span>
                    <span className="font-medium text-gray-700">{exercise}</span>
                  </div>
                  <span className="text-lg font-bold text-blue-600">
                    {Math.round(volume).toLocaleString()} kg
                  </span>
                </div>
              ))
          )}
        </div>
      </div>
    </div>
  );
}