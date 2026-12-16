import { Queries } from "@/components/queries";
import { sampleCatalog } from "@/lib/sample";
import { Horizon } from "@/components/horizon";
export default function Page() {
  return (
    <Queries>
      <Horizon catalog={sampleCatalog()} />
    </Queries>
  );
}
