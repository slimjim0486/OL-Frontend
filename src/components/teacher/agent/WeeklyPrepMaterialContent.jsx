import { useMemo } from 'react';
import { FileText } from 'lucide-react';
import AgentMarkdown from './AgentMarkdown';

const isObj = (v) => Boolean(v) && typeof v === 'object' && !Array.isArray(v);

const asArr = (v) => (Array.isArray(v) ? v : []);

const asText = (v) => {
  if (v == null) return '';
  if (typeof v === 'string') return v;
  if (typeof v === 'number' || typeof v === 'boolean') return String(v);
  if (Array.isArray(v)) return v.map(asText).filter(Boolean).join('\n');
  return '';
};

const Section = ({ title, children, previewMode = false }) => {
  if (!children) return null;
  return (
    <section className="mb-4 last:mb-0">
      {title ? (
        <h4 className="text-xs font-semibold tracking-wide text-gray-500 uppercase mb-2">
          {title}
          {previewMode && <span className="font-normal text-gray-300 ml-1.5">(outline)</span>}
        </h4>
      ) : null}
      {children}
    </section>
  );
};

const Pill = ({ children, className = '' }) => (
  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium border ${className}`}>
    {children}
  </span>
);

const KeyValue = ({ label, value }) => {
  const s = asText(value);
  if (!s) return null;
  return (
    <div className="flex items-start justify-between gap-3">
      <div className="text-xs text-gray-500">{label}</div>
      <div className="text-xs text-gray-800 text-right">{s}</div>
    </div>
  );
};

function WarmUpView({ data, compact, previewMode }) {
  const questions = asArr(data?.questions);
  const shown = compact ? questions.slice(0, 3) : questions;

  return (
    <div>
      <div className="flex flex-wrap gap-2 mb-3">
        {asText(data?.duration) ? <Pill className="border-orange-200 bg-orange-50 text-orange-700">{asText(data.duration)}</Pill> : null}
        {asText(data?.focus) ? <Pill className="border-gray-200 bg-gray-50 text-gray-700">{asText(data.focus)}</Pill> : null}
      </div>

      <Section title="Instructions" previewMode={previewMode}>
        <AgentMarkdown content={asText(data?.instructions)} />
      </Section>

      <Section title="Questions" previewMode={previewMode}>
        {shown.length ? (
          <ol className="list-decimal pl-5 space-y-2">
            {shown.map((q, idx) => {
              const question = isObj(q) ? q.question : asText(q);
              const answer = isObj(q) ? q.answer : '';
              return (
                <li key={`${idx}-${question.slice(0, 20)}`} className="text-sm text-gray-800">
                  <div className="leading-relaxed">{question}</div>
                  {answer ? (
                    <details className="mt-1">
                      <summary className="text-xs text-gray-500 cursor-pointer select-none">Answer</summary>
                      <div className="mt-1 text-xs text-gray-700 whitespace-pre-wrap">{asText(answer)}</div>
                    </details>
                  ) : null}
                </li>
              );
            })}
          </ol>
        ) : (
          <div className="text-sm text-gray-500">No questions provided.</div>
        )}
      </Section>

      {compact && questions.length > shown.length ? (
        <div className="text-xs text-gray-400 mt-3">Showing {shown.length} of {questions.length} items.</div>
      ) : null}
    </div>
  );
}

function LessonView({ data, compact, previewMode }) {
  const objectives = asArr(data?.objectives).map(asText).filter(Boolean);
  const materials = asArr(data?.materials).map(asText).filter(Boolean);
  const vocab = asArr(data?.vocabulary).filter(isObj);
  const procedure = isObj(data?.procedure) ? data.procedure : {};

  return (
    <div>
      <div className="flex flex-wrap gap-2 mb-3">
        {asText(data?.duration) ? <Pill className="border-blue-200 bg-blue-50 text-blue-700">{asText(data.duration)}</Pill> : null}
        {asText(data?.gradeLevel) ? <Pill className="border-gray-200 bg-gray-50 text-gray-700">{asText(data.gradeLevel)}</Pill> : null}
      </div>

      <Section title="Objectives" previewMode={previewMode}>
        {objectives.length ? (
          <ul className="list-disc pl-5 space-y-1 text-sm text-gray-800">
            {objectives.map((o, idx) => <li key={idx}>{o}</li>)}
          </ul>
        ) : (
          <div className="text-sm text-gray-500">No objectives provided.</div>
        )}
      </Section>

      <Section title="Materials" previewMode={previewMode}>
        {materials.length ? (
          <ul className="list-disc pl-5 space-y-1 text-sm text-gray-800">
            {materials.map((m, idx) => <li key={idx}>{m}</li>)}
          </ul>
        ) : (
          <div className="text-sm text-gray-500">No materials list provided.</div>
        )}
      </Section>

      <Section title="Procedure" previewMode={previewMode}>
        <div className="space-y-3">
          {asText(procedure?.intro) ? (
            <div>
              <div className="text-sm font-semibold text-gray-900">Intro</div>
              <div className="mt-1 text-sm text-gray-800"><AgentMarkdown content={asText(procedure.intro)} /></div>
            </div>
          ) : null}
          {asText(procedure?.directInstruction) ? (
            <div>
              <div className="text-sm font-semibold text-gray-900">Direct Instruction</div>
              <div className="mt-1 text-sm text-gray-800"><AgentMarkdown content={asText(procedure.directInstruction)} /></div>
            </div>
          ) : null}
          {asText(procedure?.guidedPractice) ? (
            <div>
              <div className="text-sm font-semibold text-gray-900">Guided Practice</div>
              <div className="mt-1 text-sm text-gray-800"><AgentMarkdown content={asText(procedure.guidedPractice)} /></div>
            </div>
          ) : null}
          {asText(procedure?.independentPractice) ? (
            <div>
              <div className="text-sm font-semibold text-gray-900">Independent Practice</div>
              <div className="mt-1 text-sm text-gray-800"><AgentMarkdown content={asText(procedure.independentPractice)} /></div>
            </div>
          ) : null}
          {asText(procedure?.closure) ? (
            <div>
              <div className="text-sm font-semibold text-gray-900">Closure</div>
              <div className="mt-1 text-sm text-gray-800"><AgentMarkdown content={asText(procedure.closure)} /></div>
            </div>
          ) : null}
        </div>
      </Section>

      <Section title="Vocabulary" previewMode={previewMode}>
        {vocab.length ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-xs text-gray-500">
                  <th className="text-left font-semibold py-1 pr-2">Term</th>
                  <th className="text-left font-semibold py-1">Definition</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {vocab.map((v, idx) => (
                  <tr key={idx} className="align-top">
                    <td className="py-2 pr-2 font-semibold text-gray-900">{asText(v.term)}</td>
                    <td className="py-2 text-gray-800">{asText(v.definition)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-sm text-gray-500">No vocabulary provided.</div>
        )}
      </Section>

      <Section title="Assessment" previewMode={previewMode}>
        <AgentMarkdown content={asText(data?.assessmentStrategy)} />
      </Section>
    </div>
  );
}

function WorksheetView({ data, compact, previewMode }) {
  const problems = asArr(data?.problems).filter((p) => isObj(p) || typeof p === 'string');
  const shown = compact ? problems.slice(0, 4) : problems;

  return (
    <div>
      <Section title="Instructions">
        <AgentMarkdown content={asText(data?.instructions)} />
      </Section>

      <Section title="Problems">
        {shown.length ? (
          <ol className="space-y-3">
            {shown.map((p, idx) => {
              const number = isObj(p) ? (p.number ?? idx + 1) : idx + 1;
              const question = isObj(p) ? p.question : p;
              const answer = isObj(p) ? p.answer : '';
              const difficulty = isObj(p) ? asText(p.difficulty) : '';
              return (
                <li key={`${idx}-${number}`} className="rounded-xl border border-gray-200 bg-white p-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-sm font-semibold text-gray-900">
                      {number}.
                    </div>
                    {difficulty ? (
                      <Pill className="border-gray-200 bg-gray-50 text-gray-700">{difficulty}</Pill>
                    ) : null}
                  </div>
                  <div className="mt-2 text-sm text-gray-800 whitespace-pre-wrap">{asText(question)}</div>
                  {answer ? (
                    <details className="mt-2">
                      <summary className="text-xs text-gray-500 cursor-pointer select-none">Answer</summary>
                      <div className="mt-1 text-xs text-gray-700 whitespace-pre-wrap">{asText(answer)}</div>
                    </details>
                  ) : null}
                </li>
              );
            })}
          </ol>
        ) : (
          <div className="text-sm text-gray-500">No problems provided.</div>
        )}
      </Section>

      {compact && problems.length > shown.length ? (
        <div className="text-xs text-gray-400 mt-3">Showing {shown.length} of {problems.length} items.</div>
      ) : null}
    </div>
  );
}

function ExitTicketView({ data, compact, previewMode }) {
  const questions = asArr(data?.questions);
  return (
    <div>
      <Section title="Instructions">
        <AgentMarkdown content={asText(data?.instructions)} />
      </Section>
      <Section title="Questions">
        {questions.length ? (
          <ol className="list-decimal pl-5 space-y-2">
            {questions.map((q, idx) => (
              <li key={idx} className="text-sm text-gray-800">
                <div className="leading-relaxed">{asText(isObj(q) ? q.question : q)}</div>
                {isObj(q) && asText(q.skill) ? (
                  <div className="mt-1 text-xs text-gray-500">Skill: {asText(q.skill)}</div>
                ) : null}
                {isObj(q) && asText(q.answer) ? (
                  <details className="mt-1">
                    <summary className="text-xs text-gray-500 cursor-pointer select-none">Answer</summary>
                    <div className="mt-1 text-xs text-gray-700 whitespace-pre-wrap">{asText(q.answer)}</div>
                  </details>
                ) : null}
              </li>
            ))}
          </ol>
        ) : (
          <div className="text-sm text-gray-500">No questions provided.</div>
        )}
      </Section>
    </div>
  );
}

function QuizView({ data, compact, previewMode }) {
  const questions = asArr(data?.questions).filter(isObj);
  const shown = compact ? questions.slice(0, 3) : questions;

  const letter = (i) => String.fromCharCode('A'.charCodeAt(0) + i);

  return (
    <div>
      <div className="flex flex-wrap gap-2 mb-3">
        {typeof data?.totalPoints === 'number' ? (
          <Pill className="border-amber-200 bg-amber-50 text-amber-700">{data.totalPoints} pts</Pill>
        ) : null}
      </div>

      <Section title="Questions">
        {shown.length ? (
          <ol className="space-y-3">
            {shown.map((q, idx) => {
              const options = asArr(q.options).map(asText).filter(Boolean);
              return (
                <li key={idx} className="rounded-xl border border-gray-200 bg-white p-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-sm font-semibold text-gray-900">
                      {idx + 1}. {asText(q.question)}
                    </div>
                    {typeof q.points === 'number' ? (
                      <Pill className="border-gray-200 bg-gray-50 text-gray-700">{q.points} pts</Pill>
                    ) : null}
                  </div>

                  {asText(q.type) ? (
                    <div className="mt-1 text-xs text-gray-500">Type: {asText(q.type)}</div>
                  ) : null}

                  {options.length ? (
                    <ul className="mt-2 space-y-1 text-sm text-gray-800">
                      {options.map((opt, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="text-xs font-semibold text-gray-500 mt-0.5">{letter(i)}.</span>
                          <span className="whitespace-pre-wrap">{opt}</span>
                        </li>
                      ))}
                    </ul>
                  ) : null}

                  {asText(q.answer) ? (
                    <details className="mt-2">
                      <summary className="text-xs text-gray-500 cursor-pointer select-none">Answer</summary>
                      <div className="mt-1 text-xs text-gray-700 whitespace-pre-wrap">{asText(q.answer)}</div>
                    </details>
                  ) : null}
                </li>
              );
            })}
          </ol>
        ) : (
          <div className="text-sm text-gray-500">No questions provided.</div>
        )}
      </Section>

      {compact && questions.length > shown.length ? (
        <div className="text-xs text-gray-400 mt-3">Showing {shown.length} of {questions.length} items.</div>
      ) : null}
    </div>
  );
}

function FlashcardsView({ data, compact, previewMode }) {
  const cards = asArr(data?.cards).filter(isObj);
  const shown = compact ? cards.slice(0, 4) : cards;
  return (
    <div>
      <Section title="Cards">
        {shown.length ? (
          <div className="space-y-2">
            {shown.map((c, idx) => (
              <details key={idx} className="rounded-xl border border-gray-200 bg-white p-3">
                <summary className="cursor-pointer select-none text-sm font-semibold text-gray-900">
                  {asText(c.front) || `Card ${idx + 1}`}
                </summary>
                <div className="mt-2 text-sm text-gray-800 whitespace-pre-wrap">{asText(c.back)}</div>
                {asText(c.hint) ? (
                  <div className="mt-2 text-xs text-gray-500">Hint: {asText(c.hint)}</div>
                ) : null}
              </details>
            ))}
          </div>
        ) : (
          <div className="text-sm text-gray-500">No cards provided.</div>
        )}
      </Section>

      {compact && cards.length > shown.length ? (
        <div className="text-xs text-gray-400 mt-3">Showing {shown.length} of {cards.length} items.</div>
      ) : null}
    </div>
  );
}

function ActivityView({ data, compact, previewMode }) {
  const sections = asArr(data?.sections).filter(isObj);

  const listFromText = (value) => {
    const text = asText(value).trim();
    if (!text) return [];
    const lines = text
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);
    if (lines.length < 2) return [];
    return lines
      .map((line) => line.replace(/^[-*]\s+/, '').replace(/^\d+[.)]\s+/, '').trim())
      .filter(Boolean);
  };

  const getSection = (...patterns) => sections.find((section) => {
    const title = asText(section?.title).toLowerCase();
    return patterns.some((pattern) => pattern.test(title));
  });

  const explicitMaterials = asArr(data?.materials).map(asText).filter(Boolean);
  const materialsFromActivities = sections.flatMap((section) =>
    asArr(section?.activities).flatMap((activity) =>
      isObj(activity) ? asArr(activity.materials).map(asText).filter(Boolean) : []
    )
  );
  const materialsSection = getSection(/material/);
  const materialsFromSectionList = listFromText(materialsSection?.content);
  const materialsFromSectionText = asText(materialsSection?.content)
    ? [asText(materialsSection?.content)]
    : [];
  const materials = Array.from(new Set([
    ...explicitMaterials,
    ...materialsFromActivities,
    ...(materialsFromSectionList.length ? materialsFromSectionList : materialsFromSectionText),
  ].filter(Boolean)));

  const explicitInstructions = asArr(data?.instructions).map(asText).filter(Boolean);
  const procedureSection = getSection(/procedure/, /step/, /instruction/);
  const overviewSection = getSection(/overview/, /hook/);
  const instructionsFromSectionList = listFromText(procedureSection?.content);
  const instructionsFromSectionText = asText(procedureSection?.content)
    ? [asText(procedureSection?.content)]
    : [];
  const instructions = Array.from(new Set([
    ...explicitInstructions,
    ...(instructionsFromSectionList.length ? instructionsFromSectionList : instructionsFromSectionText),
    ...(!procedureSection && asText(overviewSection?.content) ? [asText(overviewSection?.content)] : []),
  ].filter(Boolean)));

  const explicitExtensions = asText(data?.extensions);
  const differentiationSection = getSection(/differentiation/, /extension/);
  const debriefSection = getSection(/debrief/, /discussion/);
  const extensions = explicitExtensions || [
    asText(differentiationSection?.content),
    asText(debriefSection?.content),
  ].filter(Boolean).join('\n\n');

  return (
    <div>
      <div className="flex flex-wrap gap-2 mb-3">
        {asText(data?.duration) ? <Pill className="border-pink-200 bg-pink-50 text-pink-700">{asText(data.duration)}</Pill> : null}
        {asText(data?.grouping) ? <Pill className="border-gray-200 bg-gray-50 text-gray-700">{asText(data.grouping)}</Pill> : null}
      </div>

      <Section title="Materials">
        {materials.length ? (
          <ul className="list-disc pl-5 space-y-1 text-sm text-gray-800">
            {materials.map((m, idx) => <li key={idx}>{m}</li>)}
          </ul>
        ) : (
          <div className="text-sm text-gray-500">No materials list provided.</div>
        )}
      </Section>

      <Section title="Instructions">
        {instructions.length ? (
          <ol className="list-decimal pl-5 space-y-1 text-sm text-gray-800">
            {instructions.map((s, idx) => <li key={idx}>{s}</li>)}
          </ol>
        ) : (
          <AgentMarkdown content={asText(data?.instructions)} />
        )}
      </Section>

      <Section title="Extensions">
        <AgentMarkdown content={extensions} />
      </Section>
    </div>
  );
}

function HomeworkView({ data, compact, previewMode }) {
  const problems = asArr(data?.problems).filter((p) => isObj(p) || typeof p === 'string');
  const shown = compact ? problems.slice(0, 4) : problems;
  return (
    <div>
      <div className="flex flex-wrap gap-2 mb-3">
        {asText(data?.estimatedTime) ? <Pill className="border-indigo-200 bg-indigo-50 text-indigo-700">{asText(data.estimatedTime)}</Pill> : null}
      </div>

      <Section title="Instructions">
        <AgentMarkdown content={asText(data?.instructions)} />
      </Section>

      <Section title="Problems">
        {shown.length ? (
          <ol className="list-decimal pl-5 space-y-2 text-sm text-gray-800">
            {shown.map((p, idx) => {
              const q = isObj(p) ? p.question : p;
              const a = isObj(p) ? p.answer : '';
              return (
                <li key={idx}>
                  <div className="leading-relaxed whitespace-pre-wrap">{asText(q)}</div>
                  {a ? (
                    <details className="mt-1">
                      <summary className="text-xs text-gray-500 cursor-pointer select-none">Answer</summary>
                      <div className="mt-1 text-xs text-gray-700 whitespace-pre-wrap">{asText(a)}</div>
                    </details>
                  ) : null}
                </li>
              );
            })}
          </ol>
        ) : (
          <div className="text-sm text-gray-500">No problems provided.</div>
        )}
      </Section>

      {asText(data?.parentNote) ? (
        <Section title="Parent Note">
          <div className="text-sm text-gray-800 whitespace-pre-wrap">{asText(data.parentNote)}</div>
        </Section>
      ) : null}

      {compact && problems.length > shown.length ? (
        <div className="text-xs text-gray-400 mt-3">Showing {shown.length} of {problems.length} items.</div>
      ) : null}
    </div>
  );
}

export default function WeeklyPrepMaterialContent({
  materialType,
  content,
  compact = false,
  showRawFallback = true,
  previewMode = false,
}) {
  const normalized = useMemo(() => {
    // Some rows might store JSON as a string. Try to parse if it looks like JSON.
    if (typeof content !== 'string') return content;
    const s = content.trim();
    if (!s) return content;
    if (!showRawFallback) return content;
    if ((s.startsWith('{') && s.endsWith('}')) || (s.startsWith('[') && s.endsWith(']'))) {
      try {
        return JSON.parse(s);
      } catch {
        return content;
      }
    }
    return content;
  }, [content, showRawFallback]);

  // If the model returns plain text/markdown, render it nicely.
  if (typeof normalized === 'string') {
    return <AgentMarkdown content={normalized} />;
  }

  // If we got something unexpected, fall back to JSON.
  if (!isObj(normalized)) {
    if (!showRawFallback) return null;
    return (
      <pre className="text-xs text-gray-700 whitespace-pre-wrap font-mono">
        {JSON.stringify(normalized, null, 2)}
      </pre>
    );
  }

  const data = normalized;

  let viewNode = null;
  switch (materialType) {
    case 'WARM_UP':
      viewNode = <WarmUpView data={data} compact={compact} previewMode={previewMode} />;
      break;
    case 'LESSON':
      viewNode = <LessonView data={data} compact={compact} previewMode={previewMode} />;
      break;
    case 'WORKSHEET':
      viewNode = <WorksheetView data={data} compact={compact} previewMode={previewMode} />;
      break;
    case 'EXIT_TICKET':
      viewNode = <ExitTicketView data={data} compact={compact} previewMode={previewMode} />;
      break;
    case 'QUIZ':
      viewNode = <QuizView data={data} compact={compact} previewMode={previewMode} />;
      break;
    case 'FLASHCARDS':
      viewNode = <FlashcardsView data={data} compact={compact} previewMode={previewMode} />;
      break;
    case 'ACTIVITY':
      viewNode = <ActivityView data={data} compact={compact} previewMode={previewMode} />;
      break;
    case 'HOMEWORK':
      viewNode = <HomeworkView data={data} compact={compact} previewMode={previewMode} />;
      break;
    default:
      if (!showRawFallback) return null;
      viewNode = (
        <div>
          <div className="rounded-xl border border-gray-200 bg-gray-50 p-3">
            <div className="text-xs font-semibold text-gray-700">Raw JSON</div>
            <pre className="mt-2 text-xs text-gray-700 whitespace-pre-wrap font-mono">
              {JSON.stringify(data, null, 2)}
            </pre>
          </div>
        </div>
      );
  }

  if (!viewNode) return null;

  if (previewMode) {
    return (
      <div className="border-l-[3px] border-dashed border-amber-300 pl-3 opacity-80">
        <div className="flex items-center gap-1.5 mb-3 text-[10px] font-bold uppercase tracking-widest text-amber-600/60">
          <FileText className="w-3 h-3" />
          {(materialType || 'Material').replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase())} Outline
        </div>
        {viewNode}
      </div>
    );
  }

  return viewNode;
}
