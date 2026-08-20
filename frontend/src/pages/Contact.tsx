
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { MapPin, Phone, Mail, Clock, Send, Sparkles } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { toast } from "@/hooks/use-toast";

const Contact = () => {
  const [formData, setFormData] = useState({
    name: '', email: '', phone: '', subject: '', message: ''
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast({ title: "Message Sent!", description: "Thank you for contacting us. We'll get back to you soon." });
    setFormData({ name: '', email: '', phone: '', subject: '', message: '' });
  };

  return (
    <div className="min-h-screen bg-[linear-gradient(135deg,_#FFFFFF_0%,_#f8f3e6_100%)] text-[#121212]">
      <Header />

      <section className="relative overflow-hidden bg-[#121212] py-20 text-[#FFFFFF]">
        <div className="absolute top-0 right-0 h-96 w-96 rounded-full bg-[#D4AF37]/20 blur-3xl" />
        <div className="absolute bottom-0 left-0 h-64 w-64 rounded-full bg-[#D4AF37]/10 blur-2xl" />
        <div className="relative mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/40 bg-[#D4AF37]/10 px-3 py-1 text-sm font-medium text-[#D4AF37]">
            <Sparkles className="h-4 w-4" />
            Let us hear from you
          </div>
          <h1 className="mb-6 text-4xl font-bold sm:text-5xl">
            Contact <span className="text-[#D4AF37]">Us</span>
          </h1>
          <p className="mx-auto max-w-3xl text-lg text-[#FFFFFF]/80">
            We'd love to hear from you. Reach out for prayer requests, questions, or to learn more about joining our community.
          </p>
        </div>
      </section>

      <section className="py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-3">
            <div className="lg:col-span-1">
              <h2 className="mb-6 text-3xl font-bold text-[#121212]">Get In Touch</h2>
              <div className="mb-8 h-1 w-16 rounded-full bg-[#D4AF37]" />

              <div className="space-y-4">
                {[
                  { icon: MapPin, title: "Our Location", lines: ["123 Church Street", "Community City, CC 12345", "South Africa"] },
                  { icon: Phone, title: "Phone", lines: ["Main Office: (555) 123-4567", "Pastor's Line: (555) 123-4568"] },
                  { icon: Mail, title: "Email", lines: ["General: info@brcsa.org", "Pastor: pastor@brcsa.org"] },
                  { icon: Clock, title: "Office Hours", lines: ["Monday - Friday: 9:00 AM - 5:00 PM", "Saturday: 10:00 AM - 2:00 PM", "Sunday: After service"] },
                ].map((item) => (
                  <Card key={item.title} className="border border-[#121212]/10 bg-[#FFFFFF] shadow-sm transition-all hover:-translate-y-1 hover:shadow-lg">
                    <CardContent className="pt-6">
                      <div className="flex items-start space-x-3">
                        <div className="rounded-xl bg-[#D4AF37]/10 p-2">
                          <item.icon className="h-5 w-5 text-[#D4AF37]" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-[#121212]">{item.title}</h3>
                          <p className="mt-1 text-sm text-[#121212]/70">
                            {item.lines.map((line, index) => (
                              <span key={line}>
                                {line}
                                {index < item.lines.length - 1 ? <><br /></> : null}
                              </span>
                            ))}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>

            <div className="lg:col-span-2">
              <Card className="border border-[#D4AF37]/20 bg-[#FFFFFF] shadow-2xl shadow-[#121212]/10">
                <CardHeader className="px-6 pt-8 sm:px-8">
                  <CardTitle className="text-2xl font-bold text-[#121212]">Send Us a Message</CardTitle>
                </CardHeader>
                <CardContent className="px-6 pb-8 sm:px-8">
                  <form onSubmit={handleSubmit} className="space-y-5">
                    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                      <div>
                        <Label htmlFor="name" className="mb-2 block text-sm font-semibold text-[#121212]">Full Name *</Label>
                        <Input id="name" name="name" type="text" value={formData.name} onChange={handleInputChange} required placeholder="Enter your full name" />
                      </div>
                      <div>
                        <Label htmlFor="email" className="mb-2 block text-sm font-semibold text-[#121212]">Email Address *</Label>
                        <Input id="email" name="email" type="email" value={formData.email} onChange={handleInputChange} required placeholder="Enter your email" />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                      <div>
                        <Label htmlFor="phone" className="mb-2 block text-sm font-semibold text-[#121212]">Phone Number</Label>
                        <Input id="phone" name="phone" type="tel" value={formData.phone} onChange={handleInputChange} placeholder="Enter your phone number" />
                      </div>
                      <div>
                        <Label htmlFor="subject" className="mb-2 block text-sm font-semibold text-[#121212]">Subject *</Label>
                        <Input id="subject" name="subject" type="text" value={formData.subject} onChange={handleInputChange} required placeholder="What is this regarding?" />
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="message" className="mb-2 block text-sm font-semibold text-[#121212]">Message *</Label>
                      <Textarea id="message" name="message" value={formData.message} onChange={handleInputChange} required rows={6} placeholder="Please share your message, prayer request, or question..." />
                    </div>

                    <Button type="submit" className="w-full rounded-2xl border border-[#D4AF37] bg-[#121212] py-3 font-semibold text-[#FFFFFF] transition-all hover:bg-[#D4AF37] hover:text-[#121212]">
                      Send Message
                      <Send className="ml-2 h-4 w-4" />
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Contact;
