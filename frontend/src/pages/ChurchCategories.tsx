import { Link } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Globe, Users, MapPin } from "lucide-react";
import { CATEGORIES } from "@/data/categories";
import { hasUpcomingEvents } from "@/data/category-data";

const ChurchCategories = () => {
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
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {CATEGORIES.map(cat => {
              const upcoming = hasUpcomingEvents(cat.id);
              return (
                <Link key={cat.id} to={`/categories/${cat.id}`} className="group block relative">
                  <Card className="bg-card hover:shadow-xl transition-all duration-200 group-hover:-translate-y-1 overflow-hidden">
                    <div className="absolute top-4 left-4 z-10">
                      {cat.logo_url && (
                        <img src={cat.logo_url} alt={`${cat.name} logo`} className="h-12 w-12 rounded-full border border-primary/20 bg-white/60 shadow" />
                      )}
                    </div>
                    {upcoming && (
                      <div className="absolute top-4 right-4 z-10">
                        <span className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-3 py-1 rounded-full text-xs font-semibold animate-pulse">Upcoming</span>
                      </div>
                    )}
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
                        {cat.provinces.map(p => (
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
