"use client";

import Form from '@/components/backend/Forms/ValidatedForm';



const SearchForm = ({searchText, setSearchText}) => {
  return (
    <>
      <Form className="position-relative table-src-form mx-0">
        <Form.Control type="text" placeholder="Search here" onChange={(e) => setSearchText(e.target.value)} value={searchText}/>
        <span className="material-symbols-outlined position-absolute top-50 start-0 translate-middle-y">
          search
        </span>
      </Form>
    </>
  );
};

export default SearchForm;
