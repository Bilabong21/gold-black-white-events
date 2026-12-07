import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Globe, Users, MapPin } from "lucide-react";
import { api } from "@/lib/api";

type ChurchGroup = {
  id: string;
  slug: string;
  name: string;
  fullName: string;
  description: string;
  provinces: string;
  contactEmail: string;
};

const ChurchCategories = () => {
  const [categories, setCategories] = useState<ChurchGroup[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.fetchChurchGroups()
      .then((data) => setCategories(data || []))
      .catch(() => setCategories([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <section className="bg-secondary text-secondary-foreground py-16 relative overflow-hidden">
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-4xl font-bold mb-2">Church <span className="text-primary">Categories</span></h1>
              <p className="text-lg text-secondary-foreground/80 max-w-3xl">
                A listing of our key church categories and committees with the provinces they serve.
              </p>
            </div>
            <div className="hidden md:flex items-center space-x-4 text-muted-foreground">
              <Globe className="h-6 w-6 text-primary" />
              <span className="text-sm">Serving multiple provinces across Southern Africa</span>
            </div>
          </div>
        </div>
      </section>

      <section className="py-12 bg-muted/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {loading ? (
            <p className="text-center text-muted-foreground py-8">Loading categories…</p>
          ) : categories.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">No categories have been created yet. An administrator must create categories first.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {categories.map(cat => {
                const provinces = cat.provinces ? cat.provinces.split(',').map((p: string) => p.trim()).filter(Boolean) : [];
                return (
                  <Link key={cat.id} to={`/categories/${cat.slug}`} className="group block relative">
                    <Card className="bg-card hover:shadow-xl transition-all duration-200 group-hover:-translate-y-1 overflow-hidden">
                      <CardHeader className="pb-2 pt-16">
                        <CardTitle className="text-lg font-bold text-foreground">{cat.name}</CardTitle>
                        <CardDescription className="text-sm text-muted-foreground">{cat.description}</CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="flex items-center text-sm text-muted-foreground">
                          <Users className="h-4 w-4 mr-2 text-primary" />
                          <span className="font-medium">Community type</span>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {provinces.map(p => (
                            <span key={p} className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full font-medium">
                              <MapPin className="inline h-3 w-3 mr-1 align-text-bottom" />{p}
                            </span>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <section className="py-12 bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="bg-card rounded-2xl p-8 shadow-lg border border-border inline-block">
            <div className="text-2xl font-semibold text-foreground mb-2">Need a custom category?</div>
            <div className="text-muted-foreground">Contact the admin to request additional group categories or province assignments.</div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default ChurchCategories;
