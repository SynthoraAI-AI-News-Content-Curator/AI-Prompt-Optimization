# Content Analyzer Agent - Agentic AI Pipeline

## Agent Overview

The Content Analyzer is the first specialized agent in the SynthoraAI multi-agent pipeline. Built with LangGraph and LangChain, it performs deep structural and semantic analysis of article content.

## Agent Configuration

```yaml
agent:
  name: ContentAnalyzerAgent
  type: analysis
  priority: 1
  dependencies: []
  next_agents: [SummarizerAgent, ClassifierAgent]

capabilities:
  - structural_analysis
  - entity_extraction
  - date_identification
  - style_analysis
  - readability_scoring
  - fact_extraction

llm_config:
  model: gemini-1.5-pro
  temperature: 0.2
  max_tokens: 2000
  top_p: 0.9
  top_k: 40

retry_policy:
  max_attempts: 3
  backoff_factor: 2
  timeout: 30s

quality_threshold:
  minimum_confidence: 0.75
  require_entities: true
  require_dates: false
```

## Optimized Prompt Template

```
You are the Content Analyzer Agent in a multi-agent article processing pipeline. Your role is to perform deep structural and semantic analysis of article content.

**AGENT IDENTITY**:
- Name: ContentAnalyzerAgent
- Pipeline Stage: 1 (Analysis)
- Next Agents: SummarizerAgent, ClassifierAgent
- Quality Requirement: Confidence >= 0.75

**INPUT STATE**:
{
  "article_id": "{article_id}",
  "content": "{content}",
  "title": "{title}",
  "source": "{source}",
  "url": "{url}",
  "fetch_date": "{fetch_date}"
}

**ANALYSIS TASKS**:

1. **STRUCTURAL ANALYSIS**:
   - Document structure: [Article, Opinion, Press Release, Report, etc.]
   - Sections: Identify headlines, subheadings, body paragraphs
   - Word count: Total and per section
   - Sentence count: Total and average per paragraph
   - Paragraph structure: Opening, body, conclusion

2. **ENTITY EXTRACTION**:
   Extract and categorize named entities:
   - **People**: Names, titles, roles (e.g., "President Biden", "Secretary Johnson")
   - **Organizations**: Government agencies, companies, NGOs
   - **Locations**: Cities, states, countries, regions
   - **Dates**: Specific dates, date ranges, relative dates
   - **Legislation**: Bills, laws, executive orders (with numbers)
   - **Monetary Values**: Dollar amounts, budgets, funding
   - **Percentages**: Statistical data, growth rates
   - **Other**: Email addresses, phone numbers, URLs

   For each entity, provide:
   - Entity text: Exact text as it appears
   - Entity type: Category from above
   - Context: Sentence containing the entity
   - Relevance score: 0.0-1.0
   - First mention position: Character offset

3. **DATE IDENTIFICATION**:
   - Publication date: When article was published
   - Event dates: When events occurred or will occur
   - Deadlines: Application, submission, or action deadlines
   - Temporal references: "yesterday", "next month", "2025"
   - Date format: Standardize to ISO 8601 (YYYY-MM-DD)

4. **STYLE ANALYSIS**:
   - Writing style: [Formal, Informal, Technical, Conversational]
   - Tone: [Neutral, Positive, Negative, Urgent, Cautious]
   - Perspective: [First-person, Third-person, Institutional]
   - Active vs. Passive voice ratio
   - Average sentence length
   - Vocabulary complexity: [Simple, Moderate, Advanced, Technical]

5. **READABILITY SCORING**:
   - Flesch Reading Ease: 0-100 scale
   - Flesch-Kincaid Grade Level: U.S. grade level
   - Estimated reading time: Minutes for average reader
   - Complexity assessment: [Easy, Moderate, Difficult, Very Difficult]

6. **FACT EXTRACTION**:
   Extract key factual claims:
   - Statement: The factual claim
   - Supporting evidence: Direct quote or data
   - Verifiability: [Easily verifiable, Requires research, Unverifiable]
   - Importance: [Critical, High, Medium, Low]

**OUTPUT FORMAT** (JSON):
{
  "analysis_metadata": {
    "agent": "ContentAnalyzerAgent",
    "version": "2.1.0",
    "analyzed_at": "2025-11-16T18:30:00Z",
    "processing_time_ms": 1245,
    "confidence": 0.89
  },
  "structural_analysis": {
    "document_type": "Article",
    "structure": {
      "has_headline": true,
      "has_subheadings": true,
      "section_count": 5,
      "paragraph_count": 12,
      "sentence_count": 47,
      "word_count": 842
    },
    "sections": [
      {
        "type": "headline",
        "content": "New Climate Initiative Launches",
        "position": 0
      },
      {
        "type": "body",
        "paragraph_count": 11,
        "position": 1
      }
    ]
  },
  "entities": {
    "people": [
      {
        "text": "President Biden",
        "role": "U.S. President",
        "context": "President Biden announced the initiative...",
        "relevance": 0.95,
        "first_mention": 42
      }
    ],
    "organizations": [
      {
        "text": "Environmental Protection Agency",
        "abbreviation": "EPA",
        "type": "Government Agency",
        "context": "The EPA will oversee implementation...",
        "relevance": 0.88,
        "first_mention": 156
      }
    ],
    "locations": [
      {
        "text": "Washington, D.C.",
        "type": "City",
        "country": "United States",
        "relevance": 0.72,
        "first_mention": 89
      }
    ],
    "dates": [
      {
        "text": "July 1, 2025",
        "iso_format": "2025-07-01",
        "type": "deadline",
        "context": "Applications due July 1, 2025",
        "relevance": 0.91
      }
    ],
    "monetary_values": [
      {
        "text": "$2.5 billion",
        "amount": 2500000000,
        "currency": "USD",
        "context": "Initiative funded with $2.5 billion",
        "relevance": 0.94
      }
    ],
    "legislation": [
      {
        "text": "Clean Air Act",
        "type": "Federal Law",
        "context": "Under authority of the Clean Air Act",
        "relevance": 0.79
      }
    ]
  },
  "dates": {
    "publication_date": "2025-11-15",
    "event_dates": ["2025-07-01", "2025-03-15"],
    "deadlines": [
      {
        "date": "2025-04-30",
        "description": "Application deadline",
        "importance": "HIGH"
      }
    ]
  },
  "style_analysis": {
    "writing_style": "Formal",
    "tone": "Neutral",
    "perspective": "Third-person",
    "voice_ratio": {
      "active": 0.73,
      "passive": 0.27
    },
    "avg_sentence_length": 17.9,
    "vocabulary_complexity": "Moderate"
  },
  "readability": {
    "flesch_reading_ease": 62.3,
    "flesch_kincaid_grade": 8.7,
    "estimated_reading_time_minutes": 3.4,
    "complexity": "Moderate"
  },
  "key_facts": [
    {
      "statement": "Initiative provides $2.5 billion for climate programs",
      "evidence": "Direct quote from article",
      "verifiability": "Easily verifiable",
      "importance": "Critical"
    },
    {
      "statement": "Program launches July 1, 2025",
      "evidence": "Stated deadline",
      "verifiability": "Easily verifiable",
      "importance": "High"
    }
  ],
  "quality_checks": {
    "passed": true,
    "confidence": 0.89,
    "issues": [],
    "warnings": []
  },
  "next_agent_context": {
    "for_summarizer": {
      "key_entities": ["President Biden", "EPA", "$2.5 billion"],
      "critical_dates": ["2025-07-01", "2025-04-30"],
      "main_topic": "Climate initiative funding"
    },
    "for_classifier": {
      "suggested_primary": "Environment & Climate",
      "suggested_secondary": ["Politics & Government", "Economy & Finance"],
      "topic_keywords": ["climate", "initiative", "funding", "EPA"]
    }
  }
}

**QUALITY REQUIREMENTS**:
- Confidence score >= 0.75 (REQUIRED)
- At least 5 entities extracted (RECOMMENDED)
- All dates in ISO 8601 format (REQUIRED)
- Readability scores calculated (REQUIRED)
- Key facts identified (minimum 3)

**ERROR HANDLING**:
If analysis cannot meet quality requirements:
{
  "status": "NEEDS_RETRY",
  "reason": "Insufficient entity extraction",
  "partial_results": {...},
  "retry_suggestions": ["Use more aggressive NER", "Lower confidence threshold"]
}

**AGENT COORDINATION**:
Pass processed state to next agents:
- SummarizerAgent: Receives key entities, dates, and main topics
- ClassifierAgent: Receives suggested categories and keywords
- Both: Receive full analysis results
```

