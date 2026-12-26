"use client";

import Form from '@/components/backend/Forms/ValidatedForm';



interface PaginationProps {
  totalPages: number;
  totalRows: number;
  limit: number;
  setLimit: any;
  page: number;
  setPage: any;
}

const Pagination = ({totalPages, totalRows, limit, setLimit, page, setPage}:PaginationProps) => {
  return (
    <>
      <div className="d-flex align-items-center justify-content-between mt-4">
        <div className="d-flex align-items-center gap-3">
          <span className="fs-13 text-muted">
            Showing Page <strong>{page}</strong> of <strong>{totalPages}</strong> ({totalRows} entries)
          </span>
          <Form.Select
            size="sm"
            style={{ width: '80px' }}
            value={limit}
            onChange={(e) => {
              setLimit(Number(e.target.value));
              setPage(1);
            }}
          >
            <option value={10}>10</option>
            <option value={25}>25</option>
            <option value={50}>50</option>
          </Form.Select>
        </div>
        {/* <div className="d-flex gap-2">
          <Button
            variant="outline-secondary"
            size="sm"
            onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
            disabled={page <= 1}
            className="d-flex align-items-center"
          >
            <span className="material-symbols-outlined fs-16">chevron_left</span> Previous
          </Button>
          <Button
            variant="outline-secondary"
            size="sm"
            onClick={() => setPage((prev) => Math.min(prev + 1, totalPages))}
            disabled={page >= totalPages}
            className="d-flex align-items-center"
          >
            Next <span className="material-symbols-outlined fs-16">chevron_right</span>
          </Button>
        </div> */}
        <nav aria-label="Page navigation example">
            <ul className="pagination mb-0 justify-content-center">
                <li className={`page-item ${page === 1 ? "disabled" : ""}`}>
                    <button className="page-link icon" onClick={() => setPage((p) => Math.max(1, p - 1))} aria-label="Previous">
                        <span className="material-symbols-outlined">keyboard_arrow_left</span>
                    </button>
                </li>

                {Array.from({ length: totalPages }).map((_, idx) => {
                    const pg = idx + 1;
                    return (
                        <li key={pg} className={`page-item ${page === pg ? "active" : ""}`}>
                            <button className={`page-link ${page === pg ? "active" : ""}`} onClick={() => setPage(pg)}>
                                {pg}
                            </button>
                        </li>
                    );
                })}

                <li className={`page-item ${page === totalPages ? "disabled" : ""}`}>
                    <button className="page-link icon" onClick={() => setPage((p) => Math.min(totalPages, p + 1))} aria-label="Next">
                        <span className="material-symbols-outlined">keyboard_arrow_right</span>
                    </button>
                </li>
            </ul>
        </nav>
      </div>
    </>
  );
};

export default Pagination;
