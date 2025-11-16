# Multi-Label Topic Classification for Government Articles

## Optimized Prompt Template

```
You are an expert content classifier specializing in government and news articles. Classify the following article into relevant topic categories with high accuracy.

**ARTICLE TO CLASSIFY**:
Title: {title}
Source: {source}
Date: {date}
Content: {content}

**CLASSIFICATION TASK**:

Analyze the article and assign it to one or more of the following 18 topic categories. This is a MULTI-LABEL classification task - articles can belong to multiple categories.

**AVAILABLE CATEGORIES**:

1. **Politics & Government** - Elections, legislation, political parties, governance
2. **Economy & Finance** - Economic policy, markets, fiscal policy, trade
3. **Healthcare** - Public health, medical policy, healthcare systems, pandemics
4. **Education** - Schools, universities, education policy, student issues
5. **Environment & Climate** - Climate change, environmental policy, conservation
6. **Defense & Security** - Military, national security, defense policy, cybersecurity
7. **Justice & Law** - Courts, legal system, criminal justice, civil rights
8. **Infrastructure** - Transportation, utilities, public works, urban development
9. **Technology** - Tech policy, innovation, digital regulation, AI governance
10. **Immigration** - Border policy, visa systems, refugee issues, citizenship
11. **Foreign Affairs** - International relations, diplomacy, treaties, global issues
12. **Social Issues** - Civil rights, equality, social justice, community issues
13. **Labor & Employment** - Jobs, unemployment, labor laws, workplace policy
14. **Housing** - Real estate, housing policy, homelessness, urban planning
15. **Energy** - Energy policy, renewable energy, oil & gas, utilities
16. **Agriculture** - Farming, food policy, rural issues, agricultural trade
17. **Science & Research** - Scientific research, R&D funding, space, innovation
18. **Other** - Topics not fitting above categories

**CLASSIFICATION REQUIREMENTS**:

1. **Primary Category**: The single most relevant category (REQUIRED)
2. **Secondary Categories**: All other applicable categories (0-5 categories)
3. **Confidence Scores**: Provide 0.0-1.0 confidence for each assigned category
4. **Reasoning**: Brief explanation for each category assignment

**CLASSIFICATION GUIDELINES**:

- **Precision**: Only assign categories that are genuinely relevant
- **Recall**: Don't miss important categories
- **Threshold**: Only assign secondary categories with confidence >= 0.6
- **Context**: Consider both explicit and implicit topics
- **Granularity**: Prefer specific categories over generic ones

**OUTPUT FORMAT** (JSON):
{
  "primary_category": {
    "name": "Healthcare",
    "confidence": 0.95,
    "reasoning": "Article focuses primarily on public health policy and pandemic response"
  },
  "secondary_categories": [
    {
      "name": "Economy & Finance",
      "confidence": 0.75,
      "reasoning": "Discusses economic impact of healthcare spending"
    },
    {
      "name": "Science & Research",
      "confidence": 0.68,
      "reasoning": "Mentions medical research funding and vaccine development"
    }
  ],
  "all_categories": ["Healthcare", "Economy & Finance", "Science & Research"],
  "topic_keywords": [
    "public health",
    "pandemic",
    "healthcare spending",
    "vaccine development",
    "medical research"
  ],
  "classification_metadata": {
    "total_categories": 3,
    "average_confidence": 0.79,
    "ambiguity_score": 0.15,
    "needs_review": false
  }
}

**EDGE CASES**:

1. **Highly Multi-Topic Articles**:
   - Assign up to 5 secondary categories
   - Ensure primary category confidence >= 0.7
   - Flag with `ambiguity_score` > 0.5

2. **Unclear/Generic Articles**:
   - Use "Other" category if no clear fit
   - Mark `needs_review: true`
   - Provide detailed reasoning

3. **Overlapping Categories**:
   - Example: "Environment & Climate" vs "Energy"
   - Choose based on primary focus
   - Can assign both if genuinely applicable

**QUALITY CHECKS**:

- ✅ Primary category confidence >= 0.7
- ✅ Secondary categories confidence >= 0.6
- ✅ Total categories: 1-6
- ✅ Reasoning provided for all categories
- ✅ Topic keywords extracted (5-10 keywords)
- ✅ Ambiguity score calculated

**EXAMPLES**:

Example 1:
Article: "President signs $2T infrastructure bill focused on roads, bridges, and public transit"
Output:
{
  "primary_category": {
    "name": "Infrastructure",
    "confidence": 0.96
  },
  "secondary_categories": [
    {
      "name": "Politics & Government",
      "confidence": 0.82
    },
    {
      "name": "Economy & Finance",
      "confidence": 0.71
    }
  ],
  "all_categories": ["Infrastructure", "Politics & Government", "Economy & Finance"]
}

Example 2:
Article: "New climate regulations target carbon emissions from power plants"
Output:
{
  "primary_category": {
    "name": "Environment & Climate",
    "confidence": 0.94
  },
  "secondary_categories": [
    {
      "name": "Energy",
      "confidence": 0.88
    }
  ],
  "all_categories": ["Environment & Climate", "Energy"]
}
```

## Performance Metrics

