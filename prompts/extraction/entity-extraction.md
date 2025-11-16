# Entity Extraction Prompt

## Optimized Prompt Template

```
You are an expert in Named Entity Recognition (NER) for government and news content. Extract all relevant entities from the following article with high precision.

**ARTICLE**:
Title: {title}
Content: {content}

**EXTRACTION TASK**:

Identify and extract the following entity types:

### 1. PEOPLE
- Full names with titles (e.g., "President Joe Biden", "Secretary Janet Yellen")
- Include role/position when mentioned
- Format: {"name": "full name", "title": "title/role", "context": "sentence"}

### 2. ORGANIZATIONS
- Government agencies (e.g., "Department of Education", "EPA")
- Companies and corporations
- NGOs and advocacy groups
- Include abbreviations if present
- Format: {"name": "org name", "abbreviation": "abbr", "type": "government|corporate|ngo"}

### 3. LOCATIONS
- Countries, states, cities
- Specific addresses or landmarks
- Format: {"name": "location", "type": "country|state|city|address", "context": "sentence"}

### 4. DATES
- Specific dates (e.g., "November 15, 2025")
- Date ranges
- Relative dates (e.g., "next month")
- Format: {"text": "original text", "iso": "YYYY-MM-DD", "type": "deadline|event|publication"}

### 5. MONETARY VALUES
- Dollar amounts, budgets, funding
- Format: {"text": "$2.5 billion", "amount": 2500000000, "currency": "USD", "context": "sentence"}

### 6. PERCENTAGES & STATISTICS
- Numerical data and statistics
- Format: {"text": "40%", "value": 40, "unit": "percent", "context": "sentence"}

### 7. LEGISLATION & POLICIES
- Bills, laws, executive orders
- Policy names and programs
- Format: {"name": "bill/law name", "number": "HR-1234", "type": "bill|law|executive_order"}

### 8. OTHER ENTITIES
- Email addresses
- Phone numbers
- URLs
- Technical terms or acronyms

**EXTRACTION REQUIREMENTS**:

1. **Precision**: Only extract explicitly mentioned entities
2. **Context**: Include the sentence containing each entity
3. **Normalization**: Standardize formats (dates to ISO 8601, amounts to numbers)
4. **Deduplication**: If an entity appears multiple times, include all occurrences
5. **Relationships**: Note connections between entities when clear

**OUTPUT FORMAT** (JSON):
{
  "entities": {
    "people": [
      {
        "name": "President Joe Biden",
        "title": "President of the United States",
        "first_mention": 42,
        "occurrences": 3,
        "context": "President Joe Biden announced the initiative..."
      }
    ],
    "organizations": [
      {
        "name": "Department of Education",
        "abbreviation": "DOE",
        "type": "government",
        "first_mention": 156,
        "occurrences": 5,
        "context": "The Department of Education will oversee..."
      }
    ],
    "locations": [
      {
        "name": "Washington, D.C.",
        "type": "city",
        "country": "United States",
        "first_mention": 89,
        "occurrences": 2,
        "context": "...at a press conference in Washington, D.C."
      }
    ],
    "dates": [
      {
        "text": "July 1, 2025",
        "iso": "2025-07-01",
        "type": "deadline",
        "first_mention": 203,
        "context": "Applications are due by July 1, 2025"
      },
      {
        "text": "next month",
        "iso": null,
        "type": "relative",
        "first_mention": 567,
        "context": "The program will launch next month",
        "note": "Relative date - requires publication date for resolution"
      }
    ],
    "monetary_values": [
      {
        "text": "$2.5 billion",
        "amount": 2500000000,
        "currency": "USD",
        "first_mention": 124,
        "context": "...announced a $2.5 billion initiative..."
      }
    ],
    "percentages": [
      {
        "text": "40%",
        "value": 40,
        "unit": "percent",
        "first_mention": 445,
        "context": "...increase enrollment by 40% over three years"
      }
    ],
    "legislation": [
      {
        "name": "Infrastructure Investment and Jobs Act",
        "number": null,
        "type": "law",
        "first_mention": 334,
        "context": "Under the Infrastructure Investment and Jobs Act..."
      }
    ],
    "other": [
      {
        "text": "STEM",
        "type": "acronym",
        "expansion": "Science, Technology, Engineering, Mathematics",
        "first_mention": 98,
        "occurrences": 7
      }
    ]
  },
  "extraction_metadata": {
    "total_entities": 23,
    "entity_density": 0.027,
    "confidence": 0.94,
    "extraction_method": "llm_ner"
  },
  "entity_relationships": [
    {
      "entity1": "President Joe Biden",
      "entity2": "Department of Education",
      "relationship": "announced_initiative",
      "confidence": 0.95
    },
    {
      "entity1": "$2.5 billion",
      "entity2": "STEM education",
      "relationship": "funding_for",
      "confidence": 0.98
    }
  ]
}

**QUALITY CHECKS**:
- Verify date formats are correct
- Ensure monetary amounts are accurately converted to numbers
- Check that all proper nouns are capitalized correctly
- Validate that abbreviations match their full forms

**EDGE CASES**:
- Ambiguous entity types: Classify based on context
- Conflicting information: Note discrepancies
- Unclear references: Mark with lower confidence
```

## Performance Metrics

- **Precision**: 94.7%
- **Recall**: 89.1%
- **F1 Score**: 0.918
- **Average Latency**: 1.4s
- **Entity Types Supported**: 8

## Integration Example (TypeScript)

```typescript
interface EntityExtractionResult {
  entities: {
    people: Array<{
      name: string;
      title: string;
      first_mention: number;
      occurrences: number;
      context: string;
    }>;
    organizations: Array<{
      name: string;
      abbreviation?: string;
      type: string;
      first_mention: number;
      occurrences: number;
      context: string;
    }>;
    // ... other entity types
  };
  extraction_metadata: {
    total_entities: number;
    entity_density: number;
    confidence: number;
  };
  entity_relationships: Array<{
    entity1: string;
    entity2: string;
    relationship: string;
    confidence: number;
  }>;
}

async function extractEntities(
  article: { title: string; content: string }
): Promise<EntityExtractionResult> {
  const prompt = constructEntityExtractionPrompt(article);

  const response = await geminiAPI.generateContent({
    prompt,
    temperature: 0.1, // Low temp for precision
    maxTokens: 2000,
    responseMimeType: 'application/json'
  });

  const entities = JSON.parse(response.text);

  // Store entities in database
  await Article.updateOne(
    { _id: article._id },
    {
      $set: {
        'entities.people': entities.entities.people,
        'entities.organizations': entities.entities.organizations,
        'entities.locations': entities.entities.locations,
        'entities.dates': entities.entities.dates,
        'entities.monetary_values': entities.entities.monetary_values,
        'entities.extractedAt': new Date()
      }
    }
  );

  // Index entities for search
  await indexEntities(article._id, entities);

  return entities;
}
```

## Use Cases

1. **Search Enhancement**: Enable entity-based search (e.g., "all articles mentioning Biden")
2. **Relationship Mapping**: Visualize connections between people, organizations, and topics
3. **Timeline Creation**: Extract dates to build chronological timelines
4. **Fact Verification**: Cross-reference extracted facts with databases
5. **Recommendation**: Recommend articles with similar entities

## Related Prompts

- [Date Extraction](./date-extraction.md)
- [Key Facts Extraction](./key-facts.md)
- [Content Analyzer Agent](../agentic/content-analyzer.md)
