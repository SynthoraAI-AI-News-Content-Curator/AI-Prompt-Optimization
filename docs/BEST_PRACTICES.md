# AI Prompt Engineering Best Practices

## Table of Contents

1. [Core Principles](#core-principles)
2. [Prompt Structure](#prompt-structure)
3. [Optimization Techniques](#optimization-techniques)
4. [Common Pitfalls](#common-pitfalls)
5. [Testing & Validation](#testing--validation)
6. [Performance Optimization](#performance-optimization)
7. [Security & Safety](#security--safety)

## Core Principles

### 1. Clarity Over Cleverness

**Good:**
```
Summarize this article in 150-200 words. Focus on:
- Main policy changes
- Key dates and deadlines
- Stakeholders involved
```

**Bad:**
```
Create a brief summary
```

### 2. Specify Desired Output Format

**Good:**
```
Output format (JSON):
{
  "summary": "string",
  "confidence": 0.0-1.0,
  "key_dates": ["ISO date strings"]
}
```

**Bad:**
```
Give me a summary and some other info
```

### 3. Provide Context

**Good:**
```
You are analyzing a government press release about healthcare policy.
Source: Department of Health
Audience: Government officials and healthcare administrators
Purpose: Quick briefing for decision-makers
```

**Bad:**
```
Analyze this article
```

## Prompt Structure

### Recommended Template

```
[ROLE/IDENTITY]
You are [specific role with expertise].

[CONTEXT]
- Article type: [type]
- Source: [source]
- Audience: [audience]
- Domain: [domain]

[TASK]
[Clear, specific instruction]

[REQUIREMENTS]
1. [Requirement 1]
2. [Requirement 2]
...

[CONSTRAINTS]
- Length: [specification]
- Format: [specification]
- Tone: [specification]

[OUTPUT FORMAT]
[Exact structure expected]

[EXAMPLES] (optional but recommended)
Example input: [input]
Example output: [output]
```

### Example: Article Summarization

```
**ROLE**:
You are an expert government content analyst specializing in policy summarization.

**CONTEXT**:
- Article Type: Government Press Release
- Source: Department of Education
- Audience: Education administrators and policymakers
- Domain: Education policy

**TASK**:
Generate a concise summary of the following article that captures key policy changes and action items.

**ARTICLE**:
{content}

**REQUIREMENTS**:
1. Length: 150-200 words (strict)
2. Focus on actionable information
3. Preserve all dates, numbers, and proper nouns exactly
4. Use neutral, professional tone
5. Present tense for current/future events

**CONSTRAINTS**:
- No speculation or external information
- No editorial commentary
- Professional language only

**OUTPUT FORMAT**:
[Plain text summary, no headers or labels]

**EXAMPLE**:
Input: "The Department announces $5B initiative..."
Output: "The Department of Education launched a $5 billion initiative..."
```

## Optimization Techniques

### 1. Token Efficiency

#### Concise Instructions

**Before (87 tokens):**
```
I would like you to please analyze the sentiment of this article.
When you do the analysis, please make sure to consider the emotional
tone, the objectivity of the writing, and whether there's any urgency
conveyed in the text. Also, please let me know if there are any
controversial topics discussed.
```

**After (31 tokens):**
```
Analyze sentiment:
- Emotional tone
- Objectivity score
- Urgency level
- Controversy score
```

#### Remove Redundancy

**Before:**
```
You are an AI assistant that helps with summarization.
Your job is to summarize articles. When summarizing,
you should create concise summaries that are brief.
```

**After:**
```
You are a summarization expert. Create concise article summaries.
```

### 2. Few-Shot Learning

For complex or nuanced tasks, provide examples:

```
Classify articles into categories. Examples:

Article: "Congress passes $2T infrastructure bill"
Categories: ["Politics & Government", "Infrastructure", "Economy & Finance"]

Article: "New climate regulations target emissions"
Categories: ["Environment & Climate", "Politics & Government"]

Now classify:
Article: {content}
Categories: ?
```

### 3. Chain of Thought

For complex reasoning tasks:

```
Analyze this article for political bias. Think step by step:

1. First, identify loaded language or framing
2. Then, check source diversity
3. Next, assess fact selection
4. Finally, determine overall bias direction

Article: {content}
```

### 4. Temperature Tuning

| Task | Recommended Temperature | Rationale |
|------|------------------------|-----------|
| Classification | 0.1 - 0.2 | Need consistency |
| Summarization | 0.3 - 0.4 | Some variety OK, but stay factual |
| Sentiment Analysis | 0.2 - 0.3 | Consistent scoring |
| Creative Q&A | 0.5 - 0.7 | More natural responses |
| Bias Detection | 0.2 - 0.3 | Consistent analysis |

### 5. Structured Outputs

Always request structured output for programmatic use:

```typescript
// Instead of parsing free text
const prompt = "Analyze sentiment and return: sentiment, score, reasoning";

// Use structured format
const prompt = `
Analyze sentiment. Return JSON:
{
  "sentiment": "POSITIVE|NEGATIVE|NEUTRAL",
  "score": 0.0-1.0,
  "reasoning": "explanation"
}
`;

// Even better: use response_mime_type
generationConfig: {
  responseMimeType: 'application/json'
}
```

## Common Pitfalls

### ❌ Pitfall 1: Vague Instructions

**Problem:**
```
Tell me about this article
```

**Solution:**
```
Summarize this article in 150 words, focusing on:
- Main policy changes
- Implementation timeline
- Affected stakeholders
```

### ❌ Pitfall 2: Not Handling Edge Cases

**Problem:**
```
Classify this article into a category
```

**Solution:**
```
Classify this article into one of these categories: [list].

If the article doesn't fit any category clearly:
- Use "Other"
- Set needs_review: true
- Explain why classification is ambiguous
```

### ❌ Pitfall 3: Ignoring Context Window

**Problem:**
```python
# Sending 50,000 word article to model with 8K token limit
prompt = f"Summarize: {very_long_article}"
```

**Solution:**
```python
# Chunk long articles
if token_count(article) > 6000:
    chunks = chunk_article(article, max_tokens=5000)
    summaries = [summarize(chunk) for chunk in chunks]
    final_summary = combine_summaries(summaries)
```

### ❌ Pitfall 4: Not Validating Outputs

**Problem:**
```typescript
const summary = await generateSummary(content);
await saveSummary(summary); // No validation!
```

**Solution:**
```typescript
const summary = await generateSummary(content);

// Validate
if (summary.split(/\s+/).length < 100 || summary.split(/\s+/).length > 250) {
  throw new Error('Summary length out of range');
}

if (!summary.includes(article.primaryEntity)) {
  console.warn('Summary missing key entity');
}

await saveSummary(summary);
```

### ❌ Pitfall 5: Hallucination Risk

**Problem:**
```
Q: What are the long-term implications?
A: [AI makes up implications not in article]
```

**Solution:**
```
Q: What are the long-term implications?

Instructions to AI:
- Only use information present in the article
- If long-term implications aren't discussed, say:
  "The article does not discuss long-term implications"
- Never add external information or speculation
```

## Testing & Validation

### Unit Tests

```typescript
describe('Summarization Prompt', () => {
  test('generates summary within length limits', async () => {
    const summary = await summarizeArticle(testArticle);
    const wordCount = summary.split(/\s+/).length;

    expect(wordCount).toBeGreaterThanOrEqual(150);
    expect(wordCount).toBeLessThanOrEqual(200);
  });

  test('preserves key entities', async () => {
    const article = {
      content: '...President Biden announced...',
      keyEntities: ['President Biden']
    };

    const summary = await summarizeArticle(article);

    article.keyEntities.forEach(entity => {
      expect(summary).toContain(entity);
    });
  });

  test('maintains factual accuracy', async () => {
    const article = {
      content: 'The bill allocates $2.5 billion...'
    };

    const summary = await summarizeArticle(article);

    expect(summary).toMatch(/\$2\.5 billion/);
  });
});
```

### A/B Testing

```typescript
async function abTestPrompts() {
  const testArticles = await loadTestSet();

  const resultsA = await Promise.all(
    testArticles.map(article =>
      summarizeWithPromptA(article)
    )
  );

  const resultsB = await Promise.all(
    testArticles.map(article =>
      summarizeWithPromptB(article)
    )
  );

  const metrics = compareResults(resultsA, resultsB);

  console.log('Metrics:', {
    promptA: metrics.accuracy_A,
    promptB: metrics.accuracy_B,
    winner: metrics.winner
  });
}
```

### Human Evaluation

```typescript
interface HumanRating {
  articleId: string;
  aiSummary: string;
  humanRating: {
    accuracy: number; // 1-5
    completeness: number; // 1-5
    clarity: number; // 1-5
    notes: string;
  };
}

async function collectHumanRatings() {
  const summaries = await getRecentSummaries(50);

  const ratings: HumanRating[] = await Promise.all(
    summaries.map(async summary => {
      const rating = await showToHumanRater(summary);
      return {
        articleId: summary.articleId,
        aiSummary: summary.text,
        humanRating: rating
      };
    })
  );

  // Analyze results
  const avgAccuracy = average(ratings.map(r => r.humanRating.accuracy));
  const avgCompleteness = average(ratings.map(r => r.humanRating.completeness));

  if (avgAccuracy < 4.0) {
    console.warn('Low accuracy - prompt needs improvement');
  }

  return ratings;
}
```

## Performance Optimization

### 1. Caching

```typescript
import Redis from 'ioredis';

const redis = new Redis(process.env.REDIS_URL);

async function summarizeWithCache(article: Article) {
  const cacheKey = `summary:${article._id}`;

  // Check cache
  const cached = await redis.get(cacheKey);
  if (cached) {
    return JSON.parse(cached);
  }

  // Generate summary
  const summary = await summarizeArticle(article);

  // Cache for 1 hour
  await redis.setex(cacheKey, 3600, JSON.stringify(summary));

  return summary;
}
```

### 2. Batch Processing

```typescript
async function processBatch(articles: Article[]) {
  const batchSize = 10;
  const results = [];

  for (let i = 0; i < articles.length; i += batchSize) {
    const batch = articles.slice(i, i + batchSize);

    // Process batch in parallel
    const batchResults = await Promise.all(
      batch.map(article => summarizeArticle(article))
    );

    results.push(...batchResults);

    // Rate limiting delay
    if (i + batchSize < articles.length) {
      await delay(1000);
    }
  }

  return results;
}
```

### 3. Streaming for Long Responses

```typescript
async function streamSummary(article: Article) {
  const model = genAI.getGenerativeModel({
    model: 'gemini-1.5-pro'
  });

  const result = await model.generateContentStream(prompt);

  for await (const chunk of result.stream) {
    const chunkText = chunk.text();
    process.stdout.write(chunkText); // Stream to user
  }
}
```

## Security & Safety

### 1. Input Sanitization

```typescript
function sanitizeInput(content: string): string {
  // Remove potential prompt injection
  return content
    .replace(/```/g, '') // Remove code blocks
    .replace(/\[INST\]/gi, '') // Remove instruction markers
    .replace(/<\|.*?\|>/g, '') // Remove special tokens
    .trim();
}
```

### 2. Output Validation

```typescript
function validateOutput(output: string): boolean {
  // Check for harmful content
  const harmfulPatterns = [
    /personal information/i,
    /credit card/i,
    /social security/i
  ];

  for (const pattern of harmfulPatterns) {
    if (pattern.test(output)) {
      console.warn('Potentially harmful content detected');
      return false;
    }
  }

  return true;
}
```

### 3. Rate Limiting

```typescript
import rateLimit from 'express-rate-limit';

const aiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many AI requests, please try again later'
});

app.use('/api/ai/', aiLimiter);
```

### 4. Safety Settings

```typescript
const safetySettings = [
  {
    category: HarmCategory.HARM_CATEGORY_HATE_SPEECH,
    threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
  },
  {
    category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT,
    threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
  },
  {
    category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT,
    threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
  },
  {
    category: HarmCategory.HARM_CATEGORY_HARASSMENT,
    threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
  },
];
```

## Version Control for Prompts

```typescript
// Store prompts with versioning
const PROMPTS = {
  summarization: {
    v1: `...old prompt...`,
    v2: `...improved prompt...`,
    current: 'v2'
  }
};

function getPrompt(type: string, version?: string) {
  const promptVersions = PROMPTS[type];
  const v = version || promptVersions.current;
  return promptVersions[v];
}

// Use specific version
const summary = await summarize(article, { promptVersion: 'v2' });
```

## Monitoring & Observability

```typescript
async function summarizeWithLogging(article: Article) {
  const startTime = Date.now();

  try {
    const summary = await summarizeArticle(article);

    // Log success
    await logEvent({
      type: 'summarization',
      articleId: article._id,
      duration: Date.now() - startTime,
      tokenCount: estimateTokens(summary),
      status: 'success'
    });

    return summary;
  } catch (error) {
    // Log error
    await logEvent({
      type: 'summarization',
      articleId: article._id,
      duration: Date.now() - startTime,
      error: error.message,
      status: 'error'
    });

    throw error;
  }
}
```

---

For more information, see:
- [Integration Guide](./INTEGRATION.md)
- [Performance Tuning](./PERFORMANCE_TUNING.md)
- [API Reference](./API_REFERENCE.md)
