"use client";

import { Row, Col } from "react-bootstrap";
import Image from "next/image";

const TotalUser = () => {
  return (
    <>
      <div
        className="border-0 rounded-3 position-relative overflow-hidden p-3"
        style={{
          // background: "linear-gradient(101deg, #FE7A36 0%, #FD5812 100%)",
          background: "linear-gradient(266deg, #ff655b 13.58%, #fd297b 89.66%)",
        }}
      >
        <Row>
          <Col sm={7}>
            <div className="pe-0">
              <span className="text-white d-flex gap-2 mb-2">
                <i className="material-symbols-outlined">group</i> <span className="title">Total Users</span>
              </span>
              <h3 className="fs-20 text-white">5,070</h3>
            </div>
          </Col>

          <Col sm={5} className="mt-xxl-0">
            <div className="d-flex flex-column">
              <div className="flex-shrink-0 text-end">
                <span className="d-inline-block border-success border bg-success bg-opacity-10 text-success px-2 rounded-pill fs-12 fw-medium position-relative top-4">
                  + 12%
                </span>
              </div>
              <div className="pt-sm-2 text-end">
                <Image
                  src="/manage/images/perfect-match.png"
                  alt="matcher"
                  width={130}
                  height={85}
                />
                <Image
                  src="/manage/images/shape-9.png"
                  className="position-absolute bottom-0 start-0"
                  alt="shape"
                  width={130}
                  height={107}
                  style={{mixBlendMode: "multiply"}}
                />
              </div>
            </div>
          </Col>
        </Row>
      </div>
    </>
  );
};

export default TotalUser;
