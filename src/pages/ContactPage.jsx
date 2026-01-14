import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Helmet } from 'react-helmet-async';
import { ArrowLeft, Mail, Send, CheckCircle, AlertCircle, MessageSquare, Clock } from 'lucide-react';

// JSON-LD BreadcrumbList Schema for SEO/GEO
const breadcrumbSchema = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  "itemListElement": [
    {
      "@type": "ListItem",
      "position": 1,
      "name": "Home",
      "item": "https://orbitlearn.app"
    },
    {
      "@type": "ListItem",
      "position": 2,
      "name": "Contact",
      "item": "https://orbitlearn.app/contact"
    }
  ]
};

// JSON-LD FAQ Schema for SEO/GEO - Contact & Support FAQs
const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    {
      "@type": "Question",
      "name": "How do I contact Orbit Learn support?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "You can contact Orbit Learn support in several ways: Use the contact form on this page for general inquiries, email support@orbitlearn.app directly, or if you're a registered user, access the Support page in your dashboard for faster, prioritized help. For partnership opportunities, email partnerships@orbitlearn.com. For press and media inquiries, contact press@orbitlearn.com. We aim to respond to all inquiries within 24-48 hours during business days."
      }
    },
    {
      "@type": "Question",
      "name": "What is Orbit Learn's response time for support requests?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Orbit Learn typically responds to support requests within 24-48 hours during business days (Sunday-Thursday for UAE time zone). Registered users who submit tickets through their dashboard receive priority handling. For urgent child safety concerns, email safety@orbitlearn.app which is monitored 24/7. Teacher Pro subscribers receive priority email support with faster response times. Complex technical issues may require additional time for thorough investigation."
      }
    },
    {
      "@type": "Question",
      "name": "What types of inquiries can I submit to Orbit Learn?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "We handle various types of inquiries: General Inquiry for questions about Orbit Learn features and how it works. Technical Support for help with app issues, bugs, or account problems. Billing Question for subscription, payment, or refund matters. Feedback & Suggestions for ideas to improve the platform. Partnership Opportunity for business collaborations, school pilots, or integrations. Press & Media for journalist inquiries, interviews, or media coverage. Select the appropriate category when submitting for faster routing."
      }
    },
    {
      "@type": "Question",
      "name": "How can I report a bug or technical issue?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "To report a bug, use the contact form and select 'Technical Support' as the category. Please include: what you were trying to do, what actually happened, your device type and browser, any error messages you saw, and steps to reproduce the issue if possible. Screenshots are very helpful. Registered users can also report issues directly through their dashboard's Support page, which automatically includes helpful diagnostic information for faster resolution."
      }
    },
    {
      "@type": "Question",
      "name": "How do I request a refund from Orbit Learn?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "For refund requests, contact us via the contact form selecting 'Billing Question' or email support@orbitlearn.app with your account email and reason for the refund. Family subscriptions include a satisfaction guarantee during the trial period. Teacher subscriptions offer a 7-day free trial that can be cancelled before charges apply. For post-trial refunds, we review requests on a case-by-case basis. Include your payment receipt or Stripe confirmation for faster processing."
      }
    },
    {
      "@type": "Question",
      "name": "Does Orbit Learn offer phone support?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Currently, Orbit Learn primarily offers support through email and our contact form to ensure detailed, documented responses. Our team is based in the UAE and can be reached at +971507493651 during business hours (Sunday-Thursday, 9 AM - 6 PM GST) for urgent matters. For most inquiries, written communication allows us to provide more thorough assistance and maintain a record of your case for follow-up if needed."
      }
    },
    {
      "@type": "Question",
      "name": "How can I give feedback or suggest features for Orbit Learn?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "We love hearing from our users! Submit feature requests and feedback through our contact form by selecting 'Feedback & Suggestions' as the category. Describe your idea, explain how it would help you or your child learn, and feel free to include examples or mockups. We review all suggestions during our product planning sessions. Popular requests often make it onto our roadmap. You can also share feedback directly in the app through your dashboard."
      }
    },
    {
      "@type": "Question",
      "name": "How do I contact Orbit Learn about a partnership?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "For partnership inquiries including school pilots, district implementations, curriculum integrations, or business collaborations, select 'Partnership Opportunity' in the contact form or email partnerships@orbitlearn.com directly. Please include information about your organization, the type of partnership you're interested in, and your timeline. We're especially interested in partnering with schools in the Gulf region, curriculum providers, and educational content creators."
      }
    },
    {
      "@type": "Question",
      "name": "What information should I include in my support request?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "For the fastest resolution, include: your registered email address, a clear description of your issue or question, any relevant screenshots or error messages, your device type and browser (for technical issues), and any troubleshooting steps you've already tried. For billing questions, include your payment confirmation or approximate date. The more details you provide upfront, the faster our team can help without back-and-forth clarification emails."
      }
    },
    {
      "@type": "Question",
      "name": "How do I contact Orbit Learn about press or media inquiries?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "For press and media inquiries, select 'Press & Media' in the contact form or email press@orbitlearn.com. We welcome interview requests, product review opportunities, educational technology coverage, and thought leadership discussions about AI in children's education. Please include your media outlet, the topic or angle you're covering, your deadline, and any specific questions or information needs. We typically respond to press inquiries within 24 hours."
      }
    },
    {
      "@type": "Question",
      "name": "Is there a help center or knowledge base for Orbit Learn?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Yes! Registered users can access our Help Center directly from their dashboard, which includes step-by-step guides, video tutorials, FAQs organized by topic, and troubleshooting tips. For families, visit the FAQ page at orbitlearn.app/faq for common questions about getting started, safety, and features. Teachers can access TeacherHelp from the teacher dashboard with guides for lesson generation, grading, and all teaching tools. Many answers are available instantly without needing to contact support."
      }
    },
    {
      "@type": "Question",
      "name": "How do I delete my Orbit Learn account?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "To delete your Orbit Learn account, you can: use the account deletion option in your dashboard settings (for instant request), or email privacy@orbitlearn.app with your account deletion request. For family accounts, the parent can delete individual child profiles or the entire family account. For teacher accounts, contact support or use dashboard settings. Personal data is deleted within 30 days, backup data within 90 days. You can export your data before deletion."
      }
    }
  ]
};

