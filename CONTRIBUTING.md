# Contributing to AI Prompt Optimization

Thank you for your interest in contributing! This project thrives on community contributions.

## Table of Contents

1. [Code of Conduct](#code-of-conduct)
2. [How to Contribute](#how-to-contribute)
3. [Prompt Contribution Guidelines](#prompt-contribution-guidelines)
4. [Testing Requirements](#testing-requirements)
5. [Pull Request Process](#pull-request-process)
6. [Style Guide](#style-guide)

## Code of Conduct

### Our Pledge

We are committed to providing a welcoming and inclusive environment for all contributors, regardless of background or experience level.

### Expected Behavior

- Be respectful and considerate
- Accept constructive criticism gracefully
- Focus on what's best for the project
- Show empathy towards other contributors

### Unacceptable Behavior

- Harassment, discrimination, or trolling
- Personal attacks or inflammatory comments
- Publishing others' private information
- Any conduct inappropriate in a professional setting

## How to Contribute

### Reporting Bugs

1. Check if the issue already exists
2. Create a new issue with:
   - Clear, descriptive title
   - Steps to reproduce
   - Expected vs. actual behavior
   - Screenshots (if applicable)
   - Environment details

### Suggesting Enhancements

1. Open an issue describing the enhancement
2. Explain the use case and benefits
3. Include examples if possible

### Contributing Code

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-prompt`
3. Make your changes
4. Test thoroughly
5. Commit with clear messages
6. Push to your fork
7. Open a pull request

## Prompt Contribution Guidelines

### Required Components

Every prompt contribution must include:

1. **Prompt Template**: The actual prompt text
2. **Performance Metrics**: Accuracy, latency, token usage
3. **Integration Example**: Code showing how to use it
4. **Testing Results**: Validation against test cases
5. **Documentation**: Clear explanation of use case

### Prompt Template Structure

```markdown
# [Prompt Name]

## Optimized Prompt Template

```
[Your optimized prompt here]
```

## Performance Metrics

- **Accuracy**: [percentage]
- **Average Latency**: [time]
- **Token Usage**: [count]
- **User Satisfaction**: [score/5]

## Integration Example ([Language])

```[language]
[Code example]
```

## Testing Checklist

- [ ] Tested with [N] sample inputs
- [ ] Accuracy >= [threshold]
- [ ] Latency <= [threshold]
- [ ] No hallucinations detected
- [ ] Edge cases handled

## Related Prompts

- [Link to related prompt 1]
- [Link to related prompt 2]
```

### Optimization Criteria

Prompts should optimize for:

1. **Accuracy**: Factually correct outputs
2. **Consistency**: Reliable results across inputs
3. **Efficiency**: Minimal token usage
4. **Clarity**: Easy to understand and modify
5. **Specificity**: Tailored to the use case

### Testing Before Submission

Test your prompt with:

- ✅ At least 20 diverse test cases
- ✅ Edge cases (very short, very long, ambiguous)
- ✅ Different article types (news, policy, technical)
- ✅ Various sources (government, media, research)

Achieve minimum thresholds:

- **Accuracy**: >= 85%
- **Consistency**: >= 80% (similar inputs produce similar outputs)
- **Latency**: <= 3 seconds average

## Testing Requirements

### Unit Tests

```javascript
// Example test structure
describe('Your Prompt', () => {
  test('should handle typical input', () => {
    // Test implementation
  });

  test('should handle edge cases', () => {
    // Test implementation
  });

  test('should meet performance requirements', () => {
    // Test implementation
  });
});
```

### Integration Tests

Demonstrate the prompt works in a real application context.

### Performance Tests

```javascript
test('should complete within latency threshold', async () => {
  const start = Date.now();
  await yourPromptFunction(input);
  const duration = Date.now() - start;

  expect(duration).toBeLessThan(3000); // 3 seconds
});
```

## Pull Request Process

### Before Submitting

1. ✅ Run validation: `npm run validate`
2. ✅ Run tests: `npm test`
3. ✅ Format code: `npm run format`
4. ✅ Update documentation
5. ✅ Add yourself to CONTRIBUTORS.md

### PR Description Template

```markdown
## Description

[Brief description of changes]

## Type of Change

- [ ] New prompt
- [ ] Prompt optimization
- [ ] Bug fix
- [ ] Documentation update
- [ ] Configuration change

## Performance Impact

- Accuracy: [before → after]
- Latency: [before → after]
- Token usage: [before → after]

## Testing

- [ ] Unit tests added/updated
- [ ] Integration tests passed
- [ ] Manual testing completed

## Checklist

- [ ] Code follows style guidelines
- [ ] Self-reviewed the changes
- [ ] Commented complex sections
- [ ] Updated documentation
- [ ] No warnings generated
- [ ] Added tests with good coverage
- [ ] All tests pass
```

### Review Process

1. Maintainers review within 2-3 business days
2. Address feedback and make requested changes
3. Once approved, maintainers will merge

## Style Guide

### Markdown

- Use ATX-style headers (`#` not `===`)
- Include blank lines before/after headings
- Use fenced code blocks with language specification
- Keep lines under 100 characters (when possible)

### Code Examples

**JavaScript/TypeScript**:
```javascript
// Use clear, descriptive variable names
const articleSummary = await summarizeArticle(content);

// Include error handling
try {
  const result = await processArticle(article);
} catch (error) {
  console.error('Processing failed:', error);
}
```

**Python**:
```python
# Use type hints
def analyze_sentiment(content: str) -> Dict[str, Any]:
    """Analyze sentiment of article content."""
    # Implementation
```

### Prompt Text

- Be explicit and specific
- Use clear section headers (e.g., **TASK**, **REQUIREMENTS**)
- Provide examples when possible
- Specify output format exactly
- Include quality thresholds

### Documentation

- Start with a clear overview
- Include table of contents for long docs
- Use examples liberally
- Link to related documentation
- Keep it concise but complete

## Recognition

Contributors will be:
- Listed in CONTRIBUTORS.md
- Mentioned in release notes
- Credited in prompt headers (for major contributions)

## Questions?

- Open an issue for questions
- Email: hoangson091104@gmail.com
- Join discussions in Issues tab

## License

By contributing, you agree that your contributions will be licensed under the MIT License.

---

Thank you for contributing to AI Prompt Optimization! 🚀
