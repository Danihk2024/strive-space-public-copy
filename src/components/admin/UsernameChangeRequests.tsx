// src/components/admin/UsernameChangeRequests.tsx
import { supabase } from '../../lib/supabaseClient';
import { useState, useEffect } from 'react';
import { 
  getPendingUsernameChangeRequests, 
  approveUsernameChange, 
  rejectUsernameChange 
} from '../../lib/profileHelpers';
import Button from '../ui/Button';
import { CheckCircle, XCircle, Clock, AlertCircle } from 'lucide-react';
import { Cardio } from 'ldrs/react';

interface UsernameChangeRequest {
  id: number;
  user_name: string;
  user_email: string;
  old_username: string;
  new_username: string;
  created_at: string; // ISO timestamp
}

export default function UsernameChangeRequests() {
  const [requests, setRequests] = useState<UsernameChangeRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState<number | null>(null);
  const [error, setError] = useState('');
  const [adminId, setAdminId] = useState<string>('');

  useEffect(() => {
    loadRequests();
  }, []);

  const loadRequests = async () => {
    setLoading(true);
    setError('');

    try {
      // Get current admin user
      const { data: { user } } = await supabase.auth.getUser();
      if (user) setAdminId(user.id);

      const { data, error: fetchError } = await getPendingUsernameChangeRequests();
      
      if (fetchError) {
        setError(fetchError);
      } else {
        setRequests(data);
      }
    } catch (err) {
      console.error('Error loading requests:', err);
      setError('Failed to load requests');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (requestId: number) => {
    if (!adminId) {
      setError('Admin not authenticated');
      return;
    }

    setProcessing(requestId);
    setError('');

    try {
      const result = await approveUsernameChange(requestId, adminId);
      
      if (result.success) {
        // Remove from list
        setRequests(prev => prev.filter(r => r.id !== requestId));
        alert('✅ Username change approved!');
      } else {
        setError(result.error || 'Failed to approve');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to approve');
    } finally {
      setProcessing(null);
    }
  };

  const handleReject = async (requestId: number) => {
    if (!adminId) {
      setError('Admin not authenticated');
      return;
    }

    const reason = prompt('Reason for rejection (optional):');
    
    setProcessing(requestId);
    setError('');

    try {
      const result = await rejectUsernameChange(requestId, adminId, reason || undefined);
      
      if (result.success) {
        // Remove from list
        setRequests(prev => prev.filter(r => r.id !== requestId));
        //alert('❌ Username change rejected');
        //alert(result.message); // e.g. "Request rejected successfully"
        alert(`❌ Username change request ${requestId} rejected${reason ? `: ${reason}` : ''}`);
      } else {
        setError(result.error || 'Failed to reject');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to reject');
    } finally {
      setProcessing(null);
    }
  };

  

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold flex items-center gap-2">
          <Clock className="w-6 h-6" />
          Pending Username Change Requests
        </h2>
        <Button variant="secondary" size="small" onClick={loadRequests}>
          Refresh
        </Button>
      </div>
{loading ? <div className='w-full flex items-center justify-center mt-6 pt-6'><Cardio color='blue'/></div> : (<>

  {error && (
    <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg flex items-center gap-2">
          <AlertCircle className="w-5 h-5" />
          <span>{error}</span>
        </div>
      )}

      {requests.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          <CheckCircle className="w-12 h-12 mx-auto mb-3 text-green-500" />
          <p className="text-lg font-medium">No pending requests</p>
          <p className="text-sm mt-1">All username change requests have been reviewed</p>
        </div>
      ) : (
        <div className="space-y-4">
          {requests.map((request) => (
            <div
              key={request.id}
              className="border rounded-lg p-4 hover:shadow-md transition"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <h3 className="font-semibold text-lg">{request.user_name}</h3>
                    <span className="text-sm text-gray-500">({request.user_email})</span>
                  </div>
                  
                  <div className="flex items-center gap-2 mb-3">
                    <span className="px-3 py-1 bg-gray-100 rounded-full text-sm font-mono">
                      @{request.old_username}
                    </span>
                    <span className="text-gray-400">→</span>
                    <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-mono font-semibold">
                      @{request.new_username}
                    </span>
                  </div>

                  <p className="text-xs text-gray-500">
                    Requested: {new Date(request.created_at).toLocaleString()}
                  </p>
                </div>

                <div className="flex gap-2 ml-4">
                  <Button
                    variant="primary"
                    size="small"
                    onClick={() => handleApprove(request.id)}
                    disabled={processing === request.id}
                    className="flex items-center gap-1"
                  >
                    <CheckCircle className="w-4 h-4" />
                    Approve
                  </Button>
                  <Button
                    variant="secondary"
                    size="small"
                    onClick={() => handleReject(request.id)}
                    disabled={processing === request.id}
                    className="flex items-center gap-1 text-red-600 hover:bg-red-50"
                  >
                    <XCircle className="w-4 h-4" />
                    Reject
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
   </> )}
    </div>
  );
}