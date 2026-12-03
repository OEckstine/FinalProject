import { useEffect, useState } from "react";

export default function useData(file) {
  const [data, setData] = useState(null);
  useEffect(() => {
    fetch(`/data/${file}`)
      .then((r) => r.json())
      .then(setData);
  }, [file]);
  return data;
}
