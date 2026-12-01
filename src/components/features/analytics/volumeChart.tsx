// src/components/features/analytics/VolumeAnalytics.tsx - COMPLETE FIX
import { useState, useEffect } from 'react';
import {
  getVolumeStats,
  getVolumeProgression,
  getVolumeByMuscleGroup,
  getVolumeBySubmuscle,
  getRecentVolumeTrend,
  type VolumeStats,
  type SubmuscleVolumeData,
} from '../../../lib/analytics/weightHelpers';
import { SUBMUSCLE_LABELS } from '../../../lib/analytics/submuscles';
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

// Define all possible muscle groups and submuscles
const ALL_MUSCLE_GROUPS = ['chest', 'back', 'legs', 'shoulders', 'biceps', 'triceps', 'core', 'forearms', 'cardio'];

const SUBMUSCLE_MAP: Record<string, string[]> = {
  chest: ['upper_chest', 'mid_chest', 'lower_chest'],
  back: ['upper_back', 'mid_back', 'lower_back', 'lats', 'traps'],
  shoulders: ['front_delts', 'side_delts', 'rear_delts'],
  biceps: ['biceps_long_head', 'biceps_short_head', 'brachialis'],
  triceps: ['triceps_long_head', 'triceps_lateral_head', 'triceps_medial_head'],
  legs: ['quads', 'hamstrings', 'glutes', 'calves'],
  core: ['upper_abs', 'lower_abs', 'obliques'],
  forearms: [],
  cardio: [],
};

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
  const [submuscleData, setSubmuscleData] = useState<SubmuscleVolumeData[]>([]);
  const [trend, setTrend] = useState<{
    thisWeek: number;
    lastWeek: number;
    trend: 'increasing' | 'decreasing' | 'stable';
    percentChange: number;
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadVolumeData();
  }, [userId, startDate, endDate, muscleGroupFilter]);

  const loadVolumeData = async () => {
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

      if (muscleGroupFilter !== 'all') {
        const submuscleResult = await getVolumeBySubmuscle(
          userId, 
          startDate, 
          endDate, 
          muscleGroupFilter
        );
        
        if (submuscleResult.error) {
          console.error('Submuscle data error:', submuscleResult.error);
          setSubmuscleData([]);
        } else {
          setSubmuscleData(submuscleResult.data);
        }
      } else {
        setSubmuscleData([]);
      }
    } catch (err) {
      console.error('Error loading volume data:', err);
      setError(err instanceof Error ? err.message : 'Failed to load volume data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">
        <p className="font-medium">Error loading volume data</p>
        <p className="text-sm mt-1">{error}</p>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="text-center py-8 sm:py-12">
        <Dumbbell className="w-12 h-12 text-gray-400 mx-auto mb-3" />
        <p className="text-gray-500 text-base sm:text-lg mb-2">
          No volume data available
        </p>
        <p className="text-gray-400 text-xs sm:text-sm">
          Complete some workouts to see your training volume!
        </p>
      </div>
    );
  }

  const filteredVolume = muscleGroupFilter === 'all' 
    ? stats.totalVolume 
    : stats.volumeByMuscleGroup[muscleGroupFilter] || 0;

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

  // 🆕 Prepare Radar Chart - ALWAYS SHOW ALL POSSIBLE VALUES
  const radarChartData = (() => {
    if (muscleGroupFilter !== 'all') {
      // Show ALL submuscles for the selected muscle group
      const possibleSubmuscles = SUBMUSCLE_MAP[muscleGroupFilter.toLowerCase()] || [];
      
      if (possibleSubmuscles.length === 0) {
        // If no submuscles defined (like cardio), show the muscle itself
        return [{
          muscle: muscleGroupFilter.charAt(0).toUpperCase() + muscleGroupFilter.slice(1),
          volume: filteredVolume,
          hasData: filteredVolume > 0,
        }];
      }
      
      return possibleSubmuscles.map(submuscle => {
        const found = submuscleData.find(sm => sm.submuscle === submuscle);
        return {
          muscle: SUBMUSCLE_LABELS[submuscle as keyof typeof SUBMUSCLE_LABELS] || submuscle,
          volume: found ? Math.round(found.volume) : 0,
          hasData: !!found && found.volume > 0,
        };
      });
    } else {
      // Show ALL 9 muscle groups - even if not trained
      console.log('🎯 Creating radar data for all muscle groups');
      console.log('📊 muscleGroupData:', muscleGroupData);
      
      const allMuscleData = ALL_MUSCLE_GROUPS.map(muscle => {
        const found = muscleGroupData.find(m => m.muscleGroup.toLowerCase() === muscle.toLowerCase());
        const result = {
          muscle: muscle.charAt(0).toUpperCase() + muscle.slice(1),
          volume: found ? Math.round(found.volume) : 0,
          hasData: !!found && found.volume > 0,
        };
        console.log(`  ${muscle}: volume=${result.volume}, hasData=${result.hasData}`);
        return result;
      });
      
      console.log('✅ Final radar data:', allMuscleData);
      return allMuscleData;
    }
  })();
  
  console.log('📊 Radar chart data length:', radarChartData.length);
  console.log('📊 Radar chart data:', radarChartData);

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
            {filteredVolume.toLocaleString()}
            <span className="text-xl sm:text-2xl ml-1">kg</span>
          </p>
        </div>

        <div className="bg-white/90 backdrop-blur-sm rounded-lg shadow-md p-5 sm:p-6 hover:shadow-lg transition-shadow">
          <div className="flex items-center justify-between mb-2">
            <p className="text-gray-500 text-sm sm:text-base font-medium">Avg per Workout</p>
            <LineChart className="w-5 h-5 text-green-500" />
          </div>
          <p className="text-3xl sm:text-4xl font-bold text-green-600">
            {Math.round(stats.averageVolumePerWorkout).toLocaleString()}
            <span className="text-xl sm:text-2xl ml-1">kg</span>
          </p>
        </div>

        {trend && (
          <div className="bg-white/90 backdrop-blur-sm rounded-lg shadow-md p-5 sm:p-6 hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between mb-2">
              <p className="text-gray-500 text-sm sm:text-base font-medium">Weekly Trend</p>
              <TrendIcon className={`w-5 h-5 ${trendColor}`} />
            </div>
            <p className={`text-3xl sm:text-4xl font-bold ${trendColor}`}>
              {trend.percentChange > 0 ? '+' : ''}{trend.percentChange.toFixed(1)}%
            </p>
            <p className="text-xs text-gray-500 mt-1">
              {trend.thisWeek.toLocaleString()} kg this week
            </p>
          </div>
        )}

        <div className="bg-white/90 backdrop-blur-sm rounded-lg shadow-md p-5 sm:p-6 hover:shadow-lg transition-shadow">
          <div className="flex items-center justify-between mb-2">
            <p className="text-gray-500 text-sm sm:text-base font-medium">
              {muscleGroupFilter === 'all' ? 'Muscle Groups' : 'Submuscles'}
            </p>
          </div>
          <p className="text-3xl sm:text-4xl font-bold text-purple-600">
            {muscleGroupFilter === 'all' 
              ? radarChartData.filter(d => d.hasData).length
              : submuscleData.length}
          </p>
          <p className="text-xs text-gray-500 mt-1">trained</p>
        </div>
      </div>

      {/* 🆕 FIXED: Radar Chart with ALL muscles shown */}
      <div className="bg-white/90 backdrop-blur-sm rounded-lg shadow-md p-4 sm:p-5 md:p-6 lg:p-8">
        <div className="mb-4">
          <h3 className="font-semibold text-base sm:text-lg lg:text-xl">
            {muscleGroupFilter === 'all' 
              ? 'Muscle Group Distribution' 
              : `${muscleGroupFilter.charAt(0).toUpperCase() + muscleGroupFilter.slice(1)} Submuscle Distribution`}
          </h3>
          <p className="text-sm text-gray-500 mt-1">
            {muscleGroupFilter === 'all'
              ? 'Visual representation of training volume across muscle groups'
              : 'Breakdown of volume across different parts of the muscle'}
          </p>
        </div>
        
        <div className="w-full h-[350px] sm:h-[400px] lg:h-[450px]">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart data={radarChartData}>
              <PolarGrid 
                stroke="#9ca3af" 
                strokeWidth={2}
                strokeOpacity={1}
              />
              <PolarAngleAxis 
                dataKey="muscle"
                tick={(props) => {
                  const { x, y, payload } = props;
                  const dataPoint = radarChartData.find(d => d.muscle === payload.value);
                  const hasData = dataPoint?.hasData || false;
                  
                  return (
                    <text
                      x={x}
                      y={y}
                      fill={hasData ? '#2563eb' : '#9ca3af'}
                      fontSize={12}
                      fontWeight={hasData ? 700 : 400}
                      textAnchor={typeof x ==='number'&& x > 250 ? 'start' : 'end'}
                    >
                      {payload.value}
                    </text>
                  );
                }}
              />
              <PolarRadiusAxis 
                angle={90} 
                domain={[0, 'auto']}
                tick={{ fontSize: 10, fill: '#6b7280' }}
                stroke="#9ca3af"
                strokeWidth={1.5}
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
                formatter={(value: number) => {
                  if (value === 0) return ['No data', 'Volume'];
                  return [`${value.toLocaleString()} kg`, 'Volume'];
                }}
              />
              <Legend wrapperStyle={{ fontSize: '14px' }} />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-sm text-blue-800">
            {muscleGroupFilter !== 'all' ? (
              <>
                📊 Showing all submuscles for <strong>{muscleGroupFilter}</strong>. 
                <span className="font-semibold text-blue-600"> Blue labels</span> have training data, 
                <span className="text-gray-500"> gray labels</span> have not been trained yet.
              </>
            ) : (
              <>
                📊 Showing all muscle groups. 
                <span className="font-semibold text-blue-600"> Blue labels</span> have training data, 
                <span className="text-gray-500"> gray labels</span> have not been trained yet.
              </>
            )}
          </p>
        </div>
      </div>

      {/* Volume Progression Chart */}
      <div className="bg-white/90 backdrop-blur-sm rounded-lg shadow-md p-4 sm:p-5 md:p-6 lg:p-8">
        <h3 className="font-semibold mb-4 text-base sm:text-lg lg:text-xl">
          Volume Progression
          {muscleGroupFilter !== 'all' && (
            <span className="ml-2 text-sm font-normal text-gray-500">
              ({muscleGroupFilter})
            </span>
          )}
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

      {/* Volume by Muscle Group Chart */}
      <div className="bg-white/90 backdrop-blur-sm rounded-lg shadow-md p-4 sm:p-5 md:p-6 lg:p-8">
        <h3 className="font-semibold mb-4 text-base sm:text-lg lg:text-xl">
          {muscleGroupFilter === 'all' ? 'Volume by Muscle Group' : `${muscleGroupFilter} Submuscle Breakdown`}
        </h3>
        {(muscleGroupFilter === 'all' ? muscleChartData.length > 0 : submuscleData.length > 0) ? (
          <div className="w-full h-[300px] sm:h-[350px] lg:h-[400px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={muscleGroupFilter === 'all' 
                ? muscleChartData 
                : submuscleData.map(sm => ({
                    muscle: SUBMUSCLE_LABELS[sm.submuscle as keyof typeof SUBMUSCLE_LABELS] || sm.submuscle,
                    volume: Math.round(sm.volume),
                    workouts: sm.workoutCount,
                  }))
              }>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis 
                  dataKey="muscle" 
                  tick={{ fontSize: 12 }}
                  stroke="#6b7280"
                  angle={-45}
                  textAnchor="end"
                  height={80}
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
            No {muscleGroupFilter === 'all' ? 'muscle group' : 'submuscle'} data available
          </div>
        )}
      </div>

      {/* Top Exercises by Volume */}
      <div className="bg-white/90 backdrop-blur-sm rounded-lg shadow-md p-4 sm:p-5 md:p-6 lg:p-8">
        <h3 className="font-semibold mb-4 text-base sm:text-lg lg:text-xl">
          Top Exercises by Volume
          {muscleGroupFilter !== 'all' && (
            <span className="ml-2 text-sm font-normal text-gray-500">
              ({muscleGroupFilter})
            </span>
          )}
        </h3>
        <div className="space-y-3">
          {Object.entries(stats.volumeByExercise)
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
            ))}
        </div>
      </div>
    </div>
  );
}