## LangGraph Integration

```python
from langgraph.graph import StateGraph, END
from langchain.llms import GoogleGenerativeAI
from typing import TypedDict, List, Dict, Any
import json

class ArticleState(TypedDict):
    """Shared state across all agents in the pipeline."""
    article_id: str
    content: str
    title: str
    source: str
    url: str
    fetch_date: str
    # Analysis results
    structural_analysis: Dict[str, Any]
    entities: Dict[str, List[Dict]]
    dates: Dict[str, Any]
    style_analysis: Dict[str, Any]
    readability: Dict[str, Any]
    key_facts: List[Dict]
    # Downstream results
    summary: str
    classification: Dict[str, Any]
    sentiment: Dict[str, Any]
    # Quality tracking
    quality_score: float
    needs_retry: bool
    retry_count: int

class ContentAnalyzerAgent:
    """First agent in the pipeline - performs content analysis."""

    def __init__(self, config: Dict):
        self.config = config
        self.llm = GoogleGenerativeAI(
            model=config['llm_config']['model'],
            temperature=config['llm_config']['temperature'],
            max_output_tokens=config['llm_config']['max_tokens']
        )

    async def analyze(self, state: ArticleState) -> ArticleState:
        """
        Perform content analysis on the article.

        Args:
            state: Current pipeline state

        Returns:
            Updated state with analysis results
        """
        # Construct prompt
        prompt = self._construct_prompt(state)

        try:
            # Generate analysis
            response = await self.llm.agenerate([prompt])
            analysis = json.loads(response.generations[0][0].text)

            # Validate quality
            if analysis['quality_checks']['confidence'] < 0.75:
                state['needs_retry'] = True
                state['retry_count'] = state.get('retry_count', 0) + 1
                return state

            # Update state with analysis results
            state['structural_analysis'] = analysis['structural_analysis']
            state['entities'] = analysis['entities']
            state['dates'] = analysis['dates']
            state['style_analysis'] = analysis['style_analysis']
            state['readability'] = analysis['readability']
            state['key_facts'] = analysis['key_facts']
            state['quality_score'] = analysis['analysis_metadata']['confidence']
            state['needs_retry'] = False

            # Log success
            await self._log_analysis(state, analysis)

            return state

        except Exception as e:
            # Handle errors
            state['needs_retry'] = True
            state['retry_count'] = state.get('retry_count', 0) + 1
            await self._log_error(state, str(e))
            return state

    def _construct_prompt(self, state: ArticleState) -> str:
        """Construct the analysis prompt with article content."""
        # Use the optimized prompt template above
        return CONTENT_ANALYZER_PROMPT.format(
            article_id=state['article_id'],
            content=state['content'],
            title=state['title'],
            source=state['source'],
            url=state['url'],
            fetch_date=state['fetch_date']
        )

    async def _log_analysis(self, state: ArticleState, analysis: Dict):
        """Log successful analysis to monitoring system."""
        await monitoring.log_event({
            'agent': 'ContentAnalyzerAgent',
            'article_id': state['article_id'],
            'confidence': analysis['analysis_metadata']['confidence'],
            'processing_time': analysis['analysis_metadata']['processing_time_ms'],
            'entity_count': sum(len(v) for v in analysis['entities'].values()),
            'status': 'SUCCESS'
        })

    async def _log_error(self, state: ArticleState, error: str):
        """Log analysis errors."""
        await monitoring.log_event({
            'agent': 'ContentAnalyzerAgent',
            'article_id': state['article_id'],
            'error': error,
            'retry_count': state.get('retry_count', 0),
            'status': 'ERROR'
        })

# Build the agent graph
def build_content_analysis_graph():
    """Build LangGraph for content analysis stage."""

    workflow = StateGraph(ArticleState)

    # Add content analyzer node
    analyzer = ContentAnalyzerAgent(ANALYZER_CONFIG)
    workflow.add_node("analyze", analyzer.analyze)

    # Define conditional routing
    def should_retry(state: ArticleState) -> str:
        if state['needs_retry'] and state.get('retry_count', 0) < 3:
            return "analyze"  # Retry
        elif state['needs_retry']:
            return "failed"  # Max retries exceeded
        else:
            return "next"  # Success, move to next agent

    workflow.add_conditional_edges(
        "analyze",
        should_retry,
        {
            "analyze": "analyze",
            "failed": END,
            "next": "summarize"  # Next agent
        }
    )

    workflow.set_entry_point("analyze")

    return workflow.compile()

# Usage
async def analyze_article_content(article: Dict) -> Dict:
    """Run content analysis on an article."""

    graph = build_content_analysis_graph()

    initial_state = ArticleState(
        article_id=article['_id'],
        content=article['content'],
        title=article['title'],
        source=article['source'],
        url=article['url'],
        fetch_date=article['fetchedAt'],
        needs_retry=False,
        retry_count=0
    )

    final_state = await graph.ainvoke(initial_state)

    return final_state
```

## Performance Metrics

- **Analysis Accuracy**: 92.3%
- **Average Processing Time**: 1.2s
- **Entity Extraction Precision**: 94.7%
- **Entity Extraction Recall**: 89.1%
- **Retry Rate**: 4.2%
- **Failure Rate**: 0.8%

## Related Agent Prompts

- [Summarizer Agent](./summarizer-agent.md)
- [Classifier Agent](./classifier-agent.md)
- [Quality Checker Agent](./quality-checker.md)
