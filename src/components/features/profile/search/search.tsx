// src/components/features/search/SearchBar.tsx
import { useState, useEffect, useRef } from 'react';
import { supabase } from '../../../../lib/supabaseClient';
import { useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSearch, faTimes } from '@fortawesome/free-solid-svg-icons';

interface SearchResult {
    id: string;
    username: string;
    first_name: string;
    last_name: string;
    //profile_picture_url: string | null;
    image_path: string | null;
    is_verified: boolean;
    is_private: boolean;
}

function SearchBar() {
    const [query, setQuery] = useState('');
    const [results, setResults] = useState<SearchResult[]>([]);
    const [loading, setLoading] = useState(false);
    const [showResults, setShowResults] = useState(false);
    const searchRef = useRef<HTMLDivElement>(null);
    const navigate = useNavigate();

    // Close search results when clicking outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
                setShowResults(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // Search users with debounce
    useEffect(() => {
        const searchUsers = async () => {
            if (query.trim().length < 2) {
                setResults([]);
                return;
            }

            setLoading(true);
            try {
                const { data, error } = await supabase
                    .from('public_profiles')
                    .select('id, username, first_name, last_name, image_path, is_verified, is_private')
                    .or(`username.ilike.%${query}%,first_name.ilike.%${query}%,last_name.ilike.%${query}%`)
                    .limit(10);

                if (error) throw error;
                setResults(data || []);
                setShowResults(true);
            } catch (err) {
                console.error('Search error:', err);
            } finally {
                setLoading(false);
            }
        };

        const debounceTimer = setTimeout(searchUsers, 300);
        return () => clearTimeout(debounceTimer);
    }, [query]);

    const handleUserClick = (userId: string) => {
        navigate(`/profile/${userId}`);
        setQuery('');
        setShowResults(false);
    };

    const clearSearch = () => {
        setQuery('');
        setResults([]);
        setShowResults(false);
    };

    return (
        <div ref={searchRef} className="relative w-full max-w-sm">
            {/* Search Input */}
            <div className="relative">
                <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onFocus={() => query.length >= 2 && setShowResults(true)}
                    placeholder="Search users..."
className="w-full px-10 py-2 rounded-full bg-white/10 backdrop-blur-md text-white placeholder-gray-400 border border-gray-500/30 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <FontAwesomeIcon
                    icon={faSearch}
                    className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                />
                {query && (
                    <button
                        onClick={clearSearch}
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                        <FontAwesomeIcon icon={faTimes} />
                    </button>
                )}
            </div>

            {/* Search Results Dropdown */}
            {showResults && (
                <div className="absolute z-50 w-full mt-2 bg-white border border-gray-200 rounded-lg shadow-lg max-h-96 overflow-y-auto">
                    {loading && (
                        <div className="p-4 text-center">
                            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-500 mx-auto"></div>
                        </div>
                    )}

                    {!loading && results.length === 0 && query.length >= 2 && (
                        <div className="p-4 text-center text-gray-500">
                            No users found
                        </div>
                    )}

                    {!loading && results.length > 0 && (
                        <div className="py-2">
                            {results.map((user) => (
                                <button
                                    key={user.id}
                                    onClick={() => handleUserClick(user.id)}
                                    className="w-full px-4 py-3 flex items-center gap-3 hover:bg-gray-50 transition"
                                >
                                    <img
                                        src={user.image_path || 'https://cdn-icons-png.flaticon.com/128/15339/15339256.png'}
                                        alt={user.username}
                                        className="w-10 h-10 rounded-full object-cover"
                                    />
                                    <div className="flex-1 text-left">
                                        <div className="flex items-center gap-1">
                                            <span className="font-medium">
                                                {user.first_name} {user.last_name}
                                            </span>
                                            {user.is_verified && (
                                                <span className="text-blue-500">✓</span>
                                            )}
                                            {user.is_private && (
                                                <span className="text-xs text-gray-500 ml-1">🔒</span>
                                            )}
                                        </div>
                                        <p className="text-sm text-gray-500">@{user.username}</p>
                                    </div>
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

export default SearchBar;