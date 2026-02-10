import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Loader2, Save, Plus, Trash2, Calendar } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { agentAPI } from '../../../services/api/agentAPI';
import { useLocalizedPath } from '../../../hooks/useLocalizedPath';

const DAYS = [
  { value: 'SUNDAY', label: 'Sunday' },
  { value: 'MONDAY', label: 'Monday' },
  { value: 'TUESDAY', label: 'Tuesday' },
  { value: 'WEDNESDAY', label: 'Wednesday' },
  { value: 'THURSDAY', label: 'Thursday' },
  { value: 'FRIDAY', label: 'Friday' },
  { value: 'SATURDAY', label: 'Saturday' },
];

function toLines(value) {
  if (!value) return '';
  if (Array.isArray(value)) return value.filter(Boolean).join('\n');
  return String(value);
}

function parseLines(value) {
  if (!value) return [];
  return String(value)
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean);
}

const AgentSettingsPanel = () => {
  const { t } = useTranslation('teacher');
  const navigate = useNavigate();
  const { buildPath } = useLocalizedPath();
  const [loading, setLoading] = useState(true);
  const [savingIdentity, setSavingIdentity] = useState(false);
  const [savingSchedule, setSavingSchedule] = useState(false);
  const [error, setError] = useState(null);

  const [agent, setAgent] = useState(null);
  const [classrooms, setClassrooms] = useState([]);
  const [curriculumStates, setCurriculumStates] = useState([]);

  const [identityForm, setIdentityForm] = useState({
    schoolName: '',
    schoolType: '',
    gradesTaught: '',
    subjectsTaught: '',
    curriculumType: '',
    yearsExperience: '',
    teachingPhilosophy: '',
    agentTone: '',
  });

  const [scheduleForm, setScheduleForm] = useState({
    preferredPlanningDay: '',
    preferredDeliveryTime: '',
    timezone: '',
  });

  const [classroomDrafts, setClassroomDrafts] = useState({});
  const [classroomJsonError, setClassroomJsonError] = useState({});

  const [currDrafts, setCurrDrafts] = useState({});

  const subjectsInAgent = useMemo(() => {
    const fromStates = curriculumStates.map((s) => s.subject).filter(Boolean);
    const fromAgent = (agent?.subjectsTaught || []).filter(Boolean);
    return Array.from(new Set([...fromAgent, ...fromStates]));
  }, [agent?.subjectsTaught, curriculumStates]);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const [agentRes, classroomsRes, currRes, schedRes] = await Promise.allSettled([
          agentAPI.getAgent(),
          agentAPI.getClassrooms(),
          agentAPI.getCurriculumStates(),
          agentAPI.getScheduling(),
        ]);

        const nextAgent = agentRes.status === 'fulfilled' ? agentRes.value?.agent : null;
        setAgent(nextAgent || null);

        setClassrooms(classroomsRes.status === 'fulfilled' ? classroomsRes.value?.classrooms || [] : []);
        setCurriculumStates(currRes.status === 'fulfilled' ? currRes.value?.curriculumStates || [] : []);

        const sched = schedRes.status === 'fulfilled' ? schedRes.value : null;
        const tz = sched?.timezone || nextAgent?.timezone || 'America/New_York';
        const dayRaw = sched?.preferredPlanningDay || nextAgent?.preferredPlanningDay || '';
        const day = dayRaw ? String(dayRaw).toUpperCase() : '';
        setScheduleForm({
          preferredPlanningDay: day,
          preferredDeliveryTime: sched?.preferredDeliveryTime || nextAgent?.preferredDeliveryTime || '',
          timezone: tz,
        });

        setIdentityForm({
          schoolName: nextAgent?.schoolName || '',
          schoolType: nextAgent?.schoolType || '',
          gradesTaught: Array.isArray(nextAgent?.gradesTaught) ? nextAgent.gradesTaught.join(', ') : '',
          subjectsTaught: Array.isArray(nextAgent?.subjectsTaught) ? nextAgent.subjectsTaught.join(', ') : '',
          curriculumType: nextAgent?.curriculumType || '',
          yearsExperience: nextAgent?.yearsExperience != null ? String(nextAgent.yearsExperience) : '',
          teachingPhilosophy: nextAgent?.teachingPhilosophy || '',
          agentTone: nextAgent?.agentTone || '',
        });

        // Initialize curriculum drafts
        const nextDrafts = {};
        const states = currRes.status === 'fulfilled' ? currRes.value?.curriculumStates || [] : [];
        for (const st of states) {
          const tp = st.topicProgress && typeof st.topicProgress === 'object' ? st.topicProgress : {};
          nextDrafts[st.subject] = {
            currentWeek: st.currentWeek || 1,
            standardsTaught: Array.isArray(st.standardsTaught) ? st.standardsTaught.join('\n') : '',
            currentTopic: typeof tp.currentTopic === 'string' ? tp.currentTopic : '',
            coveredTopics: toLines(tp.coveredTopics),
            upNextTopics: toLines(tp.upNextTopics),
          };
        }
        setCurrDrafts(nextDrafts);
      } catch (e) {
        setError(e?.message || 'Failed to load AI Assistant settings');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleSaveIdentity = async () => {
    setSavingIdentity(true);
    setError(null);
    try {
      const years = identityForm.yearsExperience.trim();
      const payload = {
        schoolName: identityForm.schoolName.trim() || undefined,
        schoolType: identityForm.schoolType.trim() || undefined,
        gradesTaught: parseLines(identityForm.gradesTaught.replace(/,/g, '\n')),
        subjectsTaught: identityForm.subjectsTaught
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        curriculumType: identityForm.curriculumType.trim() || undefined,
        yearsExperience: years ? Number(years) : undefined,
        teachingPhilosophy: identityForm.teachingPhilosophy.trim() || undefined,
        agentTone: identityForm.agentTone.trim() || undefined,
      };

      const res = await agentAPI.updateIdentity(payload);
      setAgent(res?.agent || agent);
    } catch (e) {
      setError(e?.message || 'Failed to save');
    } finally {
      setSavingIdentity(false);
    }
  };

  const handleSaveSchedule = async () => {
    setSavingSchedule(true);
    setError(null);
    try {
      const payload = {
        preferredPlanningDay: scheduleForm.preferredPlanningDay || undefined,
        preferredDeliveryTime: scheduleForm.preferredDeliveryTime || undefined,
        timezone: scheduleForm.timezone || undefined,
      };
      await agentAPI.updateScheduling(payload);
    } catch (e) {
      setError(e?.message || 'Failed to save schedule');
    } finally {
      setSavingSchedule(false);
    }
  };

  const handleClassroomChange = (id, patch) => {
    setClassroomDrafts((prev) => ({ ...prev, [id]: { ...(prev[id] || {}), ...patch } }));
  };

  const getClassroomDraft = (c) => classroomDrafts[c.id] || c;

  const handleSaveClassroom = async (id) => {
    setError(null);
    const draft = classroomDrafts[id];
    if (!draft) return;

    // Optional JSON parsing for groups/schedule/resources if the user edited them as strings.
    const parseJsonField = (key) => {
      const val = draft[key];
      if (val == null || typeof val !== 'string') return val;
      const trimmed = val.trim();
      if (!trimmed) return undefined;
      try {
        setClassroomJsonError((p) => ({ ...p, [id]: { ...(p[id] || {}), [key]: null } }));
        return JSON.parse(trimmed);
      } catch (e) {
        setClassroomJsonError((p) => ({ ...p, [id]: { ...(p[id] || {}), [key]: 'Invalid JSON' } }));
        throw e;
      }
    };

    try {
      const payload = {
        name: draft.name,
        gradeLevel: draft.gradeLevel || undefined,
        subject: draft.subject || undefined,
        studentCount: draft.studentCount != null && draft.studentCount !== '' ? Number(draft.studentCount) : undefined,
        studentGroups: parseJsonField('studentGroups'),
        schedule: parseJsonField('schedule'),
        resources: parseJsonField('resources'),
      };
      const res = await agentAPI.updateClassroom(id, payload);
      const updated = res?.classroom;
      if (updated) {
        setClassrooms((prev) => prev.map((c) => (c.id === id ? updated : c)));
        setClassroomDrafts((prev) => {
          const next = { ...prev };
          delete next[id];
          return next;
        });
      }
    } catch {
      // Error already surfaced; keep drafts.
      setError(t('settings.assistant.classrooms.saveError', 'Could not save classroom. Fix errors and try again.'));
    }
  };

  const handleAddClassroom = async () => {
    setError(null);
    try {
      const res = await agentAPI.addClassroom({
        name: 'My Classroom',
        studentCount: 0,
      });
      const created = res?.classroom;
      if (created) setClassrooms((prev) => [...prev, created]);
    } catch (e) {
      setError(e?.message || 'Failed to add classroom');
    }
  };

  const handleDeleteClassroom = async (id) => {
    setError(null);
    try {
      await agentAPI.deleteClassroom(id);
      setClassrooms((prev) => prev.filter((c) => c.id !== id));
    } catch (e) {
      setError(e?.message || 'Failed to delete classroom');
    }
  };

  const handleSaveCurriculum = async (subject) => {
    setError(null);
    const d = currDrafts[subject];
    if (!d) return;
    try {
      const payload = {
        currentWeek: Number(d.currentWeek) || 1,
        standardsTaught: parseLines(d.standardsTaught),
        topicProgress: {
          currentTopic: d.currentTopic?.trim() || undefined,
          coveredTopics: parseLines(d.coveredTopics),
          upNextTopics: parseLines(d.upNextTopics),
        },
      };
      await agentAPI.updateCurriculum(subject, payload);
    } catch (e) {
      setError(e?.message || 'Failed to save curriculum');
    }
  };

  const startOnboarding = async (fromStep) => {
    setError(null);
    try {
      await agentAPI.resetOnboarding({ fromStep });
      navigate(buildPath('/teacher/agent/setup'));
    } catch (e) {
      setError(e?.message || 'Failed to start onboarding');
    }
  };

  if (loading) {
    return (
      <div className="teacher-card p-6 flex items-center justify-center">
        <Loader2 className="w-6 h-6 text-teacher-chalk animate-spin" />
      </div>
    );
  }

  if (!agent) {
    return (
      <div className="teacher-card p-6">
        <h3 className="text-lg font-semibold text-teacher-ink mb-1">
          {t('settings.assistant.title', 'AI Assistant')}
        </h3>
        <p className="text-sm text-teacher-inkLight">
          {t('settings.assistant.noAgent', 'Your AI Assistant profile is not set up yet. Complete onboarding to personalize weekly planning and content.')}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {error && (
        <div className="teacher-card p-4 border border-teacher-coral/20 bg-teacher-coral/5 text-teacher-coral text-sm">
          {error}
        </div>
      )}

      {/* Re-run onboarding */}
      <div className="teacher-card p-6">
        <h3 className="text-lg font-semibold text-teacher-ink mb-1">
          {t('settings.assistantSettings.onboardingReset.title', 'Re-run Onboarding')}
        </h3>
        <p className="text-sm text-teacher-inkLight mb-4">
          {t(
            'settings.assistantSettings.onboardingReset.subtitle',
            'Use this if you want Ollie to re-learn your setup through the guided chat. Your existing data is kept unless you change it.'
          )}
        </p>
        <div className="flex flex-col sm:flex-row gap-2">
          <button
            onClick={() => startOnboarding('curriculum')}
            className="px-4 py-2 rounded-xl bg-teacher-chalk text-white text-sm font-medium hover:bg-teacher-chalkLight transition-colors flex items-center justify-center"
          >
            {t('settings.assistantSettings.onboardingReset.curriculumOnly', 'Update curriculum topics (Recommended)')}
          </button>
          <button
            onClick={() => startOnboarding('identity')}
            className="px-4 py-2 rounded-xl bg-white border border-teacher-ink/10 text-teacher-ink text-sm font-medium hover:bg-teacher-paper transition-colors flex items-center justify-center"
          >
            {t('settings.assistantSettings.onboardingReset.fullRestart', 'Restart full onboarding')}
          </button>
        </div>
        <div className="text-xs text-teacher-inkLight mt-3">
          {t(
            'settings.assistantSettings.onboardingReset.note',
            'Note: Chat will redirect to onboarding until you confirm the summary.'
          )}
        </div>
      </div>

      {/* Weekly planning schedule */}
      <div className="teacher-card p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-teacher-chalk to-teacher-chalkLight flex items-center justify-center text-white">
            <Calendar className="w-6 h-6" />
          </div>
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-teacher-ink">
              {t('settings.assistant.weeklyPlanning.title', 'Weekly Planning')}
            </h3>
            <p className="text-sm text-teacher-inkLight">
              {t('settings.assistant.weeklyPlanning.subtitle', 'Set when your weekly prep should be generated automatically. You can still trigger “Plan my week” from chat anytime.')}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-teacher-inkLight mb-1.5">
              {t('settings.assistant.weeklyPlanning.day', 'Planning day')}
            </label>
            <select
              value={scheduleForm.preferredPlanningDay}
              onChange={(e) => setScheduleForm((p) => ({ ...p, preferredPlanningDay: e.target.value }))}
              className="w-full px-4 py-2.5 border border-teacher-ink/10 rounded-xl text-sm bg-white focus:outline-none focus:border-teacher-chalk focus:ring-2 focus:ring-teacher-chalk/10 transition-all"
            >
              <option value="">{t('settings.assistant.weeklyPlanning.dayPlaceholder', 'Not set')}</option>
              {DAYS.map((d) => (
                <option key={d.value} value={d.value}>{d.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-teacher-inkLight mb-1.5">
              {t('settings.assistant.weeklyPlanning.time', 'Delivery time')}
            </label>
            <input
              type="time"
              value={scheduleForm.preferredDeliveryTime || ''}
              onChange={(e) => setScheduleForm((p) => ({ ...p, preferredDeliveryTime: e.target.value }))}
              className="w-full px-4 py-2.5 border border-teacher-ink/10 rounded-xl text-sm bg-white focus:outline-none focus:border-teacher-chalk focus:ring-2 focus:ring-teacher-chalk/10 transition-all"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-teacher-inkLight mb-1.5">
              {t('settings.assistant.weeklyPlanning.timezone', 'Timezone')}
            </label>
            <input
              type="text"
              value={scheduleForm.timezone}
              onChange={(e) => setScheduleForm((p) => ({ ...p, timezone: e.target.value }))}
              placeholder="America/New_York"
              className="w-full px-4 py-2.5 border border-teacher-ink/10 rounded-xl text-sm focus:outline-none focus:border-teacher-chalk focus:ring-2 focus:ring-teacher-chalk/10 transition-all"
            />
          </div>
        </div>

        <button
          onClick={handleSaveSchedule}
          disabled={savingSchedule}
          className="mt-4 w-full sm:w-auto px-6 py-2.5 bg-teacher-chalk text-white font-medium rounded-xl hover:bg-teacher-chalkLight disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 transition-colors"
        >
          {savingSchedule ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          {t('settings.assistant.save', 'Save')}
        </button>
      </div>

      {/* Identity */}
      <div className="teacher-card p-6">
        <h3 className="text-lg font-semibold text-teacher-ink mb-1">
          {t('settings.assistant.identity.title', 'About You (Assistant Memory)')}
        </h3>
        <p className="text-sm text-teacher-inkLight mb-4">
          {t('settings.assistant.identity.subtitle', 'This is what Ollie uses to personalize chat and weekly planning.')}
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-teacher-inkLight mb-1.5">
              {t('settings.assistant.identity.schoolName', 'School name')}
            </label>
            <input
              type="text"
              value={identityForm.schoolName}
              onChange={(e) => setIdentityForm((p) => ({ ...p, schoolName: e.target.value }))}
              className="w-full px-4 py-2.5 border border-teacher-ink/10 rounded-xl text-sm focus:outline-none focus:border-teacher-chalk focus:ring-2 focus:ring-teacher-chalk/10 transition-all"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-teacher-inkLight mb-1.5">
              {t('settings.assistant.identity.schoolType', 'School type')}
            </label>
            <input
              type="text"
              value={identityForm.schoolType}
              onChange={(e) => setIdentityForm((p) => ({ ...p, schoolType: e.target.value }))}
              placeholder={t('settings.assistant.identity.schoolTypePlaceholder', 'public, private, charter, homeschool')}
              className="w-full px-4 py-2.5 border border-teacher-ink/10 rounded-xl text-sm focus:outline-none focus:border-teacher-chalk focus:ring-2 focus:ring-teacher-chalk/10 transition-all"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-teacher-inkLight mb-1.5">
              {t('settings.assistant.identity.grades', 'Grades taught')}
            </label>
            <input
              type="text"
              value={identityForm.gradesTaught}
              onChange={(e) => setIdentityForm((p) => ({ ...p, gradesTaught: e.target.value }))}
              placeholder={t('settings.assistant.identity.gradesPlaceholder', 'e.g. 3rd, 4th or Year 5')}
              className="w-full px-4 py-2.5 border border-teacher-ink/10 rounded-xl text-sm focus:outline-none focus:border-teacher-chalk focus:ring-2 focus:ring-teacher-chalk/10 transition-all"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-teacher-inkLight mb-1.5">
              {t('settings.assistant.identity.subjects', 'Subjects taught')}
            </label>
            <input
              type="text"
              value={identityForm.subjectsTaught}
              onChange={(e) => setIdentityForm((p) => ({ ...p, subjectsTaught: e.target.value }))}
              placeholder={t('settings.assistant.identity.subjectsPlaceholder', 'Comma-separated, e.g. MATH, ENGLISH')}
              className="w-full px-4 py-2.5 border border-teacher-ink/10 rounded-xl text-sm focus:outline-none focus:border-teacher-chalk focus:ring-2 focus:ring-teacher-chalk/10 transition-all"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-teacher-inkLight mb-1.5">
              {t('settings.assistant.identity.curriculumType', 'Curriculum framework')}
            </label>
            <input
              type="text"
              value={identityForm.curriculumType}
              onChange={(e) => setIdentityForm((p) => ({ ...p, curriculumType: e.target.value }))}
              placeholder={t('settings.assistant.identity.curriculumTypePlaceholder', 'AMERICAN, BRITISH, IB, ...')}
              className="w-full px-4 py-2.5 border border-teacher-ink/10 rounded-xl text-sm focus:outline-none focus:border-teacher-chalk focus:ring-2 focus:ring-teacher-chalk/10 transition-all"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-teacher-inkLight mb-1.5">
              {t('settings.assistant.identity.yearsExperience', 'Years experience')}
            </label>
            <input
              type="number"
              min="0"
              max="50"
              value={identityForm.yearsExperience}
              onChange={(e) => setIdentityForm((p) => ({ ...p, yearsExperience: e.target.value }))}
              className="w-full px-4 py-2.5 border border-teacher-ink/10 rounded-xl text-sm focus:outline-none focus:border-teacher-chalk focus:ring-2 focus:ring-teacher-chalk/10 transition-all"
            />
          </div>
        </div>

        <div className="mt-4">
          <label className="block text-sm font-medium text-teacher-inkLight mb-1.5">
            {t('settings.assistant.identity.teachingPhilosophy', 'Teaching philosophy / preferences')}
          </label>
          <textarea
            rows={4}
            value={identityForm.teachingPhilosophy}
            onChange={(e) => setIdentityForm((p) => ({ ...p, teachingPhilosophy: e.target.value }))}
            className="w-full px-4 py-2.5 border border-teacher-ink/10 rounded-xl text-sm focus:outline-none focus:border-teacher-chalk focus:ring-2 focus:ring-teacher-chalk/10 transition-all"
          />
        </div>

        <button
          onClick={handleSaveIdentity}
          disabled={savingIdentity}
          className="mt-4 w-full sm:w-auto px-6 py-2.5 bg-teacher-chalk text-white font-medium rounded-xl hover:bg-teacher-chalkLight disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 transition-colors"
        >
          {savingIdentity ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          {t('settings.assistant.save', 'Save')}
        </button>
      </div>

      {/* Classrooms */}
      <div className="teacher-card p-6">
        <div className="flex items-center justify-between gap-3 mb-4">
          <div>
            <h3 className="text-lg font-semibold text-teacher-ink mb-1">
              {t('settings.assistant.classrooms.title', 'Classrooms')}
            </h3>
            <p className="text-sm text-teacher-inkLight">
              {t('settings.assistant.classrooms.subtitle', 'Used for differentiation (groups) and weekly planning.')}
            </p>
          </div>
          <button
            onClick={handleAddClassroom}
            className="px-3 py-2 rounded-xl bg-white border border-teacher-ink/10 text-teacher-ink hover:bg-teacher-paper transition-all flex items-center gap-2 text-sm font-medium"
          >
            <Plus className="w-4 h-4" />
            {t('settings.assistant.classrooms.add', 'Add')}
          </button>
        </div>

        <div className="space-y-4">
          {classrooms.map((c) => {
            const d = getClassroomDraft(c);
            const jsonErr = classroomJsonError[c.id] || {};
            const editedJson = (k) => typeof classroomDrafts?.[c.id]?.[k] === 'string';

            return (
              <div key={c.id} className="p-4 rounded-2xl border border-teacher-ink/10 bg-teacher-paper/40">
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-teacher-inkLight mb-1">Name</label>
                    <input
                      type="text"
                      value={d.name || ''}
                      onChange={(e) => handleClassroomChange(c.id, { name: e.target.value })}
                      className="w-full px-3 py-2 border border-teacher-ink/10 rounded-xl text-sm bg-white focus:outline-none focus:border-teacher-chalk"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-teacher-inkLight mb-1">Grade</label>
                    <input
                      type="text"
                      value={d.gradeLevel || ''}
                      onChange={(e) => handleClassroomChange(c.id, { gradeLevel: e.target.value })}
                      className="w-full px-3 py-2 border border-teacher-ink/10 rounded-xl text-sm bg-white focus:outline-none focus:border-teacher-chalk"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-teacher-inkLight mb-1">Students</label>
                    <input
                      type="number"
                      min="0"
                      max="200"
                      value={d.studentCount ?? ''}
                      onChange={(e) => handleClassroomChange(c.id, { studentCount: e.target.value })}
                      className="w-full px-3 py-2 border border-teacher-ink/10 rounded-xl text-sm bg-white focus:outline-none focus:border-teacher-chalk"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-3">
                  <div>
                    <label className="block text-xs font-medium text-teacher-inkLight mb-1">Subject (optional)</label>
                    <input
                      type="text"
                      value={d.subject || ''}
                      onChange={(e) => handleClassroomChange(c.id, { subject: e.target.value })}
                      placeholder="MATH"
                      className="w-full px-3 py-2 border border-teacher-ink/10 rounded-xl text-sm bg-white focus:outline-none focus:border-teacher-chalk"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-teacher-inkLight mb-1">
                      Student groups (advanced JSON, optional)
                    </label>
                    <textarea
                      rows={2}
                      value={
                        editedJson('studentGroups')
                          ? d.studentGroups
                          : JSON.stringify(d.studentGroups ?? [], null, 2)
                      }
                      onChange={(e) => handleClassroomChange(c.id, { studentGroups: e.target.value })}
                      className="w-full px-3 py-2 border border-teacher-ink/10 rounded-xl text-xs font-mono bg-white focus:outline-none focus:border-teacher-chalk"
                    />
                    {jsonErr.studentGroups && (
                      <div className="text-xs text-teacher-coral mt-1">{jsonErr.studentGroups}</div>
                    )}
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-2 mt-3">
                  <button
                    onClick={() => handleSaveClassroom(c.id)}
                    className="px-4 py-2 rounded-xl bg-teacher-chalk text-white text-sm font-medium hover:bg-teacher-chalkLight transition-colors flex items-center justify-center gap-2"
                  >
                    <Save className="w-4 h-4" />
                    Save classroom
                  </button>
                  <button
                    onClick={() => handleDeleteClassroom(c.id)}
                    className="px-4 py-2 rounded-xl bg-white border border-teacher-ink/10 text-teacher-coral text-sm font-medium hover:bg-teacher-paper transition-colors flex items-center justify-center gap-2"
                  >
                    <Trash2 className="w-4 h-4" />
                    Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Curriculum */}
      <div className="teacher-card p-6">
        <h3 className="text-lg font-semibold text-teacher-ink mb-1">
          {t('settings.assistant.curriculum.title', 'Curriculum Progress (Topics)')}
        </h3>
        <p className="text-sm text-teacher-inkLight mb-4">
          {t('settings.assistant.curriculum.subtitle', 'This helps Ollie avoid repeating questions and improves weekly planning.')}
        </p>

        {subjectsInAgent.length === 0 ? (
          <div className="text-sm text-teacher-inkLight">
            {t('settings.assistant.curriculum.none', 'No subjects found yet. Complete onboarding or add subjects in “About You.”')}
          </div>
        ) : (
          <div className="space-y-4">
            {subjectsInAgent.map((subj) => {
              const d = currDrafts[subj] || {
                currentWeek: 1,
                standardsTaught: '',
                currentTopic: '',
                coveredTopics: '',
                upNextTopics: '',
              };

              return (
                <div key={subj} className="p-4 rounded-2xl border border-teacher-ink/10 bg-teacher-paper/40">
                  <div className="flex items-center justify-between gap-3 mb-3">
                    <div className="font-semibold text-teacher-ink">{subj}</div>
                    <button
                      onClick={() => handleSaveCurriculum(subj)}
                      className="px-4 py-2 rounded-xl bg-teacher-chalk text-white text-sm font-medium hover:bg-teacher-chalkLight transition-colors flex items-center justify-center gap-2"
                    >
                      <Save className="w-4 h-4" />
                      Save
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-teacher-inkLight mb-1">
                        Current week
                      </label>
                      <input
                        type="number"
                        min="1"
                        value={d.currentWeek}
                        onChange={(e) => setCurrDrafts((p) => ({ ...p, [subj]: { ...d, currentWeek: e.target.value } }))}
                        className="w-full px-3 py-2 border border-teacher-ink/10 rounded-xl text-sm bg-white focus:outline-none focus:border-teacher-chalk"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-medium text-teacher-inkLight mb-1">
                        Current topic / unit
                      </label>
                      <input
                        type="text"
                        value={d.currentTopic}
                        onChange={(e) => setCurrDrafts((p) => ({ ...p, [subj]: { ...d, currentTopic: e.target.value } }))}
                        className="w-full px-3 py-2 border border-teacher-ink/10 rounded-xl text-sm bg-white focus:outline-none focus:border-teacher-chalk"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3">
                    <div>
                      <label className="block text-xs font-medium text-teacher-inkLight mb-1">Covered topics (one per line)</label>
                      <textarea
                        rows={4}
                        value={d.coveredTopics}
                        onChange={(e) => setCurrDrafts((p) => ({ ...p, [subj]: { ...d, coveredTopics: e.target.value } }))}
                        className="w-full px-3 py-2 border border-teacher-ink/10 rounded-xl text-sm bg-white focus:outline-none focus:border-teacher-chalk"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-teacher-inkLight mb-1">Up next (one per line)</label>
                      <textarea
                        rows={4}
                        value={d.upNextTopics}
                        onChange={(e) => setCurrDrafts((p) => ({ ...p, [subj]: { ...d, upNextTopics: e.target.value } }))}
                        className="w-full px-3 py-2 border border-teacher-ink/10 rounded-xl text-sm bg-white focus:outline-none focus:border-teacher-chalk"
                      />
                    </div>
                  </div>

                  <div className="mt-3">
                    <label className="block text-xs font-medium text-teacher-inkLight mb-1">
                      Standards taught (optional, one per line)
                    </label>
                    <textarea
                      rows={3}
                      value={d.standardsTaught}
                      onChange={(e) => setCurrDrafts((p) => ({ ...p, [subj]: { ...d, standardsTaught: e.target.value } }))}
                      className="w-full px-3 py-2 border border-teacher-ink/10 rounded-xl text-xs font-mono bg-white focus:outline-none focus:border-teacher-chalk"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default AgentSettingsPanel;
