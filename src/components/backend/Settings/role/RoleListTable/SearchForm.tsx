"use client";

import Form from '@/components/backend/Forms/ValidatedForm';



const SearchForm = ({fetchRoleList}) => {
  return (
    <>
      <Form className="position-relative table-src-form">
        <Form.Control type="text" placeholder="Search here" onChange={(e) => fetchRoleList(e.target.value)}/>
        <span className="material-symbols-outlined position-absolute top-50 start-0 translate-middle-y">
          search
        </span>
      </Form>
    </>
  );
};

export default SearchForm;
