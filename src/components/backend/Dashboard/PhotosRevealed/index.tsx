"use client";

import { Card } from "react-bootstrap";

const PhotosRevealed = () => {
  return (
    <>
      <Card className="rounded-3 bg-white border-0 mb-4">
        <Card.Body className="p-3">
          <div className="d-flex">
            <div className="flex-grow-1 me-3">
              <div className="d-flex align-items-start">
                <div className="me-4">
                  <span className="d-flex gap-2 mb-2">
                    <i className="material-symbols-outlined">photo</i> <span className="title">Photos Revealed</span>
                  </span>
                  <h3 className="mb-0 fs-20">1,552</h3>
                </div>
                
              </div>
            </div>

            <div className="flex-shrink-0">
              <span className="d-inline-block border-success border bg-success bg-opacity-10 text-success px-2 rounded-pill fs-12 fw-medium position-relative top-4">
                + 18%
              </span>
            </div>
          </div>

          <div className="pt-sm-2 mt-sm-1 text-end dash-icon">
            <span className="material-symbols-outlined purple">
              visibility
            </span>
          </div>
        </Card.Body>
      </Card>
    </>
  );
};

export default PhotosRevealed;
