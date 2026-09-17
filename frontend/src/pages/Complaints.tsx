import { useState } from "react";
import { z } from "zod";

import Header from "@/components/Header";
import Footer from "@/components/Footer";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import {
  MessageSquareWarning,
  Send,
  Sparkles,
} from "lucide-react";

import { toast } from "sonner";
import { useQuery } from "@tanstack/react-query";

import { api } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";

const schema = z.object({
  full_name: z
    .string()
    .trim()
    .min(2, "Name required")
    .max(100),

  email: z
    .string()
    .trim()
    .email("Invalid email")
    .max(255),

  phone: z
    .string()
    .trim()
    .max(30)
    .optional()
    .or(z.literal("")),

  subject: z
    .string()
    .trim()
    .min(3, "Subject required")
    .max(150),

  complaint_type: z
    .string()
    .min(1, "Please select what your complaint is regarding"),

  category: z
    .string()
    .optional()
    .or(z.literal("")),

  message: z
    .string()
    .trim()
    .min(20, "Please provide full details of your complaint")
    .max(3000),

  branch_id: z
    .string()
    .optional()
    .or(z.literal("")),
});

const Complaints = () => {
  const { user } = useAuth();

  const [form, setForm] = useState({
    full_name: "",
    email: "",
    phone: "",
    subject: "",
    complaint_type: "",
    category: "",
    message: "",
    branch_id: "",
  });

  const [submitting, setSubmitting] = useState(false);

  // Fetch branches
  const { data: branches = [] } = useQuery({
    queryKey: ["public-branches-min"],

    queryFn: async () => {
      const { data, error } = await (api as any)
        .from("branches")
        .select("id,name,province")
        .order("name");

      if (error) throw error;

      return data as {
        id: string;
        name: string;
        province: string;
      }[];
    },
  });

  // Fetch categories
  const { data: categories = [] } = useQuery({
    queryKey: ["public-categories-min"],

    queryFn: async () => {
      const { data, error } = await api
        .from("categories")
        .select("id,name")
        .order("name");

      if (error) throw error;

      return data as {
        id: string;
        name: string;
      }[];
    },
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate form
    const parsed = schema.safeParse(form);

    if (!parsed.success) {
      toast.error(
        parsed.error.issues[0]?.message || "Please check your information"
      );
      return;
    }

    // Branch is required when complaint is about a branch
    if (
      form.complaint_type === "branch" &&
      !form.branch_id
    ) {
      toast.error("Please select the branch your complaint is regarding.");
      return;
    }

    // Category is required when complaint is about a category
    if (
      form.complaint_type === "category" &&
      !form.category
    ) {
      toast.error("Please select the category your complaint is regarding.");
      return;
    }

    setSubmitting(true);

    try {
      const payload = {
        full_name: parsed.data.full_name,
        email: parsed.data.email,
        phone: form.phone || null,
        subject: parsed.data.subject,

        complaint_type: parsed.data.complaint_type,

        category:
          form.complaint_type === "category"
            ? form.category
            : null,

        branch_id:
          form.complaint_type === "branch"
            ? form.branch_id
            : null,

        message: parsed.data.message,

        user_id: user?.id || null,
      };

      const { error } = await (api as any)
        .from("complaints")
        .insert(payload);

      if (error) {
        throw error;
      }

      toast.success(
        "Complaint submitted successfully. BRCSA administrators will review it shortly."
      );

      // Reset form
      setForm({
        full_name: "",
        email: "",
        phone: "",
        subject: "",
        complaint_type: "",
        category: "",
        message: "",
        branch_id: "",
      });
    } catch (error: any) {
      toast.error(
        error?.message || "Failed to submit complaint. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[linear-gradient(135deg,_#FFFFFF_0%,_#f8f3e6_100%)] text-[#121212]">
      
      <Header />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-[#121212] py-14 text-[#FFFFFF]">
        <div className="absolute top-0 right-0 h-96 w-96 rounded-full bg-[#D4AF37]/20 blur-3xl" />

        <div className="relative mx-auto max-w-3xl px-4 text-center sm:px-6 lg:px-8">

          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/40 bg-[#D4AF37]/10 px-3 py-1 text-sm font-medium text-[#D4AF37]">
            <MessageSquareWarning className="h-4 w-4" />
            Confidential
          </div>

          <h1 className="mb-3 text-4xl font-bold md:text-5xl">
            Submit a{" "}
            <span className="text-[#D4AF37]">
              Complaint
            </span>
          </h1>

          <p className="text-[#FFFFFF]/80">
            Share your concerns. All complaints are read by BRCSA administrators.
          </p>

        </div>
      </section>

      {/* Complaint Form */}
      <section className="py-12">

        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">

          <Card className="border border-[#D4AF37]/20 bg-[#FFFFFF] shadow-2xl shadow-[#121212]/10">

            <CardHeader className="px-6 pt-8 sm:px-8">

              <div className="flex items-center gap-2 text-[#D4AF37]">
                <Sparkles className="h-4 w-4" />

                <CardDescription className="text-[#121212]/70">
                  Fields marked * are required.
                </CardDescription>
              </div>

              <CardTitle className="mt-2 text-2xl font-bold text-[#121212]">
                Complaint Form
              </CardTitle>

            </CardHeader>

            <CardContent className="px-6 pb-8 sm:px-8">

              <form
                onSubmit={handleSubmit}
                className="space-y-5"
              >

                {/* Full Name & Email */}
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">

                  <div className="space-y-2">

                    <Label className="text-sm font-semibold text-[#121212]">
                      Full Name *
                    </Label>

                    <Input
                      maxLength={100}
                      value={form.full_name}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          full_name: e.target.value,
                        })
                      }
                      required
                    />

                  </div>

                  <div className="space-y-2">

                    <Label className="text-sm font-semibold text-[#121212]">
                      Email *
                    </Label>

                    <Input
                      type="email"
                      maxLength={255}
                      value={form.email}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          email: e.target.value,
                        })
                      }
                      required
                    />

                  </div>

                </div>

                {/* Phone */}
                <div className="space-y-2">

                  <Label className="text-sm font-semibold text-[#121212]">
                    Phone
                  </Label>

                  <Input
                    maxLength={30}
                    value={form.phone}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        phone: e.target.value,
                      })
                    }
                  />

                </div>

                {/* Complaint Regarding */}
                <div className="space-y-2">

                  <Label className="text-sm font-semibold text-[#121212]">
                    Complaint Regarding *
                  </Label>

                  <Select
                    value={form.complaint_type}
                    onValueChange={(value) =>
                      setForm({
                        ...form,
                        complaint_type: value,
                        branch_id: "",
                        category: "",
                      })
                    }
                  >

                    <SelectTrigger className="rounded-2xl border-[#121212]/10 bg-[#FFFFFF] text-[#121212] shadow-sm">

                      <SelectValue placeholder="What is your complaint regarding?" />

                    </SelectTrigger>

                    <SelectContent>

                      <SelectItem value="branch">
                        My Branch
                      </SelectItem>

                      <SelectItem value="category">
                        My Category
                      </SelectItem>

                      <SelectItem value="synod">
                        Synod
                      </SelectItem>

                      <SelectItem value="church">
                        BRCSA Church as a Whole
                      </SelectItem>

                      <SelectItem value="other">
                        Other
                      </SelectItem>

                    </SelectContent>

                  </Select>

                </div>

                {/* Branch Selection */}
                {form.complaint_type === "branch" && (

                  <div className="space-y-2">

                    <Label className="text-sm font-semibold text-[#121212]">
                      Select Branch *
                    </Label>

                    <Select
                      value={form.branch_id}
                      onValueChange={(value) =>
                        setForm({
                          ...form,
                          branch_id: value,
                        })
                      }
                    >

                      <SelectTrigger className="rounded-2xl border-[#121212]/10 bg-[#FFFFFF] text-[#121212] shadow-sm">

                        <SelectValue placeholder="Select your branch" />

                      </SelectTrigger>

                      <SelectContent>

                        {branches.length === 0 ? (

                          <SelectItem value="none">
                            No branches available
                          </SelectItem>

                        ) : (

                          branches.map((branch) => (

                            <SelectItem
                              key={branch.id}
                              value={branch.id}
                            >
                              {branch.name} ({branch.province})
                            </SelectItem>

                          ))

                        )}

                      </SelectContent>

                    </Select>

                  </div>

                )}

                {/* Category Selection */}
                {form.complaint_type === "category" && (

                  <div className="space-y-2">

                    <Label className="text-sm font-semibold text-[#121212]">
                      Select Category *
                    </Label>

                    <Select
                      value={form.category}
                      onValueChange={(value) =>
                        setForm({
                          ...form,
                          category: value,
                        })
                      }
                    >

                      <SelectTrigger className="rounded-2xl border-[#121212]/10 bg-[#FFFFFF] text-[#121212] shadow-sm">

                        <SelectValue placeholder="Select your category" />

                      </SelectTrigger>

                      <SelectContent>

                        {categories.length === 0 ? (

                          <SelectItem value="other">
                            Other
                          </SelectItem>

                        ) : (

                          categories.map((category) => (

                            <SelectItem
                              key={category.id}
                              value={category.id}
                            >
                              {category.name}
                            </SelectItem>

                          ))

                        )}

                      </SelectContent>

                    </Select>

                  </div>

                )}

                {/* Subject */}
                <div className="space-y-2">

                  <Label className="text-sm font-semibold text-[#121212]">
                    Subject *
                  </Label>

                  <Input
                    maxLength={150}
                    placeholder="Briefly describe the issue"
                    value={form.subject}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        subject: e.target.value,
                      })
                    }
                    required
                  />

                </div>

                {/* Full Complaint Details */}
                <div className="space-y-2">

                  <Label className="text-sm font-semibold text-[#121212]">
                    Full Details of Your Complaint *
                  </Label>

                  <Textarea
                    rows={8}
                    maxLength={3000}
                    placeholder="Please provide full details of your complaint.  "
                    value={form.message}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        message: e.target.value,
                      })
                    }
                    required
                  />

                  <p className="text-xs text-[#121212]/60">
                    Please provide as much relevant detail as possible so your complaint can be properly reviewed.
                  </p>

                  <p className="text-right text-xs text-[#121212]/60">
                    {form.message.length}/3000
                  </p>

                </div>

                {/* Submit */}
                <Button
                  type="submit"
                  disabled={submitting}
                  className="w-full rounded-2xl border border-[#D4AF37] bg-[#121212] py-3 font-semibold text-[#FFFFFF] transition-all hover:bg-[#D4AF37] hover:text-[#121212]"
                >

                  <Send className="mr-2 h-4 w-4" />

                  {submitting
                    ? "Submitting…"
                    : "Submit Complaint"}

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