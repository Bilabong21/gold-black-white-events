import { useState } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { BookOpen, Music, Book, ChevronDown, ChevronUp, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

// ──────────────────────────────────────────────────────────────
// Types
// ──────────────────────────────────────────────────────────────
interface ResourceLink {
  label: string;
  href: string;
  description?: string;
}

interface ResourceSection {
  id: string;
  title: string;
  subtitle: string;
  icon: React.ElementType;
  color: string; // Tailwind bg color class for the icon
  links: ResourceLink[];
  note?: string;
}

// ──────────────────────────────────────────────────────────────
// Resource data
// ──────────────────────────────────────────────────────────────
const resources: ResourceSection[] = [
  {
    id: "lifela",
    title: "Lifela tsa Sione",
    subtitle: "Songs of Zion — Sesotho hymnbook of the Basotho church",
    icon: BookOpen,
    color: "bg-amber-100 text-amber-700",
    note: "Lifela tsa Sione is the official hymnbook used in Lesotho Evangelical and related Reformed churches. The hymns are sung in Sesotho and reflect the deep faith heritage of the Basotho people. Click the link below to download the PDF.",
    links: [
      {
        label: "Difela tsa Zion — Download PDF",
        href: "/documents/Difela-tsa-Zion.pdf",
        description: "Download the full Lifela tsa Sion / Difela tsa Zion songbook PDF.",
      },
    ],
  },
  {
    id: "hymns",
    title: "Hymns",
    subtitle: "Traditional and contemporary Christian hymns",
    icon: Music,
    color: "bg-blue-100 text-blue-700",
    note: "A collection of Christian hymns used in BRCSA worship services, including isiZulu hymns.",
    links: [
      {
        label: "Mzansi Catholic Hymns — isiZulu Hymns",
        href: "https://mzansicatholichymns.org/isizulu-hymns/",
        description: "Browse and read isiZulu hymns online — Mzansi Catholic Hymns collection.",
      },
    ],
  },
  {
    id: "hosanna",
    title: "Hosanna",
    subtitle: "Praise and worship music for congregations",
    icon: Music,
    color: "bg-rose-100 text-rose-700",
    note: "Hosanna praise songs are uplifting, contemporary worship songs widely used in South African Reformed churches and youth services. Click the link below to download the PDF.",
    links: [
      {
        label: "Hosanna — Download PDF",
        href: "/documents/Hosanna.pdf",
        description: "Download the full Hosanna songbook PDF.",
      },
    ],
  },
  {
    id: "bible",
    title: "The Bible",
    subtitle: "English · Sesotho · Setswana / Tswana · isiZulu",
    icon: Book,
    color: "bg-green-100 text-green-700",
    note: "Access the Holy Bible in all four languages used by our congregations. Every link below opens a fully readable, free online version — no account needed. Bible.com also has audio Bibles you can listen to.",
    links: [
      // ── ENGLISH ──────────────────────────────────────────────
      {
        label: "English — NIV (New International Version)",
        href: "https://www.bible.com/bible/111/GEN.1.NIV",
        description: "Read the NIV Bible online free on YouVersion / Bible.com.",
      },
      {
        label: "English — KJV (King James Version)",
        href: "https://www.bible.com/bible/1/GEN.1.KJV",
        description: "The classic 1611 King James Version on Bible.com.",
      },
      {
        label: "English — ESV (English Standard Version)",
        href: "https://www.bible.com/bible/59/GEN.1.ESV",
        description: "English Standard Version — readable, word-for-word translation.",
      },
      {
        label: "English — All versions on BibleGateway",
        href: "https://www.biblegateway.com/versions/",
        description: "64 English translations available to read online — NIV, NLT, NKJV, MSG, AMP and more.",
      },
      // ── SESOTHO ──────────────────────────────────────────────
      {
        label: "Sesotho — Bibele 1909/1961 (SSO61-SO)",
        href: "https://www.bible.com/bible/273/GEN.1.SSO61-SO",
        description: "Sesotho Bible — classic 1909/1961 translation on Bible.com.",
      },
      {
        label: "Sesotho — Bibele 1989 (SSO89SO)",
        href: "https://www.bible.com/bible/274/GEN.1.SSO89SO",
        description: "Revised 1989 Sesotho translation on Bible.com.",
      },
      {
        label: "Sesotho — Contemporary Southern Sotho Bible 2024 (CSOB24)",
        href: "https://www.bible.com/bible/3845/GEN.1.CSOB24",
        description: "Modern Sesotho translation in everyday language (2024).",
      },
      {
        label: "Sesotho — All versions on Bible.com",
        href: "https://www.bible.com/languages/sot",
        description: "Browse all available Sesotho Bible translations on YouVersion.",
      },
      // ── SETSWANA / TSWANA ────────────────────────────────────
      {
        label: "Setswana — Baebele 1970 (TSW70)",
        href: "https://www.bible.com/bible/185/GEN.1.TSW70",
        description: "Official Setswana Bible — 1970 translation on Bible.com.",
      },
      {
        label: "Setswana — Contemporary Tswana Bible 2024 (CTWB24)",
        href: "https://www.bible.com/bible/3912/GEN.1.CTWB24",
        description: "Modern Setswana translation in everyday language (2024).",
      },
      {
        label: "Setswana — Bibela ea Boitsépho 1890 (Moffatt Bible)",
        href: "https://www.bible.com/bible/2608/GEN.1",
        description: "Historical Sechuana / Tswana Moffatt Bible on Bible.com.",
      },
      {
        label: "Setswana — All versions on Bible.com",
        href: "https://www.bible.com/languages/tsn",
        description: "Browse all available Setswana Bible translations on YouVersion.",
      },
      // ── ISIZULU ──────────────────────────────────────────────
      {
        label: "isiZulu — IBHAYIBHELI ELINGCWELE 1959 (ZUL59)",
        href: "https://www.bible.com/bible/286/GEN.1.ZUL59",
        description: "Classic 1959 isiZulu Bible — Bible Society of South Africa.",
      },
      {
        label: "isiZulu — IsiZulu 2020 (ZUL20)",
        href: "https://www.bible.com/bible/3500/GEN.1.ZUL20",
        description: "Updated 2020 isiZulu translation — modern language on Bible.com.",
      },
      {
        label: "isiZulu — Contemporary Zulu Bible 2024 (CZB24)",
        href: "https://www.bible.com/bible/3846/GEN.1.CZB24",
        description: "Newest isiZulu translation in contemporary everyday language (2024).",
      },
      {
        label: "isiZulu — All versions on Bible.com",
        href: "https://www.bible.com/languages/zul",
        description: "Browse all available isiZulu Bible translations on YouVersion.",
      },
      // ── APPS ─────────────────────────────────────────────────
      {
        label: "YouVersion Bible App — Android (all 4 languages)",
        href: "https://play.google.com/store/apps/details?id=com.sirma.mobile.bible.android",
        description: "Free app — read offline in English, Sesotho, Setswana and isiZulu.",
      },
      {
        label: "YouVersion Bible App — iOS (all 4 languages)",
        href: "https://apps.apple.com/app/bible/id282935706",
        description: "Free iPhone/iPad app — includes all South African language Bibles.",
      },
      {
        label: "BibleSA App — All 11 SA official languages",
        href: "https://play.google.com/store/apps/details?id=org.ubs.ibep.sa",
        description: "Bible Society of South Africa app — includes Zulu, Sesotho, Setswana, Xhosa, Afrikaans and more.",
      },
    ],
  },
];

// ──────────────────────────────────────────────────────────────
// Collapsible resource section component
// ──────────────────────────────────────────────────────────────
const ResourceCard = ({ section }: { section: ResourceSection }) => {
  const [open, setOpen] = useState(true);
  const Icon = section.icon;

  return (
    <Card className="overflow-hidden border border-primary/10 shadow-sm hover:shadow-md transition-shadow">
      <button
        className="w-full text-left"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
      >
        <CardHeader className="pb-3 flex flex-row items-center gap-4">
          <div className={`inline-flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-2xl ${section.color}`}>
            <Icon className="h-6 w-6" />
          </div>
          <div className="flex-1 min-w-0">
            <CardTitle className="text-xl font-bold text-foreground">{section.title}</CardTitle>
            <p className="text-sm text-muted-foreground mt-0.5">{section.subtitle}</p>
          </div>
          <div className="flex-shrink-0 text-muted-foreground">
            {open ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
          </div>
        </CardHeader>
      </button>

      {open && (
        <CardContent className="pt-0 pb-6 px-6">
          {section.note && (
            <p className="text-sm text-muted-foreground bg-muted/40 rounded-xl px-4 py-3 mb-5 border border-border/50">
              {section.note}
            </p>
          )}
          <ul className="space-y-3">
            {section.links.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-start gap-3 rounded-xl border border-primary/10 bg-background p-4 hover:border-primary/40 hover:bg-primary/5 transition-colors"
                >
                  <ExternalLink className="h-4 w-4 text-primary flex-shrink-0 mt-0.5 group-hover:scale-110 transition-transform" />
                  <div>
                    <span className="font-semibold text-foreground group-hover:text-primary transition-colors block">
                      {link.label}
                    </span>
                    {link.description && (
                      <span className="text-xs text-muted-foreground mt-0.5 block">{link.description}</span>
                    )}
                  </div>
                </a>
              </li>
            ))}
          </ul>
        </CardContent>
      )}
    </Card>
  );
};

