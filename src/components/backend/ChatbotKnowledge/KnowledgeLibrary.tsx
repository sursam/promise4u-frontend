"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Button, Card, Col, Dropdown, Form, Modal, Row, Spinner, Table } from "react-bootstrap";
import { toast } from "react-toastify";
import RowActions from "@/components/backend/Tables/RowActions";
import { usePermissions } from "@/hooks/usePermissions";
import { listKnowledge, saveKnowledge, type KnowledgeEntry, type KnowledgeFields, type KnowledgeStatus } from "@/services/chatbot-knowledge";
import { getErrorMessage } from "@/services/pages";

const empty: KnowledgeFields = { title: "", content: "", sourceUrl: "", status: "draft" };
const statusLabels: Record<KnowledgeStatus, string> = { draft: "Draft", published: "Published", archived: "Archived" };

export default function KnowledgeLibrary() {
  const { can } = usePermissions();
  const [entries, setEntries] = useState<KnowledgeEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [saveError, setSaveError] = useState("");
  const [editor, setEditor] = useState<{ id?: string; fields: KnowledgeFields } | null>(null);
  const [saving, setSaving] = useState(false);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("");

  useEffect(() => {
    listKnowledge().then(setEntries).catch(error => setLoadError(getErrorMessage(error, "Could not load the library.")))
      .finally(() => setLoading(false));
  }, []);

  const canAdd = can("add", "chatbot-knowledge");
  const canEdit = can("edit", "chatbot-knowledge");
  const term = query.trim().toLowerCase();
  const filtered = entries.filter(entry => (!filter || entry.status === filter) &&
    (entry.title.toLowerCase().includes(term) || entry.content.toLowerCase().includes(term)));

  function showEditor(entry?: KnowledgeEntry) {
    setSaveError("");
    setEditor(entry ? {
      id: entry.id,
      fields: { title: entry.title, content: entry.content, sourceUrl: entry.sourceUrl || "", status: entry.status },
    } : { fields: empty });
  }

  function change<K extends keyof KnowledgeFields>(field: K, value: KnowledgeFields[K]) {
    setEditor(current => current && { ...current, fields: { ...current.fields, [field]: value } });
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editor || saving) return;
    setSaving(true);
    setSaveError("");
    try {
      const response = await saveKnowledge(editor.fields, editor.id);
      const entry: KnowledgeEntry = (response?.data ?? response).entry;
      setEntries(current => [entry, ...current.filter(item => item.id !== entry.id)]);
      setEditor(null);
      toast.success(editor.id ? "Knowledge entry updated" : "Knowledge entry added");
    } catch (error) {
      const message = getErrorMessage(error, "Could not save the knowledge entry.");
      setSaveError(Array.isArray(message) ? message.join(" ") : message);
    } finally {
      setSaving(false);
    }
  }

  return <>
    <div className="client-projects-header roles-page-header mb-4">
      <div><span className="client-projects-eyebrow">Modules</span><h4>Chatbot Knowledge Library</h4>
        <p>Add and publish information the Promise4u assistant can use in public answers.</p></div>
      {canAdd && <Button className="btn-orange" onClick={() => showEditor()}>Add Entry</Button>}
    </div>
    <Card className="bg-white border-0 roles-list-card cms-pages-card">
      <Card.Body className="p-4">
        <Row className="g-3 mb-4">
          <Col md={6}><Form.Group controlId="knowledge-search"><Form.Label>Search Knowledge</Form.Label>
            <Form.Control value={query} onChange={event => setQuery(event.target.value)} placeholder="Search by title or content" />
          </Form.Group></Col>
          <Col md={4}><Form.Group controlId="knowledge-filter"><Form.Label>Status</Form.Label>
            <Form.Select value={filter} onChange={event => setFilter(event.target.value)}>
              <option value="">All statuses</option>
              {Object.entries(statusLabels).map(([status, label]) => <option key={status} value={status}>{label}</option>)}
            </Form.Select>
          </Form.Group></Col>
        </Row>
        {loading ? <p role="status"><Spinner as="span" size="sm" aria-hidden="true" /> Loading knowledge…</p> :
          loadError ? <p role="alert">{loadError}</p> :
          <Table responsive className="align-middle roles-table cms-pages-table cms-content-table">
            <thead><tr><th>Title</th><th>Status</th><th>Updated</th><th className="cms-actions-heading">Actions</th></tr></thead>
            <tbody>
              {!filtered.length && <tr><td colSpan={4}>{entries.length ? "No matching entries." : "No knowledge entries yet."}</td></tr>}
              {filtered.map(entry => <tr key={entry.id}>
                <td className="text-wrap"><strong>{entry.title}</strong></td>
                <td><span className={`cms-status cms-status-${entry.status === "archived" ? "inactive" : entry.status}`}>{statusLabels[entry.status]}</span></td>
                <td>{new Date(entry.updatedAt).toLocaleDateString()}</td>
                <td>{canEdit
                  ? <RowActions label={entry.title}><Dropdown.Item as="button" onClick={() => showEditor(entry)}>Edit</Dropdown.Item></RowActions>
                  : <RowActions label={entry.title}><Dropdown.Item as="button" onClick={() => showEditor(entry)}>View</Dropdown.Item></RowActions>}</td>
              </tr>)}
            </tbody>
          </Table>}
      </Card.Body>
    </Card>

    {editor && <Modal show onHide={() => { if (!saving) setEditor(null); }} size="lg" centered>
      <Form onSubmit={submit}>
        <Modal.Header closeButton><Modal.Title>{editor.id ? canEdit ? "Edit Knowledge Entry" : "View Knowledge Entry" : "Add Knowledge Entry"}</Modal.Title></Modal.Header>
        <Modal.Body>
          <fieldset disabled={saving || (editor.id ? !canEdit : !canAdd)}>
            <Row className="g-3">
              <Col md={8}><Form.Group controlId="knowledge-title"><Form.Label>Title</Form.Label>
                <Form.Control required maxLength={191} value={editor.fields.title} onChange={event => change("title", event.target.value)} />
              </Form.Group></Col>
              <Col md={4}><Form.Group controlId="knowledge-status"><Form.Label>Publication Status</Form.Label>
                <Form.Select value={editor.fields.status} onChange={event => change("status", event.target.value as KnowledgeStatus)}>
                  {Object.entries(statusLabels).map(([status, label]) => <option key={status} value={status}>{label}</option>)}
                </Form.Select>
              </Form.Group></Col>
              <Col xs={12}><Form.Group controlId="knowledge-content"><Form.Label>Knowledge Text</Form.Label>
                <Form.Control as="textarea" rows={8} required maxLength={6000} value={editor.fields.content} onChange={event => change("content", event.target.value)} />
                <Form.Text>Published text can appear in public answers. Use approved information and leave out personal or medical records.</Form.Text>
              </Form.Group></Col>
              <Col xs={12}><Form.Group controlId="knowledge-source"><Form.Label>Source Link (optional)</Form.Label>
                <Form.Control maxLength={500} placeholder="/care-plans" value={editor.fields.sourceUrl} onChange={event => change("sourceUrl", event.target.value)} />
                <Form.Text>Enter a public website path or URL that the chatbot can cite.</Form.Text>
              </Form.Group></Col>
            </Row>
          </fieldset>
          {saveError && <p className="text-danger mt-3 mb-0" role="alert">{saveError}</p>}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="light" disabled={saving} onClick={() => setEditor(null)}>Close</Button>
          {(editor.id ? canEdit : canAdd) && <Button type="submit" className="btn-orange" disabled={saving}>{saving ? "Saving…" : "Save Entry"}</Button>}
        </Modal.Footer>
      </Form>
    </Modal>}
  </>;
}
