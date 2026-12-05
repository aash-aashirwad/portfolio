interface Source {
  label: string;
  href: string;
}

interface KnowledgeEntry {
  id: string;
  text: string;
  keywords: string[];
  sources: Source[];
}

const knowledge: KnowledgeEntry[] = [
  {
    id: 'backend',
    text: 'Ashirbad’s backend toolkit includes Node.js, PostgreSQL, Drizzle ORM, and background jobs. His project work also spans Go APIs and workers, Redis-backed processing, and S3-compatible storage.',
    keywords: ['backend', 'api', 'node', 'nodejs', 'postgresql', 'database', 'go', 'redis', 'drizzle', 'server'],
    sources: [
      { label: 'Backend toolkit', href: '#skills' },
      { label: 'DocPulse architecture', href: '#project-docpulse' }
    ]
  },
  {
    id: 'ai',
    text: 'His AI work focuses on LangGraph agent orchestration, function calling, persistent memory, tracing, and human-in-the-loop workflows. LoopGate can use OpenAI or a local Ollama model.',
    keywords: ['ai', 'agents', 'agentic', 'langgraph', 'llm', 'openai', 'ollama', 'memory', 'function', 'tracing'],
    sources: [
      { label: 'Agentic engineering', href: '#agentic' },
      { label: 'LoopGate architecture', href: '#project-loopgate' }
    ]
  },
  {
    id: 'loopgate',
    text: 'LoopGate uses LangGraph checkpoints and SQLite to preserve run state. At the approval boundary, Telegram asks a person to approve continuation before the research workflow resumes.',
    keywords: ['loopgate', 'human', 'approval', 'approve', 'checkpoint', 'sqlite', 'pause', 'resume', 'telegram', 'agent'],
    sources: [{ label: 'LoopGate engineering notes', href: '#project-loopgate' }]
  },
  {
    id: 'docpulse',
    text: 'DocPulse uses signed direct-to-storage uploads and Redis-backed Asynq jobs. OCR, previews, notifications, and audit exports run in a Go worker instead of holding open API requests.',
    keywords: ['docpulse', 'background', 'jobs', 'document', 'processing', 'ocr', 'upload', 'worker', 'asynq', 'redis', 'file', 'preview'],
    sources: [{ label: 'DocPulse engineering notes', href: '#project-docpulse' }]
  },
  {
    id: 'lims',
    text: 'LIMS uses Next.js, Better Auth, PostgreSQL, Drizzle ORM, pg-boss, and S3-compatible storage. Relational records hold lab data, while a separate worker handles asynchronous jobs and object storage holds lab files.',
    keywords: ['lims', 'laboratory', 'next', 'nextjs', 'better', 'auth', 'pg-boss', 'postgres', 'relational', 'lab'],
    sources: [{ label: 'LIMS engineering notes', href: '#project-lims' }]
  },
  {
    id: 'stack',
    text: 'Across the listed projects, Ashirbad works with React, Next.js, TypeScript, Node.js, Python, Go, PostgreSQL, SQLite, Redis, LangGraph, and S3-compatible storage, with Linux, Git, and Render on the platform side.',
    keywords: ['stack', 'stacks', 'technology', 'technologies', 'tools', 'languages', 'frameworks', 'frontend', 'platform'],
    sources: [
      { label: 'Technical toolkit', href: '#skills' },
      { label: 'Selected work', href: '#work' }
    ]
  },
  {
    id: 'frontend',
    text: 'His frontend toolkit centers on React, Next.js, TypeScript, and JavaScript. The portfolio itself is built with semantic HTML, custom CSS, TypeScript, and Vite.',
    keywords: ['frontend', 'front', 'react', 'nextjs', 'typescript', 'javascript', 'css', 'html', 'vite', 'ui'],
    sources: [{ label: 'Frontend toolkit', href: '#skills' }]
  },
  {
    id: 'education',
    text: 'Ashirbad is a third-year Computer Science and Engineering student at VIT-AP. His resume lists a bachelor’s degree at Vellore Institute of Technology from July 2024 to July 2028.',
    keywords: ['education', 'college', 'university', 'student', 'degree', 'vit', 'vellore', 'study'],
    sources: [{ label: 'Resume PDF', href: '/Ashirbad-Mishra-Resume.pdf' }]
  }
];

