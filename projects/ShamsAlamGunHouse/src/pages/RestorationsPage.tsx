import { Navigate, useSearchParams } from "react-router-dom";

export function RestorationsPage() {
  const [params] = useSearchParams();
  const product = params.get("product");

  // Old WhatsApp links go to the shop; plain visits go to the Gallery page.
  return (
    <Navigate
      to={
        product
          ? `/accessories?product=${encodeURIComponent(product)}`
          : "/gallery?tab=restorations"
      }
      replace
    />
  );
}
