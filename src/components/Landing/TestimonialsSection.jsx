import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Star, ChevronLeft, ChevronRight, Quote } from 'lucide-react';

const TestimonialsSection = () => {
  const { t } = useTranslation('landing');
  const [currentIndex, setCurrentIndex] = useState(0);

  const reviewsData = t('testimonials.reviews', { returnObjects: true }) || [];
  const colors = ['#4169E1', '#32CD32', '#FFD700', '#FF69B4', '#9B59B6'];

  const testimonials = reviewsData.map((review, index) => ({
    ...review,
    rating: 5,
    color: colors[index % colors.length],
  }));

  const nextTestimonial = () => {
    setCurrentIndex((prev) => (prev + 1) % testimonials.length);
  };

  const prevTestimonial = () => {
    setCurrentIndex((prev) => (prev - 1 + testimonials.length) % testimonials.length);
  };

  return (
    <section className="py-20 bg-gradient-to-b from-blue-50 to-white relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-nanobanana-yellow/5 rounded-full blur-3xl" />

      <div className="max-w-7xl mx-auto px-6 relative z-10">
        {/* Section header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl font-black font-comic mb-4">
            {t('testimonials.title')} <span className="text-nanobanana-yellow">{t('testimonials.titleHighlight')}</span> {t('testimonials.titleEnd')}
          </h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto font-medium">
            {t('testimonials.subtitle')}
          </p>
        </motion.div>

        {/* Testimonials carousel */}
        <div className="relative max-w-4xl mx-auto">
          {/* Navigation buttons */}
          <button
            onClick={prevTestimonial}
            className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-4 md:-translate-x-12 z-20 w-12 h-12 bg-white rounded-full border-4 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex items-center justify-center hover:bg-gray-50 transition-colors"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <button
            onClick={nextTestimonial}
            className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-4 md:translate-x-12 z-20 w-12 h-12 bg-white rounded-full border-4 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex items-center justify-center hover:bg-gray-50 transition-colors"
          >
            <ChevronRight className="w-6 h-6" />
          </button>

          {/* Testimonial card */}
          <AnimatePresence mode="wait">
            <motion.div
              key={currentIndex}
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              transition={{ duration: 0.3 }}
              className="bg-white p-8 md:p-12 rounded-3xl border-4 border-black relative"
              style={{
                boxShadow: `8px 8px 0px 0px ${testimonials[currentIndex].color}`,
              }}
            >
              {/* Quote icon */}
              <div
                className="absolute -top-6 left-8 w-12 h-12 rounded-2xl border-4 border-black flex items-center justify-center"
                style={{ backgroundColor: testimonials[currentIndex].color }}
              >
                <Quote className="w-6 h-6 text-white" />
              </div>

              {/* Rating */}
              <div className="flex gap-1 mb-6">
                {[...Array(testimonials[currentIndex].rating)].map((_, i) => (
                  <Star
                    key={i}
                    className="w-6 h-6 text-nanobanana-yellow fill-current"
                  />
                ))}
              </div>

              {/* Quote text */}
              <blockquote className="text-xl md:text-2xl font-medium text-gray-800 mb-8 leading-relaxed">
                "{testimonials[currentIndex].quote}"
              </blockquote>

              {/* Author */}
              <div className="flex items-center gap-4">
                <div
                  className="w-14 h-14 rounded-full border-4 border-black flex items-center justify-center text-white font-bold text-xl"
                  style={{ backgroundColor: testimonials[currentIndex].color }}
                >
                  {testimonials[currentIndex].author.charAt(0)}
                </div>
                <div>
                  <div className="font-bold font-comic text-lg">
                    {testimonials[currentIndex].author}
                  </div>
                  <div className="text-gray-600 text-sm">
                    {testimonials[currentIndex].role}
                  </div>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Dots indicator */}
          <div className="flex justify-center gap-2 mt-8">
            {testimonials.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentIndex(index)}
                className={`w-3 h-3 rounded-full border-2 border-black transition-all ${
                  index === currentIndex
                    ? 'bg-nanobanana-yellow w-8'
                    : 'bg-white hover:bg-gray-100'
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default TestimonialsSection;
