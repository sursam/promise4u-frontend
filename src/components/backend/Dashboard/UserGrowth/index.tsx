"use client";

import { Card, Dropdown, ProgressBar } from "react-bootstrap";

const UserGrowth = () => {
  const growthData = [
    {
      day: "Mon",
      users: 145,
      max: 250,
      variant: "danger",
    },
    {
      day: "Tue",
      users: 178,
      max: 250,
      variant: "danger",
    },
    {
      day: "Wed",
      users: 192,
      max: 250,
      variant: "danger",
    },
    {
      day: "Thu",
      users: 165,
      max: 250,
      variant: "danger",
    },
    {
      day: "Fri",
      users: 210,
      max: 250,
      variant: "danger",
    },
    {
      day: "Sat",
      users: 234,
      max: 250,
      variant: "danger",
    },
    {
      day: "Sun",
      users: 198,
      max: 250,
      variant: "danger",
    },
  ];

  return (
    <Card className="bg-white border-0 p-4 mb-4 rounded-10">
      <div className="d-flex flex-wrap gap-2 justify-content-between align-items-center mb-1">
        <h3 className="mb-0">User Growth (Last 7 Days)</h3>
      </div>

      {/* <WorldMapContent /> */}

      <ul className="ps-0 mb-0 list-unstyled sales_by_locations user_growth mt-4">
        {growthData.map((data, index) => (
          <li key={index} className="d-flex align-items-center">
            <div className="flex-shrink-0">
              <span className="fw-medium d-block mb-2">{data.day}</span>
            </div>
            <div className="flex-grow-1 ms-3">   
              <div>
                <ProgressBar
                  variant={data.variant}
                  now={(data.users * 100) / data.max}
                />
                <span className="count fw-medium text-body">
                  {data.users}
                </span>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
};

export default UserGrowth;
