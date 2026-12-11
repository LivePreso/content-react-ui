import React from 'react';
import { DndContext } from '@dnd-kit/core';
import PropTypes from 'prop-types';
import classNames from 'classnames';
import { TableBase } from './TableBase';
import { createScaleModifier } from '../../../utils/scale-modifier';
import { findDroppablesUnderPointer } from '../../../utils/pointer-collision';
import { useContentDimensions } from '../../../hooks/use-content-dimensions';

import style from './Table.module.scss';

export function OrderableTable(props) {
  const {
    onReorder = () => {},
    onDragStart = () => {},
    wrapperClassName,
  } = props;

  const contentDimensions = useContentDimensions();
  const scaleDragger = createScaleModifier(contentDimensions);

  const handleDragStart = () => {
    onDragStart();
  };

  const handleDragEnd = ({ active, over }) => {
    onReorder({ from: active.id, to: over?.id });
  };

  return (
    <DndContext
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      collisionDetection={findDroppablesUnderPointer}
      modifiers={[scaleDragger]}
    >
      <TableBase
        {...props}
        // interactive stops a sideways row drag from swiping to another slide
        wrapperClassName={classNames(
          style.blockHorizontalScroll,
          'interactive',
          wrapperClassName,
        )}
      />
    </DndContext>
  );
}

OrderableTable.propTypes = {
  uid: PropTypes.oneOfType([PropTypes.number, PropTypes.string]).isRequired,
  onReorder: PropTypes.func,
  onDragStart: PropTypes.func,
};