const stopWords = new Set([
  'a', 'an', 'and', 'are', 'as', 'at', 'be', 'can', 'could', 'did', 'do', 'does', 'for', 'from',
  'handle', 'has', 'he', 'her', 'his', 'how', 'i', 'in', 'is', 'it', 'me', 'my', 'of', 'on', 'or',
  'summarize', 'tell', 'that', 'the', 'their', 'to', 'use', 'was', 'what', 'when', 'where', 'which',
  'who', 'why', 'with', 'work', 'works', 'you', 'your'
]);

const tokenize = (value: string): string[] => {
  const tokens = value.toLowerCase().match(/[a-z0-9+#.-]+/g) ?? [];
  return [...new Set(tokens.filter((token) => token.length > 1 && !stopWords.has(token)))];
};

const scoreEntry = (entry: KnowledgeEntry, query: string, tokens: string[]): number => {
  const normalizedText = `${entry.id} ${entry.keywords.join(' ')} ${entry.text}`.toLowerCase();
  return tokens.reduce((score, token) => {
    const keywordMatch = entry.keywords.some((keyword) => keyword === token);
    const phraseMatch = query.includes(token) && entry.keywords.some((keyword) => keyword.includes(token));
    return score + (keywordMatch ? 5 : 0) + (phraseMatch ? 2 : 0) + (normalizedText.includes(token) ? 1 : 0);
  }, 0);
};

const findRelevantEntries = (question: string): KnowledgeEntry[] => {
  const query = question.toLowerCase();
  const tokens = tokenize(question);
  const ranked = knowledge
    .map((entry) => ({ entry, score: scoreEntry(entry, query, tokens) }))
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score);

  if (ranked.length === 0) return [];
  const topScore = ranked[0].score;
  return ranked
    .filter((item) => item.score >= Math.max(4, topScore * 0.45))
    .slice(0, 3)
    .map((item) => item.entry);
};

export const initializeExperienceAssistant = (): void => {
  const form = document.getElementById('assistant-form');
  const input = document.getElementById('assistant-input');
  const conversation = document.getElementById('assistant-conversation');
  if (!(form instanceof HTMLFormElement) || !(input instanceof HTMLInputElement) || !conversation) return;

  const scrollToLatest = (): void => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    conversation.scrollTo({ top: conversation.scrollHeight, behavior: reduceMotion ? 'auto' : 'smooth' });
  };

  const appendUserMessage = (question: string): void => {
    const message = document.createElement('div');
    const label = document.createElement('span');
    const text = document.createElement('p');
    message.className = 'assistant-message assistant-question';
    label.className = 'assistant-message-label mono';
    label.textContent = 'You';
    text.textContent = question;
    message.append(label, text);
    conversation.appendChild(message);
  };

  const appendAnswer = (question: string): void => {
    const entries = findRelevantEntries(question);
    const message = document.createElement('div');
    const label = document.createElement('span');
    const body = document.createElement('div');
    message.className = 'assistant-message assistant-answer';
    label.className = 'assistant-message-label mono';
    label.textContent = 'Source-grounded answer';
    body.className = 'assistant-answer-body';

    if (entries.length === 0) {
      const text = document.createElement('p');
      text.textContent = 'That answer is not in the available sources. Try a project, a technology, or an engineering decision instead.';
      body.appendChild(text);
    } else {
      const sources: Source[] = [];
      entries.forEach((entry) => {
        const text = document.createElement('p');
        text.textContent = entry.text;
        body.appendChild(text);
        entry.sources.forEach((source) => {
          if (!sources.some((item) => item.label === source.label)) sources.push(source);
        });
      });

      const citations = document.createElement('ol');
      citations.className = 'assistant-citations';
      citations.setAttribute('aria-label', 'Answer sources');
      sources.forEach((source) => {
        const item = document.createElement('li');
        const link = document.createElement('a');
        link.href = source.href;
        link.textContent = source.label;
        item.appendChild(link);
        citations.appendChild(item);
      });
      body.appendChild(citations);
    }

    message.append(label, body);
    conversation.appendChild(message);
  };

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const question = input.value.trim();
    if (!question) return;

    document.getElementById('assistant-welcome')?.remove();
    appendUserMessage(question);
    appendAnswer(question);
    input.value = '';
    scrollToLatest();
  });

  document.querySelectorAll<HTMLButtonElement>('[data-assistant-prompt]').forEach((button) => {
    button.addEventListener('click', () => {
      input.value = button.dataset.assistantPrompt ?? '';
      form.requestSubmit();
    });
  });
};
