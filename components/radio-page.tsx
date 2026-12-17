import { Queries } from "./queries";
import { sampleCatalog } from "@/lib/sample";
import { Horizon } from "./horizon";
export function RadioPage({ initialCity }: { initialCity?: string }) {
  return (
    <Queries>
      <Horizon catalog={sampleCatalog()} initialCity={initialCity} />
    </Queries>
  );
}
