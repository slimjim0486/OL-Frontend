import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { ChevronLeft, ChevronRight, Star, Quote } from 'lucide-react';

const TeacherTestimonialsSection = () => {
  const { t } = useTranslation('teacher');
  const [currentIndex, setCurrentIndex] = useState(0);

  const testimonials = [
    {
      quote: "Ollie remembers that my ELL group needs extra scaffolding and my advanced kids need challenge extensions. I asked for a lesson and quiz on Sunday night and had both ready in 3 minutes. This isn't just AI -- it's a colleague.",
      name: 'Priya Sharma',
      role: 'IB PYP Teacher',
      school: 'International Academy, Dubai',
      avatar: 'PS',
      avatarBg: '#D4A853',
      rating: 5,
    },
    {
      quote: "I was skeptical that AI could actually differentiate well. But Ollie learned after just two weeks that I prefer visual warm-ups and formal worksheets. The auto-differentiation for my three reading groups saves me 2 hours every single day.",
      name: 'Sarah Mitchell',
      role: 'Grade 3 Teacher',
      school: 'Lincoln Elementary, Austin TX',
      avatar: 'SM',
      avatarBg: '#2D5A4A',
      rating: 5,
    },
    {
      quote: "What sets Ollie apart is that it gets better over time. The first drafts were good. A few weeks later, the materials felt like I wrote them myself. It learned my tone, my style, even the way I like exit tickets formatted. Nothing else does this.",
      name: 'James Wright',
      role: 'Grade 5 Teacher',
      school: 'Kensington Primary, London',
      avatar: 'JW',
      avatarBg: '#C75B39',
      rating: 5,
    },
  ];

  const nextTestimonial = () => {
    setCurrentIndex((prev) => (prev + 1) % testimonials.length);
  };

  const prevTestimonial = () => {
    setCurrentIndex((prev) => (prev - 1 + testimonials.length) % testimonials.length);
  };

  return (
    <section className="py-12 md:py-24 bg-teacher-paper relative overflow-hidden">
      {/* Background */}
      <div className="absolute top-0 right-0 w-72 h-72 bg-teacher-gold/10 rounded-full blur-3xl" />
      <div className="absolute bottom-0 left-0 w-80 h-80 bg-teacher-chalk/10 rounded-full blur-3xl" />

      <div className="absolute top-20 left-[10%] opacity-5">
        <Quote className="w-32 h-32 text-teacher-ink" />
      </div>
      <div className="absolute bottom-20 right-[10%] opacity-5 rotate-180">
        <Quote className="w-32 h-32 text-teacher-ink" />
      </div>

      <div className="max-w-5xl mx-auto px-6 md:px-8 relative z-10">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <span className="inline-flex items-center gap-2 bg-teacher-sage/15 text-teacher-sage px-4 py-2 rounded-full font-bold text-sm border border-teacher-sage/25 mb-6">
            <Star className="w-4 h-4 fill-current" />
            {t('landing.testimonials.badge', 'Loved by Teachers')}
          </span>

          <h2 className="text-2xl sm:text-3xl md:text-5xl lg:text-6xl font-black font-display mb-4">
            <span className="text-teacher-ink">{t('landing.testimonials.headline1', 'Teachers Who Work')} </span>
            <span className="text-teacher-chalk">{t('landing.testimonials.headlineHighlight', 'With Ollie')}</span>
          </h2>
        </motion.div>

        {/* Carousel */}
        <div className="relative">
          {/* Desktop nav buttons — hidden on mobile to avoid overflow */}
          <button
            onClick={prevTestimonial}
            className="hidden md:flex absolute left-0 top-1/2 -translate-y-1/2 -translate-x-4 lg:-translate-x-16 z-10 w-12 h-12 bg-white rounded-full border-3 border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-all items-center justify-center"
          >
            <ChevronLeft className="w-6 h-6 text-teacher-ink" />
          </button>

          <button
            onClick={nextTestimonial}
            className="hidden md:flex absolute right-0 top-1/2 -translate-y-1/2 translate-x-4 lg:translate-x-16 z-10 w-12 h-12 bg-white rounded-full border-3 border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-all items-center justify-center"
          >
            <ChevronRight className="w-6 h-6 text-teacher-ink" />
          </button>

          <div className="overflow-hidden">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentIndex}
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -50 }}
                transition={{ duration: 0.3 }}
                className="bg-white rounded-2xl md:rounded-3xl border-3 md:border-4 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] md:shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] p-5 sm:p-8 md:p-12"
              >
                <div className="flex justify-center gap-1 mb-4 md:mb-6">
                  {[...Array(testimonials[currentIndex].rating)].map((_, i) => (
                    <Star key={i} className="w-5 h-5 md:w-6 md:h-6 text-teacher-gold fill-teacher-gold" />
                  ))}
                </div>

                <blockquote className="text-base sm:text-lg md:text-2xl text-teacher-ink text-center font-medium leading-relaxed mb-6 md:mb-8 max-w-3xl mx-auto">
                  &ldquo;{testimonials[currentIndex].quote}&rdquo;
                </blockquote>

                <div className="flex flex-col items-center">
                  <div
                    className="w-12 h-12 md:w-16 md:h-16 rounded-full border-3 md:border-4 border-black flex items-center justify-center text-white font-bold text-base md:text-xl mb-3 md:mb-4 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] md:shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]"
                    style={{ backgroundColor: testimonials[currentIndex].avatarBg }}
                  >
                    {testimonials[currentIndex].avatar}
                  </div>
                  <h4 className="font-bold text-base md:text-lg text-teacher-ink">{testimonials[currentIndex].name}</h4>
                  <p className="text-sm text-teacher-inkLight">{testimonials[currentIndex].role}</p>
                  <p className="text-xs md:text-sm text-teacher-inkLight/70">{testimonials[currentIndex].school}</p>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Mobile nav buttons — inline below the card */}
          <div className="flex md:hidden justify-center gap-4 mt-6">
            <button
              onClick={prevTestimonial}
              className="w-11 h-11 bg-white rounded-full border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] flex items-center justify-center active:translate-y-[1px] active:shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] transition-all"
            >
              <ChevronLeft className="w-5 h-5 text-teacher-ink" />
            </button>
            <button
              onClick={nextTestimonial}
              className="w-11 h-11 bg-white rounded-full border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] flex items-center justify-center active:translate-y-[1px] active:shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] transition-all"
            >
              <ChevronRight className="w-5 h-5 text-teacher-ink" />
            </button>
          </div>

          <div className="flex justify-center gap-2 mt-5 md:mt-8">
            {testimonials.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentIndex(index)}
                className={`w-3 h-3 rounded-full border-2 border-black transition-all ${
                  index === currentIndex ? 'bg-teacher-chalk w-8' : 'bg-white hover:bg-teacher-chalk/20'
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default TeacherTestimonialsSection;
