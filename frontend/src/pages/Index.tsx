import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CalendarDays, MapPin, Clock, Users, Sparkles, ArrowRight, Compass } from "lucide-react";
import { Link } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { useEffect, useMemo, useState } from "react";
import { api } from "@/lib/api";

const formatCountdownValue = (value: number) => String(value).padStart(2, "0");

const getCountdown = (target: Date | null) => {
  if (!target) {
    return { days: "00", hours: "00", minutes: "00", seconds: "00" };
  }

  const now = new Date().getTime();
  const diff = Math.max(0, target.getTime() - now);
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);

  return {
    days: formatCountdownValue(days),
    hours: formatCountdownValue(hours),
    minutes: formatCountdownValue(minutes),
    seconds: formatCountdownValue(seconds),
  };
};

const Index = () => {
  const [events, setEvents] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [memberCount, setMemberCount] = useState(0);
  const [countdown, setCountdown] = useState(getCountdown(null));

  useEffect(() => {
    // Fetch approved events from the backend
    api.fetchEvents("approved")
      .then((data) => {
        // Filter to upcoming events only (date >= today)
        const today = new Date().toISOString().split("T")[0];
        const upcoming = (data || [])
          .filter((e: any) => e.eventDate >= today)
          .sort((a: any, b: any) => a.eventDate.localeCompare(b.eventDate))
          .slice(0, 6);
        setEvents(upcoming);
      })
      .catch(() => setEvents([]));

    // Fetch categories for stats
    api.fetchChurchGroups()
      .then((data) => setCategories(data || []))
      .catch(() => setCategories([]));

    // Fetch all committee members for the leadership count
    api.graphql('query { committeeMembers { id } }')
      .then((data) => setMemberCount(data?.committeeMembers?.length || 0))
      .catch(() => setMemberCount(0));
  }, []);

  const featuredEvent = useMemo(() => events[0] ?? null, [events]);

  const stats = useMemo(
    () => ({
      totalEvents: events.length,
      totalCategories: categories.length,
      totalProvinces: new Set(categories.flatMap((c: any) => c.provinces ? c.provinces.split(',').map((p: string) => p.trim()) : [])).size,
      totalLeaders: memberCount,
    }),
    [events.length, categories, memberCount]
  );

  useEffect(() => {
    const target = featuredEvent
      ? new Date(`${featuredEvent.eventDate}T${featuredEvent.eventTime || '00:00'}:00`)
      : null;
    const updateCountdown = () => setCountdown(getCountdown(target));
    updateCountdown();
    if (!target) return;

    const timer = window.setInterval(updateCountdown, 1000);
    return () => window.clearInterval(timer);
  }, [featuredEvent]);

  return (
    <div className="min-h-screen bg-background">
      <Header />

      {/* Hero */}
      <section className="relative bg-secondary text-secondary-foreground py-24 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-secondary/90 via-secondary/70 to-secondary/95"></div>
        <div className="absolute -left-10 top-8 w-80 h-80 rounded-full bg-primary/15 blur-3xl animate-float" />
        <div className="absolute right-0 top-24 w-64 h-64 rounded-full bg-primary/10 blur-3xl animate-float" style={{ animationDelay: "1.2s" }} />
        <div className="absolute left-1/2 bottom-16 w-[24rem] h-[24rem] rounded-full bg-primary/10 blur-3xl animate-float" style={{ animationDelay: "0.5s" }} />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative text-center">
            <span className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-2 text-sm font-semibold text-primary shadow-lg shadow-primary/10 mb-6">
              <Sparkles className="h-4 w-4" /> Featured ministry updates
            </span>
            <h1 className="text-5xl md:text-6xl font-bold mb-6">Welcome to <span className="text-primary">BRCSA</span></h1>
            <p className="text-xl md:text-2xl mb-8 max-w-3xl mx-auto text-secondary-foreground/80">
              Building Christ-centered communities of faith, hope, and love across South Africa.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/register">
                <Button size="lg" className="bg-primary text-primary-foreground hover:bg-primary/90 font-semibold shadow-lg">Join Our Community</Button>
              </Link>
              <Link to="/about">
                <Button size="lg" variant="outline" className="border-secondary-foreground/30 text-secondary-foreground hover:bg-secondary-foreground hover:text-secondary">Learn More</Button>
              </Link>
            </div>
          </div>

          <div className="relative mt-14 grid gap-8 lg:grid-cols-[1.7fr_1fr] items-stretch">
            <div className="rounded-[2rem] bg-background/95 border border-primary/10 shadow-[0_35px_80px_rgba(15,23,42,0.12)] backdrop-blur-xl">
              <div className="flex h-72 flex-col items-center justify-center gap-6 rounded-t-[2rem] bg-primary/5 px-8 text-center">
                <div className="flex h-24 w-24 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-xl">
                  <Sparkles className="h-12 w-12" />
                </div>
                <div>
                  <p className="text-sm uppercase tracking-[0.25em] text-primary/80 font-semibold">Spotlight Event</p>
                  <h2 className="text-3xl font-bold text-foreground mt-3">{featuredEvent ? featuredEvent.title : "No featured event yet"}</h2>
                </div>
                <div className="rounded-full bg-background/90 px-4 py-2 text-sm font-semibold text-primary border border-primary/10">
                  {featuredEvent ? (featuredEvent.branchName || 'BRCSA Event') : "Coming soon"}
                </div>
              </div>
              <div className="p-10">
                {featuredEvent ? (
                  <>
                    <p className="text-muted-foreground mb-6">{featuredEvent.description}</p>
                    <div className="grid grid-cols-2 gap-4 mb-6">
                      <div className="rounded-3xl bg-muted p-5 text-left">
                        <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground/80">Date</p>
                        <p className="mt-2 text-lg font-semibold text-foreground">{new Date(featuredEvent.eventDate).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</p>
                      </div>
                      <div className="rounded-3xl bg-muted p-5 text-left">
                        <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground/80">Time</p>
                        <p className="mt-2 text-lg font-semibold text-foreground">{featuredEvent.eventTime || 'TBA'}</p>
                      </div>
                    </div>
                    <div className="grid grid-cols-4 gap-3 mb-6 text-center">
                      {[
                        { label: 'Days', value: countdown.days },
                        { label: 'Hours', value: countdown.hours },
                        { label: 'Mins', value: countdown.minutes },
                        { label: 'Secs', value: countdown.seconds },
                      ].map((item) => (
                        <div key={item.label} className="rounded-3xl bg-secondary/10 p-4">
                          <p className="text-2xl font-bold text-foreground">{item.value}</p>
                          <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground/80">{item.label}</p>
                        </div>
                      ))}
                    </div>
                    {featuredEvent.flyerUrl && (
                      <img src={featuredEvent.flyerUrl} alt={`${featuredEvent.title} flyer`} className="w-full max-w-sm rounded-2xl shadow-md mb-6 mx-auto" />
                    )}
                    <div className="flex flex-col sm:flex-row gap-4">
                      <Link to="/categories" className="inline-flex items-center justify-center gap-2 rounded-3xl bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition">
                        View all events <ArrowRight className="h-4 w-4" />
                      </Link>
                      <Link to="/contact" className="inline-flex items-center justify-center gap-2 rounded-3xl border border-primary/20 px-6 py-3 text-sm font-semibold text-secondary-foreground hover:bg-secondary/10 transition">
                        Contact the organizer
                      </Link>
                    </div>
                  </>
                ) : (
                  <div className="rounded-3xl bg-muted p-8 text-center text-muted-foreground">
                    <p className="text-lg font-semibold text-foreground mb-3">No event is selected yet.</p>
                    <p>When a secretary posts and an admin approves an event, it will appear here with a live countdown and quick links.</p>
                  </div>
                )}
              </div>
            </div>

            <div className="rounded-[2rem] bg-primary/10 border border-primary/10 p-8 shadow-[0_30px_60px_rgba(15,23,42,0.08)] backdrop-blur-xl">
              <div className="mb-6">
                <h3 className="text-primary">Why BRCSA is unique</h3>
                <p className="text-muted-foreground mt-3">A modern, welcoming church community with strong regional reach and meaningful events.</p>
              </div>
              <div className="space-y-4">
                {[
                  { title: 'Faith-filled fellowship', desc: 'Join vibrant gatherings across multiple regions and ministries.' },
                  { title: 'Practical outreach', desc: 'Support church members, families, and community initiatives with love.' },
                  { title: 'Meaningful celebration', desc: 'Enjoy worship, prayer, learning, and fellowship together.' },
                ].map((item) => (
                  <div key={item.title} className="rounded-3xl bg-background/95 p-5 border border-primary/10">
                    <p className="text-base font-semibold text-foreground mb-1">{item.title}</p>
                    <p className="text-sm text-muted-foreground">{item.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-16 bg-muted/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {[
              { value: stats.totalEvents, label: 'Upcoming events', icon: CalendarDays },
              { value: stats.totalCategories, label: 'Ministries', icon: Compass },
              { value: stats.totalProvinces, label: 'Provinces reached', icon: Sparkles },
              { value: stats.totalLeaders, label: 'Leadership team', icon: Users },
            ].map(({ value, label, icon: Icon }) => (
              <div key={label} className="rounded-3xl bg-background border border-primary/5 p-8 text-center shadow-sm hover:shadow-lg transition-shadow">
                <div className="mx-auto mb-4 inline-flex h-14 w-14 items-center justify-center rounded-3xl bg-primary/10 text-primary">
                  <Icon className="h-6 w-6" />
                </div>
                <p className="text-4xl font-bold text-foreground">{value}</p>
                <p className="mt-3 text-sm uppercase tracking-[0.24em] text-muted-foreground">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Events */}
      <section className="py-16 bg-muted/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-foreground mb-4">Upcoming Events</h2>
            <div className="w-24 h-1 bg-primary mx-auto mb-6 rounded-full"></div>
            <p className="text-muted-foreground">Events happening across all our branches and ministries</p>
          </div>
          {events.length === 0 ? (
            <div className="text-center py-12">
              <CalendarDays className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No upcoming events at the moment. Check back soon!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {events.map((event) => {
                const categoryName = event.branchName || 'General';
                const postedBy = event.contactPerson;
                return (
                  <Card key={event.id} className="hover:shadow-xl transition-all duration-300 border-l-4 border-l-primary bg-card">
                    <CardHeader>
                      <div className="flex justify-between items-start gap-2">
                        <CardTitle className="text-xl font-semibold text-card-foreground">{event.title}</CardTitle>
                        <span className="text-sm bg-primary text-primary-foreground px-3 py-1 rounded-full font-medium whitespace-nowrap">
                          {categoryName}
                        </span>
                      </div>
                      <CardDescription className="text-muted-foreground">{event.description}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        <div className="flex items-center text-card-foreground/80">
                          <CalendarDays className="h-4 w-4 mr-2 text-primary" />
                          <span>{new Date(event.eventDate).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
                        </div>
                        <div className="flex items-center text-card-foreground/80">
                          <Clock className="h-4 w-4 mr-2 text-primary" /><span>{event.eventTime || 'TBA'}</span>
                        </div>
                        <div className="flex items-center text-card-foreground/80">
                          <MapPin className="h-4 w-4 mr-2 text-primary" /><span>{event.location}</span>
                        </div>
                        {event.flyerUrl && (
                          <img src={event.flyerUrl} alt={`${event.title} flyer`} className="w-full max-w-sm rounded-lg shadow-sm mt-3" />
                        )}
                        <div className="flex items-center text-card-foreground/80 pt-2 border-t border-border mt-2">
                          <Users className="h-4 w-4 mr-2 text-primary" />
                          <span className="text-sm">
                            Posted by <span className="font-semibold">{postedBy || 'Secretary'}</span>
                            {categoryName && <> from <span className="font-semibold">{categoryName}</span></>}
                          </span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Index;
