import Input from '../../ui/Input';
import Button from '../../ui/Button';
import bgLogo from '../../../assets/logo.jpg';
import { X, AlertCircle, CheckCircle, Clock } from 'lucide-react';
import { useState, useEffect } from 'react';
import { updateUserProfile, checkUsernameChangeStatus } from '../../../lib/profileHelpers';
import { useUser } from '../../../context/userContext';

interface EditProfileCardProps {
  first_name?: string;
  last_name?: string;
  username?: string;
  bio?: string;
  website?: string;
  location?: string;
  gender?: string;
  signedProfileImg?: string;
  current_weight?: number;
  height_cm?: number;
  is_verified?: boolean;
  isOpen?: boolean;
  onClose?: () => void;
  onSaveSuccess?: () => void;
}

function EditProfileCard({
  first_name,
  last_name,
  username,
  bio,
  gender,
  website,
  location,
  signedProfileImg,
  current_weight,
  height_cm,
  is_verified,
  isOpen,
  onClose,
  onSaveSuccess,
}: EditProfileCardProps) {
  const { userId } = useUser();
  
  const [newFirst_name, setNewFirst_name] = useState(first_name || '');
  const [newLast_name, setNewLast_name] = useState(last_name || '');
  const [newUsername, setNewUsername] = useState(username || '');
  const [newBio, setNewBio] = useState(bio || '');
  const [newWebsite, setNewWebsite] = useState(website || '');
  const [newLocation, setNewLocation] = useState(location || '');
  const [newWeight, setNewWeight] = useState(current_weight || 0);
  const [newHeight, setNewHeight] = useState(height_cm || 0);
  
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [pendingRequest, setPendingRequest] = useState<{
    old_username: string;
    new_username: string;
  } | null>(null);
  //the data is being set on first mount so it could be empty if the props are not passed immediately, so we need to update it when the props change
useEffect(() => {
  setNewFirst_name(first_name || '');
  setNewLast_name(last_name || '');
  setNewUsername(username || '');
  setNewBio(bio || '');
  setNewWebsite(website || '');
  setNewLocation(location || '');
  setNewWeight(current_weight || 0);
  setNewHeight(height_cm || 0);
}, [first_name, last_name, username, bio, website, location, current_weight, height_cm]);

  // Check for pending username change on mount and when modal opens
  useEffect(() => {
    //console.log('Checking pending username change status for userId:', userId);
    if (isOpen && is_verified && userId) {
      checkUsernameChangeStatus(userId).then(({ hasPendingRequest, requestData }) => {
        if (hasPendingRequest && requestData) {
          setPendingRequest({
            old_username: requestData.old_username,
            new_username: requestData.new_username,
          });
        } else {
          setPendingRequest(null);
        }
      });
    }
  }, [isOpen, is_verified, userId]);

  const handleSave = async () => {
    if (!userId) {
      setError('User not authenticated');
      return;
    }

    // Validation
    if (!newFirst_name.trim() || !newLast_name.trim()) {
      setError('First name and last name are required');
      return;
    }

    if (!newUsername.trim()) {
      setError('Username is required');
      return;
    }

    setSaving(true);
    setError('');
    setSuccess('');

    try {
      const result = await updateUserProfile(userId, {
        first_name: newFirst_name,
        last_name: newLast_name,
        username: newUsername,
        bio: newBio,
        website: newWebsite,
        location: newLocation,
        current_weight: newWeight,
        height_cm: newHeight,
      });

      if (!result.success) {
        setError(result.error || 'Failed to update profile');
        return;
      }

      if (result.requiresApproval) {
        setSuccess('✅ Profile updated! Username change request sent to admins for approval.');
        setPendingRequest({
          old_username: username || '',
          new_username: newUsername,
        });
      } else {
        setSuccess('✅ Profile updated successfully!');
      }

      // Callback to refresh parent component
      onSaveSuccess?.();

      // Close modal after 2 seconds
      setTimeout(() => {
        onClose?.();
      }, 2000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };
//console.log('profile data: fname:', newFirst_name, 'lname:', newLast_name, 'username:', newUsername, 'bio:', newBio, 'website:', newWebsite, 'location:', newLocation, 'weight:', newWeight, 'height:', newHeight);
  return (
    <div
      className={
        !isOpen
          ? 'hidden'
          : 'fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4'
      }
    >
      <div className="flex flex-col md:flex-row rounded-lg bg-white h-[90vh] max-w-6xl w-full shadow-2xl overflow-hidden">
        {/* Left side - Preview */}
        <div className="w-full md:w-1/2 rounded-lg relative">
          <div
            className="bg-cover bg-center w-full h-full"
            style={{ backgroundImage: `url(${bgLogo})` }}
          ></div>

          <div className="absolute inset-0 text-white bg-black/40 flex flex-col items-center justify-center p-4 overflow-y-auto">
            <div className="flex flex-col items-center justify-center space-y-2">
              <div className="w-24 h-24 md:w-32 md:h-32">
                <img
                  className="rounded-full bg-white border-4 border-white shadow-lg w-full h-full object-cover"
                  src={signedProfileImg || 'https://cdn-icons-png.flaticon.com/128/15339/15339256.png'}
                  alt="Profile"
                />
              </div>
              <div className="flex flex-row space-x-1 text-xl md:text-2xl font-semibold">
                <p className="first-letter:text-blue-600">{newFirst_name}</p>
                <p className="first-letter:text-purple-600">{newLast_name}</p>
              </div>
              <p className="text-sm">@{newUsername}</p>
              {is_verified && <span className="text-yellow-400 text-sm">✓ Verified</span>}
              {gender && <p className="text-sm">{gender}</p>}
              {newBio && <p className="text-sm text-center max-w-xs">{newBio}</p>}
              <div className="flex gap-4 text-sm">
                {newWeight > 0 && <p>{newWeight} KG</p>}
                {newHeight > 0 && <p>{newHeight} CM</p>}
              </div>
              {newLocation && <p className="text-sm">📍 {newLocation}</p>}
              {newWebsite && <p className="text-sm">🔗 {newWebsite}</p>}
            </div>
          </div>
        </div>

        {/* Right side - Edit Form */}
        <div className="w-full md:w-1/2 flex flex-col overflow-hidden">
          {/* Header */}
          <div className="flex justify-between items-center p-4 border-b">
            <h1 className="text-2xl font-semibold">Edit Profile</h1>
            <button
              onClick={() => onClose?.()}
              className="hover:bg-gray-100 p-2 rounded-full transition"
              disabled={saving}
            >
              <X size={24} />
            </button>
          </div>

          {/* Messages */}
          <div className="px-4 pt-4 space-y-2">
            {error && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg flex items-start gap-2">
                <AlertCircle className="w-5 h-5 mt-0.5 flex-shrink-0" />
                <span className="text-sm">{error}</span>
              </div>
            )}

            {success && (
              <div className="p-3 bg-green-50 border border-green-200 text-green-700 rounded-lg flex items-start gap-2">
                <CheckCircle className="w-5 h-5 mt-0.5 flex-shrink-0" />
                <span className="text-sm">{success}</span>
              </div>
            )}

            {pendingRequest && (
              <div className="p-3 bg-yellow-50 border border-yellow-200 text-yellow-800 rounded-lg flex items-start gap-2">
                <Clock className="w-5 h-5 mt-0.5 flex-shrink-0" />
                <div className="text-sm">
                  <p className="font-semibold">Pending Username Change</p>
                  <p className="mt-1">
                    @{pendingRequest.old_username} → @{pendingRequest.new_username}
                  </p>
                  <p className="text-xs mt-1 text-yellow-700">
                    Awaiting admin approval. You'll be notified when reviewed.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Scrollable Form */}
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
            <Input
              label="First Name"
              value={newFirst_name}
              placeholder='Your First Name'
              onChange={(e) => setNewFirst_name(e.target.value)}
              required
            />
            <Input
              label="Last Name"
              value={newLast_name}
              placeholder='Your Last Name'
              onChange={(e) => setNewLast_name(e.target.value)}
              required
            />
            <div>
              <Input
                label="Username"
                value={newUsername}             
                 placeholder='Your User Name'
                onChange={(e) => setNewUsername(e.target.value)}
                required
                disabled={!!pendingRequest} // Disable if there's a pending request
              />
              {is_verified && newUsername !== username && !pendingRequest && (
                <p className="text-xs text-yellow-600 mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  Changing username requires admin approval (your account is verified)
                </p>
              )}
              {pendingRequest && (
                <p className="text-xs text-gray-500 mt-1">
                  You have a pending username change request
                </p>
              )}
            </div>
            <Input
              label="Height (cm)"
              type="number"
              min={0}
              value={newHeight}
              onChange={(e) => setNewHeight(parseFloat(e.target.value) || 0)}
            />
            <Input
              label="Weight (kg)"
              type="number"
              min={0}
              value={newWeight}
              onChange={(e) => setNewWeight(parseFloat(e.target.value) || 0)}
            />
            <Input
              label="Bio"
              value={newBio}
              onChange={(e) => setNewBio(e.target.value)}
              placeholder="Tell us about yourself..."
            />
            <Input
              label="Location"
              value={newLocation}
              onChange={(e) => setNewLocation(e.target.value)}
              placeholder="City, Country"
            />
            <Input
              label="Website"
              value={newWebsite}
              onChange={(e) => setNewWebsite(e.target.value)}
              placeholder="https://example.com"
            />
          </div>

          {/* Footer */}
          <div className="border-t p-4 flex justify-end gap-2 bg-white">
            <Button
            size='medium'
              variant="secondary"
              onClick={onClose}
              disabled={saving}
            >
              Cancel
            </Button>
            <Button
            size='medium'
              variant="primary"
              onClick={handleSave}
              disabled={saving}
            >
              {saving ? 'Saving...' : 'Save Changes'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default EditProfileCard;