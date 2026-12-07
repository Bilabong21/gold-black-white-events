import { useMemo } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CalendarDays, Clock, MapPin, Tag, FileText } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";

type CalendarEntry = {
  id: string;
  title: string;
  description: string | null;
  startDate: string;
  endDate: string | null;
  eventTime: string | null;
  location: string | null;
  category: string | null;
  pdfUrl: string | null;
  pdfName: string | null;
};

const formatDate = (d: string) =>
  new Date(d + "T00:00:00").toLocaleDateString(undefined, {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });

const dateRange = (e: CalendarEntry) =>
  e.endDate && e.endDate !== e.startDate
    ? `${formatDate(e.startDate)} → ${formatDate(e.endDate)}`
    : formatDate(e.startDate);

const monthKey = (d: string) => d.slice(0, 7); // YYYY-MM

const ChurchCalendar = () => {
  const { data: entries = [], isLoading } = useQuery<CalendarEntry[], Error>({
    queryKey: ["church-calendar"],
    queryFn: async () => {
      const data = await (api as any).fetchChurchCalendar();
      return data;
    },
  });

  // Group by month, upcoming first; past entries shown at the bottom
  const now = new Date().toISOString().slice(0, 10);
  const upcoming = entries.filter((e) => (e.endDate || e.startDate) >= now);
  const past = entries.filter((e) => (e.endDate || e.startDate) < now);

  const byMonth = useMemo(() => {
    const groups = new Map<string, CalendarEntry[]>();
    for (const e of [...upcoming].sort((a, b) => a.startDate.localeCompare(b.startDate))) {
      const k = monthKey(e.startDate);
      if (!groups.has(k)) groups.set(k, []);
      groups.get(k)!.push(e);
    }
    return [...groups.entries()].map(([k, items]) => ({
      label: new Date(k + "-01T00:00:00").toLocaleDateString(undefined, {
        month: "long",
        year: "numeric",
      }),
      items,
    }));
  }, [entries]);

  return (
    <div className="min-h-screen bg-[#FFFFFF] text-[#121212]">
      <Header />

      <section className="relative bg-[#121212] text-[#FFFFFF] py-16 overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-[#D4AF37]/20 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-[#D4AF37]/10 rounded-full blur-3xl" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full border border-[#D4AF37]/40 bg-[#D4AF37]/10 mb-4">
            <CalendarDays className="h-4 w-4 text-[#D4AF37]" />
            <span className="text-sm font-medium text-[#D4AF37]">Church Calendar</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold mb-4 text-[#FFFFFF]">
            Upcoming <span className="text-[#D4AF37]">Events</span>
          </h1>
          <p className="text-lg text-[#FFFFFF]/80 max-w-2xl mx-auto">
            Synod sittings, conferences, and important dates across the church.
            This calendar is updated live by the BRCSA office.
          </p>
        </div>
      </section>

      <section className="py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          {isLoading && <p className="text-center text-[#121212]/70">Loading calendar…</p>}

          {!isLoading && upcoming.length === 0 && (
            <div className="text-center py-16 border border-dashed border-[#D4AF37]/40 rounded-2xl">
              <CalendarDays className="h-10 w-10 text-[#D4AF37] mx-auto mb-4" />
              <h2 className="text-2xl font-bold mb-2">No upcoming calendar dates</h2>
              <p className="text-[#121212]/70">
                The BRCSA office has not published upcoming calendar dates yet — check back soon.
              </p>
            </div>
          )}

          {byMonth.map((month) => (
            <div key={month.label}>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold text-[#121212] flex items-center gap-2">
                  <CalendarDays className="h-5 w-5 text-[#D4AF37]" />
                  {month.label}
                </h2>
                <span className="inline-flex items-center rounded-full border border-[#D4AF37] px-3 py-1 text-sm font-medium text-[#121212] bg-[#FFFFFF]">
                  {month.items.length} {month.items.length === 1 ? "event" : "events"}
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {month.items.map((e) => (
                  <Card key={e.id} className="border border-[#121212]/10 bg-[#FFFFFF] shadow-sm hover:shadow-lg hover:border-[#D4AF37] transition-all">
                    <CardHeader className="pb-2">
                      <div className="flex items-start justify-between gap-2">
                        <CardTitle className="text-lg font-bold text-[#121212]">{e.title}</CardTitle>
                        {e.category && (
                          <span className="text-xs bg-[#D4AF37]/10 text-[#8a6d1f] px-2 py-1 rounded-full font-medium whitespace-nowrap">
                            {e.category}
                          </span>
                        )}
                      </div>
                      <p className="text-sm font-semibold text-[#8a6d1f]">{dateRange(e)}</p>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      {e.description && <p className="text-sm text-[#121212]/70">{e.description}</p>}
                      <div className="space-y-1 text-sm text-[#121212]/70">
                        {e.eventTime && (
                          <p className="flex items-center gap-2">
                            <Clock className="h-4 w-4 text-[#D4AF37]" /> {e.eventTime}
                          </p>
                        )}
                        {e.location && (
                          <p className="flex items-center gap-2">
                            <MapPin className="h-4 w-4 text-[#D4AF37]" /> {e.location}
                          </p>
                        )}
                      </div>
                      {e.pdfUrl && (
                        <a
                          href={e.pdfUrl}
                          download={e.pdfName || `${e.title}.pdf`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 mt-2 text-sm font-medium text-[#8a6d1f] hover:underline"
                        >
                          <FileText className="h-4 w-4 text-[#D4AF37]" />
                          {e.pdfName || "View programme (PDF)"}
                        </a>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          ))}

          {past.length > 0 && (
            <div>
              <h2 className="text-lg font-bold text-[#121212]/60 mb-3 flex items-center gap-2">
                <Tag className="h-4 w-4" /> Earlier this year
              </h2>
              <ul className="space-y-2">
                {past.map((e) => (
                  <li key={e.id} className="text-sm text-[#121212]/60 border-b border-[#121212]/5 pb-2">
                    <strong>{e.title}</strong> — {dateRange(e)}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default ChurchCalendar;
