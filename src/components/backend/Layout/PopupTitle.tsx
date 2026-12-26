import { Modal } from 'react-bootstrap';

export default function PopupTitle({ title, description, icon = 'edit' }: { title: string; description: string; icon?: string }) {
  return <div className="add-user-title-wrap">
    <div className="add-user-icon" aria-hidden="true"><span className="material-symbols-outlined">{icon}</span></div>
    <div><Modal.Title>{title}</Modal.Title><p className="popup-description">{description}</p></div>
  </div>;
}
