// ====================================
// CompleteProfilePage.tsx - Reorganized with Stepper
// ====================================
import { useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import { validateUsername, checkUsernameAvailability, sanitizeName } from '../lib/validation';
import { sendWelcomeEmail } from '../lib/emailHelpers';
import Stepper, { Step } from '../components/ui/Stepper';
import { Lightbulb } from 'lucide-react';
import bgLogo from '../assets/logo.jpg';

// Country list (pre-sorted alphabetically)
const COUNTRIES = [
  'Algeria','Andorra','Argentina','Australia','Austria','Bahrain','Bangladesh','Belgium','Belarus',
  'Bolivia','Bosnia and Herzegovina','Brazil','Bulgaria','Canada','Chile','China','Colombia',
  'Comoros','Costa Rica','Croatia','Cyprus','Czech Republic','Denmark','Djibouti','Ecuador','Egypt',
  'Estonia','Ethiopia','Finland','France','Germany','Ghana','Greece','Guatemala','Hungary',
  'Iceland','India','Indonesia','Iran','Iraq','Ireland','Italy','Japan','Jordan',
  'Kenya','Kuwait','Latvia','Lebanon','Liechtenstein','Lithuania','Luxembourg','Malaysia',
  'Malta','Mauritania','Mexico','Monaco','Montenegro','Morocco','Nepal','Netherlands','New Zealand','Nigeria',
  'North Macedonia','Norway','Oman','Pakistan','Palestine','Panama','Peru','Philippines','Poland',
  'Portugal','Qatar','Romania','Russia','San Marino','Saudi Arabia','Serbia','Singapore','Slovakia','Slovenia',
  'Somalia','South Africa','South Korea','Spain','Sri Lanka','Sudan','Sweden','Switzerland','Syria',
  'Thailand','Tunisia','Turkey','Ukraine','United Arab Emirates','United Kingdom','United States',
  'Vatican City','Venezuela','Vietnam','Yemen'
];

function CompleteProfilePage() {
  // Basic Info
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [username, setUsername] = useState('');
  const [usernameError, setUsernameError] = useState('');
  const [usernameChecking, setUsernameChecking] = useState(false);
  const [accountType, setAccountType] = useState<number>(1);

  // Personal Info (Step 2)
  const [birthDate, setBirthDate] = useState('');
  const [gender, setGender] = useState('');
  const [weightUnit, setWeightUnit] = useState('kg');

  // Location (Step 3)
  const [city, setCity] = useState('');
  const [country, setCountry] = useState('');
  const [filteredCountries, setFilteredCountries] = useState(COUNTRIES);
  const [showCountryList, setShowCountryList] = useState(false);

  // Physical Stats (Step 4)
  const [height, setHeight] = useState<number>(0);
  const [weight, setWeight] = useState<number>(0);

  // Additional Info (Step 5)
  const [bio, setBio] = useState('');
  const [website, setWebsite] = useState('');
  // Consent & agreement
  const [hasAgreed, setHasAgreed] = useState(false);
  // System
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const calculateAge = (birthDate: string): number => {
    const today = new Date();
    const birth = new Date(birthDate);
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    return age;
  };

  const handleUsernameChange = async (value: string) => {
    setUsername(value);
    setUsernameError('');
    if (!value) return;

    const validation = validateUsername(value);
    if (!validation.valid) {
      setUsernameError(validation.error || '');
      return;
    }

    setUsernameChecking(true);
    const isAvailable = await checkUsernameAvailability(value);
    setUsernameChecking(false);

    if (!isAvailable) {
      setUsernameError('Username is already taken');
    }
  };

  const handleCountryInputChange = (value: string) => {
    setCountry(value);
    const filtered = COUNTRIES.filter(c =>
      c.toLowerCase().includes(value.toLowerCase())
    );
    setFilteredCountries(filtered);
    setShowCountryList(filtered.length > 0);
  };

  const selectCountry = (selectedCountry: string) => {
    setCountry(selectedCountry);
    setShowCountryList(false);
  };

  // Determine which fields to show based on account type
  const needsAgeGender = accountType === 1 || accountType === 2 || accountType === 5;
  const needsWeightHeight = accountType === 1 || accountType === 2;
  const needsWebsite = accountType === 2 || accountType === 3 || accountType === 4 || accountType === 5;

  // ─── Per-step validation ─────────────────────────────────────────
  // Maps the rendered step index (1-based) to a logical step name,
  // accounting for conditional steps (needsAgeGender, needsWeightHeight).
  // Returns an error string to BLOCK the step, or null to ALLOW it.
  const validateStep = (renderedStepIndex: number): string | null => {
    const stepMap: string[] = ['basic'];
    if (needsAgeGender) stepMap.push('personal');
    stepMap.push('location');
    if (needsWeightHeight) stepMap.push('physical');
    stepMap.push('additional');
    stepMap.push('final');

    const logicalStep = stepMap[renderedStepIndex - 1];
        const age = calculateAge(birthDate);

    switch (logicalStep) {
      case 'basic':
        if (!firstName.trim()) return 'First name is required.';
        if (!lastName.trim()) return 'Last name is required.';
        if (!username.trim()) return 'Username is required.';
        if (usernameChecking) return 'Please wait — checking username availability.';
        if (usernameError) return usernameError;
        return null;

      case 'personal':
        if (!birthDate) return 'Date of birth is required.';
        if (!gender) return 'Please select a gender.';
        if (age < 13 || age > 100) return 'Please enter a valid date of birth.';
        return null;

      case 'location':
        if (!country) return 'Country is required.';
        if (!city.trim()) return 'City is required.';
        return null;

      case 'physical':
        if (weight < 0 || weight > 400) return 'Please enter a valid weight.';
        if (height < 0 || height > 250) return 'Please enter a valid height.';
        return null;
      case 'additional':
        if (bio.length > 200) return 'Bio must be 200 characters or less.';
        if (website && !/^https?:\/\/.+\..+/.test(website)) return 'Please enter a valid website URL.';
        return null;
      case 'final':
        if (!hasAgreed) return 'You must agree to the Terms and Privacy Policy.';
        return null;
      default:
        return null;
    }
  };

  const handleFinalSubmit = async () => {
    setError('');
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!hasAgreed) throw new Error('Please agree to the Terms and Privacy Policy to continue.');
      if (!user) throw new Error('No user found');
      if (!user.email) throw new Error('User email not found');
      if (!username || username.trim().length === 0) throw new Error('Username is required');
      if (!country) throw new Error('Country is required');

      const usernameValidation = validateUsername(username);
      if (!usernameValidation.valid) throw new Error(usernameValidation.error);

      const isAvailable = await checkUsernameAvailability(username);
      if (!isAvailable) throw new Error('Username is already taken');

      const cleanFirstName = sanitizeName(firstName);
      const cleanLastName = sanitizeName(lastName);
      const cleanBio = sanitizeName(bio);
      const cleanCity = sanitizeName(city);
      const cleanCountry = sanitizeName(country);

      if (!cleanFirstName || !cleanLastName) throw new Error('Please enter valid names');

      if (needsAgeGender) {
        if (!birthDate) throw new Error('Date of birth is required');
        if (!gender) throw new Error('Gender is required');
        const calculatedAge = calculateAge(birthDate);
        if (calculatedAge < 13 || calculatedAge > 120) throw new Error('Please enter a valid birth date');
      }
      if (needsWeightHeight) {
        if (weight < 0 || weight > 400) throw new Error('Please enter a valid weight');
        if (height < 0 || height > 250) throw new Error('Please enter a valid height');
      }
      const location = `${cleanCity}, ${cleanCountry}`;

      const { error: updateError } = await supabase
        .from('user_profiles')
        .update({
          username: username.toLowerCase(),
          first_name: cleanFirstName,
          last_name: cleanLastName,
          account_type_id: accountType,
          city: cleanCity,
          country: cleanCountry,
          location: location,
          bio: cleanBio,
          ...(needsAgeGender && {
            DOB: birthDate,
            gender: gender,
          }),
          ...(needsWeightHeight && {
            weight_unit: weightUnit,
            ...(weight > 0 && { current_weight: weight }),
            ...(height > 0 && { height_cm: height }),
          }),
          ...(needsWebsite && website && { website }),
          profile_completed: true,
          updated_at: new Date().toISOString(),
        })
        .eq('id', user.id);

      if (updateError) {
        if (updateError.message.includes('duplicate key')) throw new Error('Username is already taken');
        throw updateError;
      }

      try {
        await sendWelcomeEmail(user.id, `${cleanFirstName} ${cleanLastName}`, user.email);
      } catch (emailErr) {
        console.error('Welcome email failed to send:', emailErr);
      }

      window.location.reload();

    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update profile');
      console.error('Profile completion error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className='min-h-screen p-0 m-0'>

{/* Header */}
          <div className=" mb-6  absolute text-center z-20 right-0 left-0 pt-6 pb-12 md:pb-0">
            <h1 className="text-3xl font-bold text-white">
              Let's Complete Your Profile
            </h1>
            <p className="hidden md:block text-gray-400 mt-2 ">
              Tell us a bit about yourself to get started
            </p>
          </div>
    <div className="min-h-screen bg-[#0d0d1a] flex flex-col md:flex-row ">
      {/* ===== LEFT SIDE - Live Preview ===== */}
      <div
        className="hidden md:flex md:w-1/2 min-h-screen relative bg-cover bg-center flex-shrink-0"
        style={{ backgroundImage: `url(${bgLogo})` }}
      >
        {/* Dark overlay */}
        <div className="absolute inset-0 bg-black/55 rounded-none" />

        {/* Preview content */}
        <div className="relative z-10 flex flex-col items-center justify-center w-full h-full p-10 text-white">
          <div className="flex flex-col items-center space-y-3 ">
            {/* Avatar */}
            <img
              className="rounded-full border-4 border-blue-600 shadow-xl w-28 h-28 object-cover"
              src="https://cdn-icons-png.flaticon.com/128/15339/15339256.png"
              alt="Profile"
            />

            {/* Name */}
            <div className="flex gap-1 text-2xl font-bold">
              <p className="first-letter:text-blue-400">
                {firstName || 'First'}
              </p>
              <p className="first-letter:text-purple-400">
                {lastName || 'Last'}
              </p>
            </div>

            {/* Username */}
            <p className="text-sm text-gray-300">
              @{username || 'username'}
            </p>

            {/* Gender */}
            {gender && (
              <p className="text-sm text-gray-300">{gender}</p>
            )}

            {/* Bio */}
            {bio && (
              <p className="text-sm text-center max-w-xs text-gray-300 italic break-words">
                "{bio}"
              </p>
            )}

            {/* Stats */}
            {(weight > 0 || height > 0) && (
              <div className="flex gap-6 text-sm text-gray-200 bg-white/10 px-4 py-2 rounded-full">
                {weight > 0 && <span>{weight} {weightUnit.toUpperCase()}</span>}
                {height > 0 && <span>{height} CM</span>}
              </div>
            )}

            {/* Location */}
            {country && (
              <p className="text-sm text-gray-300">
                📍 {city ? `${city}, ` : ''}{country}
              </p>
            )}

            {/* Website */}
            {website && (
              <p className="text-sm text-blue-300 break-all">
                🔗 {website}
              </p>
            )}
          </div>

          {/* Bottom label */}
          <p className="absolute bottom-6 text-xs text-gray-500">
            Live preview
          </p>
        </div>
      </div>

      {/* ===== RIGHT SIDE - Form ===== */}
      <div className="flex-1 flex flex-col items-center justify-center p-2 md:p-10  min-h-screen ">
        <div className="w-full max-w-xl pt-6 md:pt-16">

          {/* Error banner */}
          {error && (
            <div className="bg-red-500/10 border border-red-500/30 text-red-400 px-6 py-4 rounded-xl text-sm mb-4">
              {error}
            </div>
          )}

          {/* Stepper */}
          <Stepper
            initialStep={1}
            onStepChange={() => setError('')}
            onFinalStepCompleted={handleFinalSubmit}
            onBeforeNext={validateStep}
            disableStepIndicators={true}
            backButtonText="← Back"
            nextButtonText="Continue →"
            finalButtonText={loading ? 'Saving...' : 'Complete Profile'}
            stepCircleContainerClassName="bg-[#1a1a2e]/95 border-gray-800 rounded-lg mt-16 md:mt-0"
            contentClassName="text-white"
          >

            {/* STEP 1: Account & Basic Info */}
            <Step>
              <div className="space-y-6">
                <div className="text-center mb-6">
                  <h2 className="text-2xl font-bold text-white mb-2">Account Type & Basic Info</h2>
                  <p className="text-gray-400">Let's start with the basics</p>
                </div>

                {/* Account Type */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Account Type<span className="text-red-400 ml-1">*</span>
                  </label>
                  <select
                    value={accountType}
                    onChange={(e) => setAccountType(Number(e.target.value))}
                    required
                    className="w-full px-4 py-3 bg-[#222] text-white border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#5227FF]"
                  >
                    <option value="1">Personal</option>
                    <option value="2" disabled>Trainer (Coming Soon)</option>
                    <option value="3" disabled>Gym (Coming Soon)</option>
                    <option value="4" disabled>Brand (Coming Soon)</option>
                    <option value="5" disabled>Dietitian (Coming Soon)</option>
                  </select>
                </div>

                {/* First + Last Name */}
                <div className="grid grid-cols-2 gap-4">
                  <Input
                    label="First Name"
                    type="text"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    placeholder="John"
                    maxLength={20}
                    required
                    className="bg-[#222] text-white border-gray-700 focus:outline-none focus:ring-2 focus:ring-[#5227FF]"
                  />
                  <Input
                    label="Last Name"
                    type="text"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    placeholder="Doe"
                    maxLength={30}
                    required
                    className="bg-[#222] text-white border-gray-700 focus:outline-none focus:ring-2 focus:ring-[#5227FF]"
                  />
                </div>

                {/* Username */}
                <div>
                  <Input
                    label="Username"
                    type="text"
                    value={username}
                    onChange={(e) => handleUsernameChange(e.target.value)}
                    placeholder="john_doe"
                    maxLength={25}
                    required
                    error={usernameError}
                    className="bg-[#222] text-white border-gray-700 focus:outline-none focus:ring-2 focus:ring-[#5227FF]"
                  />
                  {usernameChecking && (
                    <p className="text-xs text-gray-400 mt-2">Checking availability...</p>
                  )}
                  {username && !usernameError && !usernameChecking && (
                    <p className="text-xs text-green-400 mt-2">✓ Username available</p>
                  )}
                  <p className="text-xs text-gray-500 mt-2">
                    3-20 characters. Letters, numbers, dots, underscores, and hyphens only.
                  </p>
                </div>
              </div>
            </Step>

            {/* STEP 2: Personal Info (conditional) */}
            {needsAgeGender && (
              <Step>
                <div className="space-y-6">
                  <div className="text-center mb-6">
                    <h2 className="text-2xl font-bold text-white mb-2">Personal Information</h2>
                    <p className="text-gray-400">Help us personalize your experience</p>
                  </div>

                  {/* Date of Birth */}
                  <Input
                    label="Date of Birth"
                    type="date"
                    value={birthDate}
                    onChange={(e) => setBirthDate(e.target.value)}
                    max={new Date().toISOString().split('T')[0]}
                    required
                    className="bg-[#222] text-white border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#5227FF]"
                  />
                  {birthDate && (
                    <p className="text-sm text-gray-400">
                      Age: {calculateAge(birthDate)} years old
                    </p>
                  )}

                  {/* Gender */}
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Gender<span className="text-red-400 ml-1">*</span>
                    </label>
                    <select
                      value={gender}
                      onChange={(e) => setGender(e.target.value)}
                      required
                      className="w-full px-4 py-3 bg-[#222] text-white border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#5227FF]"
                    >
                      <option value="" disabled>Select gender</option>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                    </select>
                  </div>

                  {/* Weight Unit */}
                  {needsWeightHeight && (
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Weight Unit Preference
                      </label>
                      <div className="flex gap-6">
                        <label className="flex items-center text-gray-300 cursor-pointer gap-2">
                          <input
                            type="radio"
                            value="kg"
                            checked={weightUnit === 'kg'}
                            onChange={(e) => setWeightUnit(e.target.value)}
                            className="accent-[#5227FF]"
                          />
                          Kilograms (kg)
                        </label>
                        <label className="flex items-center text-gray-300 cursor-pointer gap-2">
                          <input
                            type="radio"
                            value="lbs"
                            checked={weightUnit === 'lbs'}
                            onChange={(e) => setWeightUnit(e.target.value)}
                            className="accent-[#5227FF]"
                          />
                          Pounds (lbs)
                        </label>
                      </div>
                    </div>
                  )}
                </div>
              </Step>
            )}

            {/* STEP 3: Location */}
            <Step>
              <div className="space-y-6">
                <div className="text-center mb-6">
                  <h2 className="text-2xl font-bold text-white mb-2">Where are you from?</h2>
                  <p className="text-gray-400">This helps us connect you with local communities</p>
                </div>

                {/* Country */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Country<span className="text-red-400 ml-1">*</span>
                  </label>
                  <div className="relative">
                    <Input
                      type="text"
                      value={country}
                      onChange={(e) => handleCountryInputChange(e.target.value)}
                      onFocus={() => setShowCountryList(true)}
                      onBlur={() => setTimeout(() => setShowCountryList(false), 200)}
                      placeholder="Start typing to search..."
                      required
                      className="w-full px-4 py-3 bg-[#222] text-white border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#5227FF]"
                    />
                    {showCountryList && filteredCountries.length > 0 && (
                      <div className="absolute z-10 w-full mt-1 bg-[#222] border border-gray-700 rounded-lg shadow-xl max-h-60 overflow-y-auto">
                        {filteredCountries.map((c) => (
                          <Button
                            key={c}
                            type="button"
                            onMouseDown={(e) => {
                              e.preventDefault();
                              selectCountry(c);
                            }}
                            className="w-full text-left px-4 py-2 text-white hover:bg-[#5227FF]/20 focus:bg-[#5227FF]/20 focus:outline-none"
                          >
                            {c}
                          </Button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* City */}
                <Input
                  label="City"
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Enter your city"
                  maxLength={50}
                  required
                  className="bg-[#222] text-white border-gray-700 focus:outline-none focus:ring-2 focus:ring-[#5227FF]"
                />
              </div>
            </Step>

            {/* STEP 4: Physical Stats (conditional) */}
            {needsWeightHeight && (
              <Step>
                <div className="space-y-6">
                  <div className="text-center mb-6">
                    <h2 className="text-2xl font-bold text-white mb-2">Physical Stats</h2>
                    <p className="text-gray-400">Optional, but helps with personalized analytics</p>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <Input
                      label={`Weight (${weightUnit})`}
                      type="number"
                      value={weight || ''}
                      onChange={(e) => setWeight(Number(e.target.value))}
                      min={40}
                      max={400}
                      placeholder="80"
                      className="bg-[#222] text-white border-gray-700 focus:outline-none focus:ring-2 focus:ring-[#5227FF]"
                    />
                    <Input
                      label="Height (cm)"
                      type="number"
                      value={height || ''}
                      onChange={(e) => setHeight(Number(e.target.value))}
                      min={100}
                      max={250}
                      placeholder="180"
                      className="bg-[#222] text-white border-gray-700 focus:outline-none focus:ring-2 focus:ring-[#5227FF]"
                    />
                  </div>

                  <div className="border border-purple-500/30 rounded-lg p-4">
                    <p className="text-sm text-purple-400 flex items-center gap-2">
                      <Lightbulb className="w-4 h-4 text-yellow-400 flex-shrink-0" />
                      Adding your physical stats helps us provide better workout recommendations and track your progress more accurately.
                    </p>
                  </div>
                </div>
              </Step>
            )}

            {/* STEP 5: Final Details */}
            <Step>
              <div className="space-y-6">
                <div className="text-center mb-6">
                  <h2 className="text-2xl font-bold text-white mb-2">Almost Done!</h2>
                  <p className="text-gray-400">Add some finishing touches to your profile</p>
                </div>

                {/* Website */}
                {needsWebsite && (
                  <Input
                    label="Website or Social Link (optional)"
                    type="url"
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                    placeholder="https://example.com"
                    maxLength={100}
                    className="bg-[#222] text-white border-gray-700 focus:outline-none focus:ring-2 focus:ring-[#5227FF]"
                  />
                )}

                {/* Bio */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Bio (optional)
                  </label>
                  <textarea
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder={needsWeightHeight ? 'Tell us about yourself...' : 'Tell us about your business...'}
                    maxLength={100}
                    rows={4}
                    className="w-full px-4 py-3 bg-[#222] text-white border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#5227FF] resize-none"
                  />
                  <p className="text-xs text-gray-500 text-right mt-1">{bio.length}/100</p>
                </div>

                
              </div>
            </Step>
 {/* Consent checkbox section*/}
            <Step>
            <div className="flex items-center justify-center text-sm text-gray-600 mt-2">
              <label className="flex items-center gap-2">
                <Input
                required
                  type="checkbox"
                  checked={hasAgreed}
                  onChange={() => setHasAgreed(!hasAgreed)}
                  className=" w-4 h-4 text-blue-600 border-gray-300  focus:ring-blue-500 mt-1"
                />
                <span className="mb-4">

                I agree to the{' '}
                <a 
                href="/terms" 
                target="_blank"
                rel="noopener noreferrer" 
                className="text-blue-600 hover:underline">
                  Terms of Use
                </a>{' '}
                and{' '}
                <a 
                href="/privacy" 
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:underline">
                  Privacy Policy
                </a>.
                </span>
              </label>
            </div>
              <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-4">
                  <p className="text-sm text-green-400">
                  ✓ You're all set! Click "Agree to terms & privacy policy" to finish.
                  </p>
                </div>
            </Step>
          </Stepper>
        </div>
      </div>

    </div>
        </div>

  );
}

export default CompleteProfilePage;