import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { MapPin, Building2, Navigation } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";

type Branch = {
  id: string;
  name: string;
  city: string | null;
  province: string;
  address: string | null;
  nearestLandmark: string | null;
  logoUrl?: string;
};

const PROVINCE_NAMES: Record<string, string> = {
  GP: "Gauteng",
  NW: "North West",
  FS: "Free State",
  NC: "Northern Cape",
};

const buildMapsUrl = (b: Branch) => {
  const q = [b.address || b.nearestLandmark, b.city, toProvinceName(b.province), "South Africa", `BRCSA ${b.name}`]
    .filter(Boolean)
    .join(", ");
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
};

// Branch province can be stored as a code (GP/FS/...) by older seeds or as
// the full name ("Free State") by the admin console — normalise to the name.
const toProvinceName = (v: string) => PROVINCE_NAMES[v] || v;

const Branches = () => {
  const { data: branches = [], isLoading } = useQuery<Branch[], Error>({
    queryKey: ["public-branches"],
    queryFn: async () => {
      return await api.fetchBranches();
    },
  });

  // Show the four core provinces first, then any other province that has
  // branches, so nothing added by an admin is ever left off the page.
  const coreProvinces = ["Gauteng", "North West", "Free State", "Northern Cape"];
  const otherProvinces = Array.from(
    new Set(branches.map((b) => toProvinceName(b.province)).filter((p) => !coreProvinces.includes(p)))
  ).sort();

  const grouped = [...coreProvinces, ...otherProvinces].map((name) => ({
    code: name,
    name,
    items: branches.filter((b) => toProvinceName(b.province) === name),
  })).filter((g) => g.items.length > 0 || coreProvinces.includes(g.name));

  return (
    <div className="min-h-screen bg-[#FFFFFF] text-[#121212]">
      <Header />

      <section className="relative bg-[#121212] text-[#FFFFFF] py-16 overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-[#D4AF37]/20 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-[#D4AF37]/10 rounded-full blur-3xl" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full border border-[#D4AF37]/40 bg-[#D4AF37]/10 mb-4">
            <Building2 className="h-4 w-4 text-[#D4AF37]" />
            <span className="text-sm font-medium text-[#D4AF37]">{branches.length} Branches</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold mb-4 text-[#FFFFFF]">
            Our <span className="text-[#D4AF37]">Branches</span>
          </h1>
          <p className="text-lg text-[#FFFFFF]/80 max-w-2xl mx-auto">
            BRCSA operates across Gauteng, North West, Free State and Northern Cape. Tap any branch to open it in Google Maps.
          </p>
        </div>
      </section>

      <section className="py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          {isLoading && <p className="text-center text-[#121212]/70">Loading branches…</p>}
          {!isLoading && grouped.map((group) => (
            <div key={group.code}>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold text-[#121212] flex items-center gap-2">
                  <MapPin className="h-5 w-5 text-[#D4AF37]" />
                  {group.name}
                </h2>
                <span className="inline-flex items-center rounded-full border border-[#D4AF37] px-3 py-1 text-sm font-medium text-[#121212] bg-[#FFFFFF]">
                  {group.items.length} branches
                </span>
              </div>
              {group.items.length === 0 ? (
                <p className="text-sm text-[#121212]/70">No branches in this province yet.</p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {group.items.map((b) => (
                    <Card key={b.id} className="border border-[#121212]/10 bg-[#FFFFFF] shadow-sm hover:shadow-lg hover:border-[#D4AF37] transition-all flex flex-col">
                      <CardHeader className="pb-2">
                        <div className="flex items-start justify-between gap-2">
                          {b.logoUrl && <img src={b.logoUrl} alt={`${b.name} logo`} className="h-10 w-10 rounded-full border border-[#D4AF37]/40 object-cover" />}
                          <CardTitle className="text-lg text-[#121212]">{b.name}</CardTitle>
                          <span className="inline-flex items-center rounded-full bg-[#D4AF37] px-2.5 py-1 text-xs font-semibold text-[#121212]">
                            {group.code}
                          </span>
                        </div>
                      </CardHeader>
                      <CardContent className="flex-1 flex flex-col justify-between space-y-3">
                        <div className="space-y-1 text-sm">
                          <div className="flex items-center gap-1 text-[#121212]/70">
                            <MapPin className="h-3.5 w-3.5 text-[#D4AF37]" />
                            <span>{b.city || "—"}</span>
                          </div>
                          {b.address && (
                            <p className="text-[#121212]/80">{b.address}</p>
                          )}
                          {!b.address && b.nearestLandmark && (
                            <p className="text-[#121212]/80 italic">Near {b.nearestLandmark}</p>
                          )}
                          {b.address && b.nearestLandmark && (
                            <p className="text-xs text-[#121212]/70">Landmark: {b.nearestLandmark}</p>
                          )}
                        </div>
                        <Button asChild size="sm" variant="outline" className="border-[#D4AF37] bg-[#121212] text-[#FFFFFF] hover:bg-[#D4AF37] hover:text-[#121212]">
                          <a href={buildMapsUrl(b)} target="_blank" rel="noopener noreferrer">
                            <Navigation className="h-4 w-4 mr-2" />Open in Google Maps
                          </a>
                        </Button>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Branches;
