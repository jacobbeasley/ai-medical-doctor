import { getArticleById } from '../kb';
import { getCachedDrugById } from '../kb/drugSafety';
import { getCachedLabTestById } from '../kb/labTests';
import { getCachedMedlineTopicById } from '../kb/medlinePlus';
import { getSkillById } from '../kb/skills';

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderInline(text: string): string {
  let out = escapeHtml(text);

  // Wiki citation chips: [[kb:article-id]] (also gracefully handles skill IDs!) and [[mp:topic-id]]
  out = out.replace(/\[\[kb:([a-z0-9-]+)\]\]/gi, (_, id: string) => {
    const article = getArticleById(id);
    if (article) {
      const refsHint = article.references.length
        ? `References: ${article.references.join(' · ')}`
        : 'Open monograph in Medical Wiki';
      return `<button type="button" class="wiki-cite-chip" data-cite-kind="kb" data-cite-id="${escapeHtml(id)}" title="${escapeHtml(refsHint)}">📖 ${escapeHtml(article.title)}</button>`;
    }
    const skill = getSkillById(id);
    if (skill) {
      return `<button type="button" class="wiki-cite-chip" data-cite-kind="skill" data-cite-id="${escapeHtml(id)}" title="${escapeHtml(skill.standardRef)}">📋 ${escapeHtml(skill.title)}</button>`;
    }
    return `<button type="button" class="wiki-cite-chip" data-cite-kind="kb" data-cite-id="${escapeHtml(id)}">📖 ${escapeHtml(id)}</button>`;
  });

  out = out.replace(/\[\[mp:([a-z0-9-]+)\]\]/gi, (_, id: string) => {
    const topic = getCachedMedlineTopicById(id);
    const label = topic
      ? escapeHtml(topic.title)
      : escapeHtml(
          id
            .replace(/^mp-/, '')
            .replace(/-/g, ' ')
            .replace(/\b\w/g, (c) => c.toUpperCase())
        );
    const hint = topic
      ? `NIH MedlinePlus (Public Domain) — ${topic.url}`
      : 'Open NIH MedlinePlus topic in Medical Wiki';
    return `<button type="button" class="wiki-cite-chip wiki-cite-mp" data-cite-kind="mp" data-cite-id="${escapeHtml(id)}" title="${escapeHtml(hint)}">📚 NIH: ${label}</button>`;
  });

  out = out.replace(/\[\[drug:([a-z0-9-]+)\]\]/gi, (_, id: string) => {
    const drug = getCachedDrugById(id);
    const label = drug
      ? escapeHtml(drug.genericName)
      : escapeHtml(
          id
            .replace(/^drug-/, '')
            .replace(/-/g, ' ')
            .replace(/\b\w/g, (c) => c.toUpperCase())
        );
    const hint = drug
      ? `FDA SPL Drug Safety (${drug.category}) — ${drug.dailymedUrl}`
      : 'Open FDA Drug Safety profile in Wiki';
    return `<button type="button" class="wiki-cite-chip wiki-cite-drug" data-cite-kind="drug" data-cite-id="${escapeHtml(id)}" title="${escapeHtml(hint)}">💊 FDA: ${label}</button>`;
  });

  out = out.replace(/\[\[lab:([a-z0-9-]+)\]\]/gi, (_, id: string) => {
    const lab = getCachedLabTestById(id);
    const label = lab
      ? escapeHtml(lab.title)
      : escapeHtml(
          id
            .replace(/^lab-/, '')
            .replace(/-/g, ' ')
            .replace(/\b\w/g, (c) => c.toUpperCase())
        );
    const hint = lab
      ? `NIH MedlinePlus Medical Test (Public Domain) — ${lab.url}`
      : 'Open NIH Lab Test guide in Wiki';
    return `<button type="button" class="wiki-cite-chip wiki-cite-mp" data-cite-kind="lab" data-cite-id="${escapeHtml(id)}" title="${escapeHtml(hint)}">🧪 Lab: ${label}</button>`;
  });

  // Inline code
  out = out.replace(/`([^`]+)`/g, '<code class="md-code">$1</code>');
  // Bold
  out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  // Italic
  out = out.replace(/(^|[^*])\*([^*]+)\*(?!\*)/g, '$1<em>$2</em>');

  return out;
}

/**
 * Lightweight, XSS-safe Markdown-to-HTML converter with clickable TriageKit citation chips.
 */
export function renderClinicalMarkdown(markdown: string): string {
  if (!markdown) return '';
  const lines = markdown.replace(/\r\n/g, '\n').split('\n');
  const html: string[] = [];
  let inUl = false;
  let inOl = false;

  const closeLists = () => {
    if (inUl) {
      html.push('</ul>');
      inUl = false;
    }
    if (inOl) {
      html.push('</ol>');
      inOl = false;
    }
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      closeLists();
      continue;
    }

    const h3 = line.match(/^###\s+(.+)$/);
    if (h3) {
      closeLists();
      html.push(`<h4 class="md-h4">${renderInline(h3[1])}</h4>`);
      continue;
    }

    const h2 = line.match(/^##?\s+(.+)$/);
    if (h2) {
      closeLists();
      html.push(`<h3 class="md-h3">${renderInline(h2[1])}</h3>`);
      continue;
    }

    const ul = line.match(/^[-*•]\s+(.+)$/);
    if (ul) {
      if (inOl) {
        html.push('</ol>');
        inOl = false;
      }
      if (!inUl) {
        html.push('<ul class="md-list">');
        inUl = true;
      }
      html.push(`<li>${renderInline(ul[1])}</li>`);
      continue;
    }

    const ol = line.match(/^\d+[.)]\s+(.+)$/);
    if (ol) {
      if (inUl) {
        html.push('</ul>');
        inUl = false;
      }
      if (!inOl) {
        html.push('<ol class="md-list md-ol">');
        inOl = true;
      }
      html.push(`<li>${renderInline(ol[1])}</li>`);
      continue;
    }

    closeLists();
    html.push(`<p class="md-p">${renderInline(line)}</p>`);
  }

  closeLists();
  return html.join('\n');
}
