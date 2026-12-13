import type { TopicNode } from "./types.ts";

/**
 * Computes a deterministic topological ordering of topics based on prerequisite IDs.
 * Unknown prerequisite IDs are ignored gracefully; cycles fall back deterministically
 * while reporting whether a cycle was detected.
 */
export function topologicalSortTopics(topics: TopicNode[]): {
  orderedIds: string[];
  hasCycle: boolean;
} {
  const byId = new Map(topics.map((t) => [t.id, t]));
  const inDegree = new Map<string, number>();
  const dependents = new Map<string, string[]>();

  for (const topic of topics) {
    inDegree.set(topic.id, 0);
    dependents.set(topic.id, []);
  }

  for (const topic of topics) {
    for (const prereq of topic.prerequisites) {
      if (!byId.has(prereq) || prereq === topic.id) continue;
      inDegree.set(topic.id, (inDegree.get(topic.id) ?? 0) + 1);
      dependents.get(prereq)?.push(topic.id);
    }
  }

  const queue: string[] = [];
  for (const topic of topics) {
    if ((inDegree.get(topic.id) ?? 0) === 0) {
      queue.push(topic.id);
    }
  }

  const orderedIds: string[] = [];
  while (queue.length > 0) {
    const current = queue.shift()!;
    orderedIds.push(current);
    for (const nextId of dependents.get(current) ?? []) {
      const nextDegree = (inDegree.get(nextId) ?? 0) - 1;
      inDegree.set(nextId, nextDegree);
      if (nextDegree === 0) {
        queue.push(nextId);
      }
    }
  }

  const hasCycle = orderedIds.length < topics.length;
  if (hasCycle) {
    for (const topic of topics) {
      if (!orderedIds.includes(topic.id)) {
        orderedIds.push(topic.id);
      }
    }
  }

  return { orderedIds, hasCycle };
}

/**
 * Returns prerequisite IDs for a topic that have not yet reached "mastered" status.
 */
export function getUnmetPrerequisites(
  topic: TopicNode,
  masteryMap: Record<string, { status: string }>
): string[] {
  return topic.prerequisites.filter(
    (prereqId) => masteryMap[prereqId]?.status !== "mastered"
  );
}
