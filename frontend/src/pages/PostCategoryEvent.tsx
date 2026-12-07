import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { ArrowLeft, Upload, X } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { toast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { api } from "@/lib/api";

const PostCategoryEvent = () => {
  const { categoryId } = useParams<{ categoryId: string }>();
  const navigate = useNavigate();
  const { user, isSecretary, isAdmin, loading } = useAuth();
  const [selectedFlyer, setSelectedFlyer] = useState<File | null>(null);
  const [flyerPreview, setFlyerPreview] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [category, setCategory] = useState<any>(null);
  const [catLoading, setCatLoading] = useState(true);
  const [formData, setFormData] = useState({
    title: '',
    date: '',
    time: '',
    location: '',
    description: '',
    contactPerson: '',
    contactEmail: '',
    contactPhone: '',
  });

  // Fetch the category from the backend by slug
  useEffect(() => {
    if (!categoryId) return;
    setCatLoading(true);
    api.fetchChurchGroupBySlug(categoryId)
      .then((group) => {
        setCategory(group);
        setCatLoading(false);
      })
      .catch(() => {
        setCatLoading(false);
      });
  }, [categoryId]);

  // Auth guard
  useEffect(() => {
    if (!loading && !user) navigate('/login');
    if (!loading && user && !isSecretary && !isAdmin) {
      toast({ title: 'Access Denied', description: 'Only secretaries can post category events.', variant: "destructive" });
      navigate('/categories');
    }
  }, [user, loading, isSecretary, isAdmin, navigate]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFlyerUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type.startsWith('image/')) {
      setSelectedFlyer(file);
      const reader = new FileReader();
      reader.onload = (event) => setFlyerPreview(event.target?.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!category || !user) return;
    setSubmitting(true);

    try {
      const flyerUrl = flyerPreview || '';

      const result = await api.graphql(
        `mutation($input: EventInput!) {
          createEvent(input: $input) {
            id
            title
            eventDate
            status
          }
        }`,
        {
          input: {
            groupId: category.id,
            title: formData.title,
            description: formData.description,
            eventDate: formData.date,
            eventTime: formData.time,
            location: formData.location,
            flyerUrl: flyerUrl,
            contactPerson: formData.contactPerson,
            contactEmail: formData.contactEmail,
            contactPhone: formData.contactPhone,
            branchName: category.name,
            branchLogoUrl: '',
          },
        }
      );

      if (result?.createEvent) {
        toast({
          title: "Event Submitted!",
          description: `${category.name} event has been submitted for admin approval. It will appear once approved.`,
        });
        navigate(`/categories/${category.slug}`);
      } else {
        throw new Error('Unexpected response from server');
      }
    } catch (error: any) {
      toast({
        title: "Error",
        description: error?.message || 'Could not submit event. Please try again.',
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading || catLoading || !user) {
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
            <h1 className="text-2xl font-bold text-foreground mb-4">Category Not Found</h1>
            <Link to="/categories"><Button>Back to Categories</Button></Link>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <section className="bg-secondary text-secondary-foreground py-16 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-primary/20 rounded-full blur-3xl"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link to={`/categories/${category.slug}`} className="inline-flex items-center text-primary hover:text-primary/80 mb-4">
            <ArrowLeft className="h-4 w-4 mr-2" />Back to {category.name}
          </Link>
          <h1 className="text-4xl font-bold mb-2">Post New Event for {category.name}</h1>
          <p className="text-xl text-secondary-foreground/70">Submit an event for admin approval. It will appear publicly once approved.</p>
        </div>
      </section>

      <section className="py-16 bg-muted/50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <Card className="shadow-xl border-t-4 border-t-primary bg-card">
            <CardHeader>
              <CardTitle className="text-2xl font-bold">Event Details</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <Label htmlFor="title">Event Title *</Label>
                    <Input id="title" name="title" value={formData.title} onChange={handleInputChange} required className="mt-2" placeholder="Enter event title" />
                  </div>
                  <div>
                    <Label htmlFor="location">Location *</Label>
                    <Input id="location" name="location" value={formData.location} onChange={handleInputChange} required className="mt-2" placeholder="Event venue" />
                    <p className="mt-2 text-sm text-muted-foreground">
                      Please provide the full venue address. If the venue has no formal address, include a nearby landmark or road so attendees can find it easily.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <Label htmlFor="date">Event Date *</Label>
                    <Input id="date" name="date" type="date" value={formData.date} onChange={handleInputChange} required className="mt-2" />
                  </div>
                  <div>
                    <Label htmlFor="time">Event Time *</Label>
                    <Input id="time" name="time" type="time" value={formData.time} onChange={handleInputChange} required className="mt-2" />
                  </div>
                </div>

                <div>
                  <Label htmlFor="description">Description *</Label>
                  <Textarea id="description" name="description" value={formData.description} onChange={handleInputChange} required rows={5} className="mt-2" placeholder="Event details..." />
                </div>

                <div className="border-t border-border pt-6">
                  <h3 className="text-lg font-semibold mb-4">Flyer (Optional)</h3>
                  {!flyerPreview ? (
                    <div className="border-2 border-dashed border-border rounded-lg p-6 bg-muted/30 text-center">
                      <Upload className="h-8 w-8 text-primary mx-auto mb-2" />
                      <Label htmlFor="flyer" className="cursor-pointer text-sm font-medium">Upload event flyer</Label>
                      <Input id="flyer" type="file" accept="image/*" onChange={handleFlyerUpload} className="sr-only" />
                      <Button type="button" variant="outline" className="mt-4 border-primary text-primary" onClick={() => document.getElementById('flyer')?.click()}>
                        Choose File
                      </Button>
                    </div>
                  ) : (
                    <div className="relative">
                      <img src={flyerPreview} alt="Flyer preview" className="w-full max-w-md mx-auto rounded-lg shadow-md" />
                      <Button type="button" variant="destructive" size="sm" className="absolute top-2 right-2" onClick={() => { setSelectedFlyer(null); setFlyerPreview(null); }}>
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  )}
                </div>

                <div className="border-t border-border pt-6">
                  <h3 className="text-lg font-semibold mb-4">Contact Information</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div>
                      <Label htmlFor="contactPerson">Contact Person *</Label>
                      <Input id="contactPerson" name="contactPerson" value={formData.contactPerson} onChange={handleInputChange} required className="mt-2" placeholder="Full name" />
                    </div>
                    <div>
                      <Label htmlFor="contactEmail">Contact Email *</Label>
                      <Input id="contactEmail" name="contactEmail" type="email" value={formData.contactEmail} onChange={handleInputChange} required className="mt-2" placeholder="Email" />
                    </div>
                    <div>
                      <Label htmlFor="contactPhone">Phone</Label>
                      <Input id="contactPhone" name="contactPhone" type="tel" value={formData.contactPhone} onChange={handleInputChange} className="mt-2" placeholder="Phone" />
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-4 md:flex-row pt-6">
                  <Button type="submit" disabled={submitting} className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90">
                    {submitting ? 'Submitting...' : 'Submit for Approval'}
                  </Button>
                  <Link to={`/categories/${category.slug}`} className="flex-1">
                    <Button type="button" variant="outline" className="w-full py-3">Cancel</Button>
                  </Link>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default PostCategoryEvent;
