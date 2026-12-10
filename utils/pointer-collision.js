import { rectIntersection } from '@dnd-kit/core';

/**
 * Collision detection for dnd-kit in content the app scales to fit the window.
 *
 * dnd-kit's default collision checks run ahead of the pointer when the app
 * scales the content down. Its droppable rects are in window pixels, but it
 * shifts them by scroll deltas in content pixels. The scale modifier also
 * leaves the dragged rect's translate in content pixels. Asking the browser
 * what is under the pointer avoids both, and only matches a row the user can
 * see.
 */
export function findDroppablesUnderPointer(args) {
  const { active, droppableContainers, pointerCoordinates } = args;
  // Keyboard drags have no pointer, so they keep the scaled-content mismatch.
  if (!pointerCoordinates) return rectIntersection(args);

  const containersByNode = new Map(
    droppableContainers
      .filter(({ node }) => node.current)
      .map((container) => [container.node.current, container]),
  );
  const activeNode = droppableContainers.find(({ id }) => id === active.id)
    ?.node.current;

  // The dragged row follows the pointer, so the topmost element not inside it
  // is what the user sees under the pointer.
  const topElement = document
    .elementsFromPoint(pointerCoordinates.x, pointerCoordinates.y)
    .find((element) => !activeNode?.contains(element));

  // Hit testing returns a row's cells rather than the row, so walk up to it.
  for (let node = topElement; node; node = node.parentElement) {
    const container = containersByNode.get(node);
    if (container) {
      return [
        { id: container.id, data: { droppableContainer: container, value: 0 } },
      ];
    }
  }
  return [];
}
