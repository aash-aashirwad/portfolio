type ProjectKind = 'web' | 'ai' | 'security';
type ProjectStage = 'idea' | 'prototype' | 'existing';
type ProjectGoal = 'launch' | 'automate' | 'improve';

interface ProjectContent {
  label: string;
  code: string;
  title: string;
  description: string;
  buildStep: string;
  proveStep: string;
}

interface ChoiceContent {
  label: string;
  code: string;
}

interface StageContent extends ChoiceContent {
  firstStep: string;
}

interface GoalContent extends ChoiceContent {
  description: string;
  milestone: string;
}

const projects: Record<ProjectKind, ProjectContent> = {
  web: {
    label: 'Web platform',
    code: 'WEB',
    title: 'Build the shortest path to a useful product.',
    description: 'Start with one high-value user journey and a focused, responsive product around it.',
    buildStep: 'Design and build the key journey with a polished, responsive interface.',
    proveStep: 'Deploy a reliable first release and learn from real usage.'
  },
  ai: {
    label: 'AI workflow',
    code: 'AI',
    title: 'Make AI useful, observable, and human-controlled.',
    description: 'Design a practical workflow with explicit tools, persistent state, and human oversight where it matters.',
    buildStep: 'Connect the model to the right tools, data, and approval checkpoints.',
    proveStep: 'Evaluate outputs and tracing so quality is measurable, not mysterious.'
  },
  security: {
    label: 'Security tool',
    code: 'SECURITY',
    title: 'Make complex security work clear and actionable.',
    description: 'Turn complex signals into a focused workflow with evidence users can inspect and act on.',
    buildStep: 'Build the analysis workflow around clear evidence and usable findings.',
    proveStep: 'Test edge cases and present risk in a way users can act on.'
  }
};

const stages: Record<ProjectStage, StageContent> = {
  idea: {
    label: 'Early idea',
    code: 'IDEA',
    firstStep: 'Define the core user, problem, and smallest valuable scope.'
  },
  prototype: {
    label: 'Working prototype',
    code: 'PROTOTYPE',
    firstStep: 'Review what already works and identify the gaps blocking a reliable release.'
  },
  existing: {
    label: 'Existing product',
    code: 'EXISTING',
    firstStep: 'Audit the current flow and isolate the highest-impact improvement.'
  }
};

const goals: Record<ProjectGoal, GoalContent> = {
  launch: {
    label: 'Launch an MVP',
    code: 'LAUNCH',
    description: 'The focus is a lean first release that proves the core value without overbuilding.',
    milestone: 'A working first release ready for real user feedback'
  },
  automate: {
    label: 'Automate work',
    code: 'AUTOMATE',
    description: 'The focus is one repetitive workflow, with a measurable reduction in manual effort.',
    milestone: 'One reliable workflow with a measurable before-and-after result'
  },
  improve: {
    label: 'Improve a product',
    code: 'IMPROVE',
    description: 'The focus is removing friction from an existing journey and measuring the improvement.',
    milestone: 'A measurable improvement to the experience that matters most'
  }
};

const getElement = <T extends HTMLElement>(id: string): T => {
  const element = document.getElementById(id);
  if (!element) throw new Error(`Missing project brief element: #${id}`);
  return element as T;
};

const readChoice = <T extends string>(value: FormDataEntryValue | null, choices: readonly T[], fallback: T): T => (
  typeof value === 'string' && choices.includes(value as T) ? value as T : fallback
);

export const initializeProjectBrief = (): void => {
  const form = getElement<HTMLFormElement>('brief-form');
  const result = getElement<HTMLDivElement>('brief-result');
  const resultTitle = getElement<HTMLHeadingElement>('brief-result-title');
  const description = getElement<HTMLParagraphElement>('brief-description');
  const steps = getElement<HTMLOListElement>('brief-steps');
  const milestone = getElement<HTMLElement>('brief-milestone');
  const code = getElement<HTMLSpanElement>('brief-code');
  const briefCta = getElement<HTMLAnchorElement>('brief-cta');
  const contact = getElement<HTMLElement>('contact');
  const messageForm = getElement<HTMLFormElement>('message-form');
  const messageField = messageForm.elements.namedItem('message');
  const nameField = messageForm.elements.namedItem('name');
  const formStatus = getElement<HTMLParagraphElement>('form-status');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let currentBrief = '';

  if (!(messageField instanceof HTMLTextAreaElement) || !(nameField instanceof HTMLInputElement)) {
    throw new Error('Project brief requires the contact form fields');
  }

  const renderBrief = (animate = false): void => {
    const data = new FormData(form);
    const projectKey = readChoice(data.get('project'), ['web', 'ai', 'security'] as const, 'web');
    const stageKey = readChoice(data.get('stage'), ['idea', 'prototype', 'existing'] as const, 'idea');
    const goalKey = readChoice(data.get('goal'), ['launch', 'automate', 'improve'] as const, 'launch');
    const project = projects[projectKey];
    const stage = stages[stageKey];
    const goal = goals[goalKey];
    const nextSteps = [stage.firstStep, project.buildStep, project.proveStep];

    resultTitle.textContent = project.title;
    description.textContent = `${project.description} ${goal.description}`;
    code.textContent = `${project.code} / ${stage.code} / ${goal.code}`;
    milestone.textContent = goal.milestone;
    steps.replaceChildren(...nextSteps.map((step) => {
      const item = document.createElement('li');
      item.textContent = step;
      return item;
    }));

    currentBrief = [
      'Hi Ashirbad,',
      '',
      'I used your project brief builder and would like to discuss a project.',
      '',
      `Project: ${project.label}`,
      `Current stage: ${stage.label}`,
      `Primary goal: ${goal.label}`,
      '',
      'Suggested starting point:',
      ...nextSteps.map((step, index) => `${index + 1}. ${step}`),
      '',
      `First milestone: ${goal.milestone}`,
      '',
      'A little more about my project:',
      ''
    ].join('\n');

    if (animate && !reduceMotion.matches) {
      result.animate(
        [{ opacity: 0.55, transform: 'translateY(5px)' }, { opacity: 1, transform: 'translateY(0)' }],
        { duration: 220, easing: 'ease-out' }
      );
    }
  };

  form.addEventListener('submit', (event) => event.preventDefault());
  form.addEventListener('change', () => renderBrief(true));

  briefCta.addEventListener('click', (event) => {
    event.preventDefault();
    messageField.value = currentBrief;
    formStatus.textContent = 'Your brief is ready. Add your details and project context, then draft the email.';
    contact.scrollIntoView({ behavior: reduceMotion.matches ? 'auto' : 'smooth' });
    window.setTimeout(() => nameField.focus({ preventScroll: true }), reduceMotion.matches ? 0 : 450);
  });

  renderBrief();
};