const CATEGORIES = [
  { value: 'general', label: 'General Inquiry' },
  { value: 'support', label: 'Technical Support' },
  { value: 'billing', label: 'Billing Question' },
  { value: 'feedback', label: 'Feedback & Suggestions' },
  { value: 'partnership', label: 'Partnership Opportunity' },
  { value: 'press', label: 'Press & Media' },
];

const ContactPage = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    category: 'general',
    subject: '',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitResult, setSubmitResult] = useState(null);
  const [error, setError] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setError(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    // Basic validation
    if (!formData.name.trim()) {
      setError('Please enter your name');
      return;
    }
    if (!formData.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      setError('Please enter a valid email address');
      return;
    }
    if (!formData.subject.trim()) {
      setError('Please enter a subject');
      return;
    }
    if (!formData.message.trim() || formData.message.length < 20) {
      setError('Please enter a message (at least 20 characters)');
      return;
    }

    try {
      setSubmitting(true);

      // Call the backend API
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setSubmitResult({
          ticketId: data.ticketId,
          message: data.message || 'Thank you! We\'ll get back to you within 24-48 hours.',
        });
        // Reset form
        setFormData({
          name: '',
          email: '',
          category: 'general',
          subject: '',
          message: '',
        });
      } else {
        throw new Error(data.message || 'Failed to submit. Please try again.');
      }
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again later.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* SEO Meta Tags */}
      <Helmet>
        <title>Contact Orbit Learn | Support & Customer Service</title>
        <meta name="description" content="Get in touch with Orbit Learn. Contact us for support, feedback, partnership inquiries, or general questions. We typically respond within 24-48 hours." />
        <meta name="keywords" content="contact Orbit Learn, customer support, help, feedback, partnership, press inquiries" />

        {/* Open Graph */}
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://orbitlearn.app/contact" />
        <meta property="og:title" content="Contact Orbit Learn | Get in Touch" />
        <meta property="og:description" content="Have questions about Orbit Learn? Contact our support team - we respond within 24-48 hours." />
        <meta property="og:image" content="https://orbitlearn.app/assets/images/og-image-home.png" />

        {/* Twitter */}
        <meta name="twitter:card" content="summary" />
        <meta name="twitter:title" content="Contact Orbit Learn | Get in Touch" />
        <meta name="twitter:description" content="Have questions about Orbit Learn? Contact our support team." />

        <link rel="canonical" href="https://orbitlearn.app/contact" />
        <meta name="robots" content="index, follow" />

        {/* JSON-LD Structured Data */}
        <script type="application/ld+json">
          {JSON.stringify(faqSchema)}
        </script>
        <script type="application/ld+json">
          {JSON.stringify(breadcrumbSchema)}
        </script>
      </Helmet>

      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-6 py-4">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </Link>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-4xl mx-auto px-6 py-12">
        <div className="grid md:grid-cols-3 gap-8">
          {/* Contact Info Sidebar */}
          <div className="md:col-span-1">
            <h1 className="text-3xl font-bold text-gray-900 mb-4">Contact Us</h1>
            <p className="text-gray-600 mb-8">
              Have a question or need help? We're here for you.
            </p>

            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Mail className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <h3 className="font-medium text-gray-900">Email</h3>
                  <a
                    href="mailto:support@orbitlearn.app"
                    className="text-blue-600 hover:underline"
                  >
                    support@orbitlearn.app
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Clock className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <h3 className="font-medium text-gray-900">Response Time</h3>
                  <p className="text-gray-600">24-48 hours</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center flex-shrink-0">
                  <MessageSquare className="w-5 h-5 text-purple-600" />
                </div>
                <div>
                  <h3 className="font-medium text-gray-900">Existing Users</h3>
                  <p className="text-gray-600 text-sm">
                    If you're a registered user, please use the Support page in your dashboard for faster help.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <div className="md:col-span-2">
            <div className="bg-white rounded-2xl shadow-sm p-6 md:p-8">
              {submitResult ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="text-center py-8"
                >
                  <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <CheckCircle className="w-8 h-8 text-green-600" />
                  </div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">Message Sent!</h2>
                  <p className="text-gray-600 mb-4">{submitResult.message}</p>
                  {submitResult.ticketId && (
                    <p className="text-sm text-gray-500 mb-6">
                      Reference: <span className="font-mono">{submitResult.ticketId}</span>
                    </p>
                  )}
                  <button
                    onClick={() => setSubmitResult(null)}
                    className="px-6 py-2 bg-blue-600 text-white font-medium rounded-xl hover:bg-blue-700 transition-colors"
                  >
                    Send Another Message
                  </button>
                </motion.div>
              ) : (
                <>
                  <h2 className="text-xl font-semibold text-gray-900 mb-6">Send us a message</h2>

                  {error && (
                    <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl flex items-start gap-3">
                      <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                      <p className="text-red-700">{error}</p>
                    </div>
                  )}

                  <form onSubmit={handleSubmit} className="space-y-5">
                    <div className="grid md:grid-cols-2 gap-5">
                      <div>
                        <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                          Name *
                        </label>
                        <input
                          type="text"
                          id="name"
                          name="name"
                          value={formData.name}
                          onChange={handleChange}
                          className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                          placeholder="Your name"
                        />
                      </div>

                      <div>
                        <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                          Email *
                        </label>
                        <input
                          type="email"
                          id="email"
                          name="email"
                          value={formData.email}
                          onChange={handleChange}
                          className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                          placeholder="your@email.com"
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-1">
                        Category
                      </label>
                      <select
                        id="category"
                        name="category"
                        value={formData.category}
                        onChange={handleChange}
                        className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                      >
                        {CATEGORIES.map((cat) => (
                          <option key={cat.value} value={cat.value}>
                            {cat.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label htmlFor="subject" className="block text-sm font-medium text-gray-700 mb-1">
                        Subject *
                      </label>
                      <input
                        type="text"
                        id="subject"
                        name="subject"
                        value={formData.subject}
                        onChange={handleChange}
                        className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                        placeholder="How can we help?"
                        maxLength={200}
                      />
                    </div>

                    <div>
                      <label htmlFor="message" className="block text-sm font-medium text-gray-700 mb-1">
                        Message *
                      </label>
                      <textarea
                        id="message"
                        name="message"
                        value={formData.message}
                        onChange={handleChange}
                        rows={5}
                        className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors resize-none"
                        placeholder="Tell us more about your inquiry..."
                        maxLength={5000}
                      />
                      <p className="text-sm text-gray-500 mt-1 text-right">
                        {formData.message.length}/5000
                      </p>
                    </div>

                    <motion.button
                      type="submit"
                      disabled={submitting}
                      whileHover={{ scale: 1.01 }}
                      whileTap={{ scale: 0.99 }}
                      className="w-full py-3 px-6 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    >
                      {submitting ? (
                        <>
                          <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          Sending...
                        </>
                      ) : (
                        <>
                          <Send className="w-5 h-5" />
                          Send Message
                        </>
                      )}
                    </motion.button>
                  </form>
                </>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 py-8 mt-12">
        <div className="max-w-4xl mx-auto px-6 text-center text-gray-500 text-sm">
          <p>&copy; {new Date().getFullYear()} Orbit Learn. All rights reserved.</p>
          <div className="mt-2 space-x-4">
            <Link to="/privacy-policy" className="hover:text-gray-700">Privacy Policy</Link>
            <Link to="/terms" className="hover:text-gray-700">Terms of Service</Link>
            <Link to="/coppa" className="hover:text-gray-700">COPPA Compliance</Link>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default ContactPage;