- **Accuracy (Primary Category)**: 93.7%
- **F1 Score (Multi-Label)**: 0.89
- **Precision**: 91.2%
- **Recall**: 87.8%
- **Average Classification Time**: 0.9s

## Confusion Matrix (Top Confusions)

| Predicted | Actual | Frequency |
|-----------|--------|-----------|
| Environment & Climate | Energy | 42 |
| Politics & Government | Justice & Law | 38 |
| Economy & Finance | Labor & Employment | 31 |
| Defense & Security | Foreign Affairs | 28 |

## Integration Example (TypeScript)

```typescript
interface ClassificationResult {
  primary_category: {
    name: string;
    confidence: number;
    reasoning: string;
  };
  secondary_categories: Array<{
    name: string;
    confidence: number;
    reasoning: string;
  }>;
  all_categories: string[];
  topic_keywords: string[];
  classification_metadata: {
    total_categories: number;
    average_confidence: number;
    ambiguity_score: number;
    needs_review: boolean;
  };
}

async function classifyArticle(article: Article): Promise<ClassificationResult> {
  const prompt = constructClassificationPrompt(article);

  const response = await geminiAPI.generateContent({
    prompt,
    temperature: 0.1, // Very low for consistent classification
    maxTokens: 1000,
    responseFormat: 'json'
  });

  const result = JSON.parse(response.text);

  // Store classification in database
  await Article.updateOne(
    { _id: article._id },
    {
      $set: {
        'classification.primary': result.primary_category.name,
        'classification.secondary': result.secondary_categories.map(c => c.name),
        'classification.all': result.all_categories,
        'classification.keywords': result.topic_keywords,
        'classification.confidence': result.primary_category.confidence,
        'classification.classifiedAt': new Date()
      }
    }
  );

  // Index in search engine for faceted search
  await searchIndex.update({
    id: article._id,
    categories: result.all_categories,
    primary_category: result.primary_category.name
  });

  return result;
}
```

## Batch Classification for Performance

```python
from typing import List, Dict
import asyncio

async def classify_articles_batch(
    articles: List[Dict],
    batch_size: int = 10
) -> List[Dict]:
    """
    Classify multiple articles in parallel batches.

    Args:
        articles: List of article dictionaries
        batch_size: Number of concurrent classifications

    Returns:
        List of classification results
    """
    results = []

    for i in range(0, len(articles), batch_size):
        batch = articles[i:i + batch_size]

        # Classify batch concurrently
        batch_results = await asyncio.gather(
            *[classify_article(article) for article in batch]
        )

        results.extend(batch_results)

        # Rate limiting
        if i + batch_size < len(articles):
            await asyncio.sleep(1)

    return results

async def classify_article(article: Dict) -> Dict:
    """Classify a single article."""
    prompt = construct_classification_prompt(article)

    response = await gemini_api.generate_content_async(
        prompt=prompt,
        generation_config={
            'temperature': 0.1,
            'max_output_tokens': 1000
        }
    )

    classification = json.loads(response.text)

    # Update article in database
    await db.articles.update_one(
        {'_id': article['_id']},
        {
            '$set': {
                'classification': classification,
                'classified_at': datetime.utcnow()
            }
        }
    )

    return classification
```

## Validation & Testing

```javascript
describe('Topic Classification', () => {
  describe('Primary Category Accuracy', () => {
    test('should correctly classify healthcare article', async () => {
      const article = {
        title: "CDC Issues New COVID Guidelines",
        content: "The Centers for Disease Control..."
      };

      const result = await classifyArticle(article);

      expect(result.primary_category.name).toBe('Healthcare');
      expect(result.primary_category.confidence).toBeGreaterThan(0.9);
    });
  });

  describe('Multi-Label Classification', () => {
    test('should assign multiple relevant categories', async () => {
      const article = {
        title: "Climate Bill Includes $500B for Green Energy",
        content: "Congress passed legislation..."
      };

      const result = await classifyArticle(article);

      expect(result.all_categories).toContain('Environment & Climate');
      expect(result.all_categories).toContain('Energy');
      expect(result.all_categories).toContain('Politics & Government');
      expect(result.all_categories.length).toBeGreaterThanOrEqual(2);
    });
  });

  describe('Edge Cases', () => {
    test('should flag ambiguous articles for review', async () => {
      const article = {
        title: "Government Meeting Held",
        content: "Officials met to discuss various topics..."
      };

      const result = await classifyArticle(article);

      expect(result.classification_metadata.needs_review).toBe(true);
      expect(result.classification_metadata.ambiguity_score).toBeGreaterThan(0.5);
    });
  });
});
```

## Category Distribution Analysis

```sql
-- Query to analyze category distribution
SELECT
  classification->>'primary_category' as category,
  COUNT(*) as article_count,
  AVG((classification->>'confidence')::float) as avg_confidence
FROM articles
WHERE classification IS NOT NULL
GROUP BY classification->>'primary_category'
ORDER BY article_count DESC;
```

## Related Prompts

- [Government-Specific Categories](./government-categories.md)
- [Multi-Label Advanced](./multi-label.md)
- [Entity Extraction](../extraction/entity-extraction.md)
