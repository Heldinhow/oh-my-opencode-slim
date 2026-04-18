import { describe, expect, test } from 'bun:test';
import { createPlannerAgent, PLANNER_PROMPT } from './planner';

describe('planner agent', () => {
  test('createPlannerAgent returns valid agent definition', () => {
    const agent = createPlannerAgent('openai/gpt-5.4');

    expect(agent.name).toBe('planner');
    expect(agent.description).toContain('SDD planning specialist');
    expect(agent.config.model).toBe('openai/gpt-5.4');
    expect(agent.config.temperature).toBe(0.1);
    expect(typeof agent.config.prompt).toBe('string');
  });

  test('PLANNER_PROMPT includes all SDD phases', () => {
    expect(PLANNER_PROMPT).toContain('PHASE 1: CONSTITUTION');
    expect(PLANNER_PROMPT).toContain('PHASE 2: SPECIFY');
    expect(PLANNER_PROMPT).toContain('PHASE 3: PLAN');
    expect(PLANNER_PROMPT).toContain('PHASE 4: TASKS');
  });

  test('PLANNER_PROMPT includes artifact templates', () => {
    expect(PLANNER_PROMPT).toContain('CONSTITUTION.md');
    expect(PLANNER_PROMPT).toContain('SPEC.md');
    expect(PLANNER_PROMPT).toContain('PLAN.md');
    expect(PLANNER_PROMPT).toContain('TASKS.md');
  });

  test('PLANNER_PROMPT includes parallel markers', () => {
    expect(PLANNER_PROMPT).toContain('[[P]]');
    expect(PLANNER_PROMPT).toContain('[[S]]');
  });

  test('PLANNER_PROMPT includes worked example', () => {
    expect(PLANNER_PROMPT).toContain('JWT Authentication API');
    expect(PLANNER_PROMPT).toContain('COMPLETE WORKED EXAMPLE');
  });

  test('PLANNER_PROMPT includes file path instruction', () => {
    expect(PLANNER_PROMPT).toContain('.omc/plans/<session_id>/');
  });

  test('PLANNER_PROMPT includes delegation constraints', () => {
    expect(PLANNER_PROMPT).toContain('@explorer');
    expect(PLANNER_PROMPT).toContain('@librarian');
    expect(PLANNER_PROMPT).toContain('fixer');
    expect(PLANNER_PROMPT).toContain('NO production code writing');
  });

  test('createPlannerAgent respects custom prompt override', () => {
    const customPrompt = 'Custom planner prompt';
    const agent = createPlannerAgent('openai/gpt-5.4', customPrompt);

    expect(agent.config.prompt).toBe(customPrompt);
  });

  test('createPlannerAgent appends custom prompt when provided', () => {
    const appendPrompt = 'Additional instructions';
    const agent = createPlannerAgent('openai/gpt-5.4', undefined, appendPrompt);

    expect(agent.config.prompt).toContain(PLANNER_PROMPT);
    expect(agent.config.prompt).toContain(appendPrompt);
  });

  test('createPlannerAgent with different model', () => {
    const agent = createPlannerAgent('anthropic/claude-sonnet-4');

    expect(agent.config.model).toBe('anthropic/claude-sonnet-4');
  });
});
