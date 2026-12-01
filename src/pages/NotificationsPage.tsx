import Footer from '../components/layout/Footer';
import { useUser } from '../context/userContext'; // ✅ Import the hook
import { useEffect, useState } from 'react';
import { getNotifications, markNotificationRead, type Notifications } from '../lib/notifications/notificationsHelpers';
import { Cardio } from 'ldrs/react';
import { Bell } from 'lucide-react';
import { Helmet } from 'react-helmet-async';
function NotificationsPage() {
    const { userId } = useUser(); // ✅ Use the hook and get userId
    const [notifications, setNotifications] = useState<Notifications[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchNotifications = async () => {
            if (!userId) {
                setLoading(false);
                return;
            }

            try {
                const data = await getNotifications(userId);
                setNotifications(data);
            } catch (err) {
                console.error('Error loading notifications:', err);
                setError('Failed to load notifications');
            } finally {
                setLoading(false);
            }
        };

        fetchNotifications();
    }, [userId]);

    return (
        <>
        {    // every authenticated page 
}<Helmet>
  <meta name="robots" content="noindex, nofollow" />
</Helmet>
            <main className="flex-1 w-full max-w-[95%] sm:max-w-[90%] md:max-w-5xl lg:max-w-6xl xl:max-w-7xl mx-auto px-3 sm:px-4 md:px-6 lg:px-8 mt-[60px]">
                <div className="bg-white/90 backdrop-blur-sm rounded-lg shadow-md p-6">
                    <h1 className='text-2xl text-gray-900 font-bold mb-6'>Notifications</h1>
                    
                    {loading ? (
                        <div className="flex justify-center py-8">
                            <div className=" h-8 w-8">
                                <Cardio color='blue'/>
                            </div>
                        </div>
                    ) : error ? (
                        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
                            {error}
                        </div>
                    ) : notifications.length === 0 ? (
                        <div className="text-center py-12 text-gray-500">
                            <div className="text-4xl mb-3"><Bell className='inline-block'/></div>
                            <p className="font-medium mb-2">No notifications yet</p>
                            <p className="text-sm">We'll notify you when something happens</p>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {notifications.map((notification) => (
                                <div 
                                    key={notification.id}
                                    onClick={() => markNotificationRead(notification.id)}
                                    className={`p-4 rounded-lg border-2 transition-all ${
                                        notification.is_read 
                                            ? 'bg-gray-50 border-gray-200' 
                                            : 'bg-blue-50 border-blue-200'
                                    }`}
                                >
                                    <div className="flex items-start justify-between">
                                        <div className="flex-1">
                                            <p className="font-medium text-gray-900 capitalize">
                                                {notification.notification_type}
                                            </p>
                                            <p className="text-sm text-gray-600 mt-1 line-clamp-2 truncate">
                                                 {notification.content} 
                                            </p>
                                            <p className="text-xs text-gray-500 mt-2">
                                                {new Date(notification.created_at || '').toLocaleString()}
                                            </p>
                                        </div>
                                        {!notification.is_read && (<>
                                        <span className='flex flex-row '>
                                            <span className="w-2 h-2 bg-blue-500 rounded-full"></span><span>New</span>
                                        </span>
                                            </>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </main>
            <Footer />
            </>
    );
}

export default NotificationsPage;