// ──────────────────────────────────────────────────────────────
// Page
// ──────────────────────────────────────────────────────────────
const SpiritualResources = () => {
  return (
    <div className="min-h-screen bg-background">
      <Header />

      {/* Hero */}
      <section className="bg-secondary text-secondary-foreground py-16 relative overflow-hidden">
        <div className="absolute -left-10 top-8 w-72 h-72 rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute right-0 bottom-0 w-64 h-64 rounded-full bg-primary/8 blur-3xl" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-2 text-sm font-semibold text-primary mb-5">
              <BookOpen className="h-4 w-4" /> Spiritual Resources
            </span>
            <h1 className="text-4xl font-bold mb-4">
              Lifela, Hymns, Hosanna &amp; <span className="text-primary">The Bible</span>
            </h1>
            <p className="text-lg text-secondary-foreground/80 max-w-xl">
              Access worship songs, hymnbooks, and the Holy Scriptures in English, Sesotho, Setswana, and isiZulu — all in one place for the BRCSA community.
            </p>
          </div>
        </div>
      </section>

      {/* Language badge bar */}
      <div className="bg-primary/5 border-b border-primary/10 py-3">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-wrap gap-3 items-center">
          <span className="text-sm font-medium text-muted-foreground">Available in:</span>
          {["English", "Sesotho", "Setswana / Tswana", "isiZulu"].map((lang) => (
            <span
              key={lang}
              className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary border border-primary/20"
            >
              {lang}
            </span>
          ))}
        </div>
      </div>

      {/* Resource sections */}
      <section className="py-14">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          {resources.map((section) => (
            <ResourceCard key={section.id} section={section} />
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="py-12 bg-muted/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="bg-card rounded-2xl p-8 shadow-sm border border-border inline-block max-w-xl">
            <BookOpen className="h-10 w-10 text-primary mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-foreground mb-2">Know a resource we missed?</h2>
            <p className="text-muted-foreground mb-5">
              Contact the BRCSA secretariat to suggest additional hymnbooks, song sheets, or Bible versions for this page.
            </p>
            <a href="/contact">
              <Button className="bg-primary text-primary-foreground hover:bg-primary/90 font-semibold shadow-md">
                Contact Us
              </Button>
            </a>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default SpiritualResources;
