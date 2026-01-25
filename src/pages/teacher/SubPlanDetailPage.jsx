import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useTeacherAuth } from '../../context/TeacherAuthContext';
import { useLocalizedPath } from '../../hooks/useLocalizedPath';
import { teacherAPI } from '../../services/api/teacherAPI';
import TeacherLayout from '../../components/teacher/TeacherLayout';
import {
  FileText,
  ArrowLeft,
  Loader2,
  Copy,
  AlertCircle,
  Clock,
  Calendar,
  GraduationCap,
  BookOpen,
  CheckCircle2,
  Trash2,
  Download,
  Package,
  MapPin,
  Bell,
  Users,
  Zap,
  Target,
  Lightbulb,
  AlertTriangle,
} from 'lucide-react';

const SubPlanDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { buildPath } = useLocalizedPath();
  const { teacher } = useTeacherAuth();

  const [subPlan, setSubPlan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [copied, setCopied] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    loadSubPlan();
  }, [id]);

  const loadSubPlan = async () => {
    try {
      setLoading(true);
      setError(null);
      const result = await teacherAPI.getSubPlan(id);
      // Handle different response formats
      const planData = result.data?.subPlan || result.data || result.subPlan || result;
      setSubPlan(planData);
    } catch (err) {
      setError(err.message || 'Failed to load sub plan');
    } finally {
      setLoading(false);
    }
  };

  const toText = (value, joiner = ', ') => {
    if (!value) return '';
    if (Array.isArray(value)) {
      return value
        .map(entry => (entry == null ? '' : String(entry)))
        .filter(Boolean)
        .join(joiner);
    }
    return String(value);
  };

  const formatInfoLines = (lines, joiner = '\n') => {
    if (!Array.isArray(lines)) return '';
    const filtered = lines.filter(Boolean);
    return filtered.length ? filtered.join(joiner) : '';
  };

  const buildEmergencyInfoLines = (emergencyInfo) => {
    if (!emergencyInfo) return [];
    const lines = [];
    if (emergencyInfo.officePhone) lines.push(`Office phone: ${emergencyInfo.officePhone}`);
    if (emergencyInfo.nurseLocation) lines.push(`Nurse location: ${emergencyInfo.nurseLocation}`);
    if (emergencyInfo.nearestTeacher) lines.push(`Nearest teacher: ${emergencyInfo.nearestTeacher}`);
    if (emergencyInfo.fireDrillProcedure) lines.push(`Fire drill: ${emergencyInfo.fireDrillProcedure}`);
    if (emergencyInfo.lockdownProcedure) lines.push(`Lockdown: ${emergencyInfo.lockdownProcedure}`);
    return lines;
  };

  const buildClassroomInfoLines = (classroomInfo) => {
    if (!classroomInfo) return [];
    const lines = [];
    if (classroomInfo.attentionSignal) lines.push(`Attention signal: ${classroomInfo.attentionSignal}`);
    if (classroomInfo.bathroomPolicy) lines.push(`Bathroom policy: ${classroomInfo.bathroomPolicy}`);
    if (classroomInfo.transitionProcedures) lines.push(`Transitions: ${classroomInfo.transitionProcedures}`);
    if (classroomInfo.seatingChartLocation) lines.push(`Seating chart: ${classroomInfo.seatingChartLocation}`);
    if (classroomInfo.lineUpProcedure) lines.push(`Line up: ${classroomInfo.lineUpProcedure}`);
    if (classroomInfo.dismissalProcedure) lines.push(`Dismissal: ${classroomInfo.dismissalProcedure}`);
    return lines;
  };

  const buildStudentNotesLines = (studentNotes) => {
    if (!Array.isArray(studentNotes)) return [];
    return studentNotes
      .map(note => {
        if (!note?.description) return null;
        const label = note.type
          ? `${note.type.charAt(0).toUpperCase()}${note.type.slice(1)}`
          : 'Note';
        return `${label}: ${note.description}`;
      })
      .filter(Boolean);
  };

  const getEmergencyText = (plan) => {
    return plan.emergencyProcedures || formatInfoLines(buildEmergencyInfoLines(plan.emergencyInfo));
  };

  const getClassroomText = (plan) => {
    return plan.classroomNotes || formatInfoLines(buildClassroomInfoLines(plan.classroomInfo));
  };

  const getHelpfulText = (plan) => {
    return plan.helpfulStudents || formatInfoLines(buildStudentNotesLines(plan.studentNotes));
  };

  const getScheduleTime = (item) => {
    if (item.time) return item.time;
    const time = [item.startTime, item.endTime].filter(Boolean).join(' - ');
    return time || 'TBD';
  };

  const getScheduleTitle = (item) => item.activity || item.title || 'Activity';

  const getScheduleNotes = (item) => item.notes || item.description || '';

  const getActivityTitle = (activity) => activity.title || activity.name || 'Activity';

  const getActivityObjective = (activity) => (
    toText(activity.objective, '; ') || toText(activity.objectives, '; ')
  );

  const getActivityInstructions = (activity) => (
    toText(activity.instructions, '\n') || toText(activity.stepByStep, '\n') || activity.description
  );

  const getActivityMaterials = (activity) => toText(activity.materials, ', ');

  const getMaterialName = (mat) => mat.material || mat.item || 'Material';

  const getMaterialNotes = (mat) => {
    if (mat.notes) return mat.notes;
    const details = [];
    if (mat.quantity) details.push(`Qty: ${mat.quantity}`);
    if (Array.isArray(mat.alternatives) && mat.alternatives.length > 0) {
      details.push(`Alt: ${mat.alternatives.join(', ')}`);
    }
    return details.join(' | ');
  };

  const getBackupTitle = (backup) => backup.title || backup.name || 'Backup Activity';

  const getBackupDescription = (backup) => (
    toText(backup.description, '\n') || backup.whenToUse || toText(backup.instructions, '\n')
  );

  const getBackupMaterials = (backup) => toText(backup.materials, ', ');

  const handleCopyAll = async () => {
    if (!subPlan) return;

    const scheduleItems = Array.isArray(subPlan.schedule) ? subPlan.schedule : [];
    const activities = Array.isArray(subPlan.activities) ? subPlan.activities : [];
    const materials = Array.isArray(subPlan.materials) ? subPlan.materials : [];
    const backupActivities = Array.isArray(subPlan.backupActivities) ? subPlan.backupActivities : [];
    const emergencyText = getEmergencyText(subPlan);
    const classroomText = getClassroomText(subPlan);
    const helpfulText = getHelpfulText(subPlan);

    let text = `SUBSTITUTE TEACHER PLAN\n${'='.repeat(50)}\n\n`;
    text += `Title: ${subPlan.title}\n`;
    text += `Date: ${formatDate(subPlan.date)}\n`;
    if (subPlan.gradeLevel) text += `Grade Level: ${subPlan.gradeLevel}\n`;
    if (subPlan.subject) text += `Subject: ${subPlan.subject}\n`;
    text += `\n`;

    if (scheduleItems.length > 0) {
      text += `SCHEDULE\n${'-'.repeat(30)}\n`;
      scheduleItems.forEach(item => {
        text += `${getScheduleTime(item)} - ${getScheduleTitle(item)}`;
        if (item.duration) text += ` (${item.duration})`;
        text += `\n`;
        const notes = getScheduleNotes(item);
        if (notes) text += `   Notes: ${notes}\n`;
      });
      text += `\n`;
    }

    if (activities.length > 0) {
      text += `ACTIVITIES\n${'-'.repeat(30)}\n`;
      activities.forEach((activity, idx) => {
        text += `\nActivity ${idx + 1}: ${getActivityTitle(activity)}\n`;
        const objective = getActivityObjective(activity);
        const instructions = getActivityInstructions(activity);
        const materialsText = getActivityMaterials(activity);
        if (objective) text += `  Objective: ${objective}\n`;
        if (instructions) text += `  Instructions: ${instructions}\n`;
        if (materialsText) text += `  Materials: ${materialsText}\n`;
      });
      text += `\n`;
    }

    if (materials.length > 0) {
      text += `MATERIALS\n${'-'.repeat(30)}\n`;
      materials.forEach(mat => {
        text += `- ${getMaterialName(mat)}`;
        if (mat.location) text += ` (${mat.location})`;
        const notes = getMaterialNotes(mat);
        if (notes) text += ` - ${notes}`;
        text += `\n`;
      });
      text += `\n`;
    }

    if (backupActivities.length > 0) {
      text += `BACKUP ACTIVITIES (If Tech Fails)\n${'-'.repeat(30)}\n`;
      backupActivities.forEach((backup, idx) => {
        text += `\nBackup ${idx + 1}: ${getBackupTitle(backup)}\n`;
        const description = getBackupDescription(backup);
        const materialsText = getBackupMaterials(backup);
        if (description) text += `  ${description}\n`;
        if (materialsText) text += `  Materials: ${materialsText}\n`;
      });
      text += `\n`;
    }

    if (emergencyText) {
      text += `EMERGENCY PROCEDURES\n${'-'.repeat(30)}\n${emergencyText}\n\n`;
    }

    if (classroomText) {
      text += `CLASSROOM NOTES\n${'-'.repeat(30)}\n${classroomText}\n\n`;
    }

    if (helpfulText) {
      text += `HELPFUL STUDENTS\n${'-'.repeat(30)}\n${helpfulText}\n`;
    }

    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this sub plan?')) return;

    try {
      setDeleting(true);
      await teacherAPI.deleteSubPlan(id);
      navigate(buildPath('/teacher/sub-plans'));
    } catch (err) {
      setError(err.message || 'Failed to delete sub plan');
      setDeleting(false);
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return 'No date specified';
    return new Date(dateStr).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const headerActions = (
    <div className="flex items-center gap-3">
      <button
        onClick={handleCopyAll}
        className="teacher-btn-secondary flex items-center gap-2"
      >
        {copied ? <CheckCircle2 className="w-4 h-4 text-teacher-sage" /> : <Copy className="w-4 h-4" />}
        <span className="hidden sm:inline">{copied ? 'Copied!' : 'Copy All'}</span>
      </button>
      <button
        onClick={handleDelete}
        disabled={deleting}
        className="px-4 py-2 text-teacher-coral hover:bg-teacher-coral/10 rounded-xl transition-colors flex items-center gap-2"
      >
        {deleting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
      </button>
    </div>
  );

  if (loading) {
    return (
      <TeacherLayout title="Substitute Plan" subtitle="Loading...">
        <div className="flex flex-col items-center justify-center py-20">
          <Loader2 className="w-10 h-10 text-teacher-terracotta animate-spin mb-4" />
          <p className="text-teacher-inkLight">Loading sub plan...</p>
        </div>
      </TeacherLayout>
    );
  }

  if (error || !subPlan) {
    return (
      <TeacherLayout title="Substitute Plan" subtitle="Error">
        <div className="max-w-2xl mx-auto">
          <div className="teacher-card p-8 text-center">
            <AlertCircle className="w-12 h-12 text-teacher-coral mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-teacher-ink mb-2">
              {error || 'Sub plan not found'}
            </h2>
            <p className="text-teacher-inkLight mb-6">
              The substitute plan you're looking for could not be loaded.
            </p>
            <button
              onClick={() => navigate(buildPath('/teacher/sub-plans'))}
              className="teacher-btn-primary inline-flex items-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Sub Plans
            </button>
          </div>
        </div>
      </TeacherLayout>
    );
  }

  const scheduleItems = Array.isArray(subPlan.schedule) ? subPlan.schedule : [];
  const activities = Array.isArray(subPlan.activities) ? subPlan.activities : [];
  const materials = Array.isArray(subPlan.materials) ? subPlan.materials : [];
  const backupActivities = Array.isArray(subPlan.backupActivities) ? subPlan.backupActivities : [];
  const emergencyText = getEmergencyText(subPlan);
  const classroomText = getClassroomText(subPlan);
  const helpfulText = getHelpfulText(subPlan);

  return (
    <TeacherLayout
      title={subPlan.title || 'Substitute Plan'}
      subtitle={formatDate(subPlan.date)}
      headerActions={headerActions}
    >
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Back Button */}
        <button
          onClick={() => navigate(buildPath('/teacher/sub-plans'))}
          className="flex items-center gap-2 text-teacher-inkLight hover:text-teacher-ink transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Sub Plans
        </button>

        {/* Header Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="teacher-card overflow-hidden"
        >
          <div className="bg-gradient-to-r from-teacher-terracotta to-teacher-gold p-6 text-white">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-xl bg-white/20 flex items-center justify-center">
                <FileText className="w-7 h-7" />
              </div>
              <div>
                <h2 className="text-2xl font-bold">{subPlan.title}</h2>
                <div className="flex flex-wrap items-center gap-4 mt-2 text-white/80">
                  <span className="flex items-center gap-1.5">
                    <Calendar className="w-4 h-4" />
                    {formatDate(subPlan.date)}
                  </span>
                  {subPlan.gradeLevel && (
                    <span className="flex items-center gap-1.5">
                      <GraduationCap className="w-4 h-4" />
                      Grade {subPlan.gradeLevel}
                    </span>
                  )}
                  {subPlan.subject && (
                    <span className="flex items-center gap-1.5">
                      <BookOpen className="w-4 h-4" />
                      {subPlan.subject}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Schedule Section */}
        {scheduleItems.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="teacher-card p-6"
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold text-teacher-ink flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-teacher-terracotta/10 flex items-center justify-center">
                  <Clock className="w-5 h-5 text-teacher-terracotta" />
                </div>
                Daily Schedule
              </h3>
            </div>

            <div className="space-y-3">
              {scheduleItems.map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-4 p-4 bg-gradient-to-r from-teacher-paper to-teacher-chalk/30 rounded-xl border border-teacher-ink/5"
                >
                  <div className="w-20 flex-shrink-0">
                    <span className="font-semibold text-teacher-terracotta">{getScheduleTime(item)}</span>
                    {item.duration && (
                      <span className="block text-xs text-teacher-inkLight mt-1">{item.duration}</span>
                    )}
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-teacher-ink">{getScheduleTitle(item)}</p>
                    {getScheduleNotes(item) && (
                      <p className="text-sm text-teacher-inkLight mt-1">{getScheduleNotes(item)}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Activities Section */}
        {activities.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="teacher-card p-6"
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold text-teacher-ink flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-teacher-gold/10 flex items-center justify-center">
                  <Target className="w-5 h-5 text-teacher-gold" />
                </div>
                Activities
              </h3>
              <span className="text-sm text-teacher-inkLight">
                {activities.length} activities
              </span>
            </div>

            <div className="space-y-4">
              {activities.map((activity, idx) => {
                const objective = getActivityObjective(activity);
                const instructions = getActivityInstructions(activity);
                const materialsText = getActivityMaterials(activity);
                return (
                  <div
                    key={idx}
                    className="p-5 bg-gradient-to-br from-teacher-paper to-teacher-chalk/30 rounded-xl border border-teacher-ink/5"
                  >
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-8 h-8 rounded-lg bg-teacher-gold text-white flex items-center justify-center font-semibold text-sm">
                        {idx + 1}
                      </div>
                      <h4 className="font-semibold text-teacher-ink text-lg">{getActivityTitle(activity)}</h4>
                    </div>

                    {objective && (
                      <div className="mb-3 p-3 bg-teacher-plum/5 rounded-lg border-l-4 border-teacher-plum">
                        <span className="text-xs text-teacher-plum uppercase tracking-wider block mb-1">Objective</span>
                        <p className="text-teacher-ink">{objective}</p>
                      </div>
                    )}

                    {instructions && (
                      <div className="mb-3">
                        <span className="text-xs text-teacher-inkLight uppercase tracking-wider block mb-1">Instructions</span>
                        <p className="text-teacher-ink whitespace-pre-wrap">{instructions}</p>
                      </div>
                    )}

                    {materialsText && (
                      <div className="p-3 bg-white rounded-lg">
                        <span className="text-xs text-teacher-inkLight uppercase tracking-wider block mb-1">Materials Needed</span>
                        <p className="text-teacher-ink">{materialsText}</p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}

        {/* Materials Section */}
        {materials.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="teacher-card p-6"
          >
            <h3 className="text-xl font-semibold text-teacher-ink flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-teacher-sage/10 flex items-center justify-center">
                <Package className="w-5 h-5 text-teacher-sage" />
              </div>
              Materials & Locations
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {materials.map((mat, idx) => {
                const notes = getMaterialNotes(mat);
                return (
                  <div
                    key={idx}
                    className="flex items-start gap-3 p-4 bg-teacher-sage/5 rounded-xl border border-teacher-sage/20"
                  >
                    <CheckCircle2 className="w-5 h-5 text-teacher-sage flex-shrink-0 mt-0.5" />
                    <div>
                      <span className="font-medium text-teacher-ink block">{getMaterialName(mat)}</span>
                      {mat.location && (
                        <span className="text-sm text-teacher-inkLight flex items-center gap-1 mt-1">
                          <MapPin className="w-3 h-3" />
                          {mat.location}
                        </span>
                      )}
                      {notes && (
                        <span className="text-sm text-teacher-inkLight block mt-1">{notes}</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}

        {/* Backup Activities Section */}
        {backupActivities.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="teacher-card p-6"
          >
            <h3 className="text-xl font-semibold text-teacher-ink flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-teacher-coral/10 flex items-center justify-center">
                <Zap className="w-5 h-5 text-teacher-coral" />
              </div>
              Backup Activities
              <span className="text-sm font-normal text-teacher-inkLight">(If Technology Fails)</span>
            </h3>

            <div className="space-y-4">
              {backupActivities.map((backup, idx) => {
                const description = getBackupDescription(backup);
                const materialsText = getBackupMaterials(backup);
                return (
                  <div
                    key={idx}
                    className="p-4 bg-teacher-coral/5 rounded-xl border border-teacher-coral/20"
                  >
                    <div className="flex items-center gap-3 mb-2">
                      <AlertTriangle className="w-5 h-5 text-teacher-coral" />
                      <h4 className="font-semibold text-teacher-ink">{getBackupTitle(backup)}</h4>
                    </div>
                    {description && (
                      <p className="text-teacher-ink ml-8">{description}</p>
                    )}
                    {materialsText && (
                      <p className="text-sm text-teacher-inkLight ml-8 mt-2">
                        <strong>Materials:</strong> {materialsText}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}

        {/* Important Notes Section */}
        {(emergencyText || classroomText || helpfulText) && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="teacher-card p-6"
          >
            <h3 className="text-xl font-semibold text-teacher-ink flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-teacher-plum/10 flex items-center justify-center">
                <Lightbulb className="w-5 h-5 text-teacher-plum" />
              </div>
              Important Notes
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {emergencyText && (
                <div className="p-4 bg-teacher-coral/5 rounded-xl border border-teacher-coral/20">
                  <h4 className="font-medium text-teacher-coral mb-2 flex items-center gap-2">
                    <Bell className="w-4 h-4" />
                    Emergency Procedures
                  </h4>
                  <p className="text-sm text-teacher-ink whitespace-pre-wrap">
                    {emergencyText}
                  </p>
                </div>
              )}

              {classroomText && (
                <div className="p-4 bg-teacher-gold/5 rounded-xl border border-teacher-gold/20">
                  <h4 className="font-medium text-teacher-gold mb-2 flex items-center gap-2">
                    <MapPin className="w-4 h-4" />
                    Classroom Notes
                  </h4>
                  <p className="text-sm text-teacher-ink whitespace-pre-wrap">
                    {classroomText}
                  </p>
                </div>
              )}

              {helpfulText && (
                <div className="p-4 bg-teacher-sage/5 rounded-xl border border-teacher-sage/20 md:col-span-2">
                  <h4 className="font-medium text-teacher-sage mb-2 flex items-center gap-2">
                    <Users className="w-4 h-4" />
                    Helpful Students
                  </h4>
                  <p className="text-sm text-teacher-ink whitespace-pre-wrap">
                    {helpfulText}
                  </p>
                </div>
              )}
            </div>
          </motion.div>
        )}

        {/* Footer Actions */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="flex items-center justify-between pt-4"
        >
          <button
            onClick={() => navigate(buildPath('/teacher/sub-plans'))}
            className="text-teacher-inkLight hover:text-teacher-ink transition-colors flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to all sub plans
          </button>
          <div className="flex items-center gap-3">
            <button
              onClick={handleCopyAll}
              className="teacher-btn-secondary flex items-center gap-2"
            >
              {copied ? <CheckCircle2 className="w-4 h-4 text-teacher-sage" /> : <Copy className="w-4 h-4" />}
              {copied ? 'Copied!' : 'Copy All Content'}
            </button>
          </div>
        </motion.div>
      </div>
    </TeacherLayout>
  );
};

export default SubPlanDetailPage;
