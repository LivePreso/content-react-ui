import React from 'react';

import classNames from 'classnames';

import {
  TYPE_CHECKBOX,
  TYPE_CONNECTOR,
  TYPE_DATE,
  TYPE_DROPDOWN,
  TYPE_EMPTY,
  TYPE_MONEY,
  TYPE_MULTI_SELECT,
  TYPE_NUMBER,
} from './constants';

import style from './FormField.module.scss';
import { FormPrefixSuffix } from './FormPrefixSuffix';
import { Flex, Row } from '../layout';
import { Checkbox, DatePicker, Dropdown, EditableInput } from '../ui';

// Dates are stored as YYYY-MM-DD and read as local dates. new Date('YYYY-MM-DD')
// reads UTC, which lands on the day before west of Greenwich.
function parseDateValue(value) {
  const match = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(value ?? '');
  if (!match) return null;
  const [, year, month, day] = match.map(Number);
  return new Date(year, month - 1, day);
}

function formatDateValue(date) {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) return '';
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-');
}

export function FormField({
  id,
  type,
  value,
  disabled,
  config = {},
  onChange = () => {},
}) {
  const { className, formatter = (n) => n, valueType } = config;

  const key = `${id}-${type}`;

  // Exists for layout purposes
  if (type === TYPE_EMPTY) return <Flex flex={1} />;

  if (type === TYPE_CONNECTOR) {
    return <div className={style.connector} />;
  }

  if ([TYPE_DROPDOWN, TYPE_MULTI_SELECT].includes(type)) {
    const defaultValue = type === TYPE_MULTI_SELECT ? [] : null;

    return (
      <Flex key={key} flex={1} className="interactive">
        <Dropdown
          className={classNames(className, style.dropdown)}
          inputClassName={style.field}
          selected={value ?? defaultValue}
          options={config.options}
          isMultiSelect={type === TYPE_MULTI_SELECT}
          disabled={disabled}
          onChange={onChange}
        />
      </Flex>
    );
  }

  if (type === TYPE_CHECKBOX) {
    const { label } = config;

    return (
      <Flex key={key} flex={1} className="interactive">
        <Checkbox
          className={className}
          label={label}
          active={value ?? false}
          disabled={disabled}
          onChange={onChange}
        />
      </Flex>
    );
  }

  if (type === TYPE_DATE) {
    const handleChange = (newValue) => {
      onChange(formatDateValue(newValue));
    };

    const dateValue = parseDateValue(value);

    return (
      <Row
        key={key}
        flex={1}
        align="center"
        className={classNames(style.wrapper, 'interactive')}
      >
        <DatePicker
          className={classNames(className, style.field)}
          iconClassName={style.datePickerIcon}
          value={dateValue}
          onChange={handleChange}
          disabled={disabled}
          maxDate={config.maxDate}
        />
      </Row>
    );
  }

  const { prefix, suffix } = config;

  const editableProps = {
    type: 'text',
  };

  if ([TYPE_NUMBER, TYPE_MONEY].includes(valueType)) {
    editableProps.type = 'number';
    // deck must pass in a formatter, like bigMoney or bigNumber etc, if it wants one
    editableProps.formatter = formatter;
  }

  return (
    <Row
      key={key}
      flex={1}
      align="center"
      className={classNames(style.wrapper, 'interactive')}
    >
      <FormPrefixSuffix className={style.prefix} value={prefix} />

      <Flex flex={1}>
        <EditableInput
          value={value?.toString() || ''}
          className={classNames(className, style.field)}
          onChange={onChange}
          disabled={disabled}
          {...editableProps}
        />
      </Flex>

      <FormPrefixSuffix className={style.suffix} value={suffix} />
    </Row>
  );
}
