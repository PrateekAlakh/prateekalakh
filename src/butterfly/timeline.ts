import { availableChoices, branchFromCheckpoint, choose, startRun, storyMap } from "./engine.ts";
import type { Archive, HistoryEntry, Run, RunSnapshot, SaveFile, Story } from "./types.ts";

export interface TimelineMoment {
  key: string;
  nodeId: string;
  choiceLabel?: string;
  endingId?: string;
  current: boolean;
  children: TimelineMoment[];
  history: HistoryEntry[];
  checkpoints: RunSnapshot[];
}

function historyKey(history: HistoryEntry[]) {
  return JSON.stringify(history.map(({ nodeId, choiceId }) => [nodeId, choiceId ?? null]));
}

export function archiveHistory(story: Story, archive: Archive): HistoryEntry[] {
  if (archive.history?.length) return archive.history;
  // Older saves recorded checkpoints but omitted the last choice into an ending.
  const history = archive.checkpoints.at(-1)?.history ?? [];
  const node = storyMap(story).get(history.at(-1)?.nodeId ?? "");
  if (!archive.endingId || !node) return history;
  const destinations = storyMap(story);
  const matches = node.choices?.filter((choice) => destinations.get(choice.to)?.ending === archive.endingId) ?? [];
  if (matches.length !== 1) return history;
  return [...history, { nodeId: matches[0].to, choiceId: matches[0].id }];
}

export function rememberTimeline(story: Story, archives: Archive[], run: Run): Archive[] {
  const key = historyKey(run.history);
  const retained = archives.filter((archive) => historyKey(archiveHistory(story, archive)) !== key);
  return [...retained, {
    endingId: run.endingId,
    at: Date.now(),
    checkpoints: run.checkpoints,
    history: run.history,
  }];
}

export function buildTimeline(story: Story, save: SaveFile): TimelineMoment[] {
  const nodes = storyMap(story);
  const roots: TimelineMoment[] = [];
  const currentKey = save.active ? historyKey(save.active.history) : null;
  const paths = save.archives.map((archive) => ({
    history: archiveHistory(story, archive),
    checkpoints: archive.checkpoints,
  }));
  if (save.active) paths.push({ history: save.active.history, checkpoints: save.active.checkpoints });

  for (const path of paths) {
    let siblings = roots;
    for (const [index, entry] of path.history.entries()) {
      const node = nodes.get(entry.nodeId);
      if (!node) break;
      const previous = nodes.get(path.history[index - 1]?.nodeId ?? "");
      const choice = previous?.choices?.find((item) => item.id === entry.choiceId && item.to === entry.nodeId);
      if (index === 0 ? entry.nodeId !== story.start : !choice) break;
      const history = path.history.slice(0, index + 1);
      const key = historyKey(history);
      let moment = siblings.find((item) => item.key === key);
      if (!moment) {
        moment = {
          key,
          nodeId: entry.nodeId,
          choiceLabel: choice?.label,
          endingId: node.ending,
          current: key === currentKey,
          children: [],
          history,
          checkpoints: path.checkpoints,
        };
        siblings.push(moment);
      } else {
        // Later routes (especially the active run) may contain new journal details.
        moment.checkpoints = path.checkpoints;
      }
      siblings = moment.children;
    }
  }
  return roots;
}

export function replayMoment(story: Story, save: SaveFile, moment: TimelineMoment): Run | null {
  // Use the newest checkpoint along the visited prefix so collected details survive replay.
  const checkpoint = moment.checkpoints
    .filter(point => point.history.length <= moment.history.length
      && historyKey(point.history) === historyKey(moment.history.slice(0, point.history.length)))
    .sort((a, b) => b.history.length - a.history.length)[0];
  let run = checkpoint ? branchFromCheckpoint(moment.checkpoints, checkpoint.nodeId) : null;
  run ??= startRun(story);
  for (const entry of moment.history.slice(run.history.length)) {
    const choice = availableChoices(story, run, save.discoveries)
      .find((item) => item.id === entry.choiceId && item.to === entry.nodeId);
    if (!choice) return null;
    run = choose(story, run, choice.id, save.discoveries);
  }
  return run.nodeId === moment.nodeId ? run : null;
}
