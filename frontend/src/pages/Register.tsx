import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Heart, Sparkles, Users } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { api } from "@/lib/api";
import PasswordRules, { usePasswordValidation } from "@/components/PasswordRules";
import { CATEGORIES } from "@/data/categories";
import { isValidSecretaryEmail, type SecretaryScope } from "@/lib/secretary-email";

const Register = () => {
  const [formData, setFormData] = useState({
    firstName: '', lastName: '', email: '', phone: '', password: '', confirmPassword: '', accessRequest: 'secretary', profilePicture: '', secretaryScope: 'category' as SecretaryScope, secretaryScopeValue: ''
  });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const passwordValidation = usePasswordValidation(formData.password);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handlePictureChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => setFormData(prev => ({ ...prev, profilePicture: String(reader.result) }));
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      toast({ title: "Password Mismatch", description: "Passwords do not match.", variant: "destructive" });
      return;
    }

    if (!formData.profilePicture) {
      toast({ title: "Profile Picture Required", description: "Please add a profile picture to complete your registration.", variant: "destructive" });
      return;
    }

    if (!formData.secretaryScopeValue) {
      toast({ title: "Secretary Assignment Required", description: "Choose the category or enter the branch this secretary represents.", variant: "destructive" });
      return;
    }

    if (!isValidSecretaryEmail(formData.email, formData.secretaryScope, formData.secretaryScopeValue, CATEGORIES)) {
      const assignment = formData.secretaryScope === 'category'
        ? CATEGORIES.find((category) => category.id === formData.secretaryScopeValue)?.name
        : formData.secretaryScopeValue;
      toast({ title: "Secretary Email Required", description: `Use an email containing “secretary” and “${assignment}”.`, variant: "destructive" });
      return;
    }

    const ok = Object.values(passwordValidation).every(Boolean);
    if (!ok) {
      toast({ title: "Password Invalid", description: "Password does not meet the required policy.", variant: "destructive" });
      return;
    }

    setLoading(true);
    const { error } = await api.auth.signUp({
      email: formData.email,
      password: formData.password,
      options: {
        data: {
          first_name: formData.firstName,
          last_name: formData.lastName,
          phone: formData.phone,
          access_request: formData.accessRequest,
          avatar_url: formData.profilePicture,
          secretary_scope: formData.secretaryScope,
          secretary_scope_value: formData.secretaryScopeValue,
        }
      }
    });

    if (error) {
      toast({ title: "Registration Failed", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Check your email!", description: "We've sent you a verification link. Please verify your email before signing in." });
      navigate('/login');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_right,_rgba(212,175,55,0.14),_transparent_30%),linear-gradient(135deg,_#FFFFFF_0%,_#f7f4ea_100%)] flex items-center justify-center py-12 px-4 relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,_rgba(18,18,18,0.05),_transparent_25%)]" />

      <div className="relative w-full max-w-6xl grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
        <div className="rounded-[28px] border border-[#121212]/10 bg-[#121212] p-8 text-[#FFFFFF] shadow-2xl shadow-[#121212]/20 lg:p-10">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/40 bg-[#D4AF37]/10 px-3 py-1 text-sm font-medium text-[#D4AF37]">
            <Sparkles className="h-4 w-4" />
            Secretary registration
          </div>
          <h1 className="mt-6 text-3xl font-bold sm:text-4xl">
            Register your <span className="text-[#D4AF37]">secretary account</span>.
          </h1>
          <p className="mt-4 text-base text-[#FFFFFF]/75">
            Secretary access is for trusted church representatives who post events and manage committee requests.
          </p>

          <div className="mt-8 space-y-3">
            {[
              { icon: Users, text: "Manage committee and leadership requests" },
              { icon: Heart, text: "Post approved church events" },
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
            <CardTitle className="mt-4 text-2xl font-bold text-[#121212]">Secretary Sign Up</CardTitle>
            <CardDescription className="text-[#121212]/70">
              Choose the category or branch you represent, then use its official secretary email.
            </CardDescription>
          </CardHeader>
          <CardContent className="px-6 pb-8 sm:px-8">
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <Label htmlFor="firstName" className="mb-2 block text-sm font-semibold text-[#121212]">First Name</Label>
                  <Input id="firstName" name="firstName" value={formData.firstName} onChange={handleInputChange} required placeholder="First name" />
                </div>
                <div>
                  <Label htmlFor="lastName" className="mb-2 block text-sm font-semibold text-[#121212]">Last Name</Label>
                  <Input id="lastName" name="lastName" value={formData.lastName} onChange={handleInputChange} required placeholder="Last name" />
                </div>
              </div>
              <div className="rounded-2xl border border-[#D4AF37]/25 bg-[#D4AF37]/5 p-4 text-sm text-[#121212]"><strong>Secretary access request</strong><span className="block mt-1 text-[#121212]/65">Your request will be reviewed by an administrator before you can post events or manage committee members.</span></div>
              <div>
                <Label htmlFor="profilePicture" className="mb-2 block text-sm font-semibold text-[#121212]">Profile Picture *</Label>
                <Input id="profilePicture" type="file" accept="image/*" onChange={handlePictureChange} required />
                {formData.profilePicture && <img src={formData.profilePicture} alt="Profile preview" className="mt-3 h-16 w-16 rounded-full border border-[#D4AF37]/30 object-cover" />}
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <Label htmlFor="secretaryScope" className="mb-2 block text-sm font-semibold text-[#121212]">Secretary for</Label>
                  <select
                    id="secretaryScope"
                    name="secretaryScope"
                    value={formData.secretaryScope}
                    onChange={(event) => setFormData((prev) => ({ ...prev, secretaryScope: event.target.value as SecretaryScope, secretaryScopeValue: '' }))}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background"
                  >
                    <option value="category">A category</option>
                    <option value="branch">A branch</option>
                  </select>
                </div>
                <div>
                  <Label htmlFor="secretaryScopeValue" className="mb-2 block text-sm font-semibold text-[#121212]">
                    {formData.secretaryScope === 'category' ? 'Category' : 'Branch name'}
                  </Label>
                  {formData.secretaryScope === 'category' ? (
                    <select
                      id="secretaryScopeValue"
                      name="secretaryScopeValue"
                      value={formData.secretaryScopeValue}
                      onChange={(event) => setFormData((prev) => ({ ...prev, secretaryScopeValue: event.target.value }))}
                      required
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background"
                    >
                      <option value="">Select a category</option>
                      {CATEGORIES.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
                    </select>
                  ) : (
                    <Input id="secretaryScopeValue" name="secretaryScopeValue" value={formData.secretaryScopeValue} onChange={handleInputChange} required placeholder="e.g. Sasolburg" />
                  )}
                </div>
              </div>
              <div>
                <Label htmlFor="email" className="mb-2 block text-sm font-semibold text-[#121212]">Church Secretary Email</Label>
                <Input id="email" name="email" type="email" value={formData.email} onChange={handleInputChange} required placeholder={formData.secretaryScope === 'branch' ? 'sasolburg.secretary@church.org' : 'yca.secretary@church.org'} />
                <p className="mt-2 text-xs text-[#121212]/60">The address must contain “secretary” and the selected category or branch name.</p>
              </div>
              <div>
                <Label htmlFor="phone" className="mb-2 block text-sm font-semibold text-[#121212]">Phone Number</Label>
                <Input id="phone" name="phone" type="tel" value={formData.phone} onChange={handleInputChange} placeholder="+27 xx xxx xxxx" />
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <Label htmlFor="password" className="mb-2 block text-sm font-semibold text-[#121212]">Password</Label>
                  <Input id="password" name="password" type="password" value={formData.password} onChange={handleInputChange} required placeholder="Min. 12 characters, mix of upper/lower/number/special" />
                  <PasswordRules password={formData.password} />
                </div>
                <div>
                  <Label htmlFor="confirmPassword" className="mb-2 block text-sm font-semibold text-[#121212]">Confirm</Label>
                  <Input id="confirmPassword" name="confirmPassword" type="password" value={formData.confirmPassword} onChange={handleInputChange} required placeholder="Confirm password" />
                </div>
              </div>
              <Button type="submit" disabled={loading} className="w-full rounded-2xl border border-[#D4AF37] bg-[#121212] py-3 font-semibold text-[#FFFFFF] transition-all hover:bg-[#D4AF37] hover:text-[#121212]">
                {loading ? 'Creating Account...' : 'Request Secretary Access'}
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
              <div className="text-center space-y-2">
                <p className="text-sm text-[#121212]/70">
                  Already have secretary access?{' '}
                  <Link to="/login" className="font-semibold text-[#D4AF37] hover:text-[#121212]">Sign in here</Link>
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

export default Register;
