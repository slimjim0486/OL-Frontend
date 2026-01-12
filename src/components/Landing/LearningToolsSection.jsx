import React from 'react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Layers, ClipboardCheck, BookOpen, Image } from 'lucide-react';

const LearningToolsSection = () => {
  const { t } = useTranslation('landing');

  const toolIcons = [Layers, ClipboardCheck, BookOpen, Image];
  const toolColors = ['#4169E1', '#32CD32', '#FFD700', '#FF69B4'];
  const toolsData = t('learningTools.tools', { returnObjects: true }) || [];
  const tools = toolsData.map((tool, index) => ({
    ...tool,
    icon: toolIcons[index] || Layers,
    color: toolColors[index] || '#4169E1',
  }));

  return (
    <section id="features" className="py-16 lg:py-20 bg-gradient-to-b from-white to-blue-50/50 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-20 left-0 w-48 h-48 bg-nanobanana-blue/5 rounded-full blur-3xl" />
      <div className="absolute bottom-20 right-0 w-56 h-56 bg-nanobanana-green/5 rounded-full blur-3xl" />

      <div className="max-w-5xl mx-auto px-6 md:px-8 relative z-10">
        {/* Section header - simplified */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-black font-comic mb-3">
            <span className="text-gray-900">{t('learningTools.title')} </span>
            <span className="text-nanobanana-green">{t('learningTools.titleHighlight')}</span>
          </h2>
          <p className="text-base md:text-lg text-gray-600 max-w-xl mx-auto">
            {t('learningTools.subtitle')}
          </p>
        </motion.div>

        {/* Compact 2x2 grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {tools.map((tool, index) => (
            <motion.div
              key={tool.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ y: -6, scale: 1.02 }}
              className="bg-white p-5 rounded-2xl border-4 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] transition-all cursor-pointer"
            >
              <div
                className="w-12 h-12 rounded-xl border-3 border-black flex items-center justify-center mb-4 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]"
                style={{ backgroundColor: tool.color }}
              >
                <tool.icon className={`w-6 h-6 ${tool.color === '#FFD700' ? 'text-black' : 'text-white'}`} />
              </div>
              <h3 className="font-bold font-comic text-lg mb-1">{tool.title}</h3>
              <p className="text-gray-600 text-sm leading-relaxed">{tool.description}</p>
            </motion.div>
          ))}
        </div>

        {/* Simple stats row */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="mt-10 flex flex-wrap items-center justify-center gap-8"
        >
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-nanobanana-green animate-pulse" />
            <span className="text-sm text-gray-600">
              <span className="font-bold text-gray-900">{t('learningTools.stats.aiPowered')}</span> — {t('learningTools.stats.instantGeneration')}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-nanobanana-blue animate-pulse" />
            <span className="text-sm text-gray-600">
              <span className="font-bold text-gray-900">{t('learningTools.stats.gradeAppropriate')}</span> — {t('learningTools.stats.k8')}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-nanobanana-yellow animate-pulse" />
            <span className="text-sm text-gray-600">
              <span className="font-bold text-gray-900">{t('learningTools.stats.anySubject')}</span> — {t('learningTools.stats.anyCurriculum')}
            </span>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default LearningToolsSection;
