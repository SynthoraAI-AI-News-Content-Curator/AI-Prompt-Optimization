#!/usr/bin/env node

/**
 * Prompt Validation Script
 *
 * Validates all prompt templates for:
 * - Proper formatting
 * - Required sections
 * - Token limits
 * - Example quality
 */

const fs = require('fs');
const path = require('path');

// Configuration
const PROMPTS_DIR = path.join(__dirname, '..', 'prompts');
const MAX_PROMPT_TOKENS = 3000; // Approximate limit

// Validation rules
const REQUIRED_SECTIONS = [
  'Optimized Prompt Template',
  'Performance Metrics',
  'Integration Example',
];

const RECOMMENDED_SECTIONS = [
  'Optimization History',
  'Testing Checklist',
  'Related Prompts',
];

/**
 * Estimate token count (rough approximation)
 */
function estimateTokens(text) {
  // Rough estimate: ~4 characters per token
  return Math.ceil(text.length / 4);
}

/**
 * Validate a single prompt file
 */
function validatePromptFile(filePath) {
  const content = fs.readFileSync(filePath, 'utf-8');
  const fileName = path.basename(filePath);
  const errors = [];
  const warnings = [];

  console.log(`\n📄 Validating: ${fileName}`);

  // Check required sections
  REQUIRED_SECTIONS.forEach(section => {
    if (!content.includes(section)) {
      errors.push(`Missing required section: "${section}"`);
    }
  });

  // Check recommended sections
  RECOMMENDED_SECTIONS.forEach(section => {
    if (!content.includes(section)) {
      warnings.push(`Missing recommended section: "${section}"`);
    }
  });

  // Check token count
  const tokenCount = estimateTokens(content);
  if (tokenCount > MAX_PROMPT_TOKENS) {
    warnings.push(
      `Prompt may be too long: ~${tokenCount} tokens (max recommended: ${MAX_PROMPT_TOKENS})`
    );
  }

  // Check for examples
  if (!content.includes('Example') && !content.includes('EXAMPLE')) {
    warnings.push('No examples found - consider adding examples for clarity');
  }

  // Check for output format specification
  if (!content.includes('OUTPUT FORMAT') && !content.includes('Output format')) {
    errors.push('Missing output format specification');
  }

  // Check for JSON format if applicable
  if (content.includes('JSON') && !content.includes('```json')) {
    warnings.push('JSON mentioned but no JSON code block found');
  }

  // Check for integration examples
  if (!content.includes('```typescript') && !content.includes('```python')) {
    warnings.push('Missing code integration examples');
  }

  // Report results
  if (errors.length === 0 && warnings.length === 0) {
    console.log('  ✅ All checks passed!');
  } else {
    if (errors.length > 0) {
      console.log('  ❌ Errors:');
      errors.forEach(err => console.log(`     - ${err}`));
    }
    if (warnings.length > 0) {
      console.log('  ⚠️  Warnings:');
      warnings.forEach(warn => console.log(`     - ${warn}`));
    }
  }

  return { fileName, errors, warnings, tokenCount };
}

/**
 * Recursively find all .md files in a directory
 */
function findMarkdownFiles(dir) {
  const files = [];

  function traverse(currentDir) {
    const entries = fs.readdirSync(currentDir, { withFileTypes: true });

    entries.forEach(entry => {
      const fullPath = path.join(currentDir, entry.name);

      if (entry.isDirectory()) {
        traverse(fullPath);
      } else if (entry.isFile() && entry.name.endsWith('.md')) {
        files.push(fullPath);
      }
    });
  }

  traverse(dir);
  return files;
}

/**
 * Main validation function
 */
function main() {
  console.log('🔍 AI Prompt Validation Tool\n');
  console.log(`Scanning: ${PROMPTS_DIR}\n`);

  const promptFiles = findMarkdownFiles(PROMPTS_DIR);

  if (promptFiles.length === 0) {
    console.log('❌ No prompt files found!');
    process.exit(1);
  }

  console.log(`Found ${promptFiles.length} prompt file(s)`);

  const results = promptFiles.map(validatePromptFile);

  // Summary
  console.log('\n' + '='.repeat(60));
  console.log('📊 VALIDATION SUMMARY');
  console.log('='.repeat(60));

  const totalErrors = results.reduce((sum, r) => sum + r.errors.length, 0);
  const totalWarnings = results.reduce((sum, r) => sum + r.warnings.length, 0);
  const avgTokens = Math.round(
    results.reduce((sum, r) => sum + r.tokenCount, 0) / results.length
  );

  console.log(`Total Files: ${results.length}`);
  console.log(`Total Errors: ${totalErrors}`);
  console.log(`Total Warnings: ${totalWarnings}`);
  console.log(`Average Tokens: ~${avgTokens}`);

  if (totalErrors > 0) {
    console.log('\n❌ Validation failed! Please fix errors before proceeding.');
    process.exit(1);
  } else if (totalWarnings > 0) {
    console.log('\n⚠️  Validation passed with warnings. Consider addressing them.');
    process.exit(0);
  } else {
    console.log('\n✅ All prompts validated successfully!');
    process.exit(0);
  }
}

// Run validation
if (require.main === module) {
  main();
}

module.exports = { validatePromptFile, estimateTokens };
