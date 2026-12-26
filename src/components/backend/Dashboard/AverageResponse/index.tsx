"use client";

import { Card } from "react-bootstrap";

const AverageResponse = () => {
  return (
    <>
      <Card className="rounded-3 bg-white border-0 mb-4">
        <Card.Body className="p-3">
          <div className="d-flex">
            <div className="flex-grow-1 me-3">
              <div className="d-flex align-items-start">
                <div className="me-4">
                  <span className="d-flex gap-2 mb-2">
                    <i className="material-symbols-outlined">emergency_share</i> <span className="title">Avg. Response</span>
                  </span>
                  <h3 className="mb-0 fs-20">2.5m</h3>
                </div>
                
              </div>
            </div>

            <div className="flex-shrink-0">
              <span className="d-inline-block border-danger border bg-danger bg-opacity-10 text-danger px-2 rounded-pill fs-12 fw-medium position-relative top-4">
                - 12%
              </span>
            </div>
          </div>

          <div className="pt-sm-2 mt-sm-1 text-end dash-icon">
            <span className="material-symbols-outlined skyblue">
              moving
            </span>
          </div>
        </Card.Body>
      </Card>
    </>
  );
};

export default AverageResponse;
