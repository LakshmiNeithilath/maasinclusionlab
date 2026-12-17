import { Resource } from '../types';
import { SYNONYM_MAP } from '../data/seedData';

export function localSemanticSearch(query: string, resources: Resource[]): Resource[] {
  if (!query || query.trim() === '') return resources;
  
  const rawTerms = query.toLowerCase().split(/\s+/).filter(Boolean);
  const expandedTerms = new Set<string>();

  rawTerms.forEach(term => {
    expandedTerms.add(term);
    // Check synonym map
    Object.entries(SYNONYM_MAP).forEach(([key, synonyms]) => {
      if (key.includes(term) || term.includes(key)) {
        synonyms.forEach(syn => expandedTerms.add(syn));
      }
      synonyms.forEach(syn => {
        if (syn.includes(term) || term.includes(syn)) {
          expandedTerms.add(key);
          synonyms.forEach(s => expandedTerms.add(s));
        }
      });
    });
  });

  const termArray = Array.from(expandedTerms);

  // Score resources using TF-IDF / BM25 style scoring
  const scored = resources.map(res => {
    let score = 0;
    const titleText = res.title.toLowerCase();
    const descText = res.description.toLowerCase();
    const tpackText = res.tagsTpack.join(' ').toLowerCase();
    const sblText = res.tagsSbl.join(' ').toLowerCase();

    termArray.forEach(term => {
      if (titleText.includes(term)) score += 5;
      if (descText.includes(term)) score += 3;
      if (tpackText.includes(term)) score += 4;
      if (sblText.includes(term)) score += 4;
    });

    return { res, score };
  });

  // Filter out zero score unless query is empty, sort by score descending
  const filtered = scored.filter(item => item.score > 0).sort((a, b) => b.score - a.score);

  // If no match found via expanded terms, return general substring matches or all if empty
  if (filtered.length === 0) {
    return resources.filter(res => 
      res.title.toLowerCase().includes(query.toLowerCase()) || 
      res.description.toLowerCase().includes(query.toLowerCase())
    );
  }

  return filtered.map(item => item.res);
}
