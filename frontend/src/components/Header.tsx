import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Link, useNavigate } from "react-router-dom";
import { Menu, X, PlusCircle } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const navigate = useNavigate();
  const { user, profile, signOut } = useAuth();

  const handleLogout = async () => {
    await signOut();
    navigate('/');
  };

  const initials = profile
    ? `${profile.firstName?.[0] || ''}${profile.lastName?.[0] || ''}`.toUpperCase() || 'S'
    : 'S';

  return (
    <header className="bg-secondary shadow-lg border-b border-primary/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center py-4">
          <Link to="/" className="flex items-center space-x-3 group">
            <img
                src="/logos/Logo.jpeg"
                alt="BRCSA Logo"
                 className="w-10 h-10 object-contain rounded-full group-hover:scale-105 transition-transform"
            />
            <span className="text-2xl font-bold text-primary">
                BRCSA
            </span>
          </Link>

          <nav className="hidden md:flex space-x-8">
            <Link to="/" className="text-secondary-foreground/70 hover:text-primary font-medium transition-colors">Home</Link>
            <Link to="/about" className="text-secondary-foreground/70 hover:text-primary font-medium transition-colors">About Us</Link>
            <Link to="/branches" className="text-secondary-foreground/70 hover:text-primary font-medium transition-colors">Branches</Link>
            <Link to="/calendar" className="text-secondary-foreground/70 hover:text-primary font-medium transition-colors">Calendar</Link>
            <Link to="/spiritual-resources" className="text-secondary-foreground/70 hover:text-primary font-medium transition-colors">Resources</Link>
            <Link to="/complaints" className="text-secondary-foreground/70 hover:text-primary font-medium transition-colors">Complaints</Link>
            <Link to="/contact" className="text-secondary-foreground/70 hover:text-primary font-medium transition-colors">Contact</Link>
          </nav>

          <div className="hidden md:flex items-center space-x-4">
            {user ? (
              <>
                {/* Secretary quick action: Post Event */}
                <Link to="/categories" className="hidden lg:inline-flex">
                  <Button variant="ghost" className="text-secondary-foreground hover:text-primary gap-2">
                    <PlusCircle className="h-4 w-4" /> My Categories
                  </Button>
                </Link>

                {/* Profile avatar with picture */}
                <Link to="/categories" className="flex items-center gap-2 group">
                  <Avatar className="h-9 w-9 border-2 border-primary/40 group-hover:border-primary transition-colors">
                    <AvatarImage src={profile?.avatarUrl || ''} alt={profile?.firstName || 'Secretary'} />
                    <AvatarFallback className="bg-primary/10 text-primary text-sm font-semibold">{initials}</AvatarFallback>
                  </Avatar>
                  <span className="text-sm font-medium text-secondary-foreground/80 group-hover:text-primary transition-colors hidden lg:inline">
                    {profile?.firstName} {profile?.lastName}
                  </span>
                </Link>

                <Button onClick={handleLogout} variant="outline" className="border-primary text-primary hover:bg-primary hover:text-primary-foreground">
                  Logout
                </Button>
              </>
            ) : (
              <>
                <Link to="/login">
                  <Button variant="ghost" className="text-secondary-foreground hover:text-primary">Secretary Login</Button>
                </Link>
                <Link to="/register">
                  <Button className="bg-primary text-primary-foreground hover:bg-primary/90 shadow-md">Secretary Sign Up</Button>
                </Link>
              </>
            )}
          </div>

          <button className="md:hidden text-secondary-foreground" onClick={() => setIsMenuOpen(!isMenuOpen)}>
            {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {isMenuOpen && (
          <div className="md:hidden border-t border-primary/20 py-4">
            <nav className="flex flex-col space-y-4">
              <Link to="/" className="text-secondary-foreground/70 hover:text-primary font-medium">Home</Link>
              <Link to="/about" className="text-secondary-foreground/70 hover:text-primary font-medium">About Us</Link>
              <Link to="/branches" className="text-secondary-foreground/70 hover:text-primary font-medium">Branches</Link>
              <Link to="/calendar" className="text-secondary-foreground/70 hover:text-primary font-medium">Calendar</Link>
              <Link to="/spiritual-resources" className="text-secondary-foreground/70 hover:text-primary font-medium">Resources</Link>
              <Link to="/complaints" className="text-secondary-foreground/70 hover:text-primary font-medium">Complaints</Link>
              <Link to="/contact" className="text-secondary-foreground/70 hover:text-primary font-medium">Contact</Link>

              <div className="pt-4 border-t border-primary/20">
                {user ? (
                  <div className="space-y-3">
                    <div className="flex items-center gap-3 px-1">
                      <Avatar className="h-10 w-10 border-2 border-primary/40">
                        <AvatarImage src={profile?.avatarUrl || ''} alt={profile?.firstName || 'Secretary'} />
                        <AvatarFallback className="bg-primary/10 text-primary text-sm font-semibold">{initials}</AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="text-sm font-semibold text-secondary-foreground">{profile?.firstName} {profile?.lastName}</p>
                        <p className="text-xs text-secondary-foreground/60">Secretary</p>
                      </div>
                    </div>
                    <Link to="/categories" className="block">
                      <Button variant="ghost" className="w-full text-secondary-foreground hover:text-primary gap-2">
                        <PlusCircle className="h-4 w-4" /> My Categories
                      </Button>
                    </Link>
                    <Button onClick={handleLogout} variant="outline" className="w-full border-primary text-primary hover:bg-primary hover:text-primary-foreground">Logout</Button>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <Link to="/login" className="block">
                      <Button variant="ghost" className="w-full text-secondary-foreground hover:text-primary">Secretary Login</Button>
                    </Link>
                    <Link to="/register" className="block">
                      <Button className="w-full bg-primary text-primary-foreground hover:bg-primary/90">Secretary Sign Up</Button>
                    </Link>
                  </div>
                )}
              </div>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;
