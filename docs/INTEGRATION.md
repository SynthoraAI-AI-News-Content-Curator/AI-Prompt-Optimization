# Integration Guide - AI Prompt Optimization

This guide provides comprehensive instructions for integrating AI-optimized prompts into the SynthoraAI project.

## Table of Contents

1. [Quick Start](#quick-start)
2. [Backend Integration](#backend-integration)
3. [Frontend Integration](#frontend-integration)
4. [Agentic AI Pipeline](#agentic-ai-pipeline)
5. [Environment Configuration](#environment-configuration)
6. [Testing Integration](#testing-integration)
7. [Troubleshooting](#troubleshooting)

## Quick Start

### Installation

```bash
# Clone the AI Prompt Optimization repository
git clone https://github.com/SynthoraAI-AI-News-Content-Curator/AI-Prompt-Optimization.git

# Navigate to your SynthoraAI project
cd AI-Gov-Content-Curator

# Install AI Prompt Optimization as a dependency (if packaged)
npm install ai-prompt-optimization
# or
pip install ai-prompt-optimization
```

### Basic Usage

```typescript
import { summarizationPrompt } from 'ai-prompt-optimization';

const summary = await generateSummary({
  content: article.content,
  source: article.source,
  maxLength: 200
});
```

## Backend Integration

### Express.js/Next.js API Routes

#### 1. Article Summarization

**File**: `backend/services/summarization.ts`

```typescript
import { GoogleGenerativeAI } from '@google/generative-ai';
import { summarizationPrompt } from 'ai-prompt-optimization/prompts/summarization';
import { geminiConfig } from 'ai-prompt-optimization/configs';

interface SummarizationOptions {
  content: string;
  source: string;
  date: string;
  articleType: string;
  url: string;
  maxLength?: number;
}

export async function summarizeArticle(
  options: SummarizationOptions
): Promise<string> {
  // Initialize Gemini with optimized config
  const genAI = new GoogleGenerativeAI(process.env.GOOGLE_AI_API_KEY!);
  const model = genAI.getGenerativeModel({
    model: geminiConfig.summarization.model,
    generationConfig: {
      temperature: geminiConfig.summarization.temperature,
      topP: geminiConfig.summarization.top_p,
      topK: geminiConfig.summarization.top_k,
      maxOutputTokens: geminiConfig.summarization.max_output_tokens,
    },
    safetySettings: geminiConfig.summarization.safety_settings,
  });

  // Construct optimized prompt
  const prompt = summarizationPrompt.government({
    content: options.content,
    source: options.source,
    date: options.date,
    article_type: options.articleType,
    url: options.url,
    maxLength: options.maxLength || 200,
  });

  try {
    // Generate summary with retry logic
    const result = await retryWithBackoff(
      () => model.generateContent(prompt),
      3,
      1000
    );

    const summary = result.response.text();

    // Validate summary length
    const wordCount = summary.split(/\s+/).length;
    if (wordCount < 100 || wordCount > 250) {
      console.warn(`Summary length (${wordCount}) outside target range`);
    }

    return summary;
  } catch (error) {
    console.error('Summarization error:', error);
    throw new Error('Failed to generate summary');
  }
}

// Retry helper
async function retryWithBackoff<T>(
  fn: () => Promise<T>,
  maxAttempts: number,
  initialDelay: number
): Promise<T> {
  let lastError: any;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (error: any) {
      lastError = error;

      if (attempt < maxAttempts) {
        const delay = initialDelay * Math.pow(2, attempt - 1);
        console.log(`Retry attempt ${attempt} after ${delay}ms`);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }

  throw lastError;
}
```

**API Route**: `backend/pages/api/articles/summarize.ts`

```typescript
import { NextApiRequest, NextApiResponse } from 'next';
import { summarizeArticle } from '../../services/summarization';
import Article from '../../models/Article';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { articleId } = req.body;

    // Fetch article from database
    const article = await Article.findById(articleId);
    if (!article) {
      return res.status(404).json({ error: 'Article not found' });
    }

    // Generate summary using optimized prompt
    const summary = await summarizeArticle({
      content: article.content,
      source: article.source,
      date: article.publishedDate,
      articleType: article.type || 'Article',
      url: article.url,
    });

    // Update article with summary
    article.summary = summary;
    article.summarizedAt = new Date();
    await article.save();

    return res.status(200).json({
      success: true,
      summary,
      articleId: article._id,
    });
  } catch (error: any) {
    console.error('API error:', error);
    return res.status(500).json({
      error: 'Failed to generate summary',
      message: error.message,
    });
  }
}
```

#### 2. Sentiment Analysis Integration

**File**: `backend/services/sentiment.ts`

```typescript
import { GoogleGenerativeAI } from '@google/generative-ai';
import { sentimentPrompt } from 'ai-prompt-optimization/prompts/sentiment';
import { geminiConfig } from 'ai-prompt-optimization/configs';

interface SentimentResult {
  overall_sentiment: string;
  confidence: number;
  emotional_tone: {
    primary: string[];
    intensity: string;
  };
  objectivity_score: number;
  urgency_level: string;
  controversy_score: number;
  stakeholder_perception: Record<string, string>;
  key_indicators: Array<{
    phrase: string;
    sentiment: string;
    impact: string;
  }>;
  explanation: string;
}

export async function analyzeSentiment(
  content: string,
  metadata: Record<string, any> = {}
): Promise<SentimentResult> {
  const genAI = new GoogleGenerativeAI(process.env.GOOGLE_AI_API_KEY!);
  const model = genAI.getGenerativeModel({
    model: geminiConfig.sentiment_analysis.model,
    generationConfig: {
      temperature: geminiConfig.sentiment_analysis.temperature,
      topP: geminiConfig.sentiment_analysis.top_p,
      maxOutputTokens: geminiConfig.sentiment_analysis.max_output_tokens,
      responseMimeType: 'application/json',
    },
  });

  const prompt = sentimentPrompt.analyze({ content, metadata });

  try {
    const result = await model.generateContent(prompt);
    const sentimentData = JSON.parse(result.response.text());

    // Validate result
    if (sentimentData.confidence < 0.5) {
      console.warn('Low confidence sentiment analysis:', sentimentData);
    }

    return sentimentData;
  } catch (error) {
    console.error('Sentiment analysis error:', error);
    throw new Error('Failed to analyze sentiment');
  }
}
```

#### 3. Classification Integration

**File**: `backend/services/classification.ts`

```typescript
import { GoogleGenerativeAI } from '@google/generative-ai';
import { classificationPrompt } from 'ai-prompt-optimization/prompts/classification';
import { geminiConfig } from 'ai-prompt-optimization/configs';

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

export async function classifyArticle(article: {
  title: string;
  content: string;
  source: string;
  date: string;
}): Promise<ClassificationResult> {
  const genAI = new GoogleGenerativeAI(process.env.GOOGLE_AI_API_KEY!);
  const model = genAI.getGenerativeModel({
    model: geminiConfig.classification.model,
    generationConfig: {
      temperature: geminiConfig.classification.temperature,
      topP: geminiConfig.classification.top_p,
      maxOutputTokens: geminiConfig.classification.max_output_tokens,
      responseMimeType: 'application/json',
    },
  });

  const prompt = classificationPrompt.multiLabel(article);

  try {
    const result = await model.generateContent(prompt);
    const classification = JSON.parse(result.response.text());

    // Quality checks
    if (classification.primary_category.confidence < 0.7) {
      console.warn('Low confidence classification:', classification);
    }

    if (classification.classification_metadata.needs_review) {
      // Flag for manual review
      await flagForReview(article, classification);
    }

    return classification;
  } catch (error) {
    console.error('Classification error:', error);
    throw new Error('Failed to classify article');
  }
}

async function flagForReview(article: any, classification: ClassificationResult) {
  // Implementation for flagging articles needing manual review
  console.log(`Article flagged for review: ${article.title}`);
  // Could send to admin dashboard, Slack, etc.
}
```

#### 4. Bias Detection Integration

**File**: `backend/services/biasDetection.ts`

```typescript
import { GoogleGenerativeAI } from '@google/generative-ai';
import { biasPrompt } from 'ai-prompt-optimization/prompts/bias-detection';

export async function detectBias(article: {
  title: string;
  content: string;
  source: string;
  date: string;
}) {
  const genAI = new GoogleGenerativeAI(process.env.GOOGLE_AI_API_KEY!);
  const model = genAI.getGenerativeModel({
    model: 'gemini-1.5-pro',
    generationConfig: {
      temperature: 0.25,
      responseMimeType: 'application/json',
    },
  });

  const prompt = biasPrompt.politicalBias(article);
  const result = await model.generateContent(prompt);

  return JSON.parse(result.response.text());
}
```

## Frontend Integration

### Article Q&A Component

**File**: `frontend/components/ArticleQA.tsx`

```typescript
import React, { useState } from 'react';
import { qaPrompt } from 'ai-prompt-optimization/prompts/qa';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

export function ArticleQA({ articleId, article }: { articleId: string; article: any }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim()) return;

    // Add user message
    const userMessage: Message = { role: 'user', content: question };
    setMessages(prev => [...prev, userMessage]);
    setLoading(true);

    try {
      // Call backend API
      const response = await fetch('/api/articles/qa', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          articleId,
          question,
          conversationHistory: messages,
        }),
      });

      const data = await response.json();

      // Add assistant response
      const assistantMessage: Message = {
        role: 'assistant',
        content: data.answer,
      };
      setMessages(prev => [...prev, assistantMessage]);
      setQuestion('');
    } catch (error) {
      console.error('Q&A error:', error);
      // Show error message
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="article-qa">
      <h3>Ask ArticleIQ</h3>

      <div className="messages">
        {messages.map((msg, idx) => (
          <div key={idx} className={`message message-${msg.role}`}>
            <strong>{msg.role === 'user' ? 'You' : 'ArticleIQ'}:</strong>
            <p>{msg.content}</p>
          </div>
        ))}
        {loading && <div className="loading">ArticleIQ is thinking...</div>}
      </div>

      <form onSubmit={handleSubmit}>
        <input
          type="text"
          value={question}
          onChange={e => setQuestion(e.target.value)}
          placeholder="Ask a question about this article..."
          disabled={loading}
        />
        <button type="submit" disabled={loading || !question.trim()}>
          Ask
        </button>
      </form>
    </div>
  );
}
```

## Agentic AI Pipeline

### LangGraph Integration

**File**: `agentic_ai/core/pipeline.py`

```python
from ai_prompt_optimization.agentic import (
    ContentAnalyzerAgent,
    SummarizerAgent,
    ClassifierAgent,
    SentimentAgent,
    QualityCheckerAgent
)
from langgraph.graph import StateGraph, END
from typing import Dict, Any

class AgenticPipeline:
    """Multi-agent article processing pipeline."""

    def __init__(self):
        # Initialize agents with optimized prompts
        self.content_analyzer = ContentAnalyzerAgent()
        self.summarizer = SummarizerAgent()
        self.classifier = ClassifierAgent()
        self.sentiment_analyzer = SentimentAgent()
        self.quality_checker = QualityCheckerAgent()

        # Build pipeline graph
        self.graph = self._build_graph()

    def _build_graph(self) -> StateGraph:
        """Build the agent workflow graph."""
        workflow = StateGraph(ArticleState)

        # Add nodes
        workflow.add_node("intake", self._intake_node)
        workflow.add_node("analyze", self.content_analyzer.analyze)
        workflow.add_node("summarize", self.summarizer.summarize)
        workflow.add_node("classify", self.classifier.classify)
        workflow.add_node("sentiment", self.sentiment_analyzer.analyze_sentiment)
        workflow.add_node("quality_check", self.quality_checker.check)
        workflow.add_node("output", self._output_node)

        # Define edges
        workflow.set_entry_point("intake")
        workflow.add_edge("intake", "analyze")
        workflow.add_edge("analyze", "summarize")
        workflow.add_edge("summarize", "classify")
        workflow.add_edge("classify", "sentiment")
        workflow.add_edge("sentiment", "quality_check")

        # Conditional routing from quality check
        workflow.add_conditional_edges(
            "quality_check",
            self._route_after_quality_check,
            {
                "retry": "analyze",  # Retry from analysis
                "output": "output",  # Success
                "failed": END  # Max retries exceeded
            }
        )

        workflow.add_edge("output", END)

        return workflow.compile()

    async def process_article(self, article: Dict[str, Any]) -> Dict[str, Any]:
        """
        Process an article through the multi-agent pipeline.

        Args:
            article: Article data with content, metadata, etc.

        Returns:
            Processed article with summary, classification, sentiment, etc.
        """
        initial_state = ArticleState(
            article_id=article['id'],
            content=article['content'],
            title=article.get('title', ''),
            source=article.get('source', ''),
            url=article.get('url', ''),
            retry_count=0,
            needs_retry=False
        )

        final_state = await self.graph.ainvoke(initial_state)

        return {
            'article_id': final_state['article_id'],
            'summary': final_state.get('summary'),
            'classification': final_state.get('classification'),
            'sentiment': final_state.get('sentiment'),
            'entities': final_state.get('entities'),
            'quality_score': final_state.get('quality_score'),
            'processed_at': datetime.utcnow().isoformat()
        }
```

## Environment Configuration

Create a `.env` file in your project root:

```bash
# Google AI / Gemini API Keys
GOOGLE_AI_API_KEY=your_primary_key
GOOGLE_AI_API_KEY1=your_fallback_key_1
GOOGLE_AI_API_KEY2=your_fallback_key_2
GOOGLE_AI_API_KEY3=your_fallback_key_3

# MongoDB
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/database

# Pinecone (for RAG)
PINECONE_API_KEY=your_pinecone_key
PINECONE_ENVIRONMENT=us-west1-gcp
PINECONE_INDEX_NAME=articles

# Redis (for caching)
REDIS_URL=redis://localhost:6379

# Feature Flags
ENABLE_AI_SUMMARIZATION=true
ENABLE_SENTIMENT_ANALYSIS=true
ENABLE_BIAS_DETECTION=true
ENABLE_CLASSIFICATION=true
ENABLE_AGENTIC_PIPELINE=false

# Performance Settings
AI_BATCH_SIZE=10
AI_MAX_CONCURRENT=5
AI_CACHE_TTL=3600
```

## Testing Integration

```typescript
import { summarizeArticle } from './services/summarization';
import { classifyArticle } from './services/classification';

describe('AI Prompt Integration', () => {
  test('should summarize article correctly', async () => {
    const result = await summarizeArticle({
      content: 'Test article content...',
      source: 'TestSource',
      date: '2025-11-16',
      articleType: 'Article',
      url: 'https://example.com',
    });

    expect(result).toBeDefined();
    expect(result.split(/\s+/).length).toBeGreaterThan(100);
    expect(result.split(/\s+/).length).toBeLessThan(250);
  });

  test('should classify article with high confidence', async () => {
    const result = await classifyArticle({
      title: 'New Healthcare Bill Passes',
      content: 'Healthcare legislation...',
      source: 'TestSource',
      date: '2025-11-16',
    });

    expect(result.primary_category.name).toBe('Healthcare');
    expect(result.primary_category.confidence).toBeGreaterThan(0.7);
  });
});
```

## Troubleshooting

### Common Issues

1. **Rate Limiting**
   - Solution: Implement retry logic with exponential backoff
   - Use API key rotation

2. **Low Confidence Scores**
   - Review input data quality
   - Adjust temperature settings
   - Consider prompt refinement

3. **Slow Response Times**
   - Enable caching
   - Use batch processing
   - Consider using Gemini Flash for non-critical tasks

4. **JSON Parsing Errors**
   - Set `responseMimeType: 'application/json'`
   - Add JSON validation
   - Implement fallback parsing

For more help, see [Best Practices](./BEST_PRACTICES.md) or open an issue.
