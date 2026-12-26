"use client";

import { Card, Dropdown, ProgressBar } from "react-bootstrap";
import Image from "next/image";

const EngagementMetrics = () => {
  const metricsData = [
    {
      title: "Match Success Rate",
      image: "",
      progress: 78,
      percentage: "78%",
      variant: "primary",
    },
    {
      title: "Messages Sent",
      image: "",
      progress: 92,
      percentage: "92%",
      variant: "success",
    },
    {
      title: "Photo Reveal Rate",
      image: "",
      progress: 45,
      percentage: "45%",
      variant: "danger",
    },
  ];

  return (
    <Card className="bg-white border-0 p-4 mb-4 rounded-10 h-95">
      <div className="d-flex flex-wrap gap-2 justify-content-between align-items-center mb-1">
        <h3 className="mb-0">Engagement Metrics</h3>
      </div>

      {/* <WorldMapContent /> */}

      <ul className="ps-0 mb-0 list-unstyled sales_by_locations mt-4">
        {metricsData.map((data, index) => (
          <li key={index} className="d-flex align-items-center">
            { data.image ? 
              <div className="flex-shrink-0">
                <Image
                  src={data.image}
                  className="rounded-circle"
                  alt={data.title.toLowerCase()}
                  width={30}
                  height={30}
                />
              </div>
            : '' }
            <div className="flex-grow-1 ms-3">
              <span className="fw-medium d-block mb-2">{data.title}</span>
              <div>
                <ProgressBar
                  variant={data.variant}
                  now={data.progress}
                />
                <span className="count fw-medium text-body">
                  {data.percentage}
                </span>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
};

export default EngagementMetrics;
