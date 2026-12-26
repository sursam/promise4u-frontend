"use client";

import DateTimePicker from "react-datetime-picker";
import { Button, Col, Form, Row } from "react-bootstrap";
import RichTextEditor from "./RichTextEditor";
import type { CustomFieldDefinition, RepeaterSubField } from "@/types/custom-field";

interface Props {
  fields: CustomFieldDefinition[];
  values: Record<string, unknown>;
  errors: Record<string, string>;
  disabled?: boolean;
  onChange: (name: string, value: unknown) => void;
  onFiles: (fieldName: string, files: File[]) => void;
}

const dateValue = (value: unknown) => {
  if (typeof value !== "string" || !value) return null;
  const date = new Date(value.length === 10 ? `${value}T12:00:00` : value);
  return Number.isNaN(date.getTime()) ? null : date;
};
const dateString = (value: Date | null, withTime: boolean) => {
  if (!value) return "";
  if (withTime) return value.toISOString();
  const year = value.getFullYear(); const month = String(value.getMonth() + 1).padStart(2, "0"); const day = String(value.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

export default function CustomFieldRenderer({ fields, values, errors, disabled, onChange, onFiles }: Props) {
  const renderControl = (field: CustomFieldDefinition, value: unknown, change: (value: unknown) => void, fileKey = `customField.${field.name}`) => {
    const stringValue = typeof value === "string" || typeof value === "number" ? String(value) : "";
    switch (field.type) {
      case "textarea": return <Form.Control as="textarea" rows={4} value={stringValue} onChange={(event) => change(event.target.value)} disabled={disabled} />;
      case "rich_text": return <RichTextEditor value={stringValue} onChange={change as (value: string) => void} disabled={disabled} />;
      case "number": return <Form.Control type="number" value={stringValue} onChange={(event) => change(event.target.value)} disabled={disabled} />;
      case "email": case "phone": case "url": return <Form.Control type={field.type === "phone" ? "tel" : field.type} value={stringValue} onChange={(event) => change(event.target.value)} disabled={disabled} />;
      case "select": return <Form.Select value={stringValue} onChange={(event) => change(event.target.value)} disabled={disabled}><option value="">Select {field.label}</option>{(field.options || []).map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</Form.Select>;
      case "multi_select": {
        const selected = Array.isArray(value) ? value.map(String) : [];
        return <Form.Select multiple value={selected} onChange={(event) => change(Array.from(event.target.selectedOptions, (option) => option.value))} disabled={disabled}>{(field.options || []).map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</Form.Select>;
      }
      case "radio": return <div className="d-flex flex-wrap gap-3">{(field.options || []).map((option) => <Form.Check key={option.value} type="radio" name={field.name} label={option.label} value={option.value} checked={stringValue === option.value} onChange={() => change(option.value)} disabled={disabled} />)}</div>;
      case "checkbox": return <Form.Check type="switch" label={field.label} checked={Boolean(value)} onChange={(event) => change(event.target.checked)} disabled={disabled} />;
      case "date": case "datetime": return <DateTimePicker className="activity-bootstrap-datepicker" value={dateValue(value)} onChange={(next) => change(dateString(next, field.type === "datetime"))} format={field.type === "date" ? "y-MM-dd" : "y-MM-dd h:mm a"} disableClock={field.type === "date"} disabled={disabled} calendarIcon={<span className="material-symbols-outlined">calendar_month</span>} clearIcon={<span className="material-symbols-outlined">close</span>} />;
      case "color": return <div className="d-flex gap-2"><Form.Control type="color" value={stringValue || "#000000"} onChange={(event) => change(event.target.value)} disabled={disabled} /><Form.Control value={stringValue} onChange={(event) => change(event.target.value)} disabled={disabled} /></div>;
      case "image": case "file": case "gallery": return <div className="cms-image-upload"><Form.Control type="file" multiple={field.type === "gallery"} accept={field.type === "file" ? undefined : "image/*"} onChange={(event) => onFiles(fileKey, Array.from((event.target as HTMLInputElement).files || []))} disabled={disabled} />{value ? <div className="d-flex align-items-center justify-content-between gap-2 mt-2"><Form.Text>Current: {Array.isArray(value) ? value.join(", ") : String(value)}</Form.Text><Button type="button" size="sm" variant="outline-danger" onClick={() => { change(field.type === "gallery" ? [] : ""); onFiles(fileKey, []); }} disabled={disabled}>Clear</Button></div> : null}</div>;
      case "repeater": return renderRepeater(field, value, change);
      default: return <Form.Control value={stringValue} onChange={(event) => change(event.target.value)} disabled={disabled} />;
    }
  };

  const renderRepeater = (field: CustomFieldDefinition, value: unknown, change: (value: unknown) => void) => {
    const rows = Array.isArray(value) ? value as Record<string, unknown>[] : [];
    const definitions = field.repeaterFields || [];
    const updateRow = (rowIndex: number, name: string, next: unknown) => change(rows.map((row, index) => index === rowIndex ? { ...row, [name]: next } : row));
    return <div className="cms-repeater">{rows.map((row, rowIndex) => <div className="cms-repeater-row" key={rowIndex}><div className="d-flex justify-content-between align-items-center mb-3"><strong>Row {rowIndex + 1}</strong><div className="d-flex gap-1"><Button type="button" size="sm" variant="light" disabled={rowIndex === 0} onClick={() => change(moveRow(rows, rowIndex, -1))}>↑</Button><Button type="button" size="sm" variant="light" disabled={rowIndex === rows.length - 1} onClick={() => change(moveRow(rows, rowIndex, 1))}>↓</Button><Button type="button" size="sm" variant="outline-danger" onClick={() => change(rows.filter((_, index) => index !== rowIndex))}>Remove</Button></div></div><Row className="g-3">{definitions.map((definition) => {
      const subField = { ...field, ...definition, id: `${field.id}-${definition.name}`, isRequired: Boolean(definition.required), repeaterFields: null } as CustomFieldDefinition;
      return <Col md={6} key={definition.name}><Form.Group controlId={`field-${field.name}-${rowIndex}-${definition.name}`}><Form.Label>{definition.label}{definition.required ? <span className="required-mark"> *</span> : null}</Form.Label>{renderControl(subField, row[definition.name], (next) => updateRow(rowIndex, definition.name, next), `customField.${field.name}.${rowIndex}.${definition.name}`)}</Form.Group></Col>;
    })}</Row></div>)}<Button className="cms-repeater-add" type="button" variant="outline-primary" onClick={() => change([...rows, Object.fromEntries(definitions.map((definition) => [definition.name, definition.type === "checkbox" ? false : ""]))])}>Add Row</Button></div>;
  };

  return <Row className="g-4">{fields.map((field) => <Col xs={12} md={field.type === "rich_text" || field.type === "gallery" || field.type === "repeater" ? 12 : 6} key={field.id}><Form.Group controlId={`field-${field.name}`}><Form.Label>{field.type === "checkbox" ? "" : field.label}{field.isRequired && field.type !== "checkbox" ? <span className="required-mark"> *</span> : null}</Form.Label>{renderControl(field, values[field.name], (value) => onChange(field.name, value))}{errors[field.name] ? <div className="invalid-feedback d-block">{errors[field.name]}</div> : null}</Form.Group></Col>)}</Row>;
}

function moveRow<T>(rows: T[], index: number, direction: -1 | 1) {
  const target = index + direction; if (target < 0 || target >= rows.length) return rows;
  const next = [...rows]; [next[index], next[target]] = [next[target], next[index]]; return next;
}
