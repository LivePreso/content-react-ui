import { rectIntersection } from '@dnd-kit/core';

function makeCollision(container) {
  return {
    id: container.id,
    data: { droppableContainer: container, value: 0 },
  };
}

// The transform is in content pixels, so it is scaled to window pixels.
function isPointInDragSlot(node, { x, y }) {
  const rect = node.getBoundingClientRect();
  const { transform } = window.getComputedStyle(node);
  const { e, f } =
    transform === 'none'
      ? { e: 0, f: 0 }
      : new window.DOMMatrixReadOnly(transform);
  const scale = node.offsetWidth ? rect.width / node.offsetWidth : 1;
  const left = rect.left - e * scale;
  const top = rect.top - f * scale;
  return (
    x >= left && x <= left + rect.width && y >= top && y <= top + rect.height
  );
}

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
    if (container) return [makeCollision(container)];
  }

  // The slot the dragged row left is empty, so hit testing finds no row there.
  // Matching it by geometry makes a drop back in place give to === from.
  if (activeNode && isPointInDragSlot(activeNode, pointerCoordinates)) {
    return [makeCollision(containersByNode.get(activeNode))];
  }
  return [];
}
