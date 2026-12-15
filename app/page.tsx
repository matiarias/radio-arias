import { sampleCatalog } from "@/lib/sample";
import { Horizon } from "@/components/horizon";
export default function Page() {
  return <Horizon catalog={sampleCatalog()} />;
}
