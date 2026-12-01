import { useState } from "react";
import  Card  from "../../ui/Card";
import Input from "../../ui/Input";
import Button from "../../ui/Button";

interface LogInCardProps {
    onSubmit: (email: string, password: string) => void;
}
function LogInCard ( { onSubmit }: LogInCardProps) {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState<string | null>(null);    
    const [loading, setLoading] = useState(false);
    const isValidEmail = (email: string) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};
const [emailError] = useState('');
const [passwordError] = useState('');
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        // Validation
    if (!email || !password) {
        setError('Please fill in all fields');
        return;
    }
    
    if (!isValidEmail(email)) {
        setError('Please enter a valid email');
        return;
    }
    
    if (password.length < 6) {
        setError('Password must be at least 6 characters');
        return;
    }
    
    setLoading(true);
        try {
            // Call the parent's onSubmit function
            await onSubmit(email, password);
            // Success! Maybe clear form or show success message
        } catch (err) {
            // Handle error
            setError(err instanceof Error ? err.message : 'Login failed');
        } finally {
            setLoading(false);
        }
    };
        return (
            <Card title="Log In"
            className="mx-auto flex items-center justify-center flex-col max-w-md">
                <form onSubmit={handleSubmit} className="space-y-4">
                    <Input 
                        label="Email"
                        type="email"
                        placeholder="Enter your email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        className=""
                        error={emailError}
                    />
                    <Input
                        label="Password"
                        type="password"
                        placeholder="Enter your password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        className=""
                        error={passwordError}
                    />
                    {error && (
                    <p className="text-red-600 text-sm">
                        {error}
                    </p>
                )}
                    <Button
                        type="submit"
                        variant="primary"
                        size="medium"
                        disabled={loading}
                        className="w-full "
                    >
                        {loading ? 'Logging in...' : 'Log In'}
                    </Button>
                    <span className="text-sm text-blue-600">Forgot Password?</span>
                </form>
            </Card>
        )
}
export default LogInCard;
