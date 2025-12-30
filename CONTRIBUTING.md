# Contributing to IYF Devotee Manager

## Development Setup

1. **Fork and clone**
2. **Install dependencies**: `npm install`
3. **Set up environment**: Copy `.env.example` to `.env.local`
4. **Seed database**: `npx tsx scripts/seed.ts`
5. **Run dev server**: `npm run dev`

## Code Standards

### TypeScript
- Use strict mode
- Define types for all functions
- No `any` types without justification
- Use Zod for runtime validation

### Components
- Functional components only
- Use hooks for state management
- Extract reusable logic into custom hooks
- Keep components under 200 lines

### Naming Conventions
- **Files**: kebab-case (`student-form.tsx`)
- **Components**: PascalCase (`StudentForm`)
- **Functions**: camelCase (`fetchStudents`)
- **Constants**: UPPER_SNAKE_CASE (`DEFAULT_PAGE_SIZE`)

### Git Workflow
1. Create feature branch: `git checkout -b feat/add-email-notifications`
2. Make changes and commit: `git commit -m "feat: Add email notifications"`
3. Push and create PR: `git push origin feat/add-email-notifications`

### Commit Messages
Follow conventional commits:
- `feat:` New feature
- `fix:` Bug fix
- `docs:` Documentation
- `test:` Tests
- `refactor:` Code refactoring
- `perf:` Performance improvement

## Testing

### Run Tests
```bash
npm run test         # Unit tests
npm run test:e2e     # E2E tests
npm run test:coverage # Coverage report
```

### Writing Tests
```typescript
// Unit test example
import { describe, it, expect } from 'vitest';

describe('StudentForm', () => {
  it('should validate phone number', () => {
    // Test implementation
  });
});
```

## Pull Request Process

1. **Update documentation** if needed
2. **Add tests** for new features
3. **Ensure all tests pass**
4. **Update CHANGELOG.md**
5. **Get code review** from maintainer
6. **Squash commits** before merging

## Code Review Guidelines

### For Authors
- Keep PRs small and focused
- Write clear descriptions
- Add screenshots for UI changes
- Respond to feedback promptly

### For Reviewers
- Be constructive and respectful
- Focus on logic, not style
- Test the changes locally
- Approve when satisfied

## Questions?

Contact the project maintainer or open a discussion issue.
