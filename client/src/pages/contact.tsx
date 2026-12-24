import { useEffect, useRef, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ArrowDown, Mail, MapPin } from "lucide-react";
import Header from "@/components/header";
import Footer from "@/components/footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { apiRequest } from "@/lib/queryClient";
import { trackFormSubmission } from "@/lib/analytics";
import { trackContactFormLead } from "@/lib/ga4";
import { isDurableContactReceipt } from "@shared/contact-receipt";

const contactFormSchema = z.object({
  name: z.string().trim().min(2, "Enter your full name."),
  email: z.string().trim().email("Enter a valid email address."),
  subject: z.string().trim().min(5, "Enter a subject with at least 5 characters."),
  inquiryType: z
    .string()
    .trim()
    .min(2, "Briefly describe the nature of your inquiry.")
    .max(120),
  message: z.string().trim().min(10, "Enter a message with at least 10 characters."),
  website: z.string().max(0, "Unable to submit this form."),
});

type ContactFormData = z.infer<typeof contactFormSchema>;

const CONTACT_FAILURE_MESSAGE =
  "We could not send your message. Your text is still here so you can copy it and email info@canaryfoundation.org.";

export default function Contact() {
  const [submissionMessage, setSubmissionMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const responseRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!window.location.hash) window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    if (submissionMessage) responseRef.current?.focus();
  }, [submissionMessage]);

  const form = useForm<ContactFormData>({
    resolver: zodResolver(contactFormSchema),
    defaultValues: {
      name: "",
      email: "",
      subject: "",
      inquiryType: "",
      message: "",
      website: "",
    },
  });

  const contactMutation = useMutation({
    mutationFn: async (data: ContactFormData) => {
      const response = await apiRequest("POST", "/api/contact", data);
      return (await response.json()) as unknown;
    },
    onSuccess: (response) => {
      if (!isDurableContactReceipt(response)) {
        setSubmissionMessage({ type: "error", text: CONTACT_FAILURE_MESSAGE });
        return;
      }
      trackFormSubmission("contact_form");
      trackContactFormLead();
      setSubmissionMessage({
        type: "success",
        text: response.message,
      });
      form.reset();
    },
    onError: () => {
      setSubmissionMessage({
        type: "error",
        text: CONTACT_FAILURE_MESSAGE,
      });
    },
  });

  const onSubmit = (data: ContactFormData) => {
    setSubmissionMessage(null);
    contactMutation.mutate(data);
  };

  return (
    <div className="min-h-screen bg-light">
      <Header />
      <main id="main-content" tabIndex={-1}>
        <section className="border-b border-gray-200 bg-white py-14 md:py-20">
          <div className="page-width">
            <p className="eyebrow mb-4">Contact Canary</p>
            <h1 className="mb-3 text-dark">How can we help?</h1>
            <p className="text-lg leading-relaxed text-gray-600">
              Ask about Canary Foundation research, giving, or general foundation information.
            </p>
            <a href="#contact-form-heading" className="more-link mt-3 lg:hidden">
              Send a message <ArrowDown aria-hidden="true" size={17} />
            </a>
          </div>
        </section>

        <section className="py-7 md:py-14" aria-labelledby="contact-form-heading">
          <div className="page-width">
            <div className="grid gap-7 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-14">
              <aside aria-label="Canary Foundation contact information">
                <h2 className="sr-only lg:not-sr-only lg:mb-5 lg:text-2xl lg:font-semibold">Contact information</h2>
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-1">
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 flex-none items-center justify-center rounded-full border bg-white text-primary">
                      <Mail aria-hidden="true" className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold uppercase tracking-wide text-gray-500">Email</h3>
                      <a
                        href="mailto:info@canaryfoundation.org"
                        className="inline-block py-2.5 [overflow-wrap:anywhere] font-medium text-primary underline underline-offset-4"
                      >
                        info@canaryfoundation.org
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 flex-none items-center justify-center rounded-full border bg-white text-primary">
                      <MapPin aria-hidden="true" className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold uppercase tracking-wide text-gray-500">Mailing address</h3>
                      <address className="mt-1 not-italic leading-relaxed text-gray-700">
                        Canary Foundation
                        <br />
                        3480 Woodside Road
                        <br />
                        Woodside, CA 94062
                      </address>
                    </div>
                  </div>
                </div>

                <div className="mt-5 border-l-2 border-primary pl-4 text-sm leading-relaxed text-gray-700">
                  <h3 className="mb-2 font-semibold text-dark">Before you send</h3>
                  <p>
                    Please do not include health, medical, financial, or other sensitive personal information. Contact details and messages are used to respond and may be retained as part of ordinary correspondence and record-keeping.
                  </p>
                </div>
              </aside>

              <div className="border-t border-gray-200 pt-7 sm:rounded-2xl sm:border sm:bg-white sm:p-8">
                <h2 id="contact-form-heading" tabIndex={-1} className="mb-2 text-2xl font-semibold text-dark">
                  Send a message
                </h2>
                <p className="mb-7 text-sm text-gray-600">All fields are required.</p>

                {submissionMessage && (
                  <div
                    ref={responseRef} tabIndex={-1}
                    role={submissionMessage.type === "error" ? "alert" : "status"}
                    className={`mb-6 rounded-lg border p-4 text-sm font-medium ${
                      submissionMessage.type === "error"
                        ? "border-red-300 bg-red-50 text-red-800"
                        : "border-green-300 bg-green-50 text-green-800"
                    }`}
                  >
                    {submissionMessage.text}
                  </div>
                )}

                <Form {...form}>
                  <form
                    onSubmit={form.handleSubmit(onSubmit)}
                    className="space-y-5 [&_input:not([tabindex])]:min-h-12"
                    noValidate
                    aria-busy={contactMutation.isPending}
                  >
                    <div className="absolute -left-[10000px] top-auto h-px w-px overflow-hidden" aria-hidden="true">
                      <label htmlFor="contact-website">Website</label>
                      <input
                        id="contact-website"
                        type="text"
                        tabIndex={-1}
                        autoComplete="off"
                        {...form.register("website")}
                      />
                    </div>

                    <FormField
                      control={form.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Full name</FormLabel>
                          <FormControl>
                            <Input autoComplete="name" placeholder="Your full name" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Email address</FormLabel>
                          <FormControl>
                            <Input type="email" autoComplete="email" inputMode="email" placeholder="you@example.com" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="subject"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Subject</FormLabel>
                          <FormControl>
                            <Input autoComplete="off" placeholder="How can we help?" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="inquiryType"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Nature of inquiry</FormLabel>
                          <FormControl>
                            <Input
                              autoComplete="off"
                              placeholder="e.g. Research or giving"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="message"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Message</FormLabel>
                          <FormControl>
                            <Textarea rows={7} placeholder="Write your message" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <Button
                      type="submit"
                      className="min-h-12 w-full bg-primary font-semibold text-dark hover:bg-primary-dark"
                      disabled={contactMutation.isPending}
                    >
                      {contactMutation.isPending ? "Sending message…" : "Send message"}
                    </Button>
                  </form>
                </Form>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
