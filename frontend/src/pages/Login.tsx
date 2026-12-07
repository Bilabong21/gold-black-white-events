import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, HeartHandshake, ShieldCheck, Sparkles } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { api } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { refreshSession } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { data } = await api.auth.signInWithPassword({ email, password });

      // The returned user object already includes profile fields from GraphQL
      const profile = data.user;

      if (profile.role !== 'secretary') {
        await api.auth.signOut();
        toast({ title: "Not a secretary account", description: "This login is for secretary accounts only.", variant: "destructive" });
        setLoading(false);
        return;
      }

      if (profile.status === 'pending') {
        await api.auth.signOut();
        toast({
          title: "Account Pending",
          description: "Your secretary account is awaiting administrator approval. You will be notified when approved.",
          variant: "destructive",
        });
        setLoading(false);
        return;
      }

      if (profile.status === 'rejected') {
        await api.auth.signOut();
        toast({
          title: "Access Denied",
          description: "Your secretary account request was declined. Please contact an administrator.",
          variant: "destructive",
        });
        setLoading(false);
        return;
      }

      toast({ title: "Welcome back!", description: "You have successfully logged in." });
      // Immediately refresh the AuthContext so the new session is reflected
      // everywhere (Header, protected pages) without needing a page reload.
      await refreshSession();
      navigate('/categories');
    } catch (error: any) {
      toast({ title: "Login Failed", description: error?.message || 'Could not sign in. Please check your credentials.', variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(212,175,55,0.15),_transparent_35%),linear-gradient(135deg,_#FFFFFF_0%,_#f7f4ea_100%)] flex items-center justify-center py-12 px-4 relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_right,_rgba(18,18,18,0.06),_transparent_30%)]" />

      <div className="relative w-full max-w-6xl grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
        <div className="rounded-[28px] border border-[#121212]/10 bg-[#121212] p-8 text-[#FFFFFF] shadow-2xl shadow-[#121212]/20 lg:p-10">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/40 bg-[#D4AF37]/10 px-3 py-1 text-sm font-medium text-[#D4AF37]">
            <Sparkles className="h-4 w-4" />
            Welcome to BRCSA
          </div>
          <h1 className="mt-6 text-3xl font-bold sm:text-4xl">
            Secure access for <span className="text-[#D4AF37]">church secretaries</span>.
          </h1>
          <p className="mt-4 max-w-xl text-base text-[#FFFFFF]/75">
            Sign in to manage approved category events and committee requests.
          </p>

          <div className="mt-8 space-y-3">
            {[
              { icon: HeartHandshake, text: "Post events for your church category" },
              { icon: ShieldCheck, text: "Secure secretary-only access" },
            ].map((item) => (
              <div key={item.text} className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm">
                <item.icon className="h-4 w-4 text-[#D4AF37]" />
                <span>{item.text}</span>
              </div>
            ))}
          </div>
        </div>

        <Card className="rounded-[28px] border border-[#D4AF37]/20 bg-[#FFFFFF] shadow-2xl shadow-[#121212]/10">
          <CardHeader className="px-6 pt-8 text-center sm:px-8">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#121212] text-xl font-bold text-[#FFFFFF]">
              B
            </div>
            <CardTitle className="mt-4 text-2xl font-bold text-[#121212]">Secretary Login</CardTitle>
            <CardDescription className="text-[#121212]/70">
              Use the church email registered for your secretary account.
            </CardDescription>
          </CardHeader>
          <CardContent className="px-6 pb-8 sm:px-8">
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <Label htmlFor="email" className="mb-2 block text-sm font-semibold text-[#121212]">Church Secretary Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="name.secretary@church.org"
                />
              </div>
              <div>
                <Label htmlFor="password" className="mb-2 block text-sm font-semibold text-[#121212]">Password</Label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="Enter your password"
                />
              </div>
              <Button
                type="submit"
                disabled={loading}
                className="w-full rounded-2xl border border-[#D4AF37] bg-[#121212] py-3 font-semibold text-[#FFFFFF] transition-all hover:bg-[#D4AF37] hover:text-[#121212]"
              >
                {loading ? 'Signing in...' : 'Sign In'}
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
              <div className="text-center space-y-2">
                <p className="text-sm text-[#121212]/70">
                  Need secretary access?{' '}
                  <Link to="/register" className="font-semibold text-[#D4AF37] hover:text-[#121212]">Register here</Link>
                </p>
                <Link to="/" className="block text-sm text-[#121212]/60 hover:text-[#121212]">Back to Home</Link>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Login;
