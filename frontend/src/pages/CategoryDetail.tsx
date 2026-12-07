import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ArrowLeft, Calendar, Users, MapPin, Mail, PlusCircle, UserPlus } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { useAuth } from "@/contexts/AuthContext";
import { api } from "@/lib/api";
import { toast } from "@/hooks/use-toast";

const leadershipPositions = [
  'Chairperson',
  'Deputy Chair',
  'Secretary',
  'Deputy Secretary',
  'Treasurer',
];

const CategoryDetail = () => {
  const { categoryId } = useParams<{ categoryId: string }>();
  const navigate = useNavigate();
  const { user, isSecretary, isAdmin, loading } = useAuth();

  const [category, setCategory] = useState<any>(null);
  const [members, setMembers] = useState<any[]>([]);
  const [events, setEvents] = useState<any[]>([]);
  const [dataLoading, setDataLoading] = useState(true);
  const [selectedLeader, setSelectedLeader] = useState<any | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    position: 'Chairperson',
    branch: '',
    picture_url: '',
  });

  useEffect(() => {
    if (!categoryId) return;
    setDataLoading(true);

    // Fetch the church group by slug
    api.fetchChurchGroupBySlug(categoryId)
      .then((group) => {
        if (!group) {
          setDataLoading(false);
          return;
        }
        setCategory(group);

        // Fetch members and events for this group
        Promise.all([
          api.fetchCommitteeMembers(group.id),
          api.fetchEventsByGroup(group.id),
        ]).then(([membs, evts]) => {
          const approvedMembers = (membs || []).filter((m: any) => m.status === 'approved' || !m.status);
          setMembers(approvedMembers);
          setEvents(evts || []);
          const firstLeader = approvedMembers.find((m: any) => leadershipPositions.includes(m.position)) || null;
          setSelectedLeader(firstLeader);
          setDataLoading(false);
        }).catch(() => setDataLoading(false));
      })
      .catch(() => setDataLoading(false));
  }, [categoryId]);

  if (loading || dataLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="flex items-center justify-center py-20">
          <p className="text-muted-foreground">Loading…</p>
        </div>
        <Footer />
      </div>
    );
  }

  if (!category) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="flex items-center justify-center py-20">
          <div className="text-center">
            <h1 className="text-3xl font-bold text-foreground mb-4">Category Not Found</h1>
            <Link to="/categories">
              <Button className="bg-primary text-primary-foreground hover:bg-primary/90">Back to Categories</Button>
            </Link>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  const provinces = category.provinces ? category.provinces.split(',').map((p: string) => p.trim()).filter(Boolean) : [];
  const leadershipMembers = members.filter((m: any) => leadershipPositions.includes(m.position));

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.position.trim()) {
      toast({ title: 'Fill required fields', description: 'Please add a name and position.', variant: 'destructive' });
      return;
    }

    setSubmitting(true);
    try {
      const result = await api.graphql(
        `mutation($input: CommitteeMemberInput!) {
          addCommitteeMember(input: $input) {
            id name email position branch pictureUrl status
          }
        }`,
        {
          input: {
            groupId: category.id,
            name: formData.name,
            email: formData.email,
            position: formData.position,
            branch: formData.branch,
            pictureUrl: formData.picture_url,
          },
        }
      );

      if (result?.addCommitteeMember) {
        toast({ title: 'Member Added', description: `${formData.name} has been added as ${formData.position}. Pending admin approval.` });
        setFormData({ name: '', email: '', position: 'Chairperson', branch: '', picture_url: '' });
        // Refresh members
        api.fetchCommitteeMembers(category.id).then((membs) => {
          setMembers((membs || []).filter((m: any) => m.status === 'approved' || !m.status));
        });
      }
    } catch (error: any) {
      toast({ title: 'Error', description: error?.message || 'Could not add member.', variant: 'destructive' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <section className="bg-secondary text-secondary-foreground py-16 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-primary/10 rounded-full blur-3xl"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link to="/categories" className="inline-flex items-center text-primary hover:text-primary/80 mb-4">
            <ArrowLeft className="h-4 w-4 mr-2" />Back to Categories
          </Link>
          <h1 className="text-4xl font-bold mb-2">{category.name}</h1>
          <p className="text-xl text-secondary-foreground/70 mb-4">{category.fullName || category.description}</p>
          <div className="flex flex-wrap gap-3">
            {provinces.map((province: string) => (
              <Badge key={province} className="bg-primary/10 text-primary">{province}</Badge>
            ))}
          </div>
        </div>
      </section>

      <section className="py-12 bg-muted/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 xl:grid-cols-[1.2fr_0.8fr] gap-10">
            <div className="space-y-8">
              {/* Leadership & Members */}
              <Card className="shadow-lg border border-border bg-card">
                <CardHeader>
                  <CardTitle className="text-2xl font-bold">Leadership & Members</CardTitle>
                  <CardDescription className="text-muted-foreground">View the leadership positions and other members assigned to this category.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  {leadershipMembers.length === 0 ? (
                    <div className="text-center py-8">
                      <Users className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
                      <p className="text-muted-foreground">No cabinet leaders have been added yet for this category.</p>
                      {(isSecretary || isAdmin) && (
                        <p className="text-sm text-primary mt-2">Use the "Add Cabinet Member" form on the right to add leaders.</p>
                      )}
                    </div>
                  ) : (
                    <div className="grid gap-6 xl:grid-cols-[1fr_0.95fr]">
                      <div className="space-y-4">
                        <div className="flex items-center justify-between gap-4">
                          <div>
                            <h3 className="text-lg font-semibold text-foreground">Cabinet Members</h3>
                            <p className="text-sm text-muted-foreground">Tap a leader to view their role and contact details.</p>
                          </div>
                          <Badge className="bg-primary/10 text-primary border border-primary/20">Cabinet Only</Badge>
                        </div>
                        <div className="grid gap-4">
                          {leadershipMembers.map((member: any) => (
                            <button
                              key={member.id}
                              type="button"
                              onClick={() => setSelectedLeader(member)}
                              className={`w-full text-left rounded-3xl border p-4 transition duration-200 ${selectedLeader?.id === member.id ? 'border-primary bg-primary/5 shadow-lg' : 'border-border bg-background hover:border-primary/70 hover:bg-primary/5'}`}
                            >
                              <div className="flex items-center gap-4">
                                <Avatar className="h-14 w-14 border border-primary/20">
                                  <AvatarImage src={member.pictureUrl || member.picture_url || ''} />
                                  <AvatarFallback>{member.name.split(' ').map((word: string) => word[0]).join('').slice(0, 2)}</AvatarFallback>
                                </Avatar>
                                <div className="min-w-0">
                                  <p className="font-semibold text-foreground truncate">{member.name}</p>
                                  <p className="text-sm text-muted-foreground">{member.position}</p>
                                  <p className="text-xs text-muted-foreground mt-2">{member.branch || 'Branch not provided'}</p>
                                </div>
                              </div>
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="rounded-3xl border border-border bg-background p-6">
                        <div className="mb-4">
                          <h3 className="text-lg font-semibold text-foreground">Leader Details</h3>
                          <p className="text-sm text-muted-foreground">Selected leader contact and cabinet details appear here.</p>
                        </div>
                        {selectedLeader ? (
                          <div className="space-y-5">
                            <div className="flex items-center gap-4">
                              <Avatar className="h-16 w-16 border border-primary/20">
                                <AvatarImage src={selectedLeader.pictureUrl || selectedLeader.picture_url || ''} />
                                <AvatarFallback>{selectedLeader.name.split(' ').map((word: string) => word[0]).join('').slice(0, 2)}</AvatarFallback>
                              </Avatar>
                              <div>
                                <p className="text-xl font-semibold text-foreground">{selectedLeader.name}</p>
                                <p className="text-sm text-primary">{selectedLeader.position}</p>
                                <p className="text-sm text-muted-foreground">{selectedLeader.branch || 'Branch information unavailable'}</p>
                              </div>
                            </div>
                            <div className="grid gap-3">
                              <div className="rounded-2xl bg-muted p-4">
                                <p className="text-sm font-semibold text-foreground mb-2">Contact</p>
                                <p className="text-sm text-muted-foreground">Email: {selectedLeader.email || 'Not provided'}</p>
                              </div>
                              <div className="rounded-2xl bg-muted p-4">
                                <p className="text-sm font-semibold text-foreground mb-2">Cabinet Role</p>
                                <p className="text-sm text-muted-foreground">Position: {selectedLeader.position}</p>
                                <p className="text-sm text-muted-foreground">Category: {category.name}</p>
                              </div>
                            </div>
                          </div>
                        ) : (
                          <p className="text-muted-foreground">Select a cabinet leader from the list to see their details.</p>
                        )}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Events */}
              <Card className="shadow-lg border border-border bg-card">
                <CardHeader>
                  <CardTitle className="text-2xl font-bold">Upcoming Events</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  {events.length === 0 ? (
                    <div className="text-center py-8">
                      <Calendar className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
                      <p className="text-muted-foreground">No events have been posted for this category yet.</p>
                      {(isSecretary || isAdmin) && (
                        <p className="text-sm text-primary mt-2">Use the "Post Event" button on the right to submit one.</p>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {events.map((event: any) => (
                        <div key={event.id} className="rounded-2xl border border-border bg-background p-4">
                          <div className="flex justify-between items-start gap-4 mb-2">
                            <div>
                              <h3 className="font-semibold text-foreground">{event.title}</h3>
                              <p className="text-sm text-muted-foreground">{new Date(event.eventDate || event.event_date).toLocaleDateString()}</p>
                            </div>
                            <Badge>{event.status || 'Scheduled'}</Badge>
                          </div>
                          <p className="text-sm text-muted-foreground">{event.description}</p>
                          <div className="flex flex-wrap gap-3 mt-3 text-sm text-muted-foreground">
                            <span className="inline-flex items-center gap-1"><Calendar className="h-4 w-4 text-primary" />{event.eventTime || event.event_time || 'Time not set'}</span>
                            <span className="inline-flex items-center gap-1"><MapPin className="h-4 w-4 text-primary" />{event.location || 'No location'}</span>
                          </div>
                          {event.flyerUrl && (
                            <img src={event.flyerUrl} alt={`${event.title} flyer`} className="w-full max-w-sm mt-4 rounded-lg shadow-sm" />
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Sidebar: Actions + Add Member Form */}
            <div className="space-y-6">
              <Card className="shadow-lg border border-border bg-card">
                <CardHeader>
                  <CardTitle className="text-2xl font-bold">Actions</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {(isSecretary || isAdmin) ? (
                    <>
                      <Button asChild className="w-full bg-primary text-primary-foreground hover:bg-primary/90">
                        <Link to={`/categories/${category.slug}/post`}>
                          <PlusCircle className="h-4 w-4 mr-2" />Post Event for {category.name}
                        </Link>
                      </Button>
                      <Button asChild variant="outline" className="w-full border-primary text-primary hover:bg-primary/10">
                        <Link to="#add-member-form">
                          <UserPlus className="h-4 w-4 mr-2" />Add Cabinet Member
                        </Link>
                      </Button>
                    </>
                  ) : (
                    <p className="text-muted-foreground">Only secretaries can manage members and post events. <Link to="/login" className="text-primary underline">Log in</Link> to continue.</p>
                  )}
                </CardContent>
              </Card>

              <Card className="shadow-lg border border-border bg-card">
                <CardHeader>
                  <CardTitle className="text-2xl font-bold">Category Overview</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="text-muted-foreground">
                    <p>{category.description}</p>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-muted-foreground"><Users className="h-4 w-4 text-primary" />{members.length} members assigned</div>
                    <div className="flex items-center gap-2 text-muted-foreground"><MapPin className="h-4 w-4 text-primary" />{provinces.join(', ') || 'No provinces'}</div>
                  </div>
                </CardContent>
              </Card>

              {(isSecretary || isAdmin) && (
                <Card className="shadow-lg border border-border bg-card" id="add-member-form">
                  <CardHeader>
                    <CardTitle className="text-2xl font-bold">Add Cabinet Member</CardTitle>
                    <CardDescription className="text-muted-foreground">Add a new leader or member to this category.</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <form onSubmit={handleAddMember} className="space-y-4">
                      <div>
                        <Label htmlFor="name">Name *</Label>
                        <Input id="name" name="name" value={formData.name} onChange={handleInputChange} required className="mt-2" placeholder="Full name" />
                      </div>
                      <div>
                        <Label htmlFor="position">Position *</Label>
                        <select
                          id="position"
                          name="position"
                          value={formData.position}
                          onChange={(e) => setFormData(prev => ({ ...prev, position: e.target.value }))}
                          required
                          className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm mt-2"
                        >
                          {leadershipPositions.map(p => <option key={p} value={p}>{p}</option>)}
                          <option value="Member">Member</option>
                        </select>
                      </div>
                      <div>
                        <Label htmlFor="branch">Branch</Label>
                        <Input id="branch" name="branch" value={formData.branch} onChange={handleInputChange} className="mt-2" placeholder="e.g. Gauteng Branch" />
                      </div>
                      <div>
                        <Label htmlFor="email">Email</Label>
                        <Input id="email" name="email" type="email" value={formData.email} onChange={handleInputChange} className="mt-2" placeholder="email@example.org" />
                      </div>
                      <div>
                        <Label htmlFor="picture_url">Picture URL</Label>
                        <Input id="picture_url" name="picture_url" value={formData.picture_url} onChange={handleInputChange} className="mt-2" placeholder="https://..." />
                      </div>
                      <Button type="submit" disabled={submitting} className="w-full bg-primary text-primary-foreground hover:bg-primary/90">
                        {submitting ? 'Adding...' : 'Add Member'}
                      </Button>
                    </form>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default CategoryDetail;
