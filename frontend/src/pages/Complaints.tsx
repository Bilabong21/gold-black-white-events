import { useState } from "react";
import { z } from "zod";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MessageSquareWarning, Send, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";

const schema = z.object({
  full_name: z.string().trim().min(2, "Name required").max(100),
  email: z.string().trim().email("Invalid email").max(255),
  phone: z.string().trim().max(30).optional().or(z.literal("")),
  subject: z.string().trim().min(3, "Subject required").max(150),
  category: z.string().min(1),
  message: z.string().trim().min(10, "Please describe your complaint (min 10 chars)").max(2000),
  branch_id: z.string().optional(),
});

const Complaints = () => {
  const { user } = useAuth();
  const [form, setForm] = useState({
    full_name: "",
    email: "",
    phone: "",
    subject: "",
    category: "",
    message: "",
    branch_id: "",
  });
  const [submitting, setSubmitting] = useState(false);

  const { data: branches = [] } = useQuery({
    queryKey: ["public-branches-min"],
    queryFn: async () => {
      const { data, error } = await (api as any).from("branches").select("id,name,province").order("name");
      if (error) throw error;
      return data as { id: string; name: string; province: string }[];
    },
  });

  const { data: categories = [] } = useQuery({
    queryKey: ["public-categories-min"],
    queryFn: async () => {
      const { data, error } = await api.from("categories").select("id,name").order("name");
      if (error) throw error;
      return data as { id: string; name: string }[];
    },
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = schema.safeParse(form);
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message || "Invalid input");
      return;
    }
    setSubmitting(true);
    const payload: any = {
      ...parsed.data,
      phone: form.phone || null,
      branch_id: form.branch_id || null,
      user_id: user?.id || null,
    };
    const { error } = await (api as any).from("complaints").insert(payload);
    setSubmitting(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Complaint submitted. Admin will review it shortly.");
    setForm({ full_name: "", email: "", phone: "", subject: "", category: "", message: "", branch_id: "" });
  };

  return (
    <div className="min-h-screen bg-[linear-gradient(135deg,_#FFFFFF_0%,_#f8f3e6_100%)] text-[#121212]">
      <Header />
      <section className="relative overflow-hidden bg-[#121212] py-14 text-[#FFFFFF]">
        <div className="absolute top-0 right-0 h-96 w-96 rounded-full bg-[#D4AF37]/20 blur-3xl" />
        <div className="relative mx-auto max-w-3xl px-4 text-center sm:px-6 lg:px-8">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/40 bg-[#D4AF37]/10 px-3 py-1 text-sm font-medium text-[#D4AF37]">
            <MessageSquareWarning className="h-4 w-4" />
            Confidential
          </div>
          <h1 className="mb-3 text-4xl font-bold md:text-5xl">
            Submit a <span className="text-[#D4AF37]">Complaint</span>
          </h1>
          <p className="text-[#FFFFFF]/80">
            Share your concerns. All complaints are read by BRCSA administrators.
          </p>
        </div>
      </section>

      <section className="py-12">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <Card className="border border-[#D4AF37]/20 bg-[#FFFFFF] shadow-2xl shadow-[#121212]/10">
            <CardHeader className="px-6 pt-8 sm:px-8">
              <div className="flex items-center gap-2 text-[#D4AF37]">
                <Sparkles className="h-4 w-4" />
                <CardDescription className="text-[#121212]/70">Fields marked * are required.</CardDescription>
              </div>
              <CardTitle className="mt-2 text-2xl font-bold text-[#121212]">Complaint Form</CardTitle>
            </CardHeader>
            <CardContent className="px-6 pb-8 sm:px-8">
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label className="text-sm font-semibold text-[#121212]">Full Name *</Label>
                    <Input maxLength={100} value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} required />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-sm font-semibold text-[#121212]">Email *</Label>
                    <Input type="email" maxLength={255} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
                  </div>
                </div>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label className="text-sm font-semibold text-[#121212]">Phone</Label>
                    <Input maxLength={30} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                  </div>
                  <div className="space-y-2">
                      <Label className="text-sm font-semibold text-[#121212]">Category *</Label>
                      <Select value={form.category || ""} onValueChange={(v) => setForm({ ...form, category: v })}>
                        <SelectTrigger className="rounded-2xl border-[#121212]/10 bg-[#FFFFFF] text-[#121212] shadow-sm"><SelectValue placeholder="Select category" /></SelectTrigger>
                        <SelectContent>
                          {categories.length === 0 ? (
                            <SelectItem value="other">Other</SelectItem>
                          ) : (
                            categories.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)
                          )}
                        </SelectContent>
                      </Select>
                    </div>
                </div>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label className="text-sm font-semibold text-[#121212]">Related Branch</Label>
                    <Select value={form.branch_id || "none"} onValueChange={(v) => setForm({ ...form, branch_id: v === "none" ? "" : v })}>
                      <SelectTrigger className="rounded-2xl border-[#121212]/10 bg-[#FFFFFF] text-[#121212] shadow-sm"><SelectValue placeholder="Optional" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">— None —</SelectItem>
                        {branches.map((b) => <SelectItem key={b.id} value={b.id}>{b.name} ({b.province})</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-sm font-semibold text-[#121212]">Subject *</Label>
                  <Input maxLength={150} value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} required />
                </div>
                <div className="space-y-2">
                  <Label className="text-sm font-semibold text-[#121212]">Describe your complaint *</Label>
                  <Textarea rows={6} maxLength={2000} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} required />
                  <p className="text-right text-xs text-[#121212]/60">{form.message.length}/2000</p>
                </div>
                <Button type="submit" disabled={submitting} className="w-full rounded-2xl border border-[#D4AF37] bg-[#121212] py-3 font-semibold text-[#FFFFFF] transition-all hover:bg-[#D4AF37] hover:text-[#121212]">
                  <Send className="mr-2 h-4 w-4" />{submitting ? "Submitting…" : "Submit Complaint"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </section>
      <Footer />
    </div>
  );
};

export default Complaints